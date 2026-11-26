
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IFeedbackRepository
{
    Task<Feedback?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<List<Feedback>> GetByCitizenIdAsync(
        Guid citizenId,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        Feedback feedback,
        CancellationToken cancellationToken = default);

    void Update(Feedback feedback);

    void Delete(Feedback feedback);
}
