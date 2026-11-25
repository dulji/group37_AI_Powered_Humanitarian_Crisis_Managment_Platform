using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces
{
    public interface IAllocationService
    {
        Task<ShelterAllocation> AllocateShelterAsync(
            Guid requestId,
            int peopleCount,
            bool requiresAccessibility);

        Task<IEnumerable<ShelterAllocation>> GetAllocationsByRequestAsync(
            Guid requestId);

        Task<bool> CancelAllocationAsync(Guid allocationId);
    }
}
