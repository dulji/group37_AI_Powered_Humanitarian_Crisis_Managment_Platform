using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Allocations.Services
{
    public class CapacityBasedAllocationStrategy : IAllocationStrategy
    {
        public Shelter? SelectShelter(
            IEnumerable<Shelter> shelters,
            int peopleCount,
            bool requiresAccessibility)
        {
            if (peopleCount <= 0)
                return null;

            return shelters
                .Where(s => s.IsActive)
                .Where(s => s.CurrentOccupancy >= 0 &&
                            s.CurrentOccupancy <= s.Capacity &&
                            s.Capacity - s.CurrentOccupancy >= peopleCount)

                .Where(s => !requiresAccessibility || s.IsAccessible)
                .OrderBy(s => s.Capacity - s.CurrentOccupancy)
                .FirstOrDefault();
        }
    }
}
