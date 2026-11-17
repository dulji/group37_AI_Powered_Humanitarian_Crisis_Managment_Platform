
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<CitizenProfile> CitizenProfiles { get; }
    DbSet<PublicAlert> PublicAlerts { get; }
    DbSet<Feedback> Feedbacks { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}


