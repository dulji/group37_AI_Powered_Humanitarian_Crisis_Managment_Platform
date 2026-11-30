using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents;

public class CrisisEventService : ICrisisEventService
{
    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Active",
        "Contained",
        "Resolved"
    };

    private readonly IAppDbContext _context;

    public CrisisEventService(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<CrisisEventDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var events = await _context.CrisisEvents
            .AsNoTracking()
            .OrderByDescending(c => c.StartedAt)
            .ToListAsync(cancellationToken);

        var activeCounts = await _context.AssistanceRequests
            .AsNoTracking()
            .Where(r => r.Status != "Resolved" && r.Status != "Duplicate")
            .GroupBy(r => r.CrisisEventId)
            .Select(g => new { CrisisEventId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.CrisisEventId, x => x.Count, cancellationToken);

        return events.Select(c => new CrisisEventDto
        {
            Id = c.Id,
            Name = c.Name,
            Type = c.Type,
            Country = c.Country,
            Status = c.Status,
            StartedAt = c.StartedAt,
            ClosedAt = c.ClosedAt,
            ActiveRequestsCount = activeCounts.GetValueOrDefault(c.Id, 0)
        });
    }

    public async Task<CrisisEventDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await _context.CrisisEvents
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (entity == null) return null;

        var activeCount = await _context.AssistanceRequests
            .AsNoTracking()
            .CountAsync(r => r.CrisisEventId == id && r.Status != "Resolved" && r.Status != "Duplicate", cancellationToken);

        return new CrisisEventDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Type = entity.Type,
            Country = entity.Country,
            Status = entity.Status,
            StartedAt = entity.StartedAt,
            ClosedAt = entity.ClosedAt,
            ActiveRequestsCount = activeCount
        };
    }

    public async Task<CrisisEventDto> CreateAsync(CreateCrisisEventDto dto, Guid createdById, CancellationToken cancellationToken = default)
    {
        var entity = new CrisisEvent
        {
            Name = dto.Name.Trim(),
            Type = dto.Type.Trim(),
            Country = string.IsNullOrWhiteSpace(dto.Country) ? "Sri Lanka" : dto.Country.Trim(),
            Status = "Active",
            StartedAt = dto.StartedAt ?? DateTime.UtcNow
        };

        _context.CrisisEvents.Add(entity);
        _context.AuditEvents.Add(new AuditEvent
        {
            UserId = createdById,
            Action = "CrisisEventCreated",
            EntityType = nameof(CrisisEvent),
            EntityId = entity.Id,
            Timestamp = DateTime.UtcNow,
            Details = $"Created crisis '{entity.Name}' ({entity.Type})"
        });

        await _context.SaveChangesAsync(cancellationToken);

        return new CrisisEventDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Type = entity.Type,
            Country = entity.Country,
            Status = entity.Status,
            StartedAt = entity.StartedAt,
            ClosedAt = entity.ClosedAt,
            ActiveRequestsCount = 0
        };
    }

    public async Task<CrisisEventDto?> UpdateStatusAsync(Guid id, string status, Guid updatedById, CancellationToken cancellationToken = default)
    {
        var normalized = AllowedStatuses.FirstOrDefault(s => s.Equals(status?.Trim(), StringComparison.OrdinalIgnoreCase));
        if (normalized == null)
        {
            throw new BadRequestException($"Invalid crisis status '{status}'. Allowed values: Active, Contained, Resolved.");
        }

        var entity = await _context.CrisisEvents.FirstOrDefaultAsync(c => c.Id == id, cancellationToken);
        if (entity == null) return null;

        var oldStatus = entity.Status;
        entity.Status = normalized;
        entity.ClosedAt = normalized == "Resolved" ? DateTime.UtcNow : null;
        entity.UpdatedAt = DateTime.UtcNow;

        _context.AuditEvents.Add(new AuditEvent
        {
            UserId = updatedById,
            Action = "CrisisEventStatusUpdated",
            EntityType = nameof(CrisisEvent),
            EntityId = entity.Id,
            Timestamp = DateTime.UtcNow,
            Details = $"Status changed: {oldStatus} -> {normalized}"
        });

        await _context.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }
}
