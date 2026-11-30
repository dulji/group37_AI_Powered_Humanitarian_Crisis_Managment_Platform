using System;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.CrisisEvents;

public class CrisisEventServiceTests
{
    private static AppDbContext CreateInMemoryDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateAsync_ValidDto_SavesActiveCrisisAndLogsAudit()
    {
        using var db = CreateInMemoryDb();
        var service = new CrisisEventService(db);
        var adminId = Guid.NewGuid();

        var created = await service.CreateAsync(new CreateCrisisEventDto
        {
            Name = "Kelani River Monsoon Floods",
            Type = "Flood",
            Country = "Sri Lanka"
        }, adminId);

        created.Id.Should().NotBeEmpty();
        created.Status.Should().Be("Active");
        created.ClosedAt.Should().BeNull();

        var audit = await db.AuditEvents.FirstOrDefaultAsync(a => a.EntityId == created.Id && a.Action == "CrisisEventCreated");
        audit.Should().NotBeNull();
    }

    [Fact]
    public async Task GetAllAsync_CountsOnlyOpenAssistanceRequestsPerCrisis()
    {
        using var db = CreateInMemoryDb();
        var service = new CrisisEventService(db);
        var crisis = await service.CreateAsync(new CreateCrisisEventDto
        {
            Name = "Kalawana Landslide",
            Type = "Landslide",
            Country = "Sri Lanka"
        }, Guid.NewGuid());

        db.AssistanceRequests.AddRange(
            new AssistanceRequest { CitizenId = Guid.NewGuid(), CrisisEventId = crisis.Id, Category = "Evacuation", Urgency = "Immediate", Status = "Pending" },
            new AssistanceRequest { CitizenId = Guid.NewGuid(), CrisisEventId = crisis.Id, Category = "Medical", Urgency = "High", Status = "Dispatched" },
            new AssistanceRequest { CitizenId = Guid.NewGuid(), CrisisEventId = crisis.Id, Category = "FoodWater", Urgency = "Low", Status = "Resolved" }
        );
        await db.SaveChangesAsync();

        var list = (await service.GetAllAsync()).ToList();
        list.Should().ContainSingle();
        list[0].ActiveRequestsCount.Should().Be(2);
    }

    [Fact]
    public async Task UpdateStatusAsync_Resolved_SetsClosedAtAndRejectsInvalidStatus()
    {
        using var db = CreateInMemoryDb();
        var service = new CrisisEventService(db);
        var adminId = Guid.NewGuid();

        var crisis = await service.CreateAsync(new CreateCrisisEventDto
        {
            Name = "Galle Coastal Flood",
            Type = "Flood",
            Country = "Sri Lanka"
        }, adminId);

        var resolved = await service.UpdateStatusAsync(crisis.Id, "Resolved", adminId);
        resolved.Should().NotBeNull();
        resolved!.Status.Should().Be("Resolved");
        resolved.ClosedAt.Should().NotBeNull();

        var invalidAct = async () => await service.UpdateStatusAsync(crisis.Id, "Unknown", adminId);
        await invalidAct.Should().ThrowAsync<BadRequestException>();
    }
}
