using System;
using System.Collections.Generic;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs
{
    public class ShelterResponseDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int Occupancy { get; set; }
        public int AvailableCapacity { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public bool IsAccessible { get; set; }
        public string Facilities { get; set; } = string.Empty;
    }
}
