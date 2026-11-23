using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Services;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Resources;

internal static class ResourceTestData
{
    public static AppDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    public static async Task<Resource> SeedResourceAsync(
        AppDbContext db,
        int total = 100,
        int? available = null,
        int minimum = 10,
        string category = "Water",
        string name = "Bottled Water",
        bool active = true)
    {
        var resource = new Resource
        {
            Name = name,
            Category = category,
            Unit = "litres",
            TotalQuantity = total,
            AvailableQuantity = available ?? total,
            MinimumStockLevel = minimum,
            IsActive = active
        };
        db.Resources.Add(resource);
        await db.SaveChangesAsync();
        return resource;
    }
}

/// <summary>
/// Stock rules: stock-in, dispatch, low-stock detection, alternatives and the inventory transaction log.
/// </summary>
public class ResourceServiceTests
{
    private static CreateResourceDto ValidCreateDto(int total = 100, int minimum = 10) => new()
    {
        Name = "Bottled Water",
        Category = "Water",
        Unit = "litres",
        TotalQuantity = total,
        MinimumStockLevel = minimum
    };

    [Fact]
    public async Task CreateResourceAsync_ValidDto_AvailableQuantityEqualsTotal()
    {
        await using var db = ResourceTestData.NewDb();

        var result = await new ResourceService(db).CreateResourceAsync(ValidCreateDto(total: 100, minimum: 10));

        result.TotalQuantity.Should().Be(100);
        result.AvailableQuantity.Should().Be(100);
        result.IsLowStock.Should().BeFalse();
        (await db.Resources.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task CreateResourceAsync_MinimumStockExceedsTotal_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new ResourceService(db).CreateResourceAsync(ValidCreateDto(total: 5, minimum: 20));

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Minimum stock*");
        (await db.Resources.CountAsync()).Should().Be(0);
    }

    [Theory]
    [InlineData("", "Water", "litres", "name")]
    [InlineData("Water", "  ", "litres", "category")]
    [InlineData("Water", "Water", "", "unit")]
    public async Task CreateResourceAsync_MissingRequiredText_ThrowsBadRequest(
        string name, string category, string unit, string expectedWord)
    {
        await using var db = ResourceTestData.NewDb();
        var dto = ValidCreateDto();
        dto.Name = name;
        dto.Category = category;
        dto.Unit = unit;

        var act = () => new ResourceService(db).CreateResourceAsync(dto);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage($"*{expectedWord}*");
    }

    [Fact]
    public async Task AddStockAsync_ValidQuantity_IncreasesTotalAndAvailableAndLogsInRecord()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 50, available: 20);

        var result = await new ResourceService(db).AddStockAsync(resource.Id, 30, "Delivery from partner");

        result.TotalQuantity.Should().Be(80);
        result.AvailableQuantity.Should().Be(50);
        var record = await db.InventoryRecords.SingleAsync();
        record.TransactionType.Should().Be("IN");
        record.Quantity.Should().Be(30);
        record.ResourceId.Should().Be(resource.Id);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public async Task AddStockAsync_NonPositiveQuantity_ThrowsBadRequest(int quantity)
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);

        var act = () => new ResourceService(db).AddStockAsync(resource.Id, quantity, "x");

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*greater than zero*");
        (await db.InventoryRecords.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task AddStockAsync_UnknownResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new ResourceService(db).AddStockAsync(Guid.NewGuid(), 10, "x");

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }

    [Fact]
    public async Task AddStockAsync_QuantityOverflow_ThrowsAndLeavesStockUnchanged()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: int.MaxValue - 1, available: 5, minimum: 0);

        var act = () => new ResourceService(db).AddStockAsync(resource.Id, 10, "too much");

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*maximum*");
        (await db.InventoryRecords.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task DispatchStockAsync_EnoughStock_ReducesAvailableOnlyAndLogsOutRecord()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);

        var result = await new ResourceService(db).DispatchStockAsync(resource.Id, 40, "Sent to shelter");

        result.AvailableQuantity.Should().Be(60);
        result.TotalQuantity.Should().Be(100);
        var record = await db.InventoryRecords.SingleAsync();
        record.TransactionType.Should().Be("OUT");
        record.Quantity.Should().Be(40);
    }

    [Fact]
    public async Task DispatchStockAsync_InsufficientStock_ThrowsAndLeavesStockAndLogUnchanged()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 15);

        var act = () => new ResourceService(db).DispatchStockAsync(resource.Id, 20, "Too many");

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Insufficient*");
        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(15);
        (await db.InventoryRecords.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task DispatchStockAsync_ExactlyAllAvailable_IsAllowedAndMarksLowStock()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 25, minimum: 10);

        var result = await new ResourceService(db).DispatchStockAsync(resource.Id, 25, "Everything");

        result.AvailableQuantity.Should().Be(0);
        result.IsLowStock.Should().BeTrue();
    }

    [Fact]
    public async Task GetLowStockResourcesAsync_ReturnsResourcesAtOrBelowMinimum_ExcludingInactive()
    {
        await using var db = ResourceTestData.NewDb();
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 5, minimum: 10, name: "Below");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 10, minimum: 10, name: "AtMinimum");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 50, minimum: 10, name: "Healthy");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 1, minimum: 10, name: "ClosedLow", active: false);

        var result = (await new ResourceService(db).GetLowStockResourcesAsync()).Select(r => r.Name).ToList();

        result.Should().BeEquivalentTo(new[] { "Below", "AtMinimum" });
    }

    [Fact]
    public async Task GetAlternativeResourcesAsync_ReturnsSameCategoryWithStock_OrderedByAvailability()
    {
        await using var db = ResourceTestData.NewDb();
        var requested = await ResourceTestData.SeedResourceAsync(db, available: 0, category: "Water", name: "Requested");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 20, category: "Water", name: "Small");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 80, category: "Water", name: "Large");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 0, category: "Water", name: "OutOfStock");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 50, category: "Food", name: "WrongCategory");
        await ResourceTestData.SeedResourceAsync(db, total: 100, available: 60, category: "Water", name: "Closed", active: false);

        var result = (await new ResourceService(db).GetAlternativeResourcesAsync(requested.Id))
            .Select(r => r.Name).ToList();

        result.Should().Equal("Large", "Small");
    }

    [Fact]
    public async Task GetAlternativeResourcesAsync_UnknownResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new ResourceService(db).GetAlternativeResourcesAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }

    [Fact]
    public async Task UpdateResourceAsync_MinimumExceedsTotal_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 50);

        var act = () => new ResourceService(db).UpdateResourceAsync(resource.Id, new UpdateResourceDto
        {
            Name = "Bottled Water",
            Category = "Water",
            Unit = "litres",
            MinimumStockLevel = 60
        });

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Minimum stock*");
    }

    [Fact]
    public async Task UpdateResourceAsync_UnknownId_ReturnsNull()
    {
        await using var db = ResourceTestData.NewDb();

        var result = await new ResourceService(db).UpdateResourceAsync(Guid.NewGuid(), new UpdateResourceDto
        {
            Name = "Bottled Water",
            Category = "Water",
            Unit = "litres",
            MinimumStockLevel = 5
        });

        result.Should().BeNull();
    }

    [Fact]
    public async Task DeleteResourceAsync_WithActiveAssignment_ThrowsAndKeepsResourceActive()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        db.ResourceAssignments.Add(new ResourceAssignment
        {
            ResourceId = resource.Id,
            RequestId = Guid.NewGuid(),
            Quantity = 5,
            Status = "Assigned"
        });
        await db.SaveChangesAsync();

        var act = () => new ResourceService(db).DeleteResourceAsync(resource.Id);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*active assignments*");
        (await db.Resources.FindAsync(resource.Id))!.IsActive.Should().BeTrue();
    }

    [Fact]
    public async Task DeleteResourceAsync_OnlyCancelledAssignments_SoftDeletesResource()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        db.ResourceAssignments.Add(new ResourceAssignment
        {
            ResourceId = resource.Id,
            RequestId = Guid.NewGuid(),
            Quantity = 5,
            Status = "Cancelled"
        });
        await db.SaveChangesAsync();

        var deleted = await new ResourceService(db).DeleteResourceAsync(resource.Id);

        deleted.Should().BeTrue();
        (await db.Resources.FindAsync(resource.Id))!.IsActive.Should().BeFalse();
    }

    [Fact]
    public async Task GetInventoryHistoryAsync_ReturnsNewestFirst()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var now = DateTime.UtcNow;
        db.InventoryRecords.AddRange(
            new InventoryRecord { ResourceId = resource.Id, TransactionType = "IN", Quantity = 1, Notes = "oldest", CreatedAt = now.AddMinutes(-30) },
            new InventoryRecord { ResourceId = resource.Id, TransactionType = "OUT", Quantity = 2, Notes = "middle", CreatedAt = now.AddMinutes(-20) },
            new InventoryRecord { ResourceId = resource.Id, TransactionType = "IN", Quantity = 3, Notes = "newest", CreatedAt = now.AddMinutes(-10) });
        await db.SaveChangesAsync();

        var result = (await new ResourceService(db).GetInventoryHistoryAsync(resource.Id)).ToList();

        result.Select(r => r.Notes).Should().Equal("newest", "middle", "oldest");
    }

    [Fact]
    public async Task GetInventoryHistoryAsync_UnknownResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new ResourceService(db).GetInventoryHistoryAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }
}

/// <summary>
/// Assignment rules: reserving stock for a request, shortage handling, and cancellation.
/// </summary>
public class ResourceAssignmentServiceTests
{
    [Fact]
    public async Task AssignResourceAsync_EnoughStock_ReducesAvailableAndLogsOutRecord()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);
        var requestId = Guid.NewGuid();

        var assignment = await new ResourceAssignmentService(db).AssignResourceAsync(resource.Id, requestId, 30);

        assignment.Status.Should().Be("Assigned");
        assignment.Quantity.Should().Be(30);
        assignment.RequestId.Should().Be(requestId);
        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(70);
        var record = await db.InventoryRecords.SingleAsync();
        record.TransactionType.Should().Be("OUT");
        record.Notes.Should().Contain(requestId.ToString());
    }

    [Fact]
    public async Task AssignResourceAsync_InsufficientStock_ThrowsAndChangesNothing()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 10);

        var act = () => new ResourceAssignmentService(db).AssignResourceAsync(resource.Id, Guid.NewGuid(), 25);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Insufficient*");
        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(10);
        (await db.ResourceAssignments.CountAsync()).Should().Be(0);
        (await db.InventoryRecords.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task AssignResourceAsync_TwoRequestsCompeteForLimitedStock_OnlyFirstSucceeds()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 10, available: 10, minimum: 0);
        var service = new ResourceAssignmentService(db);

        await service.AssignResourceAsync(resource.Id, Guid.NewGuid(), 8);
        var second = () => service.AssignResourceAsync(resource.Id, Guid.NewGuid(), 5);

        await second.Should().ThrowAsync<BadRequestException>();
        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(2);
        (await db.ResourceAssignments.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task AssignResourceAsync_UnknownResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new ResourceAssignmentService(db).AssignResourceAsync(Guid.NewGuid(), Guid.NewGuid(), 5);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }

    [Fact]
    public async Task AssignResourceAsync_EmptyIds_ThrowBadRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var service = new ResourceAssignmentService(db);

        var emptyResource = () => service.AssignResourceAsync(Guid.Empty, Guid.NewGuid(), 5);
        var emptyRequest = () => service.AssignResourceAsync(Guid.NewGuid(), Guid.Empty, 5);

        await emptyResource.Should().ThrowAsync<BadRequestException>().WithMessage("*resource ID*");
        await emptyRequest.Should().ThrowAsync<BadRequestException>().WithMessage("*request ID*");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-4)]
    public async Task AssignResourceAsync_NonPositiveQuantity_ThrowsBadRequest(int quantity)
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);

        var act = () => new ResourceAssignmentService(db).AssignResourceAsync(resource.Id, Guid.NewGuid(), quantity);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*greater than zero*");
    }

    [Fact]
    public async Task CancelAssignmentAsync_ActiveAssignment_ReturnsStockAndLogsInRecord()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);
        var service = new ResourceAssignmentService(db);
        var assignment = await service.AssignResourceAsync(resource.Id, Guid.NewGuid(), 40);

        var cancelled = await service.CancelAssignmentAsync(assignment.Id);

        cancelled.Should().BeTrue();
        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(100);
        (await db.ResourceAssignments.FindAsync(assignment.Id))!.Status.Should().Be("Cancelled");
        var returned = await db.InventoryRecords.Where(i => i.TransactionType == "IN").SingleAsync();
        returned.Quantity.Should().Be(40);
    }

    [Fact]
    public async Task CancelAssignmentAsync_CalledTwice_SecondCallReturnsFalseAndDoesNotReturnStockTwice()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);
        var service = new ResourceAssignmentService(db);
        var assignment = await service.AssignResourceAsync(resource.Id, Guid.NewGuid(), 40);

        (await service.CancelAssignmentAsync(assignment.Id)).Should().BeTrue();
        (await service.CancelAssignmentAsync(assignment.Id)).Should().BeFalse();

        (await db.Resources.FindAsync(resource.Id))!.AvailableQuantity.Should().Be(100);
    }

    [Fact]
    public async Task CancelAssignmentAsync_UnknownId_ReturnsFalse()
    {
        await using var db = ResourceTestData.NewDb();

        var result = await new ResourceAssignmentService(db).CancelAssignmentAsync(Guid.NewGuid());

        result.Should().BeFalse();
    }

    [Fact]
    public async Task CancelAssignmentAsync_ReturnWouldOverflowStock_ThrowsAndKeepsAssignmentActive()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: int.MaxValue, available: int.MaxValue, minimum: 0);
        var assignment = new ResourceAssignment
        {
            ResourceId = resource.Id,
            RequestId = Guid.NewGuid(),
            Quantity = 1,
            Status = "Assigned"
        };
        db.ResourceAssignments.Add(assignment);
        await db.SaveChangesAsync();

        var act = () => new ResourceAssignmentService(db).CancelAssignmentAsync(assignment.Id);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*maximum*");
        (await db.ResourceAssignments.FindAsync(assignment.Id))!.Status.Should().Be("Assigned");
    }

    [Fact]
    public async Task GetAssignmentsByRequestAsync_ReturnsOnlyAssignmentsForThatRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);
        var service = new ResourceAssignmentService(db);
        var wanted = Guid.NewGuid();
        await service.AssignResourceAsync(resource.Id, wanted, 5);
        await service.AssignResourceAsync(resource.Id, Guid.NewGuid(), 7);

        var result = (await service.GetAssignmentsByRequestAsync(wanted)).ToList();

        result.Should().HaveCount(1);
        result[0].RequestId.Should().Be(wanted);
    }
}
