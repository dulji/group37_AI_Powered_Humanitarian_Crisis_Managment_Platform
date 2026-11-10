namespace Humanitarian_Crisis_Management_Platform.Domain.Common;

/// <summary>
/// Base entity inherited by all domain entities across all modules.
/// Ensures consistent primary key, audit timestamps, and soft deletion capability.
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}

