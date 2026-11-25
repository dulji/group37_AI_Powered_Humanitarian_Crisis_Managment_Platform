using System.Text.Json;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;

public class StubOutboxEventProcessor : IOutboxEventProcessor
{
    private readonly IRequestScoringService _scoring;
    private readonly INotificationService _notifications;
    private readonly IGeocodingService _geocoding;
    private readonly ILogger<StubOutboxEventProcessor> _logger;

    public StubOutboxEventProcessor(
        IRequestScoringService scoring,
        INotificationService notifications,
        IGeocodingService geocoding,
        ILogger<StubOutboxEventProcessor> logger)
    {
        _scoring = scoring;
        _notifications = notifications;
        _geocoding = geocoding;
        _logger = logger;
    }

    public async Task ProcessAsync(OutboxMessage message, CancellationToken ct = default)
    {
        if (message.EventType == "RequestSubmitted")
        {
            var description = ReadString(message.Payload, "description");
            if (description is not null)
            {
                var score = await _scoring.ScoreAsync(description, ct);
                _logger.LogInformation(
                    "Scored request: {Category}, urgency {Urgency}, confidence {Confidence:0.00}, source {Source}. {Rationale}",
                    score.Category, score.Urgency, score.Confidence, score.Source, score.Rationale);

                var address = ReadString(message.Payload, "address");
                if (address is not null)
                {
                    var point = await _geocoding.GeocodeAsync(address, null, ct);
                    if (point is null)
                    {
                        _logger.LogWarning("Location unknown for '{Address}'; continuing without coordinates", address);
                    }
                }

                var email = ReadString(message.Payload, "email");
                if (email is not null)
                {
                    await _notifications.SendEmailOnceAsync(
                        message.EventId,
                        null,
                        email,
                        "We received your assistance request",
                        $"We received your request and it was assessed as {score.Category}, urgency {score.Urgency} of 5. "
                        + "A coordinator will review it shortly.",
                        ct);
                }
                return;
            }
        }

        _logger.LogInformation("[STUB] Processed event {EventType} ({Id}) with payload: {Payload}",
            message.EventType, message.Id, message.Payload);
    }

    private static string? ReadString(string payload, string name)
    {
        using var doc = JsonDocument.Parse(payload);
        foreach (var property in doc.RootElement.EnumerateObject())
        {
            if (string.Equals(property.Name, name, StringComparison.OrdinalIgnoreCase))
            {
                return property.Value.GetString();
            }
        }
        return null;
    }
}
