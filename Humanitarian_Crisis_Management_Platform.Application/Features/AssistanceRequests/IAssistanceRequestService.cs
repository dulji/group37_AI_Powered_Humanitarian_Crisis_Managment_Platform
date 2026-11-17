using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public interface IAssistanceRequestService
{
    Task<IEnumerable<AssistanceRequest>> GetAllRequestsAsync(CancellationToken cancellationToken = default);
    Task<AssistanceRequest?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Guid> CreateRequestAsync(AssistanceRequest request, CancellationToken cancellationToken = default);
}
