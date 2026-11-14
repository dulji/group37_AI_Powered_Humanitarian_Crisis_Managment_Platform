using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Notification : BaseEntity
{
    public Guid EventId { get; set; }          // same event never notifies twice
    public Guid? RequestId { get; set; }       // ID only, no navigation property
    public string Channel { get; set; } = string.Empty;   // Email / Sms
    public string Recipient { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";       // Pending / Sent / Failed
    public DateTime? SentAt { get; set; }
}
