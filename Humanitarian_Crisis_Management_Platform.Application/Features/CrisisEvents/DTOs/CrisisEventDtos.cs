using System;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents.DTOs;

public class CrisisEventDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    public int ActiveRequestsCount { get; set; }
}

public class CreateCrisisEventDto
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Type { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Country { get; set; } = "Sri Lanka";

    public DateTime? StartedAt { get; set; }
}

public class UpdateCrisisEventStatusDto
{
    [Required]
    [MaxLength(50)]
    public string Status { get; set; } = string.Empty;
}
