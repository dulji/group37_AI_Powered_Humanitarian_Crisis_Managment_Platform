using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs
{
    public class CreateResourceAssignmentDto
    {
        public Guid RequestId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}
