using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Notification : BaseEntity
{
    public Guid EventId { get; set; }          
    public Guid? RequestId { get; set; }       
    public string Channel { get; set; } = string.Empty;   
    public string Recipient { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";       
    public DateTime? SentAt { get; set; }
}
