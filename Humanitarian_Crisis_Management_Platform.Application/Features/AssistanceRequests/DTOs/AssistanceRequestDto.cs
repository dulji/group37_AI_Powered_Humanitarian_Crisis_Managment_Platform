using System;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

public class AssistanceRequestDto
{
    public Guid Id { get; set; }
    public Guid CitizenId { get; set; }
    public Guid CrisisEventId { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Urgency { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string Status { get; set; } = string.Empty;
    public int Priority { get; set; }
    public bool IsPossibleDuplicate { get; set; }
    public Guid? DuplicateOfId { get; set; }
}