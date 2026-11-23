using System.ComponentModel.DataAnnotations;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Dtos;

public class RegisterDonorRequest
{
    [Required] public Guid UserId { get; set; }
    [Required, StringLength(150)] public string Name { get; set; } = string.Empty;
    [Required, StringLength(30)] public string Type { get; set; } = "Individual";
    [Required, EmailAddress, StringLength(200)] public string Email { get; set; } = string.Empty;
}

public class CreateCampaignRequest
{
    [Required] public Guid CrisisEventId { get; set; }
    [Required, StringLength(200)] public string Title { get; set; } = string.Empty;
    [Range(0.01, 1000000000)] public decimal TargetAmount { get; set; }
    [Required] public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

public class UpdateCampaignRequest
{
    [Required, StringLength(200)] public string Title { get; set; } = string.Empty;
    [Range(0.01, 1000000000)] public decimal TargetAmount { get; set; }
    public DateTime? EndDate { get; set; }
    [Required, StringLength(30)] public string Status { get; set; } = "Active";
}

public class CreateDonationRequest
{
    [Required] public Guid DonorId { get; set; }
    [Required] public Guid CampaignId { get; set; }
    [Required, StringLength(30)] public string Type { get; set; } = "Monetary";
    [Range(0, 1000000000)] public decimal Amount { get; set; }
    [StringLength(1000)] public string Description { get; set; } = string.Empty;
}

public record DonorResponse(Guid Id, Guid UserId, string Name, string Type, string Email)
{
    public static DonorResponse From(Donor d) => new(d.Id, d.UserId, d.Name, d.Type, d.Email);
}

public record CampaignResponse(
    Guid Id, Guid CrisisEventId, string Title, decimal TargetAmount,
    DateTime StartDate, DateTime? EndDate, string Status)
{
    public static CampaignResponse From(Campaign c) => new(
        c.Id, c.CrisisEventId, c.Title, c.TargetAmount, c.StartDate, c.EndDate, c.Status);
}

public record DonationResponse(
    Guid Id, Guid DonorId, Guid CampaignId, string Type, decimal Amount,
    string Description, bool IsFlagged, DateTime DonatedAt)
{
    public static DonationResponse From(Donation d) => new(
        d.Id, d.DonorId, d.CampaignId, d.Type, d.Amount, d.Description, d.IsFlagged, d.DonatedAt);
}

public record CampaignTotalResponse(Guid CampaignId, decimal TotalRaised);
