using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IVolunteerRepository
{
    // Volunteer
    Task AddAsync(Volunteer volunteer, CancellationToken ct = default);
    Task<Volunteer?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Volunteer?> GetByUserIdAsync(Guid userId, CancellationToken ct = default);
    Task<List<Volunteer>> GetAllAsync(string? status, CancellationToken ct = default);

    // Skills
    Task AddSkillAsync(VolunteerSkill skill, CancellationToken ct = default);
    Task<bool> SkillExistsAsync(Guid volunteerId, string skill, CancellationToken ct = default);
    Task<List<VolunteerSkill>> GetSkillsAsync(Guid volunteerId, CancellationToken ct = default);

    //Availability
    Task AddAvailabilityAsync(VolunteerAvailability availability, CancellationToken ct = default);
    Task<List<VolunteerAvailability>> GetAvailabilityAsync(Guid volunteerId, CancellationToken ct = default);

    //Tasks
    Task AddTaskAsync(VolunteerTask task, CancellationToken ct = default);
    Task<VolunteerTask?> GetTaskByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<VolunteerTask>> GetTasksAsync(Guid? volunteerId, string? status, CancellationToken ct = default);

    Task SaveChangesAsync(CancellationToken ct = default);
}
