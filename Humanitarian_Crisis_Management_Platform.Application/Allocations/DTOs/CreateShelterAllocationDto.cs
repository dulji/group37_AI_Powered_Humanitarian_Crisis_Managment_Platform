using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations;

namespace Humanitarian_Crisis_Management_Platform.Application.Allocations.DTOs
{
    public class CreateShelterAllocationDto
    {

        public Guid RequestId { get; set; }

        [Range(1, int.MaxValue)]
        public int PeopleCount { get; set; }

        public bool RequiresAccessibility { get; set; }
    }
}
