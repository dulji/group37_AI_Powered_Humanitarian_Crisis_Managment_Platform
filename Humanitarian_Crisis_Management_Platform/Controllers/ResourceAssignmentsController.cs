
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ResourceAssignmentsController : ControllerBase
    {
        private readonly IResourceAssignmentService _assignmentService;

        public ResourceAssignmentsController(
            IResourceAssignmentService assignmentService)
        {
            _assignmentService = assignmentService;
        }

        // POST: api/ResourceAssignments/{resourceId}
        [HttpPost("{resourceId:guid}")]
        public async Task<IActionResult> AssignResource(
            Guid resourceId,
            [FromBody] CreateResourceAssignmentDto dto)
        {
            var assignment = await _assignmentService.AssignResourceAsync(
                resourceId,
                dto.RequestId,
                dto.Quantity);

            return Ok(assignment);
        }

        // GET: api/ResourceAssignments/request/{requestId}
        [HttpGet("request/{requestId:guid}")]
        public async Task<IActionResult> GetAssignmentsByRequest(
            Guid requestId)
        {
            var assignments =
                await _assignmentService.GetAssignmentsByRequestAsync(requestId);

            return Ok(assignments);
        }

        // DELETE: api/ResourceAssignments/{id}
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> CancelAssignment(Guid id)
        {
            var cancelled =
                await _assignmentService.CancelAssignmentAsync(id);

            if (!cancelled)
                return NotFound("Assignment not found or already cancelled.");

            return NoContent();
        }
    }
}
