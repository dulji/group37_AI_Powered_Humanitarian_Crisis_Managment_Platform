using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.Services;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Moq;

namespace Humanitarian_Crisis_Management_Platform.Tests;

public class CitizenProfileServiceTests
{
    private readonly Mock<ICitizenProfileRepository> _repositoryMock;
    private readonly Mock<IAppDbContext> _contextMock;
    private readonly CitizenProfileService _service;

    public CitizenProfileServiceTests()
    {
        _repositoryMock = new Mock<ICitizenProfileRepository>();
        _contextMock = new Mock<IAppDbContext>();

        _contextMock
            .Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        _service = new CitizenProfileService(
            _repositoryMock.Object,
            _contextMock.Object);
    }

    [Fact]
    public async Task GetByUserIdAsync_WhenProfileExists_ReturnsProfile()
    {
        var userId = Guid.NewGuid();

        var profile = new CitizenProfile
        {
            UserId = userId,
            HouseholdSize = 4,
            PreferredLanguage = "en",
            Phone = "0771234567"
        };

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(profile);

        var result = await _service.GetByUserIdAsync(userId);

        Assert.Equal(userId, result.UserId);
        Assert.Equal(4, result.HouseholdSize);
        Assert.Equal("en", result.PreferredLanguage);
        Assert.Equal("0771234567", result.Phone);
    }

    [Fact]
    public async Task GetByUserIdAsync_WhenProfileDoesNotExist_ThrowsNotFoundException()
    {
        var userId = Guid.NewGuid();

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((CitizenProfile?)null);

        await Assert.ThrowsAsync<NotFoundException>(
            () => _service.GetByUserIdAsync(userId));
    }

    [Fact]
    public async Task CreateAsync_WithValidData_CreatesAndSavesProfile()
    {
        var userId = Guid.NewGuid();

        var dto = new CreateCitizenProfileDto
        {
            UserId = userId,
            HouseholdSize = 3,
            PreferredLanguage = "si",
            Phone = "0771234567",
            Address = "Colombo",
            AccessibilityNeeds = "Wheelchair access"
        };

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((CitizenProfile?)null);

        var result = await _service.CreateAsync(dto);

        Assert.Equal(userId, result.UserId);
        Assert.Equal(3, result.HouseholdSize);
        Assert.Equal("si", result.PreferredLanguage);
        Assert.Equal("Colombo", result.Address);

        _repositoryMock.Verify(
            x => x.AddAsync(
                It.Is<CitizenProfile>(p =>
                    p.UserId == userId &&
                    p.HouseholdSize == 3),
                It.IsAny<CancellationToken>()),
            Times.Once);

        _contextMock.Verify(
            x => x.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task CreateAsync_WithEmptyUserId_ThrowsArgumentException()
    {
        var dto = new CreateCitizenProfileDto
        {
            UserId = Guid.Empty,
            HouseholdSize = 2
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));

        _repositoryMock.Verify(
            x => x.AddAsync(It.IsAny<CitizenProfile>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WithInvalidHouseholdSize_ThrowsArgumentException()
    {
        var dto = new CreateCitizenProfileDto
        {
            UserId = Guid.NewGuid(),
            HouseholdSize = 0
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));

        _repositoryMock.Verify(
            x => x.AddAsync(It.IsAny<CitizenProfile>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WhenProfileAlreadyExists_ThrowsInvalidOperationException()
    {
        var userId = Guid.NewGuid();

        var existingProfile = new CitizenProfile
        {
            UserId = userId,
            HouseholdSize = 2
        };

        var dto = new CreateCitizenProfileDto
        {
            UserId = userId,
            HouseholdSize = 3
        };

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingProfile);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.CreateAsync(dto));

        _repositoryMock.Verify(
            x => x.AddAsync(It.IsAny<CitizenProfile>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_WhenProfileExists_UpdatesAndSavesProfile()
    {
        var userId = Guid.NewGuid();

        var profile = new CitizenProfile
        {
            UserId = userId,
            HouseholdSize = 2,
            PreferredLanguage = "en"
        };

        var dto = new UpdateCitizenProfileDto
        {
            HouseholdSize = 5,
            PreferredLanguage = "si",
            Phone = "0712345678",
            Address = "Kandy"
        };

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(profile);

        var result = await _service.UpdateAsync(userId, dto);

        Assert.Equal(5, result.HouseholdSize);
        Assert.Equal("si", result.PreferredLanguage);
        Assert.Equal("0712345678", result.Phone);
        Assert.Equal("Kandy", result.Address);

        _repositoryMock.Verify(
            x => x.Update(profile),
            Times.Once);

        _contextMock.Verify(
            x => x.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_WhenProfileDoesNotExist_ThrowsNotFoundException()
    {
        var userId = Guid.NewGuid();

        _repositoryMock
            .Setup(x => x.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((CitizenProfile?)null);

        var dto = new UpdateCitizenProfileDto
        {
            HouseholdSize = 2
        };

        await Assert.ThrowsAsync<NotFoundException>(
            () => _service.UpdateAsync(userId, dto));
    }
}
