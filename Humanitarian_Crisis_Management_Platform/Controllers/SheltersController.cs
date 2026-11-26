using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SheltersController : ControllerBase
{
    private readonly IShelterService _shelterService;

    public SheltersController(IShelterService shelterService)
    {
        _shelterService = shelterService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAllShelters()
    {
        var shelters = await _shelterService.GetAllSheltersAsync();
        return Ok(shelters);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetShelterById(Guid id)
    {
        var shelter = await _shelterService.GetShelterByIdAsync(id);

        if (shelter == null)
            return NotFound();

        return Ok(shelter);
    }

    [HttpPost]
    [Authorize(Roles = "SuperAdmin,CrisisManager,ShelterManager")]
    public async Task<IActionResult> CreateShelter(CreateShelterDto dto)
    {
        var shelter = await _shelterService.CreateShelterAsync(dto);

        return CreatedAtAction(
            nameof(GetShelterById),
            new { id = shelter.Id },
            shelter);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,ShelterManager")]
    public async Task<IActionResult> UpdateShelter(
        Guid id, UpdateShelterDto dto)
    {
        var shelter = await _shelterService.UpdateShelterAsync(id, dto);

        if (shelter == null)
            return NotFound();

        return Ok(shelter);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<IActionResult> DeleteShelter(Guid id)
    {
        var deleted = await _shelterService.DeleteShelterAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
