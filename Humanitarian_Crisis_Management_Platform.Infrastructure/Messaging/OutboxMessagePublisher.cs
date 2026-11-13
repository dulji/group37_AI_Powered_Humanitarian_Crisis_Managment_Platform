using System.Text.Json;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;

/// <summary>
/// Writes an event to the outbox table. It only ADDS the row; the caller's SaveChangesAsync
/// then saves the business data and the event in one transaction.
/// </summary>
public class OutboxMessagePublisher : IMessagePublisher
{
    private readonly IOutboxMessageRepository _repository;

    public OutboxMessagePublisher(IOutboxMessageRepository repository)
    {
        _repository = repository;
    }

    public Task PublishAsync<T>(string eventType, T payload, CancellationToken cancellationToken = default)
        where T : class
    {
        var message = new OutboxMessage
        {
            EventType = eventType,
            Payload = JsonSerializer.Serialize(payload),
            Status = "Pending"
        };
        return _repository.AddAsync(message, cancellationToken);
    }
}
