
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IPublicAlertRepository
{
    Task<PublicAlert?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<List<PublicAlert>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task AddAsync(
        PublicAlert alert,
        CancellationToken cancellationToken = default);

    void Update(PublicAlert alert);

    void Delete(PublicAlert alert);
}
