using System;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class AssistanceRequestsController : ControllerBase
{
    private readonly IAssistanceRequestService _assistanceRequestService;

    public AssistanceRequestsController(IAssistanceRequestService assistanceRequestService)
    {
        _assistanceRequestService = assistanceRequestService;
    }

    [HttpGet]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder,ShelterManager")]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var results = await _assistanceRequestService.GetAllRequestsAsync(cancellationToken);
        return Ok(results);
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

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssistanceRequestDto createDto, CancellationToken cancellationToken)
    {
        var createdId = await _assistanceRequestService.CreateRequestAsync(createDto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = createdId }, new { Id = createdId, Message = "Assistance request created successfully." });
    }
}