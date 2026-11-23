using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class UpdateResourceDto
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [StringLength(30)]
        public string Unit { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }
}