using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class Resource : BaseEntity 
    {
        public string Name { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public int TotalQuantity { get; set; }

        public int AvailableQuantity { get; set; }

        public int MinimumStockLevel { get; set; }

        public bool IsActive { get; set; } = true;

        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    }
}
