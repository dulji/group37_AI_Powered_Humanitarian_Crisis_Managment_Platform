using System.ComponentModel.DataAnnotations;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Dtos;

public class RegisterVolunteerRequest
{
    [Required] public Guid UserId { get; set; }
    [Required, StringLength(200)] public string FullName { get; set; } = string.Empty;
    [Required, StringLength(30)] public string Phone { get; set; } = string.Empty;
    [Range(-90, 90)] public double Latitude { get; set; }
    [Range(-180, 180)] public double Longitude { get; set; }
}

public class UpdateVolunteerRequest
{
    [Required, StringLength(200)] public string FullName { get; set; } = string.Empty;
    [Required, StringLength(30)] public string Phone { get; set; } = string.Empty;
    [Range(-90, 90)] public double Latitude { get; set; }
    [Range(-180, 180)] public double Longitude { get; set; }
    [Required, StringLength(30)] public string Status { get; set; } = "Active";
}

public class AddSkillRequest
{
    [Required, StringLength(100)] public string Skill { get; set; } = string.Empty;
    [Required, StringLength(30)] public string Level { get; set; } = "Beginner";
}

public class AddAvailabilityRequest
{
    [Required] public DayOfWeek DayOfWeek { get; set; }
    [Required] public TimeOnly StartTime { get; set; }
    [Required] public TimeOnly EndTime { get; set; }
}

public class AssignTaskRequest
{
    [Required] public Guid VolunteerId { get; set; }
    [Required] public Guid RequestId { get; set; }
    [Required, StringLength(1000)] public string Description { get; set; } = string.Empty;
}

public record VolunteerResponse(
    Guid Id, Guid UserId, string FullName, string Phone,
    double Latitude, double Longitude, bool IsVerified, string Status, DateTime CreatedAt)
{
    public static VolunteerResponse From(Volunteer v) => new(
        v.Id, v.UserId, v.FullName, v.Phone, v.Latitude, v.Longitude,
        v.IsVerified, v.Status, v.CreatedAt);
}

public record SkillResponse(Guid Id, Guid VolunteerId, string Skill, string Level)
{
    public static SkillResponse From(VolunteerSkill s) => new(s.Id, s.VolunteerId, s.Skill, s.Level);
}

public record AvailabilityResponse(Guid Id, Guid VolunteerId, DayOfWeek DayOfWeek, TimeOnly StartTime, TimeOnly EndTime)
{
    public static AvailabilityResponse From(VolunteerAvailability a) =>
        new(a.Id, a.VolunteerId, a.DayOfWeek, a.StartTime, a.EndTime);
}

public record VolunteerTaskResponse(
    Guid Id, Guid VolunteerId, Guid RequestId, string Description,
    string Status, DateTime AssignedAt, DateTime? CompletedAt)
{
    public static VolunteerTaskResponse From(VolunteerTask t) => new(
        t.Id, t.VolunteerId, t.RequestId, t.Description, t.Status, t.AssignedAt, t.CompletedAt);
}
