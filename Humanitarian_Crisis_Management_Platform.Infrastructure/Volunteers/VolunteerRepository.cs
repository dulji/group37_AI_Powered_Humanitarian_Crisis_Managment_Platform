using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Volunteers;

public class VolunteerRepository : IVolunteerRepository
{
    private readonly AppDbContext _db;

    public VolunteerRepository(AppDbContext db)
    {
        _db = db;
    }

    // ---- Volunteer ----
    public async Task AddAsync(Volunteer volunteer, CancellationToken ct = default)
    {
        await _db.Volunteers.AddAsync(volunteer, ct);
    }

    public Task<Volunteer?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return _db.Volunteers.FirstOrDefaultAsync(v => v.Id == id, ct);
    }

    public Task<Volunteer?> GetByUserIdAsync(Guid userId, CancellationToken ct = default)
    {
        return _db.Volunteers.FirstOrDefaultAsync(v => v.UserId == userId, ct);
    }

    public Task<List<Volunteer>> GetAllAsync(string? status, CancellationToken ct = default)
    {
        var query = _db.Volunteers.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(v => v.Status == status);
        }
        return query.OrderBy(v => v.FullName).ToListAsync(ct);
    }

    // ---- Skills ----
    public async Task AddSkillAsync(VolunteerSkill skill, CancellationToken ct = default)
    {
        await _db.VolunteerSkills.AddAsync(skill, ct);
    }

    public Task<bool> SkillExistsAsync(Guid volunteerId, string skill, CancellationToken ct = default)
    {
        return _db.VolunteerSkills.AnyAsync(s => s.VolunteerId == volunteerId && s.Skill == skill, ct);
    }

    public Task<List<VolunteerSkill>> GetSkillsAsync(Guid volunteerId, CancellationToken ct = default)
    {
        return _db.VolunteerSkills
            .AsNoTracking()
            .Where(s => s.VolunteerId == volunteerId)
            .OrderBy(s => s.Skill)
            .ToListAsync(ct);
    }

    // ---- Availability ----
    public async Task AddAvailabilityAsync(VolunteerAvailability availability, CancellationToken ct = default)
    {
        await _db.VolunteerAvailabilities.AddAsync(availability, ct);
    }

    public Task<List<VolunteerAvailability>> GetAvailabilityAsync(Guid volunteerId, CancellationToken ct = default)
    {
        return _db.VolunteerAvailabilities
            .AsNoTracking()
            .Where(a => a.VolunteerId == volunteerId)
            .OrderBy(a => a.DayOfWeek)
            .ThenBy(a => a.StartTime)
            .ToListAsync(ct);
    }

    // ---- Tasks ----
    public async Task AddTaskAsync(VolunteerTask task, CancellationToken ct = default)
    {
        await _db.VolunteerTasks.AddAsync(task, ct);
    }

    public Task<VolunteerTask?> GetTaskByIdAsync(Guid id, CancellationToken ct = default)
    {
        return _db.VolunteerTasks.FirstOrDefaultAsync(t => t.Id == id, ct);
    }

    public Task<List<VolunteerTask>> GetTasksAsync(Guid? volunteerId, string? status, CancellationToken ct = default)
    {
        var query = _db.VolunteerTasks.AsNoTracking().AsQueryable();
        if (volunteerId.HasValue)
        {
            query = query.Where(t => t.VolunteerId == volunteerId.Value);
        }
        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(t => t.Status == status);
        }
        return query.OrderByDescending(t => t.AssignedAt).ToListAsync(ct);
    }

    public Task SaveChangesAsync(CancellationToken ct = default)
    {
        return _db.SaveChangesAsync(ct);
    }
}
