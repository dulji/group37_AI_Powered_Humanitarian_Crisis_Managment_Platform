using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Donor : BaseEntity
{
    // Reference to the User (owned by Member 1) by Id only
    public Guid UserId { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = "Individual"; // Individual / Organisation
    public string Email { get; set; } = string.Empty;
}
