using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;


namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class PartnerResourceRequest : BaseEntity
    {
        public string PartnerName { get; set; } = string.Empty;

        public Guid ResourceId { get; set; }

        public int RequestedQuantity { get; set; }

        public string Notes { get; set; } = string.Empty;

        public string Status { get; set; } = "Pending";

        public DateTime? ReviewedAt { get; set; }
    }
}