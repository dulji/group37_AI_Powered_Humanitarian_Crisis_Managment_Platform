using Humanitarian_Crisis_Management_Platform.Application.Volunteers;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IVolunteerService
{
    Task<Volunteer> RegisterAsync(RegisterVolunteerInput input, CancellationToken ct = default);
    Task<Volunteer> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<Volunteer>> GetAllAsync(string? status, CancellationToken ct = default);
    Task<Volunteer> UpdateAsync(Guid id, UpdateVolunteerInput input, CancellationToken ct = default);
    Task<Volunteer> VerifyAsync(Guid id, CancellationToken ct = default);

    Task<VolunteerSkill> AddSkillAsync(Guid volunteerId, AddSkillInput input, CancellationToken ct = default);
    Task<List<VolunteerSkill>> GetSkillsAsync(Guid volunteerId, CancellationToken ct = default);

    Task<VolunteerAvailability> AddAvailabilityAsync(Guid volunteerId, AddAvailabilityInput input, CancellationToken ct = default);
    Task<List<VolunteerAvailability>> GetAvailabilityAsync(Guid volunteerId, CancellationToken ct = default);

    Task<VolunteerTask> AssignTaskAsync(AssignTaskInput input, CancellationToken ct = default);
    Task<VolunteerTask> AcceptTaskAsync(Guid taskId, CancellationToken ct = default);
    Task<VolunteerTask> CompleteTaskAsync(Guid taskId, CancellationToken ct = default);
    Task<List<VolunteerTask>> GetTasksAsync(Guid? volunteerId, string? status, CancellationToken ct = default);
}
