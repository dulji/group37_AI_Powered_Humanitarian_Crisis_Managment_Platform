using System;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class OperationalArea : BaseEntity
    {
        public Guid CrisisEventId { get; set; }
        public string Name { get; set; } = string.Empty;
        public double CentreLatitude { get; set; }
        public double CentreLongitude { get; set; }
        public double RadiusKm { get; set; }
    }
}