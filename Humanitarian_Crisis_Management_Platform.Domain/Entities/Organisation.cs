using Humanitarian_Crisis_Management_Platform.Domain.Common;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Organisation : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public OrganisationType Type { get; set; }
    public string ContactEmail { get; set; } = string.Empty;
    public string? ContactPhone { get; set; }
    public string? Address { get; set; }
    public bool IsActive { get; set; } = true;
}