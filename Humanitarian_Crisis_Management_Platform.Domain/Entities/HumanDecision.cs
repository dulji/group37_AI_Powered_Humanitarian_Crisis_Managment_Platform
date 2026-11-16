using System;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class HumanDecision : BaseEntity
    {
        public Guid RecommendationId { get; set; }
        public string Decision { get; set; } = string.Empty; // approve, modify, reject, defer
        public Guid DecidedById { get; set; }
        public DateTime DecidedAt { get; set; } = DateTime.UtcNow;
        public string Note { get; set; } = string.Empty;
    }
}