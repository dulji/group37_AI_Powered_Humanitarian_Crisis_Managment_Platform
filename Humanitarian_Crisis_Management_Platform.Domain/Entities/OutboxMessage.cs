using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class OutboxMessage : BaseEntity
{
    // Stable across retries so downstream processing can be idempotent.
    public Guid EventId { get; set; } = Guid.NewGuid();
    public string EventType { get; set; } = string.Empty;
    public string Payload { get; set; } = string.Empty;
    public DateTime? ProcessedAt { get; set; }
    public int RetryCount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending / Done / Failed / DeadLetter
    public string? LastError { get; set; }
}
