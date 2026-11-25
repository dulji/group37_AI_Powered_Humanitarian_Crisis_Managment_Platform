using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class InventoryRecord : BaseEntity
    {
        public Guid ResourceId { get; set; }

        public string TransactionType { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public string Notes { get; set; } = string.Empty;
    }
}
