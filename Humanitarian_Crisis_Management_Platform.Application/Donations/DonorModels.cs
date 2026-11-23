namespace Humanitarian_Crisis_Management_Platform.Application.Donations;

public record RegisterDonorInput(Guid UserId, string Name, string Type, string Email);

public record CreateCampaignInput(Guid CrisisEventId, string Title, decimal TargetAmount, DateTime StartDate, DateTime? EndDate);

public record UpdateCampaignInput(string Title, decimal TargetAmount, DateTime? EndDate, string Status);

public record CreateDonationInput(Guid DonorId, Guid CampaignId, string Type, decimal Amount, string Description);
