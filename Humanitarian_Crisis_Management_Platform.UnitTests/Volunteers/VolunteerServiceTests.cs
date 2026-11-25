using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Volunteers;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Volunteers;

// Fake repository: keeps data in memory instead of SQL Server
public class FakeVolunteerRepository : IVolunteerRepository
{
    public List<Volunteer> Volunteers { get; } = new();
    public List<VolunteerSkill> Skills { get; } = new();
    public List<VolunteerAvailability> Availabilities { get; } = new();
    public List<VolunteerTask> Tasks { get; } = new();

    public Task AddAsync(Volunteer volunteer, CancellationToken ct = default)
    {
        if (volunteer.Id == Guid.Empty) volunteer.Id = Guid.NewGuid();
        Volunteers.Add(volunteer);
        return Task.CompletedTask;
    }

    public Task<Volunteer?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => Task.FromResult(Volunteers.FirstOrDefault(v => v.Id == id));

    public Task<Volunteer?> GetByUserIdAsync(Guid userId, CancellationToken ct = default)
        => Task.FromResult(Volunteers.FirstOrDefault(v => v.UserId == userId));

    public Task<List<Volunteer>> GetAllAsync(string? status, CancellationToken ct = default)
        => Task.FromResult(Volunteers.Where(v => status == null || v.Status == status).ToList());

    public Task AddSkillAsync(VolunteerSkill skill, CancellationToken ct = default)
    {
        if (skill.Id == Guid.Empty) skill.Id = Guid.NewGuid();
        Skills.Add(skill);
        return Task.CompletedTask;
    }

    public Task<bool> SkillExistsAsync(Guid volunteerId, string skill, CancellationToken ct = default)
        => Task.FromResult(Skills.Any(s => s.VolunteerId == volunteerId &&
            string.Equals(s.Skill, skill, StringComparison.OrdinalIgnoreCase)));

    public Task<List<VolunteerSkill>> GetSkillsAsync(Guid volunteerId, CancellationToken ct = default)
        => Task.FromResult(Skills.Where(s => s.VolunteerId == volunteerId).ToList());

    public Task AddAvailabilityAsync(VolunteerAvailability availability, CancellationToken ct = default)
    {
        Availabilities.Add(availability);
        return Task.CompletedTask;
    }

    public Task<List<VolunteerAvailability>> GetAvailabilityAsync(Guid volunteerId, CancellationToken ct = default)
        => Task.FromResult(Availabilities.Where(a => a.VolunteerId == volunteerId).ToList());

    public Task AddTaskAsync(VolunteerTask task, CancellationToken ct = default)
    {
        if (task.Id == Guid.Empty) task.Id = Guid.NewGuid();
        Tasks.Add(task);
        return Task.CompletedTask;
    }

    public Task<VolunteerTask?> GetTaskByIdAsync(Guid id, CancellationToken ct = default)
        => Task.FromResult(Tasks.FirstOrDefault(t => t.Id == id));

    public Task<List<VolunteerTask>> GetTasksAsync(Guid? volunteerId, string? status, CancellationToken ct = default)
        => Task.FromResult(Tasks.Where(t => (volunteerId == null || t.VolunteerId == volunteerId) &&
                                            (status == null || t.Status == status)).ToList());

    public Task SaveChangesAsync(CancellationToken ct = default) => Task.CompletedTask;
}

public class VolunteerServiceTests
{
    private readonly FakeVolunteerRepository _repo = new();
    private readonly VolunteerService _service;

    public VolunteerServiceTests()
    {
        _service = new VolunteerService(_repo);
    }

    private static RegisterVolunteerInput ValidInput(Guid? userId = null) =>
        new(userId ?? Guid.NewGuid(), "Test Volunteer", "0771234567", 7.2, 79.8);

    private async Task<Volunteer> CreateVolunteer(bool verified)
    {
        var v = await _service.RegisterAsync(ValidInput());
        if (verified) await _service.VerifyAsync(v.Id);
        return v;
    }

    [Fact]
    public async Task RegisterAsync_ValidInput_CreatesUnverifiedActiveVolunteer()
    {
        var v = await _service.RegisterAsync(ValidInput());

        v.IsVerified.Should().BeFalse();
        v.Status.Should().Be("Active");
        _repo.Volunteers.Should().HaveCount(1);
    }

    [Fact]
    public async Task RegisterAsync_DuplicateUser_ThrowsBadRequest()
    {
        var userId = Guid.NewGuid();
        await _service.RegisterAsync(ValidInput(userId));

        Func<Task> act = () => _service.RegisterAsync(ValidInput(userId));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task RegisterAsync_EmptyName_ThrowsBadRequest()
    {
        var input = new RegisterVolunteerInput(Guid.NewGuid(), " ", "0771234567", 7.2, 79.8);

        Func<Task> act = () => _service.RegisterAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task RegisterAsync_InvalidLatitude_ThrowsBadRequest()
    {
        var input = new RegisterVolunteerInput(Guid.NewGuid(), "Test", "0771234567", 120, 79.8);

        Func<Task> act = () => _service.RegisterAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task GetByIdAsync_UnknownId_ThrowsNotFound()
    {
        Func<Task> act = () => _service.GetByIdAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task UpdateAsync_InvalidStatus_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(false);
        var input = new UpdateVolunteerInput("Test", "0771234567", 7.2, 79.8, "Retired");

        Func<Task> act = () => _service.UpdateAsync(v.Id, input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task VerifyAsync_SetsIsVerifiedTrue()
    {
        var v = await CreateVolunteer(false);

        var result = await _service.VerifyAsync(v.Id);

        result.IsVerified.Should().BeTrue();
    }

    [Fact]
    public async Task AddSkillAsync_ValidSkill_IsSaved()
    {
        var v = await CreateVolunteer(false);

        var skill = await _service.AddSkillAsync(v.Id, new AddSkillInput("Medical", "Expert"));

        skill.Skill.Should().Be("Medical");
        _repo.Skills.Should().HaveCount(1);
    }

    [Fact]
    public async Task AddSkillAsync_DuplicateSkill_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(false);
        await _service.AddSkillAsync(v.Id, new AddSkillInput("Driving", "Beginner"));

        Func<Task> act = () => _service.AddSkillAsync(v.Id, new AddSkillInput("Driving", "Expert"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task AddSkillAsync_InvalidLevel_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(false);

        Func<Task> act = () => _service.AddSkillAsync(v.Id, new AddSkillInput("Driving", "Master"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task AssignTaskAsync_UnverifiedVolunteer_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(false);

        Func<Task> act = () => _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), "Deliver food"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task AssignTaskAsync_VerifiedVolunteer_CreatesAssignedTask()
    {
        var v = await CreateVolunteer(true);

        var task = await _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), "Deliver food"));

        task.Status.Should().Be("Assigned");
        task.VolunteerId.Should().Be(v.Id);
    }

    [Fact]
    public async Task AssignTaskAsync_EmptyDescription_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(true);

        Func<Task> act = () => _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), ""));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task TaskLifecycle_AssignedToAcceptedToCompleted_Succeeds()
    {
        var v = await CreateVolunteer(true);
        var task = await _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), "Deliver food"));

        await _service.AcceptTaskAsync(task.Id);
        task.Status.Should().Be("Accepted");

        var completed = await _service.CompleteTaskAsync(task.Id);
        completed.Status.Should().Be("Completed");
        completed.CompletedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task CompleteTaskAsync_NotAccepted_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(true);
        var task = await _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), "Deliver food"));

        Func<Task> act = () => _service.CompleteTaskAsync(task.Id);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task AcceptTaskAsync_AlreadyAccepted_ThrowsBadRequest()
    {
        var v = await CreateVolunteer(true);
        var task = await _service.AssignTaskAsync(new AssignTaskInput(v.Id, Guid.NewGuid(), "Deliver food"));
        await _service.AcceptTaskAsync(task.Id);

        Func<Task> act = () => _service.AcceptTaskAsync(task.Id);

        await act.Should().ThrowAsync<BadRequestException>();
    }
}
