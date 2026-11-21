using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Volunteers;

public class VolunteerService : IVolunteerService
{
    private static readonly string[] AllowedStatuses = { "Active", "Inactive", "Suspended" };
    private static readonly string[] AllowedLevels = { "Beginner", "Intermediate", "Expert" };

    private readonly IVolunteerRepository _repo;

    public VolunteerService(IVolunteerRepository repo)
    {
        _repo = repo;
    }

    public async Task<Volunteer> RegisterAsync(RegisterVolunteerInput input, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(input.FullName))
            throw new BadRequestException("Full name is required.");
        if (string.IsNullOrWhiteSpace(input.Phone))
            throw new BadRequestException("Phone is required.");
        ValidateCoordinates(input.Latitude, input.Longitude);

        // One volunteer profile per user
        if (await _repo.GetByUserIdAsync(input.UserId, ct) is not null)
            throw new BadRequestException("A volunteer profile already exists for this user.");

        var volunteer = new Volunteer
        {
            UserId = input.UserId,
            FullName = input.FullName.Trim(),
            Phone = input.Phone.Trim(),
            Latitude = input.Latitude,
            Longitude = input.Longitude,
            IsVerified = false,
            Status = "Active"
        };

        await _repo.AddAsync(volunteer, ct);
        await _repo.SaveChangesAsync(ct);
        return volunteer;
    }

    public async Task<Volunteer> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await _repo.GetByIdAsync(id, ct)
            ?? throw new NotFoundException(nameof(Volunteer), id);
    }

    public Task<List<Volunteer>> GetAllAsync(string? status, CancellationToken ct = default)
    {
        return _repo.GetAllAsync(status, ct);
    }

    public async Task<Volunteer> UpdateAsync(Guid id, UpdateVolunteerInput input, CancellationToken ct = default)
    {
        var volunteer = await GetByIdAsync(id, ct);

        if (string.IsNullOrWhiteSpace(input.FullName))
            throw new BadRequestException("Full name is required.");
        if (string.IsNullOrWhiteSpace(input.Phone))
            throw new BadRequestException("Phone is required.");
        if (!AllowedStatuses.Contains(input.Status))
            throw new BadRequestException("Status must be Active, Inactive or Suspended.");
        ValidateCoordinates(input.Latitude, input.Longitude);

        volunteer.FullName = input.FullName.Trim();
        volunteer.Phone = input.Phone.Trim();
        volunteer.Latitude = input.Latitude;
        volunteer.Longitude = input.Longitude;
        volunteer.Status = input.Status;
        volunteer.UpdatedAt = DateTime.UtcNow;

        await _repo.SaveChangesAsync(ct);
        return volunteer;
    }

    public async Task<Volunteer> VerifyAsync(Guid id, CancellationToken ct = default)
    {
        var volunteer = await GetByIdAsync(id, ct);
        volunteer.IsVerified = true;
        volunteer.UpdatedAt = DateTime.UtcNow;
        await _repo.SaveChangesAsync(ct);
        return volunteer;
    }

    public async Task<VolunteerSkill> AddSkillAsync(Guid volunteerId, AddSkillInput input, CancellationToken ct = default)
    {
        await GetByIdAsync(volunteerId, ct);

        if (string.IsNullOrWhiteSpace(input.Skill))
            throw new BadRequestException("Skill is required.");
        if (!AllowedLevels.Contains(input.Level))
            throw new BadRequestException("Level must be Beginner, Intermediate or Expert.");

        var skillName = input.Skill.Trim();
        if (await _repo.SkillExistsAsync(volunteerId, skillName, ct))
            throw new BadRequestException("This volunteer already has that skill.");

        var skill = new VolunteerSkill
        {
            VolunteerId = volunteerId,
            Skill = skillName,
            Level = input.Level
        };

        await _repo.AddSkillAsync(skill, ct);
        await _repo.SaveChangesAsync(ct);
        return skill;
    }

    public async Task<List<VolunteerSkill>> GetSkillsAsync(Guid volunteerId, CancellationToken ct = default)
    {
        await GetByIdAsync(volunteerId, ct);
        return await _repo.GetSkillsAsync(volunteerId, ct);
    }

    public async Task<VolunteerAvailability> AddAvailabilityAsync(Guid volunteerId, AddAvailabilityInput input, CancellationToken ct = default)
    {
        await GetByIdAsync(volunteerId, ct);

        if (input.StartTime >= input.EndTime)
            throw new BadRequestException("Start time must be before end time.");

        var availability = new VolunteerAvailability
        {
            VolunteerId = volunteerId,
            DayOfWeek = input.DayOfWeek,
            StartTime = input.StartTime,
            EndTime = input.EndTime
        };

        await _repo.AddAvailabilityAsync(availability, ct);
        await _repo.SaveChangesAsync(ct);
        return availability;
    }

    public async Task<List<VolunteerAvailability>> GetAvailabilityAsync(Guid volunteerId, CancellationToken ct = default)
    {
        await GetByIdAsync(volunteerId, ct);
        return await _repo.GetAvailabilityAsync(volunteerId, ct);
    }

    public async Task<VolunteerTask> AssignTaskAsync(AssignTaskInput input, CancellationToken ct = default)
    {
        var volunteer = await GetByIdAsync(input.VolunteerId, ct);

        if (!volunteer.IsVerified)
            throw new BadRequestException("Only verified volunteers can be assigned tasks.");
        if (volunteer.Status != "Active")
            throw new BadRequestException("Only active volunteers can be assigned tasks.");
        if (input.RequestId == Guid.Empty)
            throw new BadRequestException("A request id is required.");
        if (string.IsNullOrWhiteSpace(input.Description))
            throw new BadRequestException("Task description is required.");

        var task = new VolunteerTask
        {
            VolunteerId = input.VolunteerId,
            RequestId = input.RequestId,
            Description = input.Description.Trim(),
            Status = "Assigned",
            AssignedAt = DateTime.UtcNow
        };

        await _repo.AddTaskAsync(task, ct);
        await _repo.SaveChangesAsync(ct);
        return task;
    }

    public async Task<VolunteerTask> AcceptTaskAsync(Guid taskId, CancellationToken ct = default)
    {
        var task = await GetTaskAsync(taskId, ct);

        if (task.Status != "Assigned")
            throw new BadRequestException("Only an assigned task can be accepted.");

        task.Status = "Accepted";
        task.UpdatedAt = DateTime.UtcNow;
        await _repo.SaveChangesAsync(ct);
        return task;
    }

    public async Task<VolunteerTask> CompleteTaskAsync(Guid taskId, CancellationToken ct = default)
    {
        var task = await GetTaskAsync(taskId, ct);

        if (task.Status != "Accepted")
            throw new BadRequestException("Only an accepted task can be completed.");

        task.Status = "Completed";
        task.CompletedAt = DateTime.UtcNow;
        task.UpdatedAt = DateTime.UtcNow;
        await _repo.SaveChangesAsync(ct);
        return task;
    }

    public Task<List<VolunteerTask>> GetTasksAsync(Guid? volunteerId, string? status, CancellationToken ct = default)
    {
        return _repo.GetTasksAsync(volunteerId, status, ct);
    }

    private async Task<VolunteerTask> GetTaskAsync(Guid taskId, CancellationToken ct)
    {
        return await _repo.GetTaskByIdAsync(taskId, ct)
            ?? throw new NotFoundException(nameof(VolunteerTask), taskId);
    }

    private static void ValidateCoordinates(double latitude, double longitude)
    {
        if (latitude is < -90 or > 90)
            throw new BadRequestException("Latitude must be between -90 and 90.");
        if (longitude is < -180 or > 180)
            throw new BadRequestException("Longitude must be between -180 and 180.");
    }
}
