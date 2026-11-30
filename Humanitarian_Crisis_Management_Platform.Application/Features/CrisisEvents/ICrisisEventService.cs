using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents;

public interface ICrisisEventService
{
    Task<IEnumerable<CrisisEventDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<CrisisEventDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<CrisisEventDto> CreateAsync(CreateCrisisEventDto dto, Guid createdById, CancellationToken cancellationToken = default);
    Task<CrisisEventDto?> UpdateStatusAsync(Guid id, string status, Guid updatedById, CancellationToken cancellationToken = default);
}
