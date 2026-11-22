using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.Services
{
    public class ResourceService : IResourceService
    {
        private readonly IAppDbContext _dbContext;

        public ResourceService(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        // Get all active resources
        public async Task<IEnumerable<ResourceResponseDto>> GetAllResourcesAsync()
        {
            var resources = await _dbContext.Resources
                .Where(r => r.IsActive)
                .AsNoTracking()
                .ToListAsync();

            return resources.Select(MapToDto);
        }


        // Get resources with low stock
        public async Task<IEnumerable<ResourceResponseDto>> GetLowStockResourcesAsync()
        {
            var resources = await _dbContext.Resources
                .Where(r => r.IsActive &&
                            r.AvailableQuantity <= r.MinimumStockLevel)
                .AsNoTracking()
                .ToListAsync();

            return resources.Select(MapToDto);
        }


        // Get alternative resources from the same category
        public async Task<IEnumerable<ResourceResponseDto>> GetAlternativeResourcesAsync(Guid resourceId)
        {
            var requestedResource = await _dbContext.Resources
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.Id == resourceId && r.IsActive);

            if (requestedResource == null)
                throw new BadRequestException("Resource not found.");

            var alternatives = await _dbContext.Resources
                .Where(r => r.IsActive &&
                            r.Id != resourceId &&
                            r.Category == requestedResource.Category &&
                            r.AvailableQuantity > 0)
                .AsNoTracking()
                .OrderByDescending(r => r.AvailableQuantity)
                .ToListAsync();

            return alternatives.Select(MapToDto);
        }


        // Get resource by ID
        public async Task<ResourceResponseDto?> GetResourceByIdAsync(Guid id)
        {
            var resource = await _dbContext.Resources
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.Id == id && r.IsActive);

            return resource == null ? null : MapToDto(resource);
        }

        // Create a new resource
        public async Task<ResourceResponseDto> CreateResourceAsync(CreateResourceDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                throw new BadRequestException("Resource name is required.");

            if (string.IsNullOrWhiteSpace(dto.Category))
                throw new BadRequestException("Resource category is required.");

            if (string.IsNullOrWhiteSpace(dto.Unit))
                throw new BadRequestException("Resource unit is required.");


            if (dto.MinimumStockLevel > dto.TotalQuantity)
            {
                throw new BadRequestException(
                    "Minimum stock level cannot exceed total quantity.");
            }

            var resource = new Resource
            {
                Name = dto.Name,
                Category = dto.Category,
                Unit = dto.Unit,
                TotalQuantity = dto.TotalQuantity,
                AvailableQuantity = dto.TotalQuantity,
                MinimumStockLevel = dto.MinimumStockLevel,
                IsActive = true
            };

            _dbContext.Resources.Add(resource);

            await _dbContext.SaveChangesAsync();

            return MapToDto(resource);
        }

        // Update resource details
        public async Task<ResourceResponseDto?> UpdateResourceAsync(
            Guid id, UpdateResourceDto dto)
        {
            if (id == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            if (string.IsNullOrWhiteSpace(dto.Name))
                throw new BadRequestException("Resource name is required.");

            if (string.IsNullOrWhiteSpace(dto.Category))
                throw new BadRequestException("Resource category is required.");

            if (string.IsNullOrWhiteSpace(dto.Unit))
                throw new BadRequestException("Resource unit is required.");


            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == id && r.IsActive);

            if (resource == null)
                return null;

            if (dto.MinimumStockLevel > resource.TotalQuantity)
            {
                throw new BadRequestException(
                    "Minimum stock level cannot exceed total quantity.");
            }

            resource.Name = dto.Name;
            resource.Category = dto.Category;
            resource.Unit = dto.Unit;
            resource.MinimumStockLevel = dto.MinimumStockLevel;
            resource.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return MapToDto(resource);
        }

        // Soft-delete resource
        public async Task<bool> DeleteResourceAsync(Guid id)
        {
            if (id == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == id && r.IsActive);

            if (resource == null)
                return false;

            var hasActiveAssignments = await _dbContext.ResourceAssignments
                .AnyAsync(a => a.ResourceId == id && a.Status == "Assigned");

            if (hasActiveAssignments)
            {
                throw new BadRequestException(
                    "Cannot delete a resource while it has active assignments. Cancel the assignments first.");
            }

            resource.IsActive = false;
            resource.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return true;
        }

        // Add incoming stock
        public async Task<ResourceResponseDto> AddStockAsync(
            Guid resourceId, int quantity, string notes)
        {
            if (resourceId == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            if (quantity <= 0)
                throw new BadRequestException("Quantity must be greater than zero.");

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == resourceId && r.IsActive);

            if (resource == null)
                throw new BadRequestException("Resource not found.");
            try
            {
                resource.TotalQuantity = checked(resource.TotalQuantity + quantity);
                resource.AvailableQuantity = checked(resource.AvailableQuantity + quantity);
            }
            catch (OverflowException)
            {
                throw new BadRequestException(
                    "Stock quantity exceeds the maximum allowed value.");
            }

            resource.UpdatedAt = DateTime.UtcNow;

            var record = new InventoryRecord
            {
                ResourceId = resource.Id,
                TransactionType = "IN",
                Quantity = quantity,
                Notes = notes
            };

            _dbContext.InventoryRecords.Add(record);

            await _dbContext.SaveChangesAsync();

            return MapToDto(resource);
        }

        // Dispatch outgoing stock
        public async Task<ResourceResponseDto> DispatchStockAsync(
            Guid resourceId, int quantity, string notes)
        {
            if (resourceId == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            if (quantity <= 0)
                throw new BadRequestException("Quantity must be greater than zero.");

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == resourceId && r.IsActive);

            if (resource == null)
                throw new BadRequestException("Resource not found.");

            if (resource.AvailableQuantity < quantity)
            {
                throw new BadRequestException(
                    "Insufficient available stock for this dispatch.");
            }

            resource.AvailableQuantity -= quantity;
            resource.UpdatedAt = DateTime.UtcNow;

            var record = new InventoryRecord
            {
                ResourceId = resource.Id,
                TransactionType = "OUT",
                Quantity = quantity,
                Notes = notes
            };

            _dbContext.InventoryRecords.Add(record);

            await _dbContext.SaveChangesAsync();

            return MapToDto(resource);
        }

        // Get inventory transaction history for a resource
        public async Task<IEnumerable<InventoryRecordResponseDto>> GetInventoryHistoryAsync(Guid resourceId)
        {
            if (resourceId == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            var resourceExists = await _dbContext.Resources
                .AnyAsync(r => r.Id == resourceId && r.IsActive);

            if (!resourceExists)
                throw new BadRequestException("Resource not found.");

            var history = await _dbContext.InventoryRecords
                .Where(i => i.ResourceId == resourceId)
                .AsNoTracking()
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();

            return history.Select(i => new InventoryRecordResponseDto
            {
                Id = i.Id,
                ResourceId = i.ResourceId,
                TransactionType = i.TransactionType,
                Quantity = i.Quantity,
                Notes = i.Notes,
                CreatedAt = i.CreatedAt
            });
        }

        // Convert Resource entity to Response DTO
        private static ResourceResponseDto MapToDto(Resource resource)
        {
            return new ResourceResponseDto
            {
                Id = resource.Id,
                Name = resource.Name,
                Category = resource.Category,
                Unit = resource.Unit,
                TotalQuantity = resource.TotalQuantity,
                AvailableQuantity = resource.AvailableQuantity,
                MinimumStockLevel = resource.MinimumStockLevel,
                IsActive = resource.IsActive,
                IsLowStock = resource.AvailableQuantity <= resource.MinimumStockLevel
            };
        }
    }
}
