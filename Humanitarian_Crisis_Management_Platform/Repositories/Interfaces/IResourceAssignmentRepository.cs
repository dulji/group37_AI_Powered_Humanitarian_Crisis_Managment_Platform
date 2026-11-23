using Humanitarian_Crisis_Management_Platform.Models.Entities;

namespace Humanitarian_Crisis_Management_Platform.Repositories.Interfaces
{
    public interface IResourceAssignmentRepository
    {
        Task<ResourceAssignment?> GetByIdAsync(int id);

        Task<IEnumerable<ResourceAssignment>> GetAllAsync();

        Task<IEnumerable<ResourceAssignment>> GetByInventoryRecordIdAsync(
            int inventoryRecordId);

        Task<IEnumerable<ResourceAssignment>> GetByStatusAsync(
            string status);

        Task AddAsync(ResourceAssignment assignment);

        Task UpdateAsync(ResourceAssignment assignment);
    }
}