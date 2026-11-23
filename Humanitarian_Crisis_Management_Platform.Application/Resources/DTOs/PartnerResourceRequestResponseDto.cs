using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs
{
    public class PartnerResourceRequestResponseDto
    {
        public Guid Id { get; set; }

        public string PartnerName { get; set; } = string.Empty;

        public Guid ResourceId { get; set; }

        public int RequestedQuantity { get; set; }

        public string Notes { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        public DateTime? ReviewedAt { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
