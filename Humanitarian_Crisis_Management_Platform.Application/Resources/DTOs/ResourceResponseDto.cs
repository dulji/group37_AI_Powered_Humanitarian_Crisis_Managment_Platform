using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs
{
    public class ResourceResponseDto
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public int TotalQuantity { get; set; }

        public int AvailableQuantity { get; set; }

        public int MinimumStockLevel { get; set; }

        public bool IsActive { get; set; }

        public bool IsLowStock { get; set; }
    }
}
