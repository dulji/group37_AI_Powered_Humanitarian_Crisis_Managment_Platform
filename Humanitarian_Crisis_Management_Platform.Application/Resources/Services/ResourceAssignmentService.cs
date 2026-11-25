using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.Services
{
    public class ResourceAssignmentService : IResourceAssignmentService
    {
        private readonly IAppDbContext _dbContext;

        public ResourceAssignmentService(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<ResourceAssignment> AssignResourceAsync(
            Guid resourceId,
            Guid requestId,
            int quantity)
        {
            if (resourceId == Guid.Empty)
                throw new BadRequestException("A valid resource ID is required.");

            if (requestId == Guid.Empty)
                throw new BadRequestException("A valid request ID is required.");

            if (quantity <= 0)
                throw new BadRequestException(
                    "Assignment quantity must be greater than zero.");

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == resourceId && r.IsActive);

            if (resource == null)
                throw new BadRequestException("Resource not found.");

            if (resource.AvailableQuantity < quantity)
                throw new BadRequestException(
                    "Insufficient available resource quantity.");

            resource.AvailableQuantity -= quantity;
            resource.UpdatedAt = DateTime.UtcNow;

            var assignment = new ResourceAssignment
            {
                ResourceId = resourceId,
                RequestId = requestId,
                Quantity = quantity,
                AssignmentDate = DateTime.UtcNow,
                Status = "Assigned"
            };

            _dbContext.ResourceAssignments.Add(assignment);

            var inventoryRecord = new InventoryRecord
            {
                ResourceId = resourceId,
                TransactionType = "OUT",
                Quantity = quantity,
                Notes = $"Assigned to request {requestId}"
            };

            _dbContext.InventoryRecords.Add(inventoryRecord);

            await _dbContext.SaveChangesAsync();

            return assignment;
        }

        public async Task<IEnumerable<ResourceAssignment>>
            GetAssignmentsByRequestAsync(Guid requestId)
        {
            if (requestId == Guid.Empty)
                throw new BadRequestException("A valid request ID is required.");

            return await _dbContext.ResourceAssignments
                .AsNoTracking()
                .Where(a => a.RequestId == requestId)
                .ToListAsync();
        }

        public async Task<bool> CancelAssignmentAsync(Guid assignmentId)
        {
            if (assignmentId == Guid.Empty)
                throw new BadRequestException("A valid assignment ID is required.");

            var assignment = await _dbContext.ResourceAssignments
                .FirstOrDefaultAsync(a =>
                    a.Id == assignmentId && a.Status == "Assigned");

            if (assignment == null)
                return false;

            var resource = await _dbContext.Resources
                .FirstOrDefaultAsync(r => r.Id == assignment.ResourceId);

            if (resource == null)
                throw new BadRequestException("Resource not found.");

            int newAvailableQuantity;

            try
            {
                newAvailableQuantity = checked(
                    resource.AvailableQuantity + assignment.Quantity);
            }
            catch (OverflowException)
            {
                throw new BadRequestException(
                    "Returned quantity exceeds the maximum allowed stock value.");
            }

            resource.AvailableQuantity = newAvailableQuantity;



            resource.UpdatedAt = DateTime.UtcNow;
            assignment.Status = "Cancelled";
            assignment.UpdatedAt = DateTime.UtcNow;

            _dbContext.InventoryRecords.Add(new InventoryRecord
            {
                ResourceId = resource.Id,
                TransactionType = "IN",
                Quantity = assignment.Quantity,
                Notes = $"Returned from cancelled assignment {assignment.Id}"
            });

            await _dbContext.SaveChangesAsync();

            return true;
        }
    }
}
