using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs
{
    public class CreateShelterDto
    {
        [Required]
        [StringLength(200, MinimumLength = 2)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(500)]
        public string Address { get; set; } = string.Empty;

        [Range(1, 100000)]
        public int Capacity { get; set; }

        [Range(-90, 90)]
        public double Latitude { get; set; }

        [Range(-180, 180)]
        public double Longitude { get; set; }

        public bool IsAccessible { get; set; }

        [StringLength(1000)]
        public string Facilities { get; set; } = string.Empty;
    }
}
