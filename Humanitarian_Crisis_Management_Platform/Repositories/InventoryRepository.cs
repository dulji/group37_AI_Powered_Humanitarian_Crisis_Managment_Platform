using Humanitarian_Crisis_Management_Platform.Data;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Repositories
{
    public class InventoryRepository : IInventoryRepository
    {
        private readonly AppDbContext _context;

        public InventoryRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<InventoryRecord?> GetByIdAsync(int id)
        {
            return await _context.InventoryRecords
                .Include(i => i.Resource)
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public async Task<IEnumerable<InventoryRecord>> GetAllAsync()
        {
            return await _context.InventoryRecords
                .Include(i => i.Resource)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<InventoryRecord>> GetByResourceIdAsync(
            int resourceId)
        {
            return await _context.InventoryRecords
                .Include(i => i.Resource)
                .Where(i => i.ResourceId == resourceId)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<InventoryRecord>> GetByLocationAsync(
            string location)
        {
            return await _context.InventoryRecords
                .Include(i => i.Resource)
                .Where(i => i.Location == location)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<IEnumerable<InventoryRecord>> GetLowStockAsync()
        {
            return await _context.InventoryRecords
                .Include(i => i.Resource)
                .Where(i => i.Quantity - i.ReservedQuantity
                    <= i.MinimumStockLevel)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.InventoryRecords
                .AnyAsync(i => i.Id == id);
        }

        public async Task AddAsync(InventoryRecord inventory)
        {
            await _context.InventoryRecords.AddAsync(inventory);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(InventoryRecord inventory)
        {
            _context.InventoryRecords.Update(inventory);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(InventoryRecord inventory)
        {
            _context.InventoryRecords.Remove(inventory);
            await _context.SaveChangesAsync();
        }
    }
}