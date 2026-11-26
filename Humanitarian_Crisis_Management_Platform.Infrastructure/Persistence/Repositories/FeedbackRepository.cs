
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Repositories;

public class FeedbackRepository : IFeedbackRepository
{
    private readonly AppDbContext _db;

    public FeedbackRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<Feedback?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return _db.Feedbacks
            .FirstOrDefaultAsync(
                feedback => feedback.Id == id,
                cancellationToken);
    }

    public Task<List<Feedback>> GetByCitizenIdAsync(
        Guid citizenId,
        CancellationToken cancellationToken = default)
    {
        return _db.Feedbacks
            .Where(feedback => feedback.CitizenId == citizenId)
            .OrderByDescending(feedback => feedback.SubmittedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(
        Feedback feedback,
        CancellationToken cancellationToken = default)
    {
        await _db.Feedbacks.AddAsync(feedback, cancellationToken);
    }

    public void Update(Feedback feedback)
    {
        _db.Feedbacks.Update(feedback);
    }

    public void Delete(Feedback feedback)
    {
        _db.Feedbacks.Remove(feedback);
    }
}
