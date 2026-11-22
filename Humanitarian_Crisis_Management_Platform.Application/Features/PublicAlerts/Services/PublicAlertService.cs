
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.Services;

public class PublicAlertService
{
    private readonly IPublicAlertRepository _repository;
    private readonly IAppDbContext _context;
    private readonly IMessagePublisher _messagePublisher;

    public PublicAlertService(
        IPublicAlertRepository repository,
        IAppDbContext context,
        IMessagePublisher messagePublisher)
    {
        _repository = repository;
        _context = context;
        _messagePublisher = messagePublisher;
    }

    public async Task<PublicAlertDto> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var alert = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (alert == null)
        {
            throw new NotFoundException("PublicAlert", id);
        }

        return MapToDto(alert);
    }

    public async Task<List<PublicAlertDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var alerts = await _repository.GetAllAsync(
            cancellationToken);

        return alerts.Select(MapToDto).ToList();
    }

    public async Task<PublicAlertDto> CreateAsync(
        CreatePublicAlertDto dto,
        CancellationToken cancellationToken = default)
    {
        if (dto.CrisisEventId == Guid.Empty)
        {
            throw new ArgumentException(
                "CrisisEventId is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            throw new ArgumentException(
                "Alert title is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Message))
        {
            throw new ArgumentException(
                "Alert message is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Language))
        {
            throw new ArgumentException(
                "Alert language is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Severity))
        {
            throw new ArgumentException(
                "Alert severity is required.");
        }

        if (dto.PublishedById == Guid.Empty)
        {
            throw new ArgumentException(
                "PublishedById is required.");
        }

        if (dto.ExpiresAt.HasValue &&
            dto.ExpiresAt.Value <= DateTime.UtcNow)
        {
            throw new ArgumentException(
                "Expiration date must be in the future.");
        }

        var alert = new PublicAlert
        {
            CrisisEventId = dto.CrisisEventId,
            Title = dto.Title.Trim(),
            Message = dto.Message.Trim(),
            Language = dto.Language.Trim(),
            Severity = dto.Severity.Trim(),
            PublishedById = dto.PublishedById,
            PublishedAt = DateTime.UtcNow,
            ExpiresAt = dto.ExpiresAt
        };

        await _repository.AddAsync(alert, cancellationToken);

        var alertDto = MapToDto(alert);

        await _messagePublisher.PublishAsync(
             "PublicAlertCreated",
              alertDto,
              cancellationToken,
              alert.Id);

        await _context.SaveChangesAsync(cancellationToken);

        return alertDto;
    }

    public async Task<PublicAlertDto> UpdateAsync(
        Guid id,
        UpdatePublicAlertDto dto,
        CancellationToken cancellationToken = default)
    {
        var alert = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (alert == null)
        {
            throw new NotFoundException("PublicAlert", id);
        }

        if (dto.CrisisEventId == Guid.Empty)
        {
            throw new ArgumentException(
                "CrisisEventId is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            throw new ArgumentException(
                "Alert title is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Message))
        {
            throw new ArgumentException(
                "Alert message is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Language))
        {
            throw new ArgumentException(
                "Alert language is required.");
        }

        if (string.IsNullOrWhiteSpace(dto.Severity))
        {
            throw new ArgumentException(
                "Alert severity is required.");
        }

        if (dto.PublishedById == Guid.Empty)
        {
            throw new ArgumentException(
                "PublishedById is required.");
        }

        if (dto.ExpiresAt.HasValue &&
            dto.ExpiresAt.Value <= DateTime.UtcNow)
        {
            throw new ArgumentException(
                "Expiration date must be in the future.");
        }

        alert.CrisisEventId = dto.CrisisEventId;
        alert.Title = dto.Title.Trim();
        alert.Message = dto.Message.Trim();
        alert.Language = dto.Language.Trim();
        alert.Severity = dto.Severity.Trim();
        alert.PublishedById = dto.PublishedById;
        alert.ExpiresAt = dto.ExpiresAt;
        alert.UpdatedAt = DateTime.UtcNow;

        _repository.Update(alert);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(alert);
    }

    public async Task DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var alert = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (alert == null)
        {
            throw new NotFoundException("PublicAlert", id);
        }

        _repository.Delete(alert);

        await _context.SaveChangesAsync(cancellationToken);
    }

    private static PublicAlertDto MapToDto(PublicAlert alert)
    {
        return new PublicAlertDto
        {
            Id = alert.Id,
            CrisisEventId = alert.CrisisEventId,
            Title = alert.Title,
            Message = alert.Message,
            Language = alert.Language,
            Severity = alert.Severity,
            PublishedById = alert.PublishedById,
            PublishedAt = alert.PublishedAt,
            ExpiresAt = alert.ExpiresAt
        };
    }
}
