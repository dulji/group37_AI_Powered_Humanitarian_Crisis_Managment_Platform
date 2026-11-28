using System;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.AssistanceRequests;

public class AssistanceRequestServiceTests
{
    private static AppDbContext CreateInMemoryDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateRequestAsync_ValidDto_SavesRequestWithPendingStatus()
    {
        // Arrange
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);

        var dto = new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = Guid.NewGuid(),
            Category = "Rescue",
            Urgency = "Immediate",
            Description = "Trapped by rising flood water on roof",
            Latitude = 6.9271,
            Longitude = 79.8612
        };

        // Act
        var createdId = await service.CreateRequestAsync(dto);

        // Assert
        createdId.Should().NotBeEmpty();

        var savedInDb = await db.AssistanceRequests.FindAsync(createdId);
        savedInDb.Should().NotBeNull();
        savedInDb!.Status.Should().Be("Pending");
        savedInDb.Category.Should().Be("Rescue");
        savedInDb.Urgency.Should().Be("Immediate");
        savedInDb.Description.Should().Be("Trapped by rising flood water on roof");
        savedInDb.Latitude.Should().Be(6.9271);
        savedInDb.Longitude.Should().Be(79.8612);
    }

    [Fact]
    public async Task GetRequestByIdAsync_WhenRequestExists_ReturnsCorrectDto()
    {
        // Arrange
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);

        var existingRequest = new AssistanceRequest
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = Guid.NewGuid(),
            Category = "Medical",
            Urgency = "High",
            Description = "Insulin required urgently for diabetic patient",
            Latitude = 6.9400,
            Longitude = 79.8700,
            Status = "Pending",
            Priority = 1
        };
        db.AssistanceRequests.Add(existingRequest);
        await db.SaveChangesAsync();

        // Act
        var result = await service.GetRequestByIdAsync(existingRequest.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(existingRequest.Id);
        result.Category.Should().Be("Medical");
        result.Urgency.Should().Be("High");
        result.Description.Should().Be("Insulin required urgently for diabetic patient");
    }

    [Fact]
    public async Task GetRequestByIdAsync_WhenRequestDoesNotExist_ReturnsNull()
    {
        // Arrange
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);
        var nonExistentId = Guid.NewGuid();

        // Act
        var result = await service.GetRequestByIdAsync(nonExistentId);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task GetAllRequestsAsync_WhenRequestsExist_ReturnsAllRequests()
    {
        // Arrange
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);

        db.AssistanceRequests.AddRange(
            new AssistanceRequest
            {
                CitizenId = Guid.NewGuid(),
                CrisisEventId = Guid.NewGuid(),
                Category = "Food",
                Urgency = "Medium",
                Description = "Dry rations needed for family of 4",
                Latitude = 6.9100,
                Longitude = 79.8500,
                Status = "Pending"
            },
            new AssistanceRequest
            {
                CitizenId = Guid.NewGuid(),
                CrisisEventId = Guid.NewGuid(),
                Category = "Shelter",
                Urgency = "Immediate",
                Description = "House submerged in flood water",
                Latitude = 6.9200,
                Longitude = 79.8600,
                Status = "Pending"
            }
        );
        await db.SaveChangesAsync();

        // Act
        var results = await service.GetAllRequestsAsync();

        // Assert
        results.Should().HaveCount(2);
        results.Select(r => r.Category).Should().Contain(new[] { "Food", "Shelter" });
    }

    [Fact]
    public async Task GetAllRequestsAsync_WhenNoRequests_ReturnsEmptyCollection()
    {
        // Arrange
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);

        // Act
        var results = await service.GetAllRequestsAsync();

        // Assert
        results.Should().BeEmpty();
    }
}