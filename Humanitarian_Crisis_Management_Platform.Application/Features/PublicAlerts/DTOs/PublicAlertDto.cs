namespace Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.DTOs;

public class PublicAlertDto
{
    public Guid Id { get; set; }

    public Guid CrisisEventId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Message { get; set; } = string.Empty;

    public string Language { get; set; } = string.Empty;

    public string Severity { get; set; } = string.Empty;

    public Guid PublishedById { get; set; }

    public DateTime PublishedAt { get; set; }

    public DateTime? ExpiresAt { get; set; }
}