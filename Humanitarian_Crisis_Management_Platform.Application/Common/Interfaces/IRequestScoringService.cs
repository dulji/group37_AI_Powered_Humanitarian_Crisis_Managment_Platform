namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

/// <summary>Result of classifying a request. Urgency is 1 (low) to 5 (critical).</summary>
public record RequestScore(string Category, int Urgency, double Confidence, string Rationale, string Source);

public interface IRequestScoringService
{
    Task<RequestScore> ScoreAsync(string description, CancellationToken ct = default);
}
