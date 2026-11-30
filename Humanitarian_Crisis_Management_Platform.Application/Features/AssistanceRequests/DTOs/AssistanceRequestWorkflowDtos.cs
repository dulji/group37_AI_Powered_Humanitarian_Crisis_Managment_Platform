using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

public class UpdateRequestStatusDto
{
    [Required]
    [MaxLength(50)]
    public string Status { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Note { get; set; }
}

public class RequestHistoryDto
{
    public Guid Id { get; set; }
    public Guid RequestId { get; set; }
    public string OldStatus { get; set; } = string.Empty;
    public string NewStatus { get; set; } = string.Empty;
    public Guid ChangedById { get; set; }
    public DateTime ChangedAt { get; set; }
    public string Note { get; set; } = string.Empty;
}

public class HumanDecisionDto
{
    public Guid Id { get; set; }
    public Guid RecommendationId { get; set; }
    public string Decision { get; set; } = string.Empty;
    public Guid DecidedById { get; set; }
    public DateTime DecidedAt { get; set; }
    public string Note { get; set; } = string.Empty;
}

public class AiRecommendationDto
{
    public Guid Id { get; set; }
    public Guid RequestId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Suggestion { get; set; } = string.Empty;
    public double Confidence { get; set; }
    public string Rationale { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public List<HumanDecisionDto> Decisions { get; set; } = new();
}

public class RecordHumanDecisionDto
{
    [Required]
    [MaxLength(50)]
    public string Decision { get; set; } = string.Empty; // "Approved", "Overridden", "Rejected"

    [MaxLength(500)]
    public string? Note { get; set; }

    [Range(1, 100)]
    public int? OverridePriority { get; set; }
}
