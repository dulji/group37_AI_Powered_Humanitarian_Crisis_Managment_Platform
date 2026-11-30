using System;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class AiRecommendation : BaseEntity
    {
        public Guid RequestId { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Suggestion { get; set; } = string.Empty;
        public double Confidence { get; set; }
        public string Rationale { get; set; } = string.Empty;
    }
}