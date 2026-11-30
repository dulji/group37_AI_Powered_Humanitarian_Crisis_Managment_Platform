using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public interface IAssistanceRequestService
{
    Task<IEnumerable<AssistanceRequestDto>> GetAllRequestsAsync(CancellationToken cancellationToken = default);
    Task<IEnumerable<AssistanceRequestDto>> GetRequestsByCitizenAsync(Guid citizenId, CancellationToken cancellationToken = default);
    Task<AssistanceRequestDto?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Guid> CreateRequestAsync(CreateAssistanceRequestDto dto, CancellationToken cancellationToken = default);
    Task<AssistanceRequestDto?> UpdateStatusAsync(Guid requestId, string newStatus, Guid changedById, string? note = null, CancellationToken cancellationToken = default);
    Task<IEnumerable<RequestHistoryDto>> GetHistoryAsync(Guid requestId, CancellationToken cancellationToken = default);
    Task<IEnumerable<AiRecommendationDto>> GetRecommendationsAsync(Guid requestId, CancellationToken cancellationToken = default);
    Task<HumanDecisionDto?> RecordHumanDecisionAsync(Guid recommendationId, RecordHumanDecisionDto dto, Guid decidedById, CancellationToken cancellationToken = default);
}
