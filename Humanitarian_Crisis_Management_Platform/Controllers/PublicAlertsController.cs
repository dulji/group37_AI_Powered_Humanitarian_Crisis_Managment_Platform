
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PublicAlertsController : ControllerBase
{
    private readonly PublicAlertService _service;

    public PublicAlertsController(PublicAlertService service)
    {
        _service = service;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<PublicAlertDto>>> GetAll(
        CancellationToken cancellationToken)
    {
        var alerts = await _service.GetAllAsync(cancellationToken);
        return Ok(alerts);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<ActionResult<PublicAlertDto>> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var alert = await _service.GetByIdAsync(id, cancellationToken);
        return Ok(alert);
    }

    [HttpPost]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<PublicAlertDto>> Create(
        [FromBody] CreatePublicAlertDto dto,
        CancellationToken cancellationToken)
    {
        var alert = await _service.CreateAsync(dto, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = alert.Id },
            alert);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<PublicAlertDto>> Update(
        Guid id,
        [FromBody] UpdatePublicAlertDto dto,
        CancellationToken cancellationToken)
    {
        var alert = await _service.UpdateAsync(id, dto, cancellationToken);
        return Ok(alert);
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
