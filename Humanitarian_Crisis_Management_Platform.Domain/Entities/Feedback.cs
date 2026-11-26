
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Feedback : BaseEntity
{
    public Guid RequestId { get; set; }

    public Guid CitizenId { get; set; }

    public int Rating { get; set; }

    public string Comment { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; }
}
