using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[Route("api/[controller]")]
[ApiController]
public class CrisisEventsController : ControllerBase
{
    private readonly ICrisisEventService _crisisEventService;

    public CrisisEventsController(ICrisisEventService crisisEventService)
    {
        _crisisEventService = crisisEventService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var events = await _crisisEventService.GetAllAsync(cancellationToken);
        return Ok(events);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var crisis = await _crisisEventService.GetByIdAsync(id, cancellationToken);
        if (crisis == null) return NotFound();
        return Ok(crisis);
    }

    [HttpPost]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<IActionResult> Create([FromBody] CreateCrisisEventDto dto, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var created = await _crisisEventService.CreateAsync(dto, userId, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateCrisisEventStatusDto dto, CancellationToken cancellationToken)
    {
        try
        {
            var userId = GetCurrentUserId();
            var updated = await _crisisEventService.UpdateStatusAsync(id, dto.Status, userId, cancellationToken);
            if (updated == null) return NotFound();
            return Ok(updated);
        }
        catch (BadRequestException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private Guid GetCurrentUserId()
    {
        var raw = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : Guid.Empty;
    }
}
