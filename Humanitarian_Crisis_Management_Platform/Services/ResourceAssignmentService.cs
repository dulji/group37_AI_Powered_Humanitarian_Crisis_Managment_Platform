using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Services
{
    public class ResourceAssignmentService : IResourceAssignmentService
    {
        private readonly IResourceAssignmentRepository _assignmentRepository;
        private readonly IInventoryRepository _inventoryRepository;

        public ResourceAssignmentService(
            IResourceAssignmentRepository assignmentRepository,
            IInventoryRepository inventoryRepository)
        {
            _assignmentRepository = assignmentRepository;
            _inventoryRepository = inventoryRepository;
        }

        public async Task<IEnumerable<AssignmentResponseDto>> GetAllAsync()
        {
            var assignments = await _assignmentRepository.GetAllAsync();

            return assignments.Select(MapToDto);
        }

        public async Task<AssignmentResponseDto?> GetByIdAsync(int id)
        {
            var assignment = await _assignmentRepository.GetByIdAsync(id);

            return assignment == null ? null : MapToDto(assignment);
        }

        public async Task<IEnumerable<AssignmentResponseDto>>
            GetByInventoryRecordIdAsync(int inventoryRecordId)
        {
            var assignments = await _assignmentRepository
                .GetByInventoryRecordIdAsync(inventoryRecordId);

            return assignments.Select(MapToDto);
        }

        public async Task<IEnumerable<AssignmentResponseDto>>
            GetByStatusAsync(string status)
        {
            var assignments = await _assignmentRepository
                .GetByStatusAsync(status);

            return assignments.Select(MapToDto);
        }

        // Reserve stock when an assignment is created.
        public async Task<AssignmentResponseDto?> CreateAsync(
            CreateAssignmentDto dto)
        {
            var inventory = await _inventoryRepository
                .GetByIdAsync(dto.InventoryRecordId);

            if (inventory == null)
                return null;

            int availableQuantity =
                inventory.Quantity - inventory.ReservedQuantity;

            if (dto.Quantity <= 0 || dto.Quantity > availableQuantity)
            {
                throw new InvalidOperationException(
                    $"Insufficient stock. Available quantity: {availableQuantity}.");
            }

            inventory.ReservedQuantity += dto.Quantity;
            inventory.LastUpdated = DateTime.UtcNow;

            await _inventoryRepository.UpdateAsync(inventory);

            var assignment = new ResourceAssignment
            {
                InventoryRecordId = inventory.Id,
                InventoryRecord = inventory,
                Quantity = dto.Quantity,
                Destination = dto.Destination.Trim(),
                AssignedTo = dto.AssignedTo.Trim(),
                Status = "Reserved",
                AssignedAt = DateTime.UtcNow
            };

            await _assignmentRepository.AddAsync(assignment);

            return MapToDto(assignment);
        }

        // Dispatch reserved stock out of the warehouse.
        public async Task<bool> DispatchAsync(int id)
        {
            var assignment = await _assignmentRepository.GetByIdAsync(id);

            if (assignment == null)
                return false;

            if (assignment.Status != "Reserved")
            {
                throw new InvalidOperationException(
                    "Only reserved assignments can be dispatched.");
            }

            var inventory = await _inventoryRepository
                .GetByIdAsync(assignment.InventoryRecordId);

            if (inventory == null)
                return false;

            if (inventory.ReservedQuantity < assignment.Quantity ||
                inventory.Quantity < assignment.Quantity)
            {
                throw new InvalidOperationException(
                    "Inventory quantities are inconsistent.");
            }

            // Stock leaves the warehouse.
            inventory.Quantity -= assignment.Quantity;
            inventory.ReservedQuantity -= assignment.Quantity;
            inventory.LastUpdated = DateTime.UtcNow;

            assignment.Status = "Dispatched";
            assignment.DispatchedAt = DateTime.UtcNow;

            await _inventoryRepository.UpdateAsync(inventory);
            await _assignmentRepository.UpdateAsync(assignment);

            return true;
        }

        // Confirm that the dispatched resources reached the destination.
        public async Task<bool> DeliverAsync(int id)
        {
            var assignment = await _assignmentRepository.GetByIdAsync(id);

            if (assignment == null)
                return false;

            if (assignment.Status != "Dispatched")
            {
                throw new InvalidOperationException(
                    "Only dispatched assignments can be delivered.");
            }

            assignment.Status = "Delivered";
            assignment.DeliveredAt = DateTime.UtcNow;

            await _assignmentRepository.UpdateAsync(assignment);

            return true;
        }

        // Cancel a reservation and release the reserved stock.
        public async Task<bool> CancelAsync(int id)
        {
            var assignment = await _assignmentRepository.GetByIdAsync(id);

            if (assignment == null)
                return false;

            if (assignment.Status != "Reserved")
            {
                throw new InvalidOperationException(
                    "Only reserved assignments can be cancelled.");
            }

            var inventory = await _inventoryRepository
                .GetByIdAsync(assignment.InventoryRecordId);

            if (inventory == null)
                return false;

            if (inventory.ReservedQuantity < assignment.Quantity)
            {
                throw new InvalidOperationException(
                    "Reserved inventory is inconsistent.");
            }

            inventory.ReservedQuantity -= assignment.Quantity;
            inventory.LastUpdated = DateTime.UtcNow;

            assignment.Status = "Cancelled";

            await _inventoryRepository.UpdateAsync(inventory);
            await _assignmentRepository.UpdateAsync(assignment);

            return true;
        }

        private static AssignmentResponseDto MapToDto(
            ResourceAssignment assignment)
        {
            return new AssignmentResponseDto
            {
                Id = assignment.Id,
                InventoryRecordId = assignment.InventoryRecordId,
                ResourceName = assignment.InventoryRecord?.Resource?.Name
                    ?? "Unknown",
                Quantity = assignment.Quantity,
                Destination = assignment.Destination,
                AssignedTo = assignment.AssignedTo,
                Status = assignment.Status,
                AssignedAt = assignment.AssignedAt,
                DispatchedAt = assignment.DispatchedAt,
                DeliveredAt = assignment.DeliveredAt
            };
        }
    }
}