using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IOutboxMessageRepository
{
    /// <summary>Adds the message to the current unit of work. Does NOT save.</summary>
    Task AddAsync(OutboxMessage message, CancellationToken ct = default);

    /// <summary>Oldest pending messages first, up to batchSize.</summary>
    Task<List<OutboxMessage>> GetPendingAsync(int batchSize, CancellationToken ct = default);

    Task SaveChangesAsync(CancellationToken ct = default);
}
