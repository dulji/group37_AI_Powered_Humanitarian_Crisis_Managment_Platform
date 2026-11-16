using System;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class AssistanceRequest : BaseEntity
    {
        public Guid CitizenId { get; set; }
        public Guid CrisisEventId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Urgency { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Status { get; set; } = "Pending";
        public int Priority { get; set; }
        public bool IsPossibleDuplicate { get; set; }
        public Guid? DuplicateOfId { get; set; }
    }
}