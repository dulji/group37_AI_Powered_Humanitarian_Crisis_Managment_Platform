
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface ICitizenProfileRepository
{
    Task<CitizenProfile?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        CitizenProfile profile,
        CancellationToken cancellationToken = default);

    void Update(CitizenProfile profile);
}
