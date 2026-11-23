using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;

namespace Humanitarian_Crisis_Management_Platform.Services.Interfaces
{
    public interface IResourceService
    {
        Task<IEnumerable<ResourceResponseDto>> GetAllAsync();

        Task<ResourceResponseDto?> GetByIdAsync(int id);

        Task<ResourceResponseDto> CreateAsync(CreateResourceDto dto);

        Task<bool> UpdateAsync(int id, UpdateResourceDto dto);

        Task<bool> DeleteAsync(int id);
    }
}