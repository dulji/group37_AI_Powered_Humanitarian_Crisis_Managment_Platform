
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CitizenProfilesController : ControllerBase
{
    private readonly CitizenProfileService _service;

    public CitizenProfilesController(CitizenProfileService service)
    {
        _service = service;
    }

    [HttpGet("{userId:guid}")]
    public async Task<ActionResult<CitizenProfileDto>> GetByUserId(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var profile = await _service.GetByUserIdAsync(
            userId, cancellationToken);

        return Ok(profile);
    }

    [HttpPost]
    public async Task<ActionResult<CitizenProfileDto>> Create(
        [FromBody] CreateCitizenProfileDto dto,
        CancellationToken cancellationToken)
    {
        var profile = await _service.CreateAsync(
            dto, cancellationToken);

        return CreatedAtAction(
            nameof(GetByUserId),
            new { userId = profile.UserId },
            profile);
    }

    [HttpPut("{userId:guid}")]
    public async Task<ActionResult<CitizenProfileDto>> Update(
        Guid userId,
        [FromBody] UpdateCitizenProfileDto dto,
        CancellationToken cancellationToken)
    {
        var profile = await _service.UpdateAsync(
            userId, dto, cancellationToken);

        return Ok(profile);
    }
}
