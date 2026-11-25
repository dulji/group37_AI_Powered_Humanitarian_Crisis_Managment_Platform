using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Donations;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Donations;

// Fake repository: keeps data in memory instead of SQL Server
public class FakeDonorRepository : IDonorRepository
{
    public List<Donor> Donors { get; } = new();
    public List<Campaign> Campaigns { get; } = new();
    public List<Donation> Donations { get; } = new();

    public Task AddDonorAsync(Donor donor, CancellationToken ct = default)
    {
        if (donor.Id == Guid.Empty) donor.Id = Guid.NewGuid();
        Donors.Add(donor);
        return Task.CompletedTask;
    }

    public Task<Donor?> GetDonorByIdAsync(Guid id, CancellationToken ct = default)
        => Task.FromResult(Donors.FirstOrDefault(d => d.Id == id));

    public Task<Donor?> GetDonorByUserIdAsync(Guid userId, CancellationToken ct = default)
        => Task.FromResult(Donors.FirstOrDefault(d => d.UserId == userId));

    public Task<List<Donor>> GetDonorsAsync(CancellationToken ct = default)
        => Task.FromResult(Donors.ToList());

    public Task AddCampaignAsync(Campaign campaign, CancellationToken ct = default)
    {
        if (campaign.Id == Guid.Empty) campaign.Id = Guid.NewGuid();
        Campaigns.Add(campaign);
        return Task.CompletedTask;
    }

    public Task<Campaign?> GetCampaignByIdAsync(Guid id, CancellationToken ct = default)
        => Task.FromResult(Campaigns.FirstOrDefault(c => c.Id == id));

    public Task<List<Campaign>> GetCampaignsAsync(string? status, CancellationToken ct = default)
        => Task.FromResult(Campaigns.Where(c => status == null || c.Status == status).ToList());

    public Task AddDonationAsync(Donation donation, CancellationToken ct = default)
    {
        if (donation.Id == Guid.Empty) donation.Id = Guid.NewGuid();
        Donations.Add(donation);
        return Task.CompletedTask;
    }

    public Task<Donation?> GetDonationByIdAsync(Guid id, CancellationToken ct = default)
        => Task.FromResult(Donations.FirstOrDefault(d => d.Id == id));

    public Task<List<Donation>> GetDonationsAsync(Guid? donorId, Guid? campaignId, bool? isFlagged, CancellationToken ct = default)
        => Task.FromResult(Donations.Where(d => (donorId == null || d.DonorId == donorId) &&
                                                (campaignId == null || d.CampaignId == campaignId) &&
                                                (isFlagged == null || d.IsFlagged == isFlagged)).ToList());

    public Task<decimal> GetMonetaryTotalAsync(Guid campaignId, CancellationToken ct = default)
        => Task.FromResult(Donations.Where(d => d.CampaignId == campaignId && d.Type == "Monetary").Sum(d => d.Amount));

    public Task SaveChangesAsync(CancellationToken ct = default) => Task.CompletedTask;
}

public class DonorServiceTests
{
    private readonly FakeDonorRepository _repo = new();
    private readonly DonorService _service;

    public DonorServiceTests()
    {
        _service = new DonorService(_repo);
    }

    private Task<Donor> CreateDonor() =>
        _service.RegisterDonorAsync(new RegisterDonorInput(Guid.NewGuid(), "Kamal Silva", "Individual", "kamal@example.com"));

    private Task<Campaign> CreateCampaign() =>
        _service.CreateCampaignAsync(new CreateCampaignInput(
            Guid.NewGuid(), "Flood Relief", 500000m, DateTime.UtcNow, DateTime.UtcNow.AddDays(30)));

    [Fact]
    public async Task RegisterDonorAsync_ValidInput_CreatesDonor()
    {
        var donor = await CreateDonor();

        donor.Name.Should().Be("Kamal Silva");
        _repo.Donors.Should().HaveCount(1);
    }

    [Fact]
    public async Task RegisterDonorAsync_InvalidEmail_ThrowsBadRequest()
    {
        var input = new RegisterDonorInput(Guid.NewGuid(), "Kamal", "Individual", "not-an-email");

        Func<Task> act = () => _service.RegisterDonorAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task RegisterDonorAsync_InvalidType_ThrowsBadRequest()
    {
        var input = new RegisterDonorInput(Guid.NewGuid(), "Kamal", "Company", "kamal@example.com");

        Func<Task> act = () => _service.RegisterDonorAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task RegisterDonorAsync_DuplicateUser_ThrowsBadRequest()
    {
        var userId = Guid.NewGuid();
        await _service.RegisterDonorAsync(new RegisterDonorInput(userId, "Kamal", "Individual", "k@example.com"));

        Func<Task> act = () => _service.RegisterDonorAsync(new RegisterDonorInput(userId, "Kamal", "Individual", "k@example.com"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task GetDonorAsync_UnknownId_ThrowsNotFound()
    {
        Func<Task> act = () => _service.GetDonorAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task CreateCampaignAsync_ZeroTarget_ThrowsBadRequest()
    {
        var input = new CreateCampaignInput(Guid.NewGuid(), "Relief", 0m, DateTime.UtcNow, null);

        Func<Task> act = () => _service.CreateCampaignAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task CreateCampaignAsync_EndBeforeStart_ThrowsBadRequest()
    {
        var input = new CreateCampaignInput(Guid.NewGuid(), "Relief", 1000m, DateTime.UtcNow, DateTime.UtcNow.AddDays(-1));

        Func<Task> act = () => _service.CreateCampaignAsync(input);

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task CreateDonationAsync_ValidMonetary_IsNotFlagged()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();

        var donation = await _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 5000m, "Cash"));

        donation.Amount.Should().Be(5000m);
        donation.IsFlagged.Should().BeFalse();
    }

    [Fact]
    public async Task CreateDonationAsync_AtOrAboveThreshold_IsAutoFlagged()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();

        var donation = await _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 100000m, "Large gift"));

        donation.IsFlagged.Should().BeTrue();
    }

    [Fact]
    public async Task CreateDonationAsync_ZeroMonetaryAmount_ThrowsBadRequest()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();

        Func<Task> act = () => _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 0m, "Nothing"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task CreateDonationAsync_MaterialWithoutDescription_ThrowsBadRequest()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();

        Func<Task> act = () => _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Material", 0m, ""));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task CreateDonationAsync_InactiveCampaign_ThrowsBadRequest()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();
        await _service.UpdateCampaignAsync(campaign.Id,
            new UpdateCampaignInput(campaign.Title, campaign.TargetAmount, campaign.EndDate, "Completed"));

        Func<Task> act = () => _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 1000m, "Late gift"));

        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task CreateDonationAsync_UnknownDonor_ThrowsNotFound()
    {
        var campaign = await CreateCampaign();

        Func<Task> act = () => _service.CreateDonationAsync(
            new CreateDonationInput(Guid.NewGuid(), campaign.Id, "Monetary", 1000m, "Gift"));

        await act.Should().ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task FlagDonationAsync_SetsIsFlaggedTrue()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();
        var donation = await _service.CreateDonationAsync(
            new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 2000m, "Gift"));

        var flagged = await _service.FlagDonationAsync(donation.Id);

        flagged.IsFlagged.Should().BeTrue();
    }

    [Fact]
    public async Task GetCampaignTotalAsync_SumsOnlyMonetaryDonations()
    {
        var donor = await CreateDonor();
        var campaign = await CreateCampaign();
        await _service.CreateDonationAsync(new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 1000m, "A"));
        await _service.CreateDonationAsync(new CreateDonationInput(donor.Id, campaign.Id, "Monetary", 2500m, "B"));
        await _service.CreateDonationAsync(new CreateDonationInput(donor.Id, campaign.Id, "Material", 0m, "Blankets"));

        var total = await _service.GetCampaignTotalAsync(campaign.Id);

        total.Should().Be(3500m);
    }
}