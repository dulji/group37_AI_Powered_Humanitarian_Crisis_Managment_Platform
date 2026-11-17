using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;

public class AssistanceRequestService : IAssistanceRequestService
{
    private readonly IAppDbContext _context;

    public AssistanceRequestService(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AssistanceRequest>> GetAllRequestsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.AssistanceRequests
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public async Task<AssistanceRequest?> GetRequestByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.AssistanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
    }

    public async Task<Guid> CreateRequestAsync(AssistanceRequest request, CancellationToken cancellationToken = default)
    {
        _context.AssistanceRequests.Add(request);
        await _context.SaveChangesAsync(cancellationToken);
        return request.Id;
    }
}