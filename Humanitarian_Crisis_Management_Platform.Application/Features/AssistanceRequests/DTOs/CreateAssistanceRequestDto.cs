using System;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;

public class CreateAssistanceRequestDto
{
    [Required]
    public Guid CrisisEventId { get; set; }

    [Required]
    [MaxLength(150)]
    public string RequesterName { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string ContactNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public string AssistanceType { get; set; } = string.Empty; // උදා: Food, Medical, Shelter

    public double Latitude { get; set; }
    public double Longitude { get; set; }
}