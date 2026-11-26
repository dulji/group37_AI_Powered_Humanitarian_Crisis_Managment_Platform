namespace Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.DTOs;

public class FeedbackDto
{
    public Guid Id { get; set; }

    public Guid RequestId { get; set; }

    public Guid CitizenId { get; set; }

    public int Rating { get; set; }

    public string Comment { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; }
}
