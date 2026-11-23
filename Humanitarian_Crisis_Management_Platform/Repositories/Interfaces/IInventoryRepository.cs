using Humanitarian_Crisis_Management_Platform.Models.Entities;

namespace Humanitarian_Crisis_Management_Platform.Repositories.Interfaces
{
    public interface IInventoryRepository
    {
        Task<InventoryRecord?> GetByIdAsync(int id);

        Task<IEnumerable<InventoryRecord>> GetAllAsync();

        Task<IEnumerable<InventoryRecord>> GetByResourceIdAsync(int resourceId);

        Task<IEnumerable<InventoryRecord>> GetByLocationAsync(string location);

        Task<IEnumerable<InventoryRecord>> GetLowStockAsync();

        Task<bool> ExistsAsync(int id);

        Task AddAsync(InventoryRecord inventory);

        Task UpdateAsync(InventoryRecord inventory);

        Task DeleteAsync(InventoryRecord inventory);
    }
}