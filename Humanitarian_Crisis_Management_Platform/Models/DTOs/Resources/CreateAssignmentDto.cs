using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class CreateAssignmentDto
    {
        [Required]
        public int InventoryRecordId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        [StringLength(200)]
        public string Destination { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string AssignedTo { get; set; } = string.Empty;
    }
}
