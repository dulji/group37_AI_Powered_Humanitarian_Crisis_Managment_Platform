namespace Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.DTOs;

public class UpdateFeedbackDto
{
    public int Rating { get; set; }

    public string Comment { get; set; } = string.Empty;
}
