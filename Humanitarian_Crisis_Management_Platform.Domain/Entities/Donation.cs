using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Donation : BaseEntity
{
    // References by Id only
    public Guid DonorId { get; set; }
    public Guid CampaignId { get; set; }

    public string Type { get; set; } = "Monetary"; // Monetary / Material
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;

    // Set to true when a donation looks suspicious and needs human review
    public bool IsFlagged { get; set; }

    public DateTime DonatedAt { get; set; } = DateTime.UtcNow;
}
