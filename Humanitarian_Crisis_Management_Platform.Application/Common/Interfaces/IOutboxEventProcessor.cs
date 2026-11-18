using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

/// <summary>
/// Handles one outbox event. Throw an exception to signal failure so the worker retries.
/// The stub is replaced later by the real AI scoring and notification handlers.
/// </summary>
public interface IOutboxEventProcessor
{
    Task ProcessAsync(OutboxMessage message, CancellationToken ct = default);
}
