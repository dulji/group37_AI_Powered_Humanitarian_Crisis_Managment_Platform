using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;

/// <summary>
/// Tries the AI provider first. If it is down, slow or returns garbage, falls back to the
/// rule-based scorer so the system keeps working.
/// </summary>
public class ResilientScoringService : IRequestScoringService
{
    private readonly GeminiScoringService _ai;
    private readonly RuleBasedScoringService _fallback;
    private readonly ILogger<ResilientScoringService> _logger;

    public ResilientScoringService(
        GeminiScoringService ai,
        RuleBasedScoringService fallback,
        ILogger<ResilientScoringService> logger)
    {
        _ai = ai;
        _fallback = fallback;
        _logger = logger;
    }

    public async Task<RequestScore> ScoreAsync(string description, CancellationToken ct = default)
    {
        try
        {
            return await _ai.ScoreAsync(description, ct);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "AI scoring failed; using rule-based fallback");
            return await _fallback.ScoreAsync(description, ct);
        }
    }
}
