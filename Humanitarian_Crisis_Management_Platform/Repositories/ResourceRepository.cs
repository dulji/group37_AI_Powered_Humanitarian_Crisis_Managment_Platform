using Humanitarian_Crisis_Management_Platform.Data;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Repositories
{
    public class ResourceRepository : IResourceRepository
    {
        private readonly AppDbContext _context;

        public ResourceRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<Resource?> GetByIdAsync(int id)
        {
            return await _context.Resources
                .FirstOrDefaultAsync(r => r.Id == id);
        }

        public async Task<IEnumerable<Resource>> GetAllAsync()
        {
            return await _context.Resources
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.Resources
                .AnyAsync(r => r.Id == id);
        }

        public async Task AddAsync(Resource resource)
        {
            await _context.Resources.AddAsync(resource);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Resource resource)
        {
            _context.Resources.Update(resource);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Resource resource)
        {
            _context.Resources.Remove(resource);
            await _context.SaveChangesAsync();
        }
    }
}