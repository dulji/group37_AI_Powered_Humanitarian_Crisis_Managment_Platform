using System;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

public class AssistanceRequestDto
{
    public Guid Id { get; set; }
    public Guid CrisisEventId { get; set; }
    public string RequesterName { get; set; } = string.Empty;
    public string ContactNumber { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string AssistanceType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // උදා: Pending, Approved
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public DateTime CreatedAt { get; set; }
}
