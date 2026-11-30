using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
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

    [HttpGet("mine")]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        var callerId = GetCurrentUserId();
        if (callerId == Guid.Empty) return Unauthorized();

        var results = await _assistanceRequestService.GetRequestsByCitizenAsync(callerId, cancellationToken);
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

        // Prevent IDOR: non-staff callers may only access their own assistance requests
        if (!IsOperationsStaff() && result.CitizenId != GetCurrentUserId())
        {
            return Forbid();
        }

        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssistanceRequestDto createDto, CancellationToken cancellationToken)
    {
        var callerId = GetCurrentUserId();
        if (callerId != Guid.Empty && (!IsOperationsStaff() || createDto.CitizenId == Guid.Empty))
        {
            createDto.CitizenId = callerId;
        }

        var createdId = await _assistanceRequestService.CreateRequestAsync(createDto, cancellationToken);
        var created = await _assistanceRequestService.GetRequestByIdAsync(createdId, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = createdId }, new
        {
            Id = createdId,
            Message = "Assistance request created successfully.",
            Request = created
        });
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateRequestStatusDto dto, CancellationToken cancellationToken)
    {
        try
        {
            var updated = await _assistanceRequestService.UpdateStatusAsync(id, dto.Status, GetCurrentUserId(), dto.Note, cancellationToken);
            if (updated == null) return NotFound();
            return Ok(updated);
        }
        catch (BadRequestException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id:guid}/history")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder,ShelterManager")]
    public async Task<IActionResult> GetHistory(Guid id, CancellationToken cancellationToken)
    {
        var history = await _assistanceRequestService.GetHistoryAsync(id, cancellationToken);
        return Ok(history);
    }

    [HttpGet("{id:guid}/recommendations")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder")]
    public async Task<IActionResult> GetRecommendations(Guid id, CancellationToken cancellationToken)
    {
        var recommendations = await _assistanceRequestService.GetRecommendationsAsync(id, cancellationToken);
        return Ok(recommendations);
    }

    [HttpPost("recommendations/{recommendationId:guid}/decisions")]
    [Authorize(Roles = "SuperAdmin,CrisisManager,FieldResponder")]
    public async Task<IActionResult> RecordHumanDecision(
        Guid recommendationId,
        [FromBody] RecordHumanDecisionDto dto,
        CancellationToken cancellationToken)
    {
        try
        {
            var decision = await _assistanceRequestService.RecordHumanDecisionAsync(recommendationId, dto, GetCurrentUserId(), cancellationToken);
            if (decision == null) return NotFound(new { message = "AI recommendation not found." });
            return Ok(decision);
        }
        catch (BadRequestException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private Guid GetCurrentUserId()
    {
        var raw = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : Guid.Empty;
    }

    private bool IsOperationsStaff()
    {
        return User.IsInRole("SuperAdmin")
            || User.IsInRole("CrisisManager")
            || User.IsInRole("FieldResponder")
            || User.IsInRole("ShelterManager");
    }
}
