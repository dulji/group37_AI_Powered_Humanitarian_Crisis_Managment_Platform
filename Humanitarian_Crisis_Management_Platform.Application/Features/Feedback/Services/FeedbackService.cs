using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.Services;

public class FeedbackService
{
    private readonly IFeedbackRepository _repository;
    private readonly IAppDbContext _context;

    public FeedbackService(
        IFeedbackRepository repository,
        IAppDbContext context)
    {
        _repository = repository;
        _context = context;
    }

    public async Task<FeedbackDto> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var feedback = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (feedback == null)
        {
            throw new NotFoundException("Feedback", id);
        }

        return MapToDto(feedback);
    }

    public async Task<List<FeedbackDto>> GetByCitizenIdAsync(
        Guid citizenId,
        CancellationToken cancellationToken = default)
    {
        if (citizenId == Guid.Empty)
        {
            throw new ArgumentException("CitizenId is required.");
        }

        var feedbackList = await _repository.GetByCitizenIdAsync(
            citizenId, cancellationToken);

        return feedbackList.Select(MapToDto).ToList();
    }

    public async Task<FeedbackDto> CreateAsync(
        CreateFeedbackDto dto,
        CancellationToken cancellationToken = default)
    {
        if (dto.RequestId == Guid.Empty)
        {
            throw new ArgumentException("RequestId is required.");
        }

        if (dto.CitizenId == Guid.Empty)
        {
            throw new ArgumentException("CitizenId is required.");
        }

        ValidateFeedback(dto.Rating, dto.Comment);

        var feedback = new Humanitarian_Crisis_Management_Platform.Domain.Entities.Feedback
        {
             RequestId = dto.RequestId,
             CitizenId = dto.CitizenId,
             Rating = dto.Rating,
             Comment = dto.Comment.Trim(),
             SubmittedAt = DateTime.UtcNow
        };

        await _repository.AddAsync(feedback, cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(feedback);
    }

    public async Task<FeedbackDto> UpdateAsync(
        Guid id,
        UpdateFeedbackDto dto,
        CancellationToken cancellationToken = default)
    {
        var feedback = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (feedback == null)
        {
            throw new NotFoundException("Feedback", id);
        }

        ValidateFeedback(dto.Rating, dto.Comment);

        feedback.Rating = dto.Rating;
        feedback.Comment = dto.Comment.Trim();

        _repository.Update(feedback);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(feedback);
    }

    public async Task DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var feedback = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (feedback == null)
        {
            throw new NotFoundException("Feedback", id);
        }

        _repository.Delete(feedback);

        await _context.SaveChangesAsync(cancellationToken);
    }

    private static void ValidateFeedback(
        int rating,
        string? comment)
    {
        if (rating < 1 || rating > 5)
        {
            throw new ArgumentException(
                "Rating must be between 1 and 5.");
        }

        if (string.IsNullOrWhiteSpace(comment))
        {
            throw new ArgumentException(
                "Feedback comment is required.");
        }

        if (comment.Trim().Length > 2000)
        {
            throw new ArgumentException(
                "Feedback comment cannot exceed 2000 characters.");
        }
    }

    private static FeedbackDto MapToDto(Humanitarian_Crisis_Management_Platform.Domain.Entities.Feedback feedback)
    {
        return new FeedbackDto
        {
            Id = feedback.Id,
            RequestId = feedback.RequestId,
            CitizenId = feedback.CitizenId,
            Rating = feedback.Rating,
            Comment = feedback.Comment,
            SubmittedAt = feedback.SubmittedAt
        };
    }
}
