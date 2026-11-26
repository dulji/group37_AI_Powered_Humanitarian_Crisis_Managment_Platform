using Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FeedbacksController : ControllerBase
{
    private readonly FeedbackService _service;

    public FeedbacksController(FeedbackService service)
    {
        _service = service;
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<FeedbackDto>> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var feedback = await _service.GetByIdAsync(
            id, cancellationToken);

        return Ok(feedback);
    }

    [HttpGet("citizen/{citizenId:guid}")]
    public async Task<ActionResult<List<FeedbackDto>>> GetByCitizenId(
        Guid citizenId,
        CancellationToken cancellationToken)
    {
        var feedback = await _service.GetByCitizenIdAsync(
            citizenId, cancellationToken);

        return Ok(feedback);
    }

    [HttpPost]
    public async Task<ActionResult<FeedbackDto>> Create(
        [FromBody] CreateFeedbackDto dto,
        CancellationToken cancellationToken)
    {
        var feedback = await _service.CreateAsync(
            dto, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = feedback.Id },
            feedback);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<FeedbackDto>> Update(
        Guid id,
        [FromBody] UpdateFeedbackDto dto,
        CancellationToken cancellationToken)
    {
        var feedback = await _service.UpdateAsync(
            id, dto, cancellationToken);

        return Ok(feedback);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        await _service.DeleteAsync(id, cancellationToken);

        return NoContent();
    }
}
