namespace Humanitarian_Crisis_Management_Platform.Application.Volunteers;

public record RegisterVolunteerInput(
    Guid UserId, string FullName, string Phone, double Latitude, double Longitude);

public record UpdateVolunteerInput(
    string FullName, string Phone, double Latitude, double Longitude, string Status);

public record AddSkillInput(string Skill, string Level);

public record AddAvailabilityInput(DayOfWeek DayOfWeek, TimeOnly StartTime, TimeOnly EndTime);

public record AssignTaskInput(Guid VolunteerId, Guid RequestId, string Description);
