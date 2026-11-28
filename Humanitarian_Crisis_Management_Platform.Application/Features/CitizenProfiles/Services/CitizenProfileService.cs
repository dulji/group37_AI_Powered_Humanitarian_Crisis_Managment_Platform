
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;

namespace Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.Services;

public class CitizenProfileService
{
    private readonly ICitizenProfileRepository _repository;
    private readonly IAppDbContext _context;

    public CitizenProfileService(
        ICitizenProfileRepository repository,
        IAppDbContext context)
    {
        _repository = repository;
        _context = context;
    }

    public async Task<CitizenProfileDto> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var profile = await _repository.GetByUserIdAsync(
            userId, cancellationToken);

        if (profile == null)
        {
            throw new NotFoundException("CitizenProfile", userId);
        }

        return MapToDto(profile);
    }

    public async Task<CitizenProfileDto> CreateAsync(
        CreateCitizenProfileDto dto,
        CancellationToken cancellationToken = default)
    {
        if (dto.UserId == Guid.Empty)
        {
            throw new ArgumentException("UserId is required.");
        }

        if (dto.HouseholdSize < 1)
        {
            throw new ArgumentException(
                "Household size must be at least 1.");
        }

        var existingProfile = await _repository.GetByUserIdAsync(
            dto.UserId, cancellationToken);

        if (existingProfile != null)
        {
            throw new InvalidOperationException(
                "A citizen profile already exists for this user.");
        }

        var profile = new CitizenProfile
        {
            UserId = dto.UserId,
            HouseholdSize = dto.HouseholdSize,
            PreferredLanguage = dto.PreferredLanguage,
            Phone = dto.Phone,
            Address = dto.Address,
            AccessibilityNeeds = dto.AccessibilityNeeds,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude
        };

        await _repository.AddAsync(profile, cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(profile);
    }

    public async Task<CitizenProfileDto> UpdateAsync(
        Guid userId,
        UpdateCitizenProfileDto dto,
        CancellationToken cancellationToken = default)
    {
        var profile = await _repository.GetByUserIdAsync(
            userId, cancellationToken);

        if (profile == null)
        {
            throw new NotFoundException("CitizenProfile", userId);
        }

        if (dto.HouseholdSize < 1)
        {
            throw new ArgumentException(
                "Household size must be at least 1.");
        }

        profile.HouseholdSize = dto.HouseholdSize;
        profile.PreferredLanguage = dto.PreferredLanguage;
        profile.Phone = dto.Phone;
        profile.Address = dto.Address;
        profile.AccessibilityNeeds = dto.AccessibilityNeeds;
        profile.Latitude = dto.Latitude;
        profile.Longitude = dto.Longitude;
        profile.UpdatedAt = DateTime.UtcNow;

        _repository.Update(profile);

        await _context.SaveChangesAsync(cancellationToken);

        return MapToDto(profile);
    }

    private static CitizenProfileDto MapToDto(CitizenProfile profile)
    {
        return new CitizenProfileDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            HouseholdSize = profile.HouseholdSize,
            PreferredLanguage = profile.PreferredLanguage,
            Phone = profile.Phone,
            Address = profile.Address,
            AccessibilityNeeds = profile.AccessibilityNeeds,
            Latitude = profile.Latitude,
            Longitude = profile.Longitude,
            CreatedAt = profile.CreatedAt,
            UpdatedAt = profile.UpdatedAt
        };
    }
}
