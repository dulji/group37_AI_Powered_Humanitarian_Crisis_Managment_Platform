namespace Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources
{
    public class AssignmentResponseDto
    {
        public int Id { get; set; }

        public int InventoryRecordId { get; set; }

        public string ResourceName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public string Destination { get; set; } = string.Empty;

        public string AssignedTo { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        public System.DateTime AssignedAt { get; set; }

        public System.DateTime? DispatchedAt { get; set; }

        public System.DateTime? DeliveredAt { get; set; }
    }
}