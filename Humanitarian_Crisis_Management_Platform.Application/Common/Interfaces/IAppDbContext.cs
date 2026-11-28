using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IAppDbContext
{
    // Member 3: Shelters, Resources, and Allocations
    DbSet<Shelter> Shelters { get; }
    DbSet<Resource> Resources { get; }
    DbSet<InventoryRecord> InventoryRecords { get; }
    DbSet<ShelterAllocation> ShelterAllocations { get; }
    DbSet<ResourceAssignment> ResourceAssignments { get; }

    DbSet<PartnerResourceRequest> PartnerResourceRequests { get; }
    DbSet<AssistanceRequest> AssistanceRequests { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
