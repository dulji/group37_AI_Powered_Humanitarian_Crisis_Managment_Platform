using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Allocations.Services
{
    public class AllocationService : IAllocationService 
    {
        private readonly IAppDbContext _dbContext;
        private readonly IAllocationStrategy _allocationStrategy;

        public AllocationService(
            IAppDbContext dbContext,
            IAllocationStrategy allocationStrategy)
        {
            _dbContext = dbContext;
            _allocationStrategy = allocationStrategy;
        }

        public async Task<ShelterAllocation> AllocateShelterAsync(
            Guid requestId,
            int peopleCount,
            bool requiresAccessibility)
        {
            if (requestId == Guid.Empty)
                throw new BadRequestException("A valid request ID is required.");

            if (peopleCount <= 0)
                throw new BadRequestException(
                    "People count must be greater than zero.");

            var shelters = await _dbContext.Shelters
                .Where(s => s.IsActive)
                .ToListAsync();

            var selectedShelter = _allocationStrategy.SelectShelter(
                shelters,
                peopleCount,
                requiresAccessibility);

            if (selectedShelter == null)
                throw new BadRequestException(
                    "No suitable shelter has enough available capacity.");

            selectedShelter.CurrentOccupancy += peopleCount;
            selectedShelter.UpdatedAt = DateTime.UtcNow;

            var allocation = new ShelterAllocation
            {
                ShelterId = selectedShelter.Id,
                RequestId = requestId,
                PeopleCount = peopleCount,
                AllocationDate = DateTime.UtcNow,
                Status = "Allocated"
            };

            _dbContext.ShelterAllocations.Add(allocation);

            await _dbContext.SaveChangesAsync();

            return allocation;
        }

        public async Task<IEnumerable<ShelterAllocation>>
            GetAllocationsByRequestAsync(Guid requestId)
        {
            if (requestId == Guid.Empty)
                throw new BadRequestException("A valid request ID is required.");

            return await _dbContext.ShelterAllocations
                .AsNoTracking()
                .Where(a => a.RequestId == requestId)
                .ToListAsync();
        }

        public async Task<bool> CancelAllocationAsync(Guid allocationId)
        {
            if (allocationId == Guid.Empty)
                throw new BadRequestException("A valid allocation ID is required.");

            var allocation = await _dbContext.ShelterAllocations
                .FirstOrDefaultAsync(a => a.Id == allocationId);

            if (allocation == null || allocation.Status != "Allocated")
                return false;

            var shelter = await _dbContext.Shelters
                .FirstOrDefaultAsync(s => s.Id == allocation.ShelterId);

            if (shelter == null)
                throw new BadRequestException("Shelter not found.");

            if (shelter.CurrentOccupancy < allocation.PeopleCount)
                throw new BadRequestException(
                    "Shelter occupancy is inconsistent with this allocation.");

            shelter.CurrentOccupancy -= allocation.PeopleCount;
            shelter.UpdatedAt = DateTime.UtcNow;

            allocation.Status = "Cancelled";
            allocation.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return true;
        }
    }
}
