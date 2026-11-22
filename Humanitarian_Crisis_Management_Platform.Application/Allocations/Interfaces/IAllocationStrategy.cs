using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces
{
    public interface IAllocationStrategy
    {
        Shelter? SelectShelter(
            IEnumerable<Shelter> shelters,
            int peopleCount,
            bool requiresAccessibility);
    }
}
