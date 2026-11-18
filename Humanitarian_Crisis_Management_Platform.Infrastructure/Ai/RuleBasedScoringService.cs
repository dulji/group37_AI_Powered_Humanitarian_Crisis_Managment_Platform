using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;

/// <summary>
/// Keyword-based fallback used when the AI provider is unavailable.
/// Deliberately simple and predictable; it reports a lower confidence than the AI would.
/// </summary>
public class RuleBasedScoringService : IRequestScoringService
{
    private static readonly (string Keyword, string Category, int Urgency)[] Rules =
    {
        ("trapped", "Rescue", 5),
        ("drowning", "Rescue", 5),
        ("collapsed", "Rescue", 5),
        ("unconscious", "Medical", 5),
        ("bleeding", "Medical", 5),
        ("fire", "Rescue", 5),
        ("injured", "Medical", 4),
        ("insulin", "Medical", 4),
        ("medicine", "Medical", 4),
        ("pregnant", "Medical", 4),
        ("infant", "Medical", 4),
        ("elderly", "Medical", 4),
        ("shelter", "Shelter", 3),
        ("homeless", "Shelter", 3),
        ("water", "Water", 3),
        ("food", "Food", 3),
        ("transport", "Transport", 2),
        ("evacuate", "Transport", 3)
    };

    public Task<RequestScore> ScoreAsync(string description, CancellationToken ct = default)
    {
        var text = (description ?? string.Empty).ToLowerInvariant();

        var matches = Rules.Where(r => text.Contains(r.Keyword)).ToList();
        if (matches.Count == 0)
        {
            return Task.FromResult(new RequestScore(
                "Other", 2, 0.3, "No known keywords found; defaulted to low urgency for human review.", "RuleBased"));
        }

        var best = matches.OrderByDescending(r => r.Urgency).First();
        return Task.FromResult(new RequestScore(
            best.Category, best.Urgency, 0.5,
            $"Rule-based fallback matched keyword '{best.Keyword}'.", "RuleBased"));
    }
}
