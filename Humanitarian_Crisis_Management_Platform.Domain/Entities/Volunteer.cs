using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities;

public class Volunteer : BaseEntity
{
    // Reference to the User (owned by Member 1) by Id only
    public Guid UserId { get; set; }

    public string FullName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    public double Latitude { get; set; }
    public double Longitude { get; set; }

    public bool IsVerified { get; set; }

    public string Status { get; set; } = "Active"; // Active / Inactive / Suspended
}
