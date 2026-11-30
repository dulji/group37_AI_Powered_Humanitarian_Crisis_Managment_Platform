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

    // Member 2: Crises, Assistance Requests, History, Audit & AI Decisions
    DbSet<CrisisEvent> CrisisEvents { get; }
    DbSet<AssistanceRequest> AssistanceRequests { get; }
    DbSet<RequestHistory> RequestHistories { get; }
    DbSet<AuditEvent> AuditEvents { get; }
    DbSet<AiRecommendation> AiRecommendations { get; }
    DbSet<HumanDecision> HumanDecisions { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
