
namespace Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.DTOs;

public class CreateCitizenProfileDto
{
    public Guid UserId { get; set; }

    public int HouseholdSize { get; set; } = 1;

    public string PreferredLanguage { get; set; } = "en";

    public string? Phone { get; set; }

    public string? Address { get; set; }

    public string? AccessibilityNeeds { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }
}
