using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class VolunteerSkill : BaseEntity
{
    // Reference to Volunteer by Id only
    public Guid VolunteerId { get; set; }

    public string Skill { get; set; } = string.Empty; // Medical / Driving / Language
    public string Level { get; set; } = "Beginner";   // Beginner / Intermediate / Expert
}
