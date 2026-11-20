using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SheltersController : ControllerBase
{
    private readonly IShelterService _shelterService;

    public SheltersController(IShelterService shelterService)
    {
        _shelterService = shelterService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllShelters()
    {
        var shelters = await _shelterService.GetAllSheltersAsync();
        return Ok(shelters);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetShelterById(Guid id)
    {
        var shelter = await _shelterService.GetShelterByIdAsync(id);

        if (shelter == null)
            return NotFound();

        return Ok(shelter);
    }

    [HttpPost]
    public async Task<IActionResult> CreateShelter(CreateShelterDto dto)
    {
        var shelter = await _shelterService.CreateShelterAsync(dto);

        return CreatedAtAction(
            nameof(GetShelterById),
            new { id = shelter.Id },
            shelter);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateShelter(
        Guid id, UpdateShelterDto dto)
    {
        var shelter = await _shelterService.UpdateShelterAsync(id, dto);

        if (shelter == null)
            return NotFound();

        return Ok(shelter);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteShelter(Guid id)
    {
        var deleted = await _shelterService.DeleteShelterAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
