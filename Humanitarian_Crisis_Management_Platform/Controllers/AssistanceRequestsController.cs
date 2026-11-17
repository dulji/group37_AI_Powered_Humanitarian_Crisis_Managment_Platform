using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AssistanceRequestsController : ControllerBase
{
    private readonly IAssistanceRequestService _assistanceRequestService;

    public AssistanceRequestsController(IAssistanceRequestService assistanceRequestService)
    {
        _assistanceRequestService = assistanceRequestService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssistanceRequestDto createDto, CancellationToken cancellationToken)
    {
        // මෙතැනට Service එක හරහා request එක save කරන logic එක ලියන්න පුළුවන්
        return Ok(new { Message = "Assistance request created successfully." });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var result = await _assistanceRequestService.GetRequestByIdAsync(id, cancellationToken);
        if (result == null)
        {
            return NotFound();
        }
        return Ok(result);
    }
}
