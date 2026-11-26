
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Repositories;

public class CitizenProfileRepository : ICitizenProfileRepository
{
    private readonly AppDbContext _db;

    public CitizenProfileRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<CitizenProfile?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return _db.CitizenProfiles
            .FirstOrDefaultAsync(
                profile => profile.UserId == userId,
                cancellationToken);
    }

    public async Task AddAsync(
        CitizenProfile profile,
        CancellationToken cancellationToken = default)
    {
        await _db.CitizenProfiles.AddAsync(profile, cancellationToken);
    }

    public void Update(CitizenProfile profile)
    {
        _db.CitizenProfiles.Update(profile);
    }
}
