using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Donations;

public class DonorService : IDonorService
{
    private static readonly string[] DonorTypes = { "Individual", "Organisation" };
    private static readonly string[] DonationTypes = { "Monetary", "Material" };
    private static readonly string[] CampaignStatuses = { "Active", "Completed", "Cancelled" };

    // A single monetary donation at or above this amount is flagged for human review
    private const decimal SuspiciousAmountThreshold = 100000m;

    private readonly IDonorRepository _repo;

    public DonorService(IDonorRepository repo)
    {
        _repo = repo;
    }

    // ---- Donor ----
    public async Task<Donor> RegisterDonorAsync(RegisterDonorInput input, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(input.Name))
            throw new BadRequestException("Name is required.");
        if (string.IsNullOrWhiteSpace(input.Email) || !input.Email.Contains('@'))
            throw new BadRequestException("A valid email is required.");
        if (!DonorTypes.Contains(input.Type))
            throw new BadRequestException("Type must be Individual or Organisation.");

        if (await _repo.GetDonorByUserIdAsync(input.UserId, ct) is not null)
            throw new BadRequestException("A donor profile already exists for this user.");

        var donor = new Donor
        {
            UserId = input.UserId,
            Name = input.Name.Trim(),
            Type = input.Type,
            Email = input.Email.Trim()
        };

        await _repo.AddDonorAsync(donor, ct);
        await _repo.SaveChangesAsync(ct);
        return donor;
    }

    public async Task<Donor> GetDonorAsync(Guid id, CancellationToken ct = default)
    {
        return await _repo.GetDonorByIdAsync(id, ct)
            ?? throw new NotFoundException(nameof(Donor), id);
    }

    public Task<List<Donor>> GetDonorsAsync(CancellationToken ct = default)
    {
        return _repo.GetDonorsAsync(ct);
    }

    // ---- Campaign ---
    public async Task<Campaign> CreateCampaignAsync(CreateCampaignInput input, CancellationToken ct = default)
    {
        if (input.CrisisEventId == Guid.Empty)
            throw new BadRequestException("A crisis event id is required.");
        if (string.IsNullOrWhiteSpace(input.Title))
            throw new BadRequestException("Title is required.");
        if (input.TargetAmount <= 0)
            throw new BadRequestException("Target amount must be greater than zero.");
        if (input.EndDate.HasValue && input.EndDate.Value <= input.StartDate)
            throw new BadRequestException("End date must be after the start date.");

        var campaign = new Campaign
        {
            CrisisEventId = input.CrisisEventId,
            Title = input.Title.Trim(),
            TargetAmount = input.TargetAmount,
            StartDate = input.StartDate,
            EndDate = input.EndDate,
            Status = "Active"
        };

        await _repo.AddCampaignAsync(campaign, ct);
        await _repo.SaveChangesAsync(ct);
        return campaign;
    }

    public async Task<Campaign> GetCampaignAsync(Guid id, CancellationToken ct = default)
    {
        return await _repo.GetCampaignByIdAsync(id, ct)
            ?? throw new NotFoundException(nameof(Campaign), id);
    }

    public Task<List<Campaign>> GetCampaignsAsync(string? status, CancellationToken ct = default)
    {
        return _repo.GetCampaignsAsync(status, ct);
    }

    public async Task<Campaign> UpdateCampaignAsync(Guid id, UpdateCampaignInput input, CancellationToken ct = default)
    {
        var campaign = await GetCampaignAsync(id, ct);

        if (string.IsNullOrWhiteSpace(input.Title))
            throw new BadRequestException("Title is required.");
        if (input.TargetAmount <= 0)
            throw new BadRequestException("Target amount must be greater than zero.");
        if (!CampaignStatuses.Contains(input.Status))
            throw new BadRequestException("Status must be Active, Completed or Cancelled.");
        if (input.EndDate.HasValue && input.EndDate.Value <= campaign.StartDate)
            throw new BadRequestException("End date must be after the start date.");

        campaign.Title = input.Title.Trim();
        campaign.TargetAmount = input.TargetAmount;
        campaign.EndDate = input.EndDate;
        campaign.Status = input.Status;
        campaign.UpdatedAt = DateTime.UtcNow;

        await _repo.SaveChangesAsync(ct);
        return campaign;
    }

    // ---Donation----
    public async Task<Donation> CreateDonationAsync(CreateDonationInput input, CancellationToken ct = default)
    {
        await GetDonorAsync(input.DonorId, ct);
        var campaign = await GetCampaignAsync(input.CampaignId, ct);

        if (campaign.Status != "Active")
            throw new BadRequestException("Donations can only be made to an active campaign.");
        if (!DonationTypes.Contains(input.Type))
            throw new BadRequestException("Type must be Monetary or Material.");
        if (input.Type == "Monetary" && input.Amount <= 0)
            throw new BadRequestException("A monetary donation must have an amount greater than zero.");
        if (input.Type == "Material" && string.IsNullOrWhiteSpace(input.Description))
            throw new BadRequestException("A material donation needs a description.");

        var donation = new Donation
        {
            DonorId = input.DonorId,
            CampaignId = input.CampaignId,
            Type = input.Type,
            Amount = input.Type == "Monetary" ? input.Amount : 0,
            Description = input.Description?.Trim() ?? string.Empty,
            DonatedAt = DateTime.UtcNow,
            // Very large monetary gifts are flagged automatically for human review
            IsFlagged = input.Type == "Monetary" && input.Amount >= SuspiciousAmountThreshold
        };

        await _repo.AddDonationAsync(donation, ct);
        await _repo.SaveChangesAsync(ct);
        return donation;
    }

    public Task<List<Donation>> GetDonationsAsync(Guid? donorId, Guid? campaignId, bool? isFlagged, CancellationToken ct = default)
    {
        return _repo.GetDonationsAsync(donorId, campaignId, isFlagged, ct);
    }

    public async Task<Donation> FlagDonationAsync(Guid id, CancellationToken ct = default)
    {
        var donation = await _repo.GetDonationByIdAsync(id, ct)
            ?? throw new NotFoundException(nameof(Donation), id);

        donation.IsFlagged = true;
        donation.UpdatedAt = DateTime.UtcNow;
        await _repo.SaveChangesAsync(ct);
        return donation;
    }

    public async Task<decimal> GetCampaignTotalAsync(Guid campaignId, CancellationToken ct = default)
    {
        await GetCampaignAsync(campaignId, ct);
        return await _repo.GetMonetaryTotalAsync(campaignId, ct);
    }
}
