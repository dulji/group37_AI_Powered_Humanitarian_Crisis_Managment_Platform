
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AllocationsController : ControllerBase
    {
        private readonly IAllocationService _allocationService;

        public AllocationsController(IAllocationService allocationService)
        {
            _allocationService = allocationService;
        }

        // POST: api/Allocations
        [HttpPost]
        public async Task<IActionResult> AllocateShelter(
            [FromBody] CreateShelterAllocationDto dto)
        {
            var allocation = await _allocationService.AllocateShelterAsync(
                dto.RequestId,
                dto.PeopleCount,
                dto.RequiresAccessibility);

            return Ok(allocation);
        }

        // GET: api/Allocations/request/{requestId}
        [HttpGet("request/{requestId:guid}")]
        public async Task<IActionResult> GetAllocationsByRequest(Guid requestId)
        {
            var allocations =
                await _allocationService.GetAllocationsByRequestAsync(requestId);

            return Ok(allocations);
        }

        // DELETE: api/Allocations/{id}
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> CancelAllocation(Guid id)
        {
            var cancelled =
                await _allocationService.CancelAllocationAsync(id);

            if (!cancelled)
                return NotFound("Allocation not found or already cancelled.");

            return NoContent();
        }
    }
}
