using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces
{
    public interface IResourceAssignmentService
    {
        Task<ResourceAssignment> AssignResourceAsync(
          Guid resourceId,
          Guid requestId,
          int quantity);

        Task<IEnumerable<ResourceAssignment>> GetAssignmentsByRequestAsync(
            Guid requestId);

        Task<bool> CancelAssignmentAsync(Guid assignmentId);
    }
}
