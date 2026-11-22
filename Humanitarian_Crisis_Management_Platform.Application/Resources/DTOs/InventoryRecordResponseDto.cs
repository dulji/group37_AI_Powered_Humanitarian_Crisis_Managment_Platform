using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs
{
    public class InventoryRecordResponseDto
    {
        public Guid Id { get; set; }

        public Guid ResourceId { get; set; }

        public string TransactionType { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}
