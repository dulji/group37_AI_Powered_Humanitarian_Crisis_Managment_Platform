using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/inventory")]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _service;

        public InventoryController(IInventoryService service)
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
            var inventory = await _service.GetByIdAsync(id);

            if (inventory == null)
                return NotFound(new { message = "Inventory record not found." });

            return Ok(inventory);
        }

        [HttpGet("resource/{resourceId:int}")]
        public async Task<IActionResult> GetByResource(int resourceId)
        {
            return Ok(await _service.GetByResourceIdAsync(resourceId));
        }

        [HttpGet("location")]
        public async Task<IActionResult> GetByLocation(
            [FromQuery] string location)
        {
            if (string.IsNullOrWhiteSpace(location))
                return BadRequest(new { message = "Location is required." });

            return Ok(await _service.GetByLocationAsync(location));
        }

        [HttpGet("shortages")]
        public async Task<IActionResult> GetLowStock()
        {
            return Ok(await _service.GetLowStockAsync());
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateInventoryDto dto)
        {
            try
            {
                var inventory = await _service.CreateAsync(dto);

                if (inventory == null)
                    return NotFound(new { message = "Resource not found." });

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = inventory.Id },
                    inventory);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, UpdateInventoryDto dto)
        {
            try
            {
                var updated = await _service.UpdateAsync(id, dto);

                if (!updated)
                    return NotFound(new { message = "Inventory record not found." });

                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPost("{id:int}/replenish")]
        public async Task<IActionResult> Replenish(
            int id,
            ReplenishInventoryDto dto)
        {
            var replenished = await _service.ReplenishAsync(id, dto);

            if (!replenished)
                return NotFound(new { message = "Inventory record not found." });

            return Ok(new { message = "Stock replenished successfully." });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var deleted = await _service.DeleteAsync(id);

                if (!deleted)
                    return NotFound(new { message = "Inventory record not found." });

                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }
    }
}