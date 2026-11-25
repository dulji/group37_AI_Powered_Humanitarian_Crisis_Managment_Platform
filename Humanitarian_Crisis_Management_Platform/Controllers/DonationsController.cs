using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Donations;
using Humanitarian_Crisis_Management_Platform.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Humanitarian_Crisis_Management_Platform.Controllers;

[ApiController]
[Route("api")]
[Authorize]
public class DonationsController : ControllerBase
{
    private readonly IDonorService _service;

    public DonationsController(IDonorService service)
    {
        _service = service;
    }

    // ---- Donors ----
    [HttpPost("donors")]
    public async Task<ActionResult<DonorResponse>> RegisterDonor(RegisterDonorRequest request, CancellationToken ct)
    {
        var d = await _service.RegisterDonorAsync(
            new RegisterDonorInput(request.UserId, request.Name, request.Type, request.Email), ct);
        return CreatedAtAction(nameof(GetDonor), new { id = d.Id }, DonorResponse.From(d));
    }

    [HttpGet("donors")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<List<DonorResponse>>> GetDonors(CancellationToken ct)
    {
        var list = await _service.GetDonorsAsync(ct);
        return Ok(list.Select(DonorResponse.From).ToList());
    }

    [HttpGet("donors/{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<DonorResponse>> GetDonor(Guid id, CancellationToken ct)
    {
        return Ok(DonorResponse.From(await _service.GetDonorAsync(id, ct)));
    }

    // ---- Campaigns ----
    [HttpPost("campaigns")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<CampaignResponse>> CreateCampaign(CreateCampaignRequest request, CancellationToken ct)
    {
        var c = await _service.CreateCampaignAsync(
            new CreateCampaignInput(request.CrisisEventId, request.Title, request.TargetAmount, request.StartDate, request.EndDate), ct);
        return CreatedAtAction(nameof(GetCampaign), new { id = c.Id }, CampaignResponse.From(c));
    }

    [HttpGet("campaigns")]
    [AllowAnonymous]
    public async Task<ActionResult<List<CampaignResponse>>> GetCampaigns([FromQuery] string? status, CancellationToken ct)
    {
        var list = await _service.GetCampaignsAsync(status, ct);
        return Ok(list.Select(CampaignResponse.From).ToList());
    }

    [HttpGet("campaigns/{id:guid}")]
    [AllowAnonymous]
    public async Task<ActionResult<CampaignResponse>> GetCampaign(Guid id, CancellationToken ct)
    {
        return Ok(CampaignResponse.From(await _service.GetCampaignAsync(id, ct)));
    }

    [HttpPut("campaigns/{id:guid}")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<CampaignResponse>> UpdateCampaign(Guid id, UpdateCampaignRequest request, CancellationToken ct)
    {
        var c = await _service.UpdateCampaignAsync(id,
            new UpdateCampaignInput(request.Title, request.TargetAmount, request.EndDate, request.Status), ct);
        return Ok(CampaignResponse.From(c));
    }

    [HttpGet("campaigns/{id:guid}/total")]
    [AllowAnonymous]
    public async Task<ActionResult<CampaignTotalResponse>> GetCampaignTotal(Guid id, CancellationToken ct)
    {
        return Ok(new CampaignTotalResponse(id, await _service.GetCampaignTotalAsync(id, ct)));
    }

    // ---- Donations ----
    [HttpPost("donations")]
    public async Task<ActionResult<DonationResponse>> CreateDonation(CreateDonationRequest request, CancellationToken ct)
    {
        var d = await _service.CreateDonationAsync(
            new CreateDonationInput(request.DonorId, request.CampaignId, request.Type, request.Amount, request.Description), ct);
        return StatusCode(StatusCodes.Status201Created, DonationResponse.From(d));
    }

    [HttpGet("donations")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<List<DonationResponse>>> GetDonations(
        [FromQuery] Guid? donorId, [FromQuery] Guid? campaignId, [FromQuery] bool? isFlagged, CancellationToken ct)
    {
        var list = await _service.GetDonationsAsync(donorId, campaignId, isFlagged, ct);
        return Ok(list.Select(DonationResponse.From).ToList());
    }

    [HttpPut("donations/{id:guid}/flag")]
    [Authorize(Roles = "SuperAdmin,CrisisManager")]
    public async Task<ActionResult<DonationResponse>> FlagDonation(Guid id, CancellationToken ct)
    {
        return Ok(DonationResponse.From(await _service.FlagDonationAsync(id, ct)));
    }
}
