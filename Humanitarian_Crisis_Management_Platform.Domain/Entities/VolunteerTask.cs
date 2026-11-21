using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class VolunteerTask : BaseEntity
{
    // References by Id only (Volunteer is mine, AssistanceRequest is Member 2's)
    public Guid VolunteerId { get; set; }
    public Guid RequestId { get; set; }

    public string Description { get; set; } = string.Empty;

    public string Status { get; set; } = "Assigned"; // Assigned / Accepted / Completed

    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}
