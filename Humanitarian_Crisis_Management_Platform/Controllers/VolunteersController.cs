using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Volunteers;
using Humanitarian_Crisis_Management_Platform.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api")]
[Authorize]
public class VolunteersController : ControllerBase
{
    private readonly IVolunteerService _service;

    public VolunteersController(IVolunteerService service)
    {
        _service = service;
    }

    [HttpPost("volunteers")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<VolunteerResponse>> Register(RegisterVolunteerRequest request, CancellationToken ct)
    {
        var v = await _service.RegisterAsync(
            new RegisterVolunteerInput(request.UserId, request.FullName, request.Phone, request.Latitude, request.Longitude), ct);
        return CreatedAtAction(nameof(GetById), new { id = v.Id }, VolunteerResponse.From(v));
    }

    [HttpGet("volunteers")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder")]
    public async Task<ActionResult<List<VolunteerResponse>>> GetAll([FromQuery] string? status, CancellationToken ct)
    {
        var list = await _service.GetAllAsync(status, ct);
        return Ok(list.Select(VolunteerResponse.From).ToList());
    }

    [HttpGet("volunteers/{id:guid}")]
    public async Task<ActionResult<VolunteerResponse>> GetById(Guid id, CancellationToken ct)
    {
        return Ok(VolunteerResponse.From(await _service.GetByIdAsync(id, ct)));
    }

    [HttpPut("volunteers/{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<VolunteerResponse>> Update(Guid id, UpdateVolunteerRequest request, CancellationToken ct)
    {
        var v = await _service.UpdateAsync(id,
            new UpdateVolunteerInput(request.FullName, request.Phone, request.Latitude, request.Longitude, request.Status), ct);
        return Ok(VolunteerResponse.From(v));
    }

    [HttpPut("volunteers/{id:guid}/verify")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<VolunteerResponse>> Verify(Guid id, CancellationToken ct)
    {
        return Ok(VolunteerResponse.From(await _service.VerifyAsync(id, ct)));
    }

    [HttpPost("volunteers/{id:guid}/skills")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<SkillResponse>> AddSkill(Guid id, AddSkillRequest request, CancellationToken ct)
    {
        var s = await _service.AddSkillAsync(id, new AddSkillInput(request.Skill, request.Level), ct);
        return StatusCode(StatusCodes.Status201Created, SkillResponse.From(s));
    }

    [HttpGet("volunteers/{id:guid}/skills")]
    public async Task<ActionResult<List<SkillResponse>>> GetSkills(Guid id, CancellationToken ct)
    {
        var list = await _service.GetSkillsAsync(id, ct);
        return Ok(list.Select(SkillResponse.From).ToList());
    }

    [HttpPost("volunteers/{id:guid}/availability")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<AvailabilityResponse>> AddAvailability(Guid id, AddAvailabilityRequest request, CancellationToken ct)
    {
        var a = await _service.AddAvailabilityAsync(id,
            new AddAvailabilityInput(request.DayOfWeek, request.StartTime, request.EndTime), ct);
        return StatusCode(StatusCodes.Status201Created, AvailabilityResponse.From(a));
    }

    [HttpGet("volunteers/{id:guid}/availability")]
    public async Task<ActionResult<List<AvailabilityResponse>>> GetAvailability(Guid id, CancellationToken ct)
    {
        var list = await _service.GetAvailabilityAsync(id, ct);
        return Ok(list.Select(AvailabilityResponse.From).ToList());
    }

    [HttpPost("volunteer-tasks")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder")]
    public async Task<ActionResult<VolunteerTaskResponse>> AssignTask(AssignTaskRequest request, CancellationToken ct)
    {
        var t = await _service.AssignTaskAsync(
            new AssignTaskInput(request.VolunteerId, request.RequestId, request.Description), ct);
        return StatusCode(StatusCodes.Status201Created, VolunteerTaskResponse.From(t));
    }

    [HttpGet("volunteer-tasks")]
    public async Task<ActionResult<List<VolunteerTaskResponse>>> GetTasks(
        [FromQuery] Guid? volunteerId, [FromQuery] string? status, CancellationToken ct)
    {
        var list = await _service.GetTasksAsync(volunteerId, status, ct);
        return Ok(list.Select(VolunteerTaskResponse.From).ToList());
    }

    [HttpPut("volunteer-tasks/{id:guid}/accept")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<VolunteerTaskResponse>> Accept(Guid id, CancellationToken ct)
    {
        return Ok(VolunteerTaskResponse.From(await _service.AcceptTaskAsync(id, ct)));
    }

    [HttpPut("volunteer-tasks/{id:guid}/complete")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,Volunteer")]
    public async Task<ActionResult<VolunteerTaskResponse>> Complete(Guid id, CancellationToken ct)
    {
        return Ok(VolunteerTaskResponse.From(await _service.CompleteTaskAsync(id, ct)));
    }
}
