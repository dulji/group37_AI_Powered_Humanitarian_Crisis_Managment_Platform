using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Donations;

public class DonorRepository : IDonorRepository
{
    private readonly AppDbContext _db;

    public DonorRepository(AppDbContext db)
    {
        _db = db;
    }

    // ---- Donor ----
    public async Task AddDonorAsync(Donor donor, CancellationToken ct = default)
    {
        await _db.Donors.AddAsync(donor, ct);
    }

    public Task<Donor?> GetDonorByIdAsync(Guid id, CancellationToken ct = default)
    {
        return _db.Donors.FirstOrDefaultAsync(d => d.Id == id, ct);
    }

    public Task<Donor?> GetDonorByUserIdAsync(Guid userId, CancellationToken ct = default)
    {
        return _db.Donors.FirstOrDefaultAsync(d => d.UserId == userId, ct);
    }

    public Task<List<Donor>> GetDonorsAsync(CancellationToken ct = default)
    {
        return _db.Donors.AsNoTracking().OrderBy(d => d.Name).ToListAsync(ct);
    }

    // ---- Campaign ----
    public async Task AddCampaignAsync(Campaign campaign, CancellationToken ct = default)
    {
        await _db.Campaigns.AddAsync(campaign, ct);
    }

    public Task<Campaign?> GetCampaignByIdAsync(Guid id, CancellationToken ct = default)
    {
        return _db.Campaigns.FirstOrDefaultAsync(c => c.Id == id, ct);
    }

    public Task<List<Campaign>> GetCampaignsAsync(string? status, CancellationToken ct = default)
    {
        var query = _db.Campaigns.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(c => c.Status == status);
        }
        return query.OrderByDescending(c => c.StartDate).ToListAsync(ct);
    }

    // ---- Donation ----
    public async Task AddDonationAsync(Donation donation, CancellationToken ct = default)
    {
        await _db.Donations.AddAsync(donation, ct);
    }

    public Task<Donation?> GetDonationByIdAsync(Guid id, CancellationToken ct = default)
    {
        return _db.Donations.FirstOrDefaultAsync(d => d.Id == id, ct);
    }

    public Task<List<Donation>> GetDonationsAsync(Guid? donorId, Guid? campaignId, bool? isFlagged, CancellationToken ct = default)
    {
        var query = _db.Donations.AsNoTracking().AsQueryable();
        if (donorId.HasValue)
        {
            query = query.Where(d => d.DonorId == donorId.Value);
        }
        if (campaignId.HasValue)
        {
            query = query.Where(d => d.CampaignId == campaignId.Value);
        }
        if (isFlagged.HasValue)
        {
            query = query.Where(d => d.IsFlagged == isFlagged.Value);
        }
        return query.OrderByDescending(d => d.DonatedAt).ToListAsync(ct);
    }

    public async Task<decimal> GetMonetaryTotalAsync(Guid campaignId, CancellationToken ct = default)
    {
        return await _db.Donations
            .Where(d => d.CampaignId == campaignId && d.Type == "Monetary")
            .SumAsync(d => d.Amount, ct);
    }

    public Task SaveChangesAsync(CancellationToken ct = default)
    {
        return _db.SaveChangesAsync(ct);
    }
}
