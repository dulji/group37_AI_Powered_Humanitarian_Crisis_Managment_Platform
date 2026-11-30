using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Application.Metrics;

public class MetricsService : IMetricsService
{
    private readonly IVolunteerRepository _volunteers;
    private readonly IDonorRepository _donors;

    public MetricsService(IVolunteerRepository volunteers, IDonorRepository donors)
    {
        _volunteers = volunteers;
        _donors = donors;
    }

    public async Task<MetricsDto> GetMetricsAsync(CancellationToken ct = default)
    {
        var volunteers = await _volunteers.GetAllAsync(null, ct);
        var tasks = await _volunteers.GetTasksAsync(null, null, ct);
        var donations = await _donors.GetDonationsAsync(null, null, null, ct);

        return new MetricsDto
        {
            TotalVolunteers = volunteers.Count,
            VerifiedVolunteers = volunteers.Count(v => v.IsVerified),
            TasksByStatus = tasks.GroupBy(t => t.Status)
                                 .ToDictionary(g => g.Key, g => g.Count()),
            TotalDonations = donations.Count,
            TotalMonetaryAmount = donations
                .Where(d => d.Type == "Monetary")
                .Sum(d => d.Amount),
            FlaggedDonations = donations.Count(d => d.IsFlagged),
            GeneratedAt = DateTime.UtcNow
        };
    }
}
