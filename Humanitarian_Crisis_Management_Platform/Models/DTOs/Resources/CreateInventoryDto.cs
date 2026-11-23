using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class CreateInventoryDto
    {
        [Required]
        public int ResourceId { get; set; }

        [Required]
        [StringLength(150)]
        public string Location { get; set; } = string.Empty;

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; }

        [Range(0, int.MaxValue)]
        public int MinimumStockLevel { get; set; }
    }
}