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
    public class PartnerResourceRequestService : IPartnerResourceRequestService
    {
        private readonly IAppDbContext _dbContext;

        public PartnerResourceRequestService(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<PartnerResourceRequestResponseDto> CreateRequestAsync(
            CreatePartnerResourceRequestDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.PartnerName))
                throw new BadRequestException("Partner name is required.");

            if (dto.ResourceId == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            if (dto.RequestedQuantity <= 0)
                throw new BadRequestException("Requested quantity must be greater than zero.");

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == dto.ResourceId && r.IsActive);

            if (resource == null)
                throw new BadRequestException("Active resource not found.");

            var request = new PartnerResourceRequest
            {
                PartnerName = dto.PartnerName.Trim(),
                ResourceId = dto.ResourceId,
                RequestedQuantity = dto.RequestedQuantity,
                Notes = dto.Notes?.Trim() ?? string.Empty,
                Status = "Pending"
            };

            _dbContext.PartnerResourceRequests.Add(request);

            await _dbContext.SaveChangesAsync();

            return MapToDto(request);
        }

        public async Task<IEnumerable<PartnerResourceRequestResponseDto>> GetAllRequestsAsync()
        {
            var requests = await _dbContext.PartnerResourceRequests
                .AsNoTracking()
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return requests.Select(MapToDto);
        }

        public async Task<PartnerResourceRequestResponseDto?> ReviewRequestAsync(
            Guid requestId,
            string status)
        {
            if (requestId == Guid.Empty)
                throw new BadRequestException("A valid request ID is required.");

            if (string.IsNullOrWhiteSpace(status))
                throw new BadRequestException("Status is required.");

            if (!string.Equals(status, "Approved", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(status, "Rejected", StringComparison.OrdinalIgnoreCase))
            {
                throw new BadRequestException("Status must be Approved or Rejected.");
            }

            var request = await _dbContext.PartnerResourceRequests
                .FirstOrDefaultAsync(r => r.Id == requestId);

            if (request == null)
                return null;

            if (!string.Equals(request.Status, "Pending", StringComparison.OrdinalIgnoreCase))
                throw new BadRequestException("Only pending requests can be reviewed.");

            request.Status = status.Equals("Approved", StringComparison.OrdinalIgnoreCase)
                ? "Approved"
                : "Rejected";

            request.ReviewedAt = DateTime.UtcNow;
            request.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return MapToDto(request);
        }

        private static PartnerResourceRequestResponseDto MapToDto(
            PartnerResourceRequest request)
        {
            return new PartnerResourceRequestResponseDto
            {
                Id = request.Id,
                PartnerName = request.PartnerName,
                ResourceId = request.ResourceId,
                RequestedQuantity = request.RequestedQuantity,
                Notes = request.Notes,
                Status = request.Status,
                ReviewedAt = request.ReviewedAt,
                CreatedAt = request.CreatedAt
            };


        }

    }
}
