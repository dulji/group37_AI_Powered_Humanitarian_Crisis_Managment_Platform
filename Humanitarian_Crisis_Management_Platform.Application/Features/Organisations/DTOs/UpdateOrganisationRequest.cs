using System.ComponentModel.DataAnnotations;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.Organisations.DTOs;

public class UpdateOrganisationRequest
{
    [Required]
    [StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public OrganisationType Type { get; set; }

    [Required]
    [EmailAddress]
    public string ContactEmail { get; set; } = string.Empty;

    public string? ContactPhone { get; set; }

    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;
}