using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Common;

namespace Humanitarian_Crisis_Management_Platform.Domain.Entities
{
    public class Shelter : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;

        public double Latitude { get; set; }

        public double Longitude { get; set; }

        public int Capacity { get; set; }

        public int CurrentOccupancy { get; set; }

        public string Facilities { get; set; } = string.Empty;

        public bool IsAccessible { get; set; }

        public bool IsActive { get; set; } = true;

        // SQL Server concurrency control
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    }
}
