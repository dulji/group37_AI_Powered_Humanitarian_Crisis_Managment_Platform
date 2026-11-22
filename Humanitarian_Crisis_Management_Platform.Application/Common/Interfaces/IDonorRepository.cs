using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IDonorRepository
{
    // ---- Donor ----
    Task AddDonorAsync(Donor donor, CancellationToken ct = default);
    Task<Donor?> GetDonorByIdAsync(Guid id, CancellationToken ct = default);
    Task<Donor?> GetDonorByUserIdAsync(Guid userId, CancellationToken ct = default);
    Task<List<Donor>> GetDonorsAsync(CancellationToken ct = default);

    // ---- Campaign ----
    Task AddCampaignAsync(Campaign campaign, CancellationToken ct = default);
    Task<Campaign?> GetCampaignByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<Campaign>> GetCampaignsAsync(string? status, CancellationToken ct = default);

    // ---- Donation ----
    Task AddDonationAsync(Donation donation, CancellationToken ct = default);
    Task<Donation?> GetDonationByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<Donation>> GetDonationsAsync(Guid? donorId, Guid? campaignId, bool? isFlagged, CancellationToken ct = default);
    Task<decimal> GetMonetaryTotalAsync(Guid campaignId, CancellationToken ct = default);

    Task SaveChangesAsync(CancellationToken ct = default);
}