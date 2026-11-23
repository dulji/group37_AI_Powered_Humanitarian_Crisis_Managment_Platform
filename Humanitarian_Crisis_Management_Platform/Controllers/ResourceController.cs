using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/resources")]
    public class ResourceController : ControllerBase
    {
        private readonly IResourceService _service;

        public ResourceController(IResourceService service)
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
            var resource = await _service.GetByIdAsync(id);

            if (resource == null)
                return NotFound(new { message = "Resource not found." });

            return Ok(resource);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateResourceDto dto)
        {
            var resource = await _service.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = resource.Id },
                resource);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, UpdateResourceDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);

            if (!updated)
                return NotFound(new { message = "Resource not found." });

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var deleted = await _service.DeleteAsync(id);

                if (!deleted)
                    return NotFound(new { message = "Resource not found." });

                return NoContent();
            }
            catch (Exception ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }
    }
}