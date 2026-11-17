using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<AssistanceRequest> AssistanceRequests { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}