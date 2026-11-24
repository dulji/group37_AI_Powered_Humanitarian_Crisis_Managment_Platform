using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class ShelterAllocation : BaseEntity
    {
        public Guid ShelterId { get; set; }
        public Guid RequestId { get; set; }

        public int PeopleCount { get; set; }
        public DateTime AllocationDate { get; set; } = DateTime.UtcNow;

        public string Status { get; set; } = "Allocated";
    }
}
