using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs
{
    public class CreatePartnerResourceRequestDto
    {
        public string PartnerName { get; set; } = string.Empty;

        public Guid ResourceId { get; set; }

        public int RequestedQuantity { get; set; }

        public string Notes { get; set; } = string.Empty;

    }
}
