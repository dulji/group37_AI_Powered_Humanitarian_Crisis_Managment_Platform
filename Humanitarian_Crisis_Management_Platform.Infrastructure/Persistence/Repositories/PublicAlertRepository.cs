
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Repositories;

public class PublicAlertRepository : IPublicAlertRepository
{
    private readonly AppDbContext _db;

    public PublicAlertRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<PublicAlert?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return _db.PublicAlerts
            .FirstOrDefaultAsync(
                alert => alert.Id == id,
                cancellationToken);
    }

    public Task<List<PublicAlert>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return _db.PublicAlerts
            .OrderByDescending(alert => alert.PublishedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(
        PublicAlert alert,
        CancellationToken cancellationToken = default)
    {
        await _db.PublicAlerts.AddAsync(alert, cancellationToken);
    }

    public void Update(PublicAlert alert)
    {
        _db.PublicAlerts.Update(alert);
    }

    public void Delete(PublicAlert alert)
    {
        _db.PublicAlerts.Remove(alert);
    }
}
