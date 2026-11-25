using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class ResourceAssignment : BaseEntity
    {
        public Guid ResourceId { get; set; }
        public Guid RequestId { get; set; }
        public int Quantity { get; set; }
        public DateTime AssignmentDate { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Assigned";
    }
    
    
}
