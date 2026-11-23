using Humanitarian_Crisis_Management_Platform.Models.Entities;

namespace Humanitarian_Crisis_Management_Platform.Repositories.Interfaces
{
    public interface IResourceRepository
    {
        Task<Resource?> GetByIdAsync(int id);

        Task<IEnumerable<Resource>> GetAllAsync();

        Task<bool> ExistsAsync(int id);

        Task AddAsync(Resource resource);

        Task UpdateAsync(Resource resource);

        Task DeleteAsync(Resource resource);
    }
}