namespace Humanitarian_Crisis_Management_Platform.Models.Entities
{
    public class InventoryRecord
    {
        public int Id { get; set; }

        public int ResourceId { get; set; }

        public Resource? Resource { get; set; }

        public string Location { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public int ReservedQuantity { get; set; }

        public int MinimumStockLevel { get; set; }

        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;

        public int AvailableQuantity => Quantity - ReservedQuantity;
    }
}
