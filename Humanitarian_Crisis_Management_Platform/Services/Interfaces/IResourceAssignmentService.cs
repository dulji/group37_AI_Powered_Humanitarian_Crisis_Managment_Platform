using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;

namespace Humanitarian_Crisis_Management_Platform.Services.Interfaces
{
    public interface IResourceAssignmentService
    {
        Task<IEnumerable<AssignmentResponseDto>> GetAllAsync();

        Task<AssignmentResponseDto?> GetByIdAsync(int id);

        Task<IEnumerable<AssignmentResponseDto>> GetByInventoryRecordIdAsync(
            int inventoryRecordId);

        Task<IEnumerable<AssignmentResponseDto>> GetByStatusAsync(
            string status);

        Task<AssignmentResponseDto?> CreateAsync(CreateAssignmentDto dto);

        Task<bool> DispatchAsync(int id);

        Task<bool> DeliverAsync(int id);

        Task<bool> CancelAsync(int id);
    }
}