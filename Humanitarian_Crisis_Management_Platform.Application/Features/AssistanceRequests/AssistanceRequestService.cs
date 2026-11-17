using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public class AssistanceRequestService : IAssistanceRequestService
{
    private readonly IAppDbContext _context;

    public AssistanceRequestService(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AssistanceRequestDto>> GetAllRequestsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.AssistanceRequests
            .AsNoTracking()
            .Select(x => new AssistanceRequestDto
            {
                Id = x.Id,
                CitizenId = x.CitizenId,
                CrisisEventId = x.CrisisEventId,
                Category = x.Category,
                Urgency = x.Urgency,
                Description = x.Description,
                Latitude = x.Latitude,
                Longitude = x.Longitude,
                Status = x.Status,
                Priority = x.Priority,
                IsPossibleDuplicate = x.IsPossibleDuplicate,
                DuplicateOfId = x.DuplicateOfId
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<AssistanceRequestDto?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await _context.AssistanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (entity == null) return null;

        return new AssistanceRequestDto
        {
            Id = entity.Id,
            CitizenId = entity.CitizenId,
            CrisisEventId = entity.CrisisEventId,
            Category = entity.Category,
            Urgency = entity.Urgency,
            Description = entity.Description,
            Latitude = entity.Latitude,
            Longitude = entity.Longitude,
            Status = entity.Status,
            Priority = entity.Priority,
            IsPossibleDuplicate = entity.IsPossibleDuplicate,
            DuplicateOfId = entity.DuplicateOfId
        };
    }

    public async Task<Guid> CreateRequestAsync(CreateAssistanceRequestDto dto, CancellationToken cancellationToken = default)
    {
        var entity = new AssistanceRequest
        {
            CitizenId = dto.CitizenId,
            CrisisEventId = dto.CrisisEventId,
            Category = dto.Category,
            Urgency = dto.Urgency,
            Description = dto.Description,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            Status = "Pending"
        };

        _context.AssistanceRequests.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}