using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces
{
    public interface IResourceService
    {
        Task<IEnumerable<ResourceResponseDto>> GetAllResourcesAsync();

        Task<IEnumerable<ResourceResponseDto>> GetLowStockResourcesAsync();

        Task<IEnumerable<ResourceResponseDto>> GetAlternativeResourcesAsync(Guid resourceId);

        Task<IEnumerable<InventoryRecordResponseDto>> GetInventoryHistoryAsync(Guid resourceId);

        Task<ResourceResponseDto?> GetResourceByIdAsync(Guid id);

        Task<ResourceResponseDto> CreateResourceAsync(CreateResourceDto dto);

        Task<ResourceResponseDto?> UpdateResourceAsync(Guid id, UpdateResourceDto dto);

        Task<bool> DeleteResourceAsync(Guid id);

        Task<ResourceResponseDto> AddStockAsync(Guid resourceId, int quantity, string notes);

        Task<ResourceResponseDto> DispatchStockAsync(Guid resourceId, int quantity, string notes);

        


    }
}
