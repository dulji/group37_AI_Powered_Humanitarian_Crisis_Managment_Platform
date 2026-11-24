namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IMetricsService
{
    Task<MetricsDto> GetMetricsAsync(CancellationToken ct = default);
}

public class MetricsDto
{
    public int TotalVolunteers { get; set; }
    public int VerifiedVolunteers { get; set; }
    public Dictionary<string, int> TasksByStatus { get; set; } = new();
    public int TotalDonations { get; set; }
    public decimal TotalMonetaryAmount { get; set; }
    public int FlaggedDonations { get; set; }
    public DateTime GeneratedAt { get; set; }
}
