using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.Services;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Moq;

namespace Humanitarian_Crisis_Management_Platform.Tests;

public class PublicAlertServiceTests
{
    private readonly Mock<IPublicAlertRepository> _repositoryMock;
    private readonly Mock<IAppDbContext> _contextMock;
    private readonly Mock<IMessagePublisher> _messagePublisherMock;
    private readonly PublicAlertService _service;

    public PublicAlertServiceTests()
    {
        _repositoryMock = new Mock<IPublicAlertRepository>();
        _contextMock = new Mock<IAppDbContext>();
        _messagePublisherMock = new Mock<IMessagePublisher>();

        _contextMock
            .Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        _service = new PublicAlertService(
            _repositoryMock.Object,
            _contextMock.Object,
            _messagePublisherMock.Object);
    }

    private static PublicAlert CreateSampleAlert()
    {
        return new PublicAlert
        {
            CrisisEventId = Guid.NewGuid(),
            Title = "Flood Warning",
            Message = "Flooding reported in the area.",
            Language = "en",
            Severity = "High",
            PublishedById = Guid.NewGuid(),
            PublishedAt = DateTime.UtcNow
        };
    }

    private static CreatePublicAlertDto CreateValidDto()
    {
        return new CreatePublicAlertDto
        {
            CrisisEventId = Guid.NewGuid(),
            Title = " Flood Warning ",
            Message = " Flooding reported in the area. ",
            Language = " en ",
            Severity = " High ",
            PublishedById = Guid.NewGuid(),
            ExpiresAt = DateTime.UtcNow.AddDays(1)
        };
    }

    [Fact]
    public async Task GetByIdAsync_WhenAlertExists_ReturnsAlert()
    {
        var alert = CreateSampleAlert();

        _repositoryMock
            .Setup(x => x.GetByIdAsync(alert.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(alert);

        var result = await _service.GetByIdAsync(alert.Id);

        Assert.Equal(alert.Id, result.Id);
        Assert.Equal("Flood Warning", result.Title);
        Assert.Equal("High", result.Severity);
    }

    [Fact]
    public async Task GetByIdAsync_WhenAlertDoesNotExist_ThrowsNotFoundException()
    {
        var alertId = Guid.NewGuid();

        _repositoryMock
            .Setup(x => x.GetByIdAsync(alertId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((PublicAlert?)null);

        await Assert.ThrowsAsync<NotFoundException>(
            () => _service.GetByIdAsync(alertId));
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllAlerts()
    {
        var alerts = new List<PublicAlert>
        {
            CreateSampleAlert(),
            CreateSampleAlert()
        };

        _repositoryMock
            .Setup(x => x.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(alerts);

        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count);
    }

    [Fact]
    public async Task CreateAsync_WithValidData_CreatesPublishesAndSavesAlert()
    {
        var dto = CreateValidDto();

        var result = await _service.CreateAsync(dto);

        Assert.Equal(dto.CrisisEventId, result.CrisisEventId);
        Assert.Equal("Flood Warning", result.Title);
        Assert.Equal("Flooding reported in the area.", result.Message);
        Assert.Equal("en", result.Language);
        Assert.Equal("High", result.Severity);
        Assert.Equal(dto.PublishedById, result.PublishedById);

        _repositoryMock.Verify(
            x => x.AddAsync(
                It.Is<PublicAlert>(a =>
                    a.CrisisEventId == dto.CrisisEventId &&
                    a.Title == "Flood Warning"),
                It.IsAny<CancellationToken>()),
            Times.Once);

        _messagePublisherMock.Verify(
            x => x.PublishAsync(
                "PublicAlertCreated",
                It.IsAny<PublicAlertDto>(),
                It.IsAny<CancellationToken>(),
                It.IsAny<Guid?>()),
            Times.Once);

        _contextMock.Verify(
            x => x.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task CreateAsync_WithEmptyCrisisEventId_ThrowsArgumentException()
    {
        var dto = CreateValidDto();
        dto.CrisisEventId = Guid.Empty;

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));

        _repositoryMock.Verify(
            x => x.AddAsync(It.IsAny<PublicAlert>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WithEmptyTitle_ThrowsArgumentException()
    {
        var dto = CreateValidDto();
        dto.Title = " ";

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CreateAsync(dto));

        _repositoryMock.Verify(
            x => x.AddAsync(It.IsAny<PublicAlert>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_WhenAlertExists_UpdatesAndSavesAlert()
    {
        var alert = CreateSampleAlert();

        var dto = new UpdatePublicAlertDto
        {
            CrisisEventId = Guid.NewGuid(),
            Title = "Updated Warning",
            Message = "Updated emergency message.",
            Language = "si",
            Severity = "Critical",
            PublishedById = Guid.NewGuid(),
            ExpiresAt = DateTime.UtcNow.AddDays(2)
        };

        _repositoryMock
            .Setup(x => x.GetByIdAsync(alert.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(alert);

        var result = await _service.UpdateAsync(alert.Id, dto);

        Assert.Equal("Updated Warning", result.Title);
        Assert.Equal("Updated emergency message.", result.Message);
        Assert.Equal("si", result.Language);
        Assert.Equal("Critical", result.Severity);

        _repositoryMock.Verify(
            x => x.Update(alert),
            Times.Once);

        _contextMock.Verify(
            x => x.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_WhenAlertExists_DeletesAndSavesAlert()
    {
        var alert = CreateSampleAlert();

        _repositoryMock
            .Setup(x => x.GetByIdAsync(alert.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(alert);

        await _service.DeleteAsync(alert.Id);

        _repositoryMock.Verify(
            x => x.Delete(alert),
            Times.Once);

        _contextMock.Verify(
            x => x.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }
}
