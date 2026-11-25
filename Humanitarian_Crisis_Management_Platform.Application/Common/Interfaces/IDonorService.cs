using Humanitarian_Crisis_Management_Platform.Application.Donations;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IDonorService
{
    Task<Donor> RegisterDonorAsync(RegisterDonorInput input, CancellationToken ct = default);
    Task<Donor> GetDonorAsync(Guid id, CancellationToken ct = default);
    Task<List<Donor>> GetDonorsAsync(CancellationToken ct = default);

    Task<Campaign> CreateCampaignAsync(CreateCampaignInput input, CancellationToken ct = default);
    Task<Campaign> GetCampaignAsync(Guid id, CancellationToken ct = default);
    Task<List<Campaign>> GetCampaignsAsync(string? status, CancellationToken ct = default);
    Task<Campaign> UpdateCampaignAsync(Guid id, UpdateCampaignInput input, CancellationToken ct = default);

    Task<Donation> CreateDonationAsync(CreateDonationInput input, CancellationToken ct = default);
    Task<List<Donation>> GetDonationsAsync(Guid? donorId, Guid? campaignId, bool? isFlagged, CancellationToken ct = default);
    Task<Donation> FlagDonationAsync(Guid id, CancellationToken ct = default);
    Task<decimal> GetCampaignTotalAsync(Guid campaignId, CancellationToken ct = default);
}
