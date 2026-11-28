using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ResourcesController : ControllerBase

    {
        private readonly IResourceService _resourceService;

        public ResourcesController(IResourceService resourceService)
        {
            _resourceService = resourceService;
        }

        // GET: api/Resources
        [HttpGet]
        public async Task<IActionResult> GetAllResources()
        {
            var resources = await _resourceService.GetAllResourcesAsync();
            return Ok(resources);
        }


        // GET: api/Resources/low-stock
        [HttpGet("low-stock")]
        public async Task<IActionResult> GetLowStockResources()
        {
            var resources = await _resourceService.GetLowStockResourcesAsync();

            return Ok(resources);
        }


        // GET: api/Resources/{id}/alternatives
        [HttpGet("{id:guid}/alternatives")]
        public async Task<IActionResult> GetAlternativeResources(Guid id)
        {
            var alternatives =
                await _resourceService.GetAlternativeResourcesAsync(id);

            return Ok(alternatives);
        }



        // GET: api/Resources/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetResourceById(Guid id)
        {
            var resource = await _resourceService.GetResourceByIdAsync(id);

            if (resource == null)
                return NotFound("Resource not found.");

            return Ok(resource);
        }

        // POST: api/Resources
        [HttpPost]
        [Authorize(Roles = "SuperAdmin,CrisisManager,LogisticsOfficer")]
        public async Task<IActionResult> CreateResource(
            [FromBody] CreateResourceDto dto)
        {
            var resource = await _resourceService.CreateResourceAsync(dto);

            return CreatedAtAction(
                nameof(GetResourceById),
                new { id = resource.Id },
                resource);
        }

        // PUT: api/Resources/{id}
        [HttpPut("{id:guid}")]
        [Authorize(Roles = "SuperAdmin,CrisisManager,LogisticsOfficer")]
        public async Task<IActionResult> UpdateResource(
            Guid id,
            [FromBody] UpdateResourceDto dto)
        {
            var resource = await _resourceService.UpdateResourceAsync(id, dto);

            if (resource == null)
                return NotFound("Resource not found.");

            return Ok(resource);
        }

        // DELETE: api/Resources/{id}
        [HttpDelete("{id:guid}")]
        [Authorize(Roles = "SuperAdmin,CrisisManager")]
        public async Task<IActionResult> DeleteResource(Guid id)
        {
            var deleted = await _resourceService.DeleteResourceAsync(id);

            if (!deleted)
                return NotFound("Resource not found.");

            return NoContent();
        }


        // POST: api/Resources/{id}/stock-in
        [HttpPost("{id:guid}/stock-in")]
        [Authorize(Roles = "SuperAdmin,CrisisManager,LogisticsOfficer")]
        public async Task<IActionResult> AddStock(
            Guid id,
            [FromBody] StockTransactionDto dto)
        {
            var resource = await _resourceService.AddStockAsync(
                id, dto.Quantity, dto.Notes);

            return Ok(resource);
        }

        // POST: api/Resources/{id}/dispatch
        [HttpPost("{id:guid}/dispatch")]
        [Authorize(Roles = "SuperAdmin,CrisisManager,LogisticsOfficer")]
        public async Task<IActionResult> DispatchStock(
            Guid id,
            [FromBody] StockTransactionDto dto)
        {
            var resource = await _resourceService.DispatchStockAsync(
                id, dto.Quantity, dto.Notes);

            return Ok(resource);
        }

        // GET: api/Resources/{id}/history
        [HttpGet("{id:guid}/history")]
        public async Task<IActionResult> GetInventoryHistory(Guid id)
        {
            var history = await _resourceService.GetInventoryHistoryAsync(id);
            return Ok(history);
        }


    }
}
