using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/assignments")]
    public class ResourceAssignmentController : ControllerBase
    {
        private readonly IResourceAssignmentService _service;

        public ResourceAssignmentController(
            IResourceAssignmentService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var assignment = await _service.GetByIdAsync(id);

            if (assignment == null)
                return NotFound(new { message = "Assignment not found." });

            return Ok(assignment);
        }

        [HttpGet("inventory/{inventoryRecordId:int}")]
        public async Task<IActionResult> GetByInventory(int inventoryRecordId)
        {
            return Ok(await _service.GetByInventoryRecordIdAsync(
                inventoryRecordId));
        }

        [HttpGet("status/{status}")]
        public async Task<IActionResult> GetByStatus(string status)
        {
            return Ok(await _service.GetByStatusAsync(status));
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateAssignmentDto dto)
        {
            try
            {
                var assignment = await _service.CreateAsync(dto);

                if (assignment == null)
                    return NotFound(new { message = "Inventory record not found." });

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = assignment.Id },
                    assignment);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}/dispatch")]
        public async Task<IActionResult> Dispatch(int id)
        {
            try
            {
                var dispatched = await _service.DispatchAsync(id);

                if (!dispatched)
                    return NotFound(new { message = "Assignment not found." });

                return Ok(new { message = "Resources dispatched successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}/deliver")]
        public async Task<IActionResult> Deliver(int id)
        {
            try
            {
                var delivered = await _service.DeliverAsync(id);

                if (!delivered)
                    return NotFound(new { message = "Assignment not found." });

                return Ok(new { message = "Resources delivered successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}/cancel")]
        public async Task<IActionResult> Cancel(int id)
        {
            try
            {
                var cancelled = await _service.CancelAsync(id);

                if (!cancelled)
                    return NotFound(new { message = "Assignment not found." });

                return Ok(new { message = "Assignment cancelled successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }
    }
}