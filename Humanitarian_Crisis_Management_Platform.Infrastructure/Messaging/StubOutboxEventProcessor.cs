using System.Text.Json;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;

/// <summary>
/// Handles outbox events. For RequestSubmitted it scores the request description.
/// TODO: save the score as an AiRecommendation once that entity is merged into develop.
/// </summary>
public class StubOutboxEventProcessor : IOutboxEventProcessor
{
    private readonly IRequestScoringService _scoring;
    private readonly ILogger<StubOutboxEventProcessor> _logger;

    public StubOutboxEventProcessor(IRequestScoringService scoring, ILogger<StubOutboxEventProcessor> logger)
    {
        _scoring = scoring;
        _logger = logger;
    }

    public async Task ProcessAsync(OutboxMessage message, CancellationToken ct = default)
    {
        if (message.EventType == "RequestSubmitted")
        {
            var description = ReadDescription(message.Payload);
            if (description is not null)
            {
                var score = await _scoring.ScoreAsync(description, ct);
                _logger.LogInformation(
                    "Scored request: {Category}, urgency {Urgency}, confidence {Confidence:0.00}, source {Source}. {Rationale}",
                    score.Category, score.Urgency, score.Confidence, score.Source, score.Rationale);
                return;
            }
        }

        _logger.LogInformation("[STUB] Processed event {EventType} ({Id}) with payload: {Payload}",
            message.EventType, message.Id, message.Payload);
    }

    private static string? ReadDescription(string payload)
    {
        using var doc = JsonDocument.Parse(payload);
        foreach (var property in doc.RootElement.EnumerateObject())
        {
            if (string.Equals(property.Name, "description", StringComparison.OrdinalIgnoreCase))
            {
                return property.Value.GetString();
            }
        }
        return null;
    }
}
