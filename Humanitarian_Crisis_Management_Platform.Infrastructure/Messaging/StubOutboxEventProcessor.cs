using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;

/// <summary>
/// Placeholder processor so the pipeline works end to end.
/// Replace with the real AI scoring / notification handlers.
/// </summary>
public class StubOutboxEventProcessor : IOutboxEventProcessor
{
    private readonly ILogger<StubOutboxEventProcessor> _logger;

    public StubOutboxEventProcessor(ILogger<StubOutboxEventProcessor> logger)
    {
        _logger = logger;
    }

    public Task ProcessAsync(OutboxMessage message, CancellationToken ct = default)
    {
        _logger.LogInformation("[STUB] Processed event {EventType} ({Id}) with payload: {Payload}",
            message.EventType, message.Id, message.Payload);
        return Task.CompletedTask;
    }
}
