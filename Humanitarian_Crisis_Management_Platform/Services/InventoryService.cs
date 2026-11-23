using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly IInventoryRepository _inventoryRepository;
        private readonly IResourceRepository _resourceRepository;

        public InventoryService(
            IInventoryRepository inventoryRepository,
            IResourceRepository resourceRepository)
        {
            _inventoryRepository = inventoryRepository;
            _resourceRepository = resourceRepository;
        }

        public async Task<IEnumerable<InventoryResponseDto>> GetAllAsync()
        {
            var records = await _inventoryRepository.GetAllAsync();

            return records.Select(MapToDto);
        }

        public async Task<InventoryResponseDto?> GetByIdAsync(int id)
        {
            var record = await _inventoryRepository.GetByIdAsync(id);

            return record == null ? null : MapToDto(record);
        }

        public async Task<IEnumerable<InventoryResponseDto>> GetByResourceIdAsync(
            int resourceId)
        {
            var records = await _inventoryRepository
                .GetByResourceIdAsync(resourceId);

            return records.Select(MapToDto);
        }

        public async Task<IEnumerable<InventoryResponseDto>> GetByLocationAsync(
            string location)
        {
            var records = await _inventoryRepository
                .GetByLocationAsync(location);

            return records.Select(MapToDto);
        }

        public async Task<IEnumerable<InventoryResponseDto>> GetLowStockAsync()
        {
            var records = await _inventoryRepository.GetLowStockAsync();

            return records.Select(MapToDto);
        }

        public async Task<InventoryResponseDto?> CreateAsync(
            CreateInventoryDto dto)
        {
            // Check whether the resource exists.
            var resource = await _resourceRepository.GetByIdAsync(dto.ResourceId);

            if (resource == null)
                return null;

            // Prevent duplicate resource records at the same location.
            var existingRecords = await _inventoryRepository
                .GetByResourceIdAsync(dto.ResourceId);

            if (existingRecords.Any(i =>
                string.Equals(
                    i.Location.Trim(),
                    dto.Location.Trim(),
                    StringComparison.OrdinalIgnoreCase)))
            {
                throw new InvalidOperationException(
                    "Inventory for this resource already exists at this location.");
            }

            var inventory = new InventoryRecord
            {
                ResourceId = dto.ResourceId,
                Resource = resource,
                Location = dto.Location.Trim(),
                Quantity = dto.Quantity,
                ReservedQuantity = 0,
                MinimumStockLevel = dto.MinimumStockLevel,
                LastUpdated = DateTime.UtcNow
            };

            await _inventoryRepository.AddAsync(inventory);

            return MapToDto(inventory);
        }

        public async Task<bool> UpdateAsync(
            int id,
            UpdateInventoryDto dto)
        {
            var inventory = await _inventoryRepository.GetByIdAsync(id);

            if (inventory == null)
                return false;

            // Physical quantity cannot be less than reserved stock.
            if (dto.Quantity < inventory.ReservedQuantity)
            {
                throw new InvalidOperationException(
                    "Quantity cannot be less than reserved quantity.");
            }

            inventory.Location = dto.Location.Trim();
            inventory.Quantity = dto.Quantity;
            inventory.MinimumStockLevel = dto.MinimumStockLevel;
            inventory.LastUpdated = DateTime.UtcNow;

            await _inventoryRepository.UpdateAsync(inventory);

            return true;
        }

        public async Task<bool> ReplenishAsync(
            int id,
            ReplenishInventoryDto dto)
        {
            var inventory = await _inventoryRepository.GetByIdAsync(id);

            if (inventory == null)
                return false;

            inventory.Quantity = checked(inventory.Quantity + dto.Quantity);
            inventory.LastUpdated = DateTime.UtcNow;

            await _inventoryRepository.UpdateAsync(inventory);

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var inventory = await _inventoryRepository.GetByIdAsync(id);

            if (inventory == null)
                return false;

            if (inventory.ReservedQuantity > 0)
            {
                throw new InvalidOperationException(
                    "Inventory cannot be deleted while stock is reserved.");
            }

            await _inventoryRepository.DeleteAsync(inventory);

            return true;
        }

        private static InventoryResponseDto MapToDto(
            InventoryRecord inventory)
        {
            int available = inventory.Quantity - inventory.ReservedQuantity;

            return new InventoryResponseDto
            {
                Id = inventory.Id,
                ResourceId = inventory.ResourceId,
                ResourceName = inventory.Resource?.Name ?? "Unknown",
                Category = inventory.Resource?.Category ?? "Unknown",
                Unit = inventory.Resource?.Unit ?? string.Empty,
                Location = inventory.Location,
                Quantity = inventory.Quantity,
                ReservedQuantity = inventory.ReservedQuantity,
                AvailableQuantity = available,
                MinimumStockLevel = inventory.MinimumStockLevel,
                IsLowStock = available <= inventory.MinimumStockLevel,
                LastUpdated = inventory.LastUpdated
            };
        }
    }
}