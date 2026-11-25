using System;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

public class CreateAssistanceRequestDto
{
    [Required]
    public Guid CitizenId { get; set; }

    [Required]
    public Guid CrisisEventId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Urgency { get; set; } = string.Empty; 

    [Required]
    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    public double Latitude { get; set; }
    public double Longitude { get; set; }
}