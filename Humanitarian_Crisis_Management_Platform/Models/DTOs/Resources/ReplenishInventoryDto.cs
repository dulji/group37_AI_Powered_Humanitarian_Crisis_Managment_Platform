using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class ReplenishInventoryDto
    {
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}