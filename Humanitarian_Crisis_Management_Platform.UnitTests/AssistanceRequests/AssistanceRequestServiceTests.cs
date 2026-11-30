using System;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Moq;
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

    [Fact]
    public async Task CreateRequestAsync_WithScoringService_SetsAiPriorityAndPersistsRecommendation()
    {
        using var db = CreateInMemoryDb();
        var scoringMock = new Mock<IRequestScoringService>();
        scoringMock
            .Setup(s => s.ScoreAsync(It.IsAny<string>(), default))
            .ReturnsAsync(new RequestScore("Evacuation", 5, 0.94, "Life-threatening rooftop flood", "Gemini"));

        var service = new AssistanceRequestService(db, scoringMock.Object);
        var dto = new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = Guid.NewGuid(),
            Category = "Evacuation",
            Urgency = "Immediate",
            Description = "Family stranded on rooftop",
            Latitude = 6.9421,
            Longitude = 79.8872
        };

        var createdId = await service.CreateRequestAsync(dto);

        var saved = await db.AssistanceRequests.FindAsync(createdId);
        saved!.Priority.Should().Be(95);

        var recommendations = await db.AiRecommendations.Where(r => r.RequestId == createdId).ToListAsync();
        recommendations.Should().ContainSingle();
        recommendations[0].Confidence.Should().Be(0.94);

        var audits = await db.AuditEvents.Where(a => a.EntityId == createdId).ToListAsync();
        audits.Should().ContainSingle(a => a.Action == "AssistanceRequestCreated");
    }

    [Fact]
    public async Task CreateRequestAsync_NearbySameCategoryInSameCrisis_FlagsPossibleDuplicate()
    {
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);
        var crisisId = Guid.NewGuid();

        var firstId = await service.CreateRequestAsync(new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = crisisId,
            Category = "Evacuation",
            Urgency = "Immediate",
            Description = "Flood rescue needed at Temple Road",
            Latitude = 6.9421,
            Longitude = 79.8872
        });

        var secondId = await service.CreateRequestAsync(new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = crisisId,
            Category = "Evacuation",
            Urgency = "High",
            Description = "Second call from same street",
            Latitude = 6.9425,
            Longitude = 79.8875
        });

        var second = await db.AssistanceRequests.FindAsync(secondId);
        second!.IsPossibleDuplicate.Should().BeTrue();
        second.DuplicateOfId.Should().Be(firstId);
    }

    [Fact]
    public async Task UpdateStatusAsync_ValidTransition_UpdatesStatusAndWritesHistoryAndAudit()
    {
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);
        var responderId = Guid.NewGuid();

        var reqId = await service.CreateRequestAsync(new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = Guid.NewGuid(),
            Category = "Medical",
            Urgency = "High",
            Description = "Insulin needed",
            Latitude = 6.93,
            Longitude = 79.86
        });

        var updated = await service.UpdateStatusAsync(reqId, "Dispatched", responderId, "Boat team en route");

        updated.Should().NotBeNull();
        updated!.Status.Should().Be("Dispatched");

        var history = (await service.GetHistoryAsync(reqId)).ToList();
        history.Should().ContainSingle();
        history[0].OldStatus.Should().Be("Pending");
        history[0].NewStatus.Should().Be("Dispatched");
        history[0].ChangedById.Should().Be(responderId);

        var statusAudits = await db.AuditEvents
            .Where(a => a.EntityId == reqId && a.Action == "AssistanceRequestStatusUpdated")
            .ToListAsync();
        statusAudits.Should().ContainSingle();
    }

    [Fact]
    public async Task UpdateStatusAsync_InvalidStatus_ThrowsBadRequestException()
    {
        using var db = CreateInMemoryDb();
        var service = new AssistanceRequestService(db);

        var act = async () => await service.UpdateStatusAsync(Guid.NewGuid(), "InvalidState", Guid.NewGuid());
        await act.Should().ThrowAsync<BadRequestException>();
    }

    [Fact]
    public async Task RecordHumanDecisionAsync_OverridePriority_PersistsDecisionUpdatesRequestAndLogsAudit()
    {
        using var db = CreateInMemoryDb();
        var scoringMock = new Mock<IRequestScoringService>();
        scoringMock
            .Setup(s => s.ScoreAsync(It.IsAny<string>(), default))
            .ReturnsAsync(new RequestScore("Medical", 3, 0.72, "Moderate medical need", "RuleBased"));

        var service = new AssistanceRequestService(db, scoringMock.Object);
        var reqId = await service.CreateRequestAsync(new CreateAssistanceRequestDto
        {
            CitizenId = Guid.NewGuid(),
            CrisisEventId = Guid.NewGuid(),
            Category = "Medical",
            Urgency = "Medium",
            Description = "Elderly patient needs oxygen",
            Latitude = 6.94,
            Longitude = 79.88
        });

        var rec = (await service.GetRecommendationsAsync(reqId)).Single();
        var managerId = Guid.NewGuid();

        var decision = await service.RecordHumanDecisionAsync(rec.Id, new RecordHumanDecisionDto
        {
            Decision = "Overridden",
            Note = "Escalated after phone call confirmation",
            OverridePriority = 98
        }, managerId);

        decision.Should().NotBeNull();
        decision!.Decision.Should().Be("Overridden");
        decision.DecidedById.Should().Be(managerId);

        var updatedReq = await db.AssistanceRequests.FindAsync(reqId);
        updatedReq!.Priority.Should().Be(98);

        var audit = await db.AuditEvents.FirstOrDefaultAsync(a => a.Action == "HumanDecisionRecorded" && a.EntityId == rec.Id);
        audit.Should().NotBeNull();
    }
}