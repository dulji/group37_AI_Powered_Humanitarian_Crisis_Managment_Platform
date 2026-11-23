using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;

namespace Humanitarian_Crisis_Management_Platform.Services.Interfaces
{
    public interface IInventoryService
    {
        Task<IEnumerable<InventoryResponseDto>> GetAllAsync();

        Task<InventoryResponseDto?> GetByIdAsync(int id);

        Task<IEnumerable<InventoryResponseDto>> GetByResourceIdAsync(
            int resourceId);

        Task<IEnumerable<InventoryResponseDto>> GetByLocationAsync(
            string location);

        Task<IEnumerable<InventoryResponseDto>> GetLowStockAsync();

        Task<InventoryResponseDto?> CreateAsync(CreateInventoryDto dto);

        Task<bool> UpdateAsync(int id, UpdateInventoryDto dto);

        Task<bool> ReplenishAsync(int id, ReplenishInventoryDto dto);

        Task<bool> DeleteAsync(int id);
    }
}