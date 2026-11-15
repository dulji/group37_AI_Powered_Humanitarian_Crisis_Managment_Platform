using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Campaign : BaseEntity
{
    // Reference to CrisisEvent (owned by Member 2) by Id only
    public Guid CrisisEventId { get; set; }

    public string Title { get; set; } = string.Empty;
    public decimal TargetAmount { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    public string Status { get; set; } = "Active"; // Active / Completed / Cancelled
}
