using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public class AssistanceRequestService : IAssistanceRequestService
{
    private const double DuplicateCoordinateThreshold = 0.005; // ~550m proximity window

    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Pending",
        "TriageReview",
        "Dispatched",
        "Resolved",
        "Duplicate"
    };

    private static readonly HashSet<string> AllowedDecisions = new(StringComparer.OrdinalIgnoreCase)
    {
        "Approved",
        "Overridden",
        "Rejected"
    };

    private readonly IAppDbContext _context;
    private readonly IRequestScoringService? _scoringService;

    public AssistanceRequestService(IAppDbContext context, IRequestScoringService? scoringService = null)
    {
        _context = context;
        _scoringService = scoringService;
    }

    public async Task<IEnumerable<AssistanceRequestDto>> GetAllRequestsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.AssistanceRequests
            .AsNoTracking()
            .OrderByDescending(x => x.Priority)
            .ThenByDescending(x => x.CreatedAt)
            .Select(x => MapToDto(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<AssistanceRequestDto>> GetRequestsByCitizenAsync(Guid citizenId, CancellationToken cancellationToken = default)
    {
        return await _context.AssistanceRequests
            .AsNoTracking()
            .Where(x => x.CitizenId == citizenId)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => MapToDto(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<AssistanceRequestDto?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await _context.AssistanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        return entity == null ? null : MapToDto(entity);
    }

    public async Task<Guid> CreateRequestAsync(CreateAssistanceRequestDto dto, CancellationToken cancellationToken = default)
    {
        // 1. Proximity + category duplicate check against open requests in the same crisis
        var existingCandidates = await _context.AssistanceRequests
            .AsNoTracking()
            .Where(r =>
                r.CrisisEventId == dto.CrisisEventId &&
                r.Status != "Resolved" &&
                r.Status != "Duplicate")
            .ToListAsync(cancellationToken);

        var possibleDuplicate = existingCandidates.FirstOrDefault(r =>
            string.Equals(r.Category, dto.Category, StringComparison.OrdinalIgnoreCase) &&
            Math.Abs(r.Latitude - dto.Latitude) <= DuplicateCoordinateThreshold &&
            Math.Abs(r.Longitude - dto.Longitude) <= DuplicateCoordinateThreshold);

        // 2. AI scoring (Gemini with rule-based fallback via IRequestScoringService) or baseline urgency score
        RequestScore? aiScore = null;
        if (_scoringService != null && !string.IsNullOrWhiteSpace(dto.Description))
        {
            aiScore = await _scoringService.ScoreAsync(dto.Description, cancellationToken);
        }

        var priority = aiScore != null
            ? MapAiUrgencyToPriority(aiScore.Urgency)
            : MapLabelUrgencyToPriority(dto.Urgency);

        var entity = new AssistanceRequest
        {
            CitizenId = dto.CitizenId,
            CrisisEventId = dto.CrisisEventId,
            Category = dto.Category,
            Urgency = dto.Urgency,
            Description = dto.Description,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            Status = "Pending",
            Priority = priority,
            IsPossibleDuplicate = possibleDuplicate != null,
            DuplicateOfId = possibleDuplicate?.Id
        };

        _context.AssistanceRequests.Add(entity);

        if (aiScore != null)
        {
            _context.AiRecommendations.Add(new AiRecommendation
            {
                RequestId = entity.Id,
                Type = "TriagePriority",
                Suggestion = $"Category: {aiScore.Category} | Urgency: {aiScore.Urgency}/5 | Priority: {priority}",
                Confidence = aiScore.Confidence,
                Rationale = $"{aiScore.Rationale} (Source: {aiScore.Source})"
            });
        }

        _context.AuditEvents.Add(new AuditEvent
        {
            UserId = entity.CitizenId,
            Action = "AssistanceRequestCreated",
            EntityType = nameof(AssistanceRequest),
            EntityId = entity.Id,
            Timestamp = DateTime.UtcNow,
            Details = $"Category: {entity.Category}, Priority: {entity.Priority}, DuplicateFlag: {entity.IsPossibleDuplicate}"
        });

        await _context.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }

    public async Task<AssistanceRequestDto?> UpdateStatusAsync(
        Guid requestId,
        string newStatus,
        Guid changedById,
        string? note = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedStatus = AllowedStatuses.FirstOrDefault(s => s.Equals(newStatus?.Trim(), StringComparison.OrdinalIgnoreCase));
        if (normalizedStatus == null)
        {
            throw new BadRequestException($"Invalid status '{newStatus}'. Allowed values: Pending, TriageReview, Dispatched, Resolved, Duplicate.");
        }

        var entity = await _context.AssistanceRequests
            .FirstOrDefaultAsync(r => r.Id == requestId, cancellationToken);

        if (entity == null) return null;

        var oldStatus = entity.Status;
        entity.Status = normalizedStatus;
        entity.UpdatedAt = DateTime.UtcNow;

        _context.RequestHistories.Add(new RequestHistory
        {
            RequestId = entity.Id,
            OldStatus = oldStatus,
            NewStatus = normalizedStatus,
            ChangedById = changedById,
            ChangedAt = DateTime.UtcNow,
            Note = note?.Trim() ?? string.Empty
        });

        _context.AuditEvents.Add(new AuditEvent
        {
            UserId = changedById,
            Action = "AssistanceRequestStatusUpdated",
            EntityType = nameof(AssistanceRequest),
            EntityId = entity.Id,
            Timestamp = DateTime.UtcNow,
            Details = $"{oldStatus} -> {normalizedStatus}" + (string.IsNullOrWhiteSpace(note) ? string.Empty : $" ({note.Trim()})")
        });

        await _context.SaveChangesAsync(cancellationToken);
        return MapToDto(entity);
    }

    public async Task<IEnumerable<RequestHistoryDto>> GetHistoryAsync(Guid requestId, CancellationToken cancellationToken = default)
    {
        return await _context.RequestHistories
            .AsNoTracking()
            .Where(h => h.RequestId == requestId)
            .OrderByDescending(h => h.ChangedAt)
            .Select(h => new RequestHistoryDto
            {
                Id = h.Id,
                RequestId = h.RequestId,
                OldStatus = h.OldStatus,
                NewStatus = h.NewStatus,
                ChangedById = h.ChangedById,
                ChangedAt = h.ChangedAt,
                Note = h.Note
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<AiRecommendationDto>> GetRecommendationsAsync(Guid requestId, CancellationToken cancellationToken = default)
    {
        var recommendations = await _context.AiRecommendations
            .AsNoTracking()
            .Where(r => r.RequestId == requestId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);

        if (recommendations.Count == 0)
        {
            return Enumerable.Empty<AiRecommendationDto>();
        }

        var recIds = recommendations.Select(r => r.Id).ToList();
        var decisions = await _context.HumanDecisions
            .AsNoTracking()
            .Where(d => recIds.Contains(d.RecommendationId))
            .OrderByDescending(d => d.DecidedAt)
            .ToListAsync(cancellationToken);

        var decisionsByRec = decisions
            .GroupBy(d => d.RecommendationId)
            .ToDictionary(g => g.Key, g => g.Select(MapDecision).ToList());

        return recommendations.Select(r => new AiRecommendationDto
        {
            Id = r.Id,
            RequestId = r.RequestId,
            Type = r.Type,
            Suggestion = r.Suggestion,
            Confidence = r.Confidence,
            Rationale = r.Rationale,
            CreatedAt = r.CreatedAt,
            Decisions = decisionsByRec.GetValueOrDefault(r.Id, new List<HumanDecisionDto>())
        });
    }

    public async Task<HumanDecisionDto?> RecordHumanDecisionAsync(
        Guid recommendationId,
        RecordHumanDecisionDto dto,
        Guid decidedById,
        CancellationToken cancellationToken = default)
    {
        var normalizedDecision = AllowedDecisions.FirstOrDefault(d => d.Equals(dto.Decision?.Trim(), StringComparison.OrdinalIgnoreCase));
        if (normalizedDecision == null)
        {
            throw new BadRequestException($"Invalid decision '{dto.Decision}'. Allowed values: Approved, Overridden, Rejected.");
        }

        var recommendation = await _context.AiRecommendations
            .FirstOrDefaultAsync(r => r.Id == recommendationId, cancellationToken);

        if (recommendation == null) return null;

        var decisionEntity = new HumanDecision
        {
            RecommendationId = recommendation.Id,
            Decision = normalizedDecision,
            DecidedById = decidedById,
            DecidedAt = DateTime.UtcNow,
            Note = dto.Note?.Trim() ?? string.Empty
        };

        _context.HumanDecisions.Add(decisionEntity);

        // If human overrides priority, update the linked AssistanceRequest (by ID only — Rule 1)
        if (normalizedDecision == "Overridden" && dto.OverridePriority.HasValue)
        {
            var request = await _context.AssistanceRequests
                .FirstOrDefaultAsync(r => r.Id == recommendation.RequestId, cancellationToken);
            if (request != null)
            {
                request.Priority = Math.Clamp(dto.OverridePriority.Value, 1, 100);
                request.UpdatedAt = DateTime.UtcNow;
            }
        }

        _context.AuditEvents.Add(new AuditEvent
        {
            UserId = decidedById,
            Action = "HumanDecisionRecorded",
            EntityType = nameof(AiRecommendation),
            EntityId = recommendation.Id,
            Timestamp = DateTime.UtcNow,
            Details = $"Decision: {normalizedDecision}" + (dto.OverridePriority.HasValue ? $" (OverridePriority: {dto.OverridePriority.Value})" : string.Empty)
        });

        await _context.SaveChangesAsync(cancellationToken);
        return MapDecision(decisionEntity);
    }

    private static int MapAiUrgencyToPriority(int urgency) => urgency switch
    {
        >= 5 => 95,
        4 => 80,
        3 => 60,
        2 => 40,
        _ => 20
    };

    private static int MapLabelUrgencyToPriority(string urgency) => urgency?.Trim().ToLowerInvariant() switch
    {
        "immediate" or "critical" => 95,
        "high" => 80,
        "medium" => 55,
        "low" => 25,
        _ => 50
    };

    private static AssistanceRequestDto MapToDto(AssistanceRequest x) => new()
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
    };

    private static HumanDecisionDto MapDecision(HumanDecision d) => new()
    {
        Id = d.Id,
        RecommendationId = d.RecommendationId,
        Decision = d.Decision,
        DecidedById = d.DecidedById,
        DecidedAt = d.DecidedAt,
        Note = d.Note
    };
}
