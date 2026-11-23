namespace Humanitarian_Crisis_Management_Platform.Models.Entities
{
    public class ResourceAssignment
    {
        public int Id { get; set; }

        public int InventoryRecordId { get; set; }

        public InventoryRecord? InventoryRecord { get; set; }

        public int Quantity { get; set; }

        public string Destination { get; set; } = string.Empty;

        public string AssignedTo { get; set; } = string.Empty;

        public string Status { get; set; } = "Reserved";

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        public DateTime? DispatchedAt { get; set; }

        public DateTime? DeliveredAt { get; set; }
    }
}
