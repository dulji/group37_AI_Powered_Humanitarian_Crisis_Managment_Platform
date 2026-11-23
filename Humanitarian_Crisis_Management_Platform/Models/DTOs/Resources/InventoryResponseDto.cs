namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class InventoryResponseDto
    {
        public int Id { get; set; }

        public int ResourceId { get; set; }

        public string ResourceName { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public int ReservedQuantity { get; set; }

        public int AvailableQuantity { get; set; }

        public int MinimumStockLevel { get; set; }

        public bool IsLowStock { get; set; }

        public DateTime LastUpdated { get; set; }
    }
}