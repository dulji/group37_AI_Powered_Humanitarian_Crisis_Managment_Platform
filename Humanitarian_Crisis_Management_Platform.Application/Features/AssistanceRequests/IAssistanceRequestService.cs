using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public interface IAssistanceRequestService
{
    Task<IEnumerable<AssistanceRequestDto>> GetAllRequestsAsync(CancellationToken cancellationToken = default);
    Task<AssistanceRequestDto?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Guid> CreateRequestAsync(CreateAssistanceRequestDto dto, CancellationToken cancellationToken = default);
}