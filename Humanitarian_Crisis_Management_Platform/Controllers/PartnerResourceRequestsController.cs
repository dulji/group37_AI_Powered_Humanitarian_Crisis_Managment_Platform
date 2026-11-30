using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace Humanitarian_Crisis_Management_Platform.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PartnerResourceRequestsController : ControllerBase
    {
        private readonly IPartnerResourceRequestService _requestService;

        public PartnerResourceRequestsController(
            IPartnerResourceRequestService requestService)
        {
            _requestService = requestService;
        }

        // POST: api/PartnerResourceRequests
        [HttpPost]
        [Authorize(Roles = "SuperAdmin,CrisisManager,ShelterManager,FieldResponder")]
        public async Task<IActionResult> CreateRequest(
            [FromBody] CreatePartnerResourceRequestDto dto)
        {
            var result = await _requestService.CreateRequestAsync(dto);
            return CreatedAtAction(nameof(GetAllRequests), result);
        }

        // GET: api/PartnerResourceRequests
        [HttpGet]
        public async Task<IActionResult> GetAllRequests()
        {
            var requests = await _requestService.GetAllRequestsAsync();
            return Ok(requests);
        }

        // PUT: api/PartnerResourceRequests/{id}/review
        [HttpPut("{id:guid}/review")]
        [Authorize(Roles = "SuperAdmin,CrisisManager")]
        public async Task<IActionResult> ReviewRequest(
            Guid id,
            [FromBody] ReviewPartnerResourceRequestDto dto)
        {
            var result = await _requestService.ReviewRequestAsync(id, dto.Status);

            if (result == null)
                return NotFound(new { message = "Partner resource request not found." });

            return Ok(result);
        }

    }
}
