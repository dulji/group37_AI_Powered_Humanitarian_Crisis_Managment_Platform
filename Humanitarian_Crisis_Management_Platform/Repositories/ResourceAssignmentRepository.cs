using Humanitarian_Crisis_Management_Platform.Data;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Repositories
{
    public class ResourceAssignmentRepository : IResourceAssignmentRepository
    {
        private readonly AppDbContext _context;

        public ResourceAssignmentRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ResourceAssignment?> GetByIdAsync(int id)
        {
            return await _context.ResourceAssignments
                .Include(a => a.InventoryRecord)
                .ThenInclude(i => i!.Resource)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<IEnumerable<ResourceAssignment>> GetAllAsync()
        {
            return await _context.ResourceAssignments
                .Include(a => a.InventoryRecord)
                .ThenInclude(i => i!.Resource)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<ResourceAssignment>>
            GetByInventoryRecordIdAsync(int inventoryRecordId)
        {
            return await _context.ResourceAssignments
                .Include(a => a.InventoryRecord)
                .ThenInclude(i => i!.Resource)
                .Where(a => a.InventoryRecordId == inventoryRecordId)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<ResourceAssignment>>
            GetByStatusAsync(string status)
        {
            return await _context.ResourceAssignments
                .Include(a => a.InventoryRecord)
                .ThenInclude(i => i!.Resource)
                .Where(a => a.Status == status)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task AddAsync(ResourceAssignment assignment)
        {
            await _context.ResourceAssignments.AddAsync(assignment);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ResourceAssignment assignment)
        {
            _context.ResourceAssignments.Update(assignment);
            await _context.SaveChangesAsync();
        }
    }
}