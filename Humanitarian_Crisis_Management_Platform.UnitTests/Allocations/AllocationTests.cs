using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Services;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Allocations;

internal static class AllocationTestData
{
    public static Shelter NewShelter(
        int capacity,
        int occupancy = 0,
        bool accessible = false,
        bool active = true,
        string name = "Shelter") => new()
        {
            Name = name,
            Address = "1 Test Street",
            Capacity = capacity,
            CurrentOccupancy = occupancy,
            IsAccessible = accessible,
            IsActive = active
        };
}

/// <summary>
/// Strategy pattern: the pure selection rule, with no database involved.
/// </summary>
public class CapacityBasedAllocationStrategyTests
{
    private readonly CapacityBasedAllocationStrategy _strategy = new();

    [Fact]
    public void SelectShelter_MultipleFit_ChoosesSmallestRemainingCapacity()
    {
        var large = AllocationTestData.NewShelter(capacity: 100, occupancy: 0, name: "Large");
        var snug = AllocationTestData.NewShelter(capacity: 20, occupancy: 10, name: "Snug");
        var medium = AllocationTestData.NewShelter(capacity: 50, occupancy: 10, name: "Medium");

        var result = _strategy.SelectShelter(new[] { large, snug, medium }, peopleCount: 8, requiresAccessibility: false);

        result.Should().BeSameAs(snug);
    }

    [Fact]
    public void SelectShelter_ExactFit_IsAllowed()
    {
        var shelter = AllocationTestData.NewShelter(capacity: 10, occupancy: 6);

        var result = _strategy.SelectShelter(new[] { shelter }, peopleCount: 4, requiresAccessibility: false);

        result.Should().BeSameAs(shelter);
    }

    [Fact]
    public void SelectShelter_NoShelterHasEnoughSpace_ReturnsNull()
    {
        var shelter = AllocationTestData.NewShelter(capacity: 10, occupancy: 8);

        var result = _strategy.SelectShelter(new[] { shelter }, peopleCount: 5, requiresAccessibility: false);

        result.Should().BeNull();
    }

    [Fact]
    public void SelectShelter_AccessibilityRequired_SkipsInaccessibleShelters()
    {
        var inaccessible = AllocationTestData.NewShelter(capacity: 10, occupancy: 0, accessible: false);
        var accessible = AllocationTestData.NewShelter(capacity: 100, occupancy: 0, accessible: true);

        var result = _strategy.SelectShelter(new[] { inaccessible, accessible }, peopleCount: 5, requiresAccessibility: true);

        result.Should().BeSameAs(accessible);
    }

    [Fact]
    public void SelectShelter_AccessibilityRequiredButNoneAccessible_ReturnsNull()
    {
        var shelter = AllocationTestData.NewShelter(capacity: 50, occupancy: 0, accessible: false);

        var result = _strategy.SelectShelter(new[] { shelter }, peopleCount: 5, requiresAccessibility: true);

        result.Should().BeNull();
    }

    [Fact]
    public void SelectShelter_InactiveShelter_IsIgnored()
    {
        var closed = AllocationTestData.NewShelter(capacity: 50, occupancy: 0, active: false);

        var result = _strategy.SelectShelter(new[] { closed }, peopleCount: 5, requiresAccessibility: false);

        result.Should().BeNull();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-3)]
    public void SelectShelter_NonPositivePeopleCount_ReturnsNull(int peopleCount)
    {
        var shelter = AllocationTestData.NewShelter(capacity: 50, occupancy: 0);

        var result = _strategy.SelectShelter(new[] { shelter }, peopleCount, requiresAccessibility: false);

        result.Should().BeNull();
    }
}

/// <summary>
/// Allocation workflow: occupancy updates, over-allocation prevention, shortage, and cancellation.
/// </summary>
public class AllocationServiceTests
{
    private static AppDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static AllocationService Build(AppDbContext db)
        => new(db, new CapacityBasedAllocationStrategy());

    private static async Task<Shelter> SeedAsync(AppDbContext db, Shelter shelter)
    {
        db.Shelters.Add(shelter);
        await db.SaveChangesAsync();
        return shelter;
    }

    [Fact]
    public async Task AllocateShelterAsync_EnoughCapacity_IncreasesOccupancyAndSavesAllocation()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 20, occupancy: 5));
        var requestId = Guid.NewGuid();

        var allocation = await Build(db).AllocateShelterAsync(requestId, peopleCount: 4, requiresAccessibility: false);

        allocation.ShelterId.Should().Be(shelter.Id);
        allocation.RequestId.Should().Be(requestId);
        allocation.PeopleCount.Should().Be(4);
        allocation.Status.Should().Be("Allocated");
        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(9);
        (await db.ShelterAllocations.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task AllocateShelterAsync_WouldExceedCapacity_ThrowsAndLeavesDataUnchanged()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 10, occupancy: 8));

        var act = () => Build(db).AllocateShelterAsync(Guid.NewGuid(), peopleCount: 5, requiresAccessibility: false);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*capacity*");
        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(8);
        (await db.ShelterAllocations.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task AllocateShelterAsync_TwoRequestsCompeteForLastPlaces_OnlyFirstSucceeds()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 10, occupancy: 0));
        var service = Build(db);

        await service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 6, requiresAccessibility: false);
        var second = () => service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 6, requiresAccessibility: false);

        await second.Should().ThrowAsync<BadRequestException>();
        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(6);
        (await db.ShelterAllocations.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task AllocateShelterAsync_FirstShelterFull_FallsBackToShelterWithSpace()
    {
        await using var db = NewDb();
        await SeedAsync(db, AllocationTestData.NewShelter(capacity: 10, occupancy: 10, name: "Full"));
        var open = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 30, occupancy: 0, name: "Open"));

        var allocation = await Build(db).AllocateShelterAsync(Guid.NewGuid(), peopleCount: 5, requiresAccessibility: false);

        allocation.ShelterId.Should().Be(open.Id);
    }

    [Fact]
    public async Task AllocateShelterAsync_AccessibilityRequired_UsesAccessibleShelter()
    {
        await using var db = NewDb();
        await SeedAsync(db, AllocationTestData.NewShelter(capacity: 10, occupancy: 0, accessible: false, name: "Stairs"));
        var accessible = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 50, occupancy: 0, accessible: true, name: "Ramp"));

        var allocation = await Build(db).AllocateShelterAsync(Guid.NewGuid(), peopleCount: 3, requiresAccessibility: true);

        allocation.ShelterId.Should().Be(accessible.Id);
    }

    [Fact]
    public async Task AllocateShelterAsync_EmptyRequestId_ThrowsBadRequest()
    {
        await using var db = NewDb();

        var act = () => Build(db).AllocateShelterAsync(Guid.Empty, peopleCount: 3, requiresAccessibility: false);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*request ID*");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task AllocateShelterAsync_NonPositivePeopleCount_ThrowsBadRequest(int peopleCount)
    {
        await using var db = NewDb();

        var act = () => Build(db).AllocateShelterAsync(Guid.NewGuid(), peopleCount, requiresAccessibility: false);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*greater than zero*");
    }

    [Fact]
    public async Task AllocateShelterAsync_StrategyReturnsNull_ThrowsBadRequest()
    {
        await using var db = NewDb();
        await SeedAsync(db, AllocationTestData.NewShelter(capacity: 100, occupancy: 0));
        var strategy = new Mock<IAllocationStrategy>();
        strategy.Setup(s => s.SelectShelter(It.IsAny<IEnumerable<Shelter>>(), It.IsAny<int>(), It.IsAny<bool>()))
            .Returns((Shelter?)null);
        var service = new AllocationService(db, strategy.Object);

        var act = () => service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 2, requiresAccessibility: false);

        await act.Should().ThrowAsync<BadRequestException>();
        (await db.ShelterAllocations.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task CancelAllocationAsync_ActiveAllocation_FreesCapacityAndMarksCancelled()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 20, occupancy: 0));
        var service = Build(db);
        var allocation = await service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 7, requiresAccessibility: false);

        var cancelled = await service.CancelAllocationAsync(allocation.Id);

        cancelled.Should().BeTrue();
        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(0);
        (await db.ShelterAllocations.FindAsync(allocation.Id))!.Status.Should().Be("Cancelled");
    }

    [Fact]
    public async Task CancelAllocationAsync_CalledTwice_SecondCallReturnsFalseAndDoesNotFreeCapacityTwice()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 20, occupancy: 0));
        var service = Build(db);
        await service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 3, requiresAccessibility: false);
        var keep = await service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 5, requiresAccessibility: false);

        (await service.CancelAllocationAsync(keep.Id)).Should().BeTrue();
        (await service.CancelAllocationAsync(keep.Id)).Should().BeFalse();

        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(3);
    }

    [Fact]
    public async Task CancelAllocationAsync_UnknownId_ReturnsFalse()
    {
        await using var db = NewDb();

        var result = await Build(db).CancelAllocationAsync(Guid.NewGuid());

        result.Should().BeFalse();
    }

    [Fact]
    public async Task CancelAllocationAsync_OccupancyLowerThanAllocation_ThrowsBadRequest()
    {
        await using var db = NewDb();
        var shelter = await SeedAsync(db, AllocationTestData.NewShelter(capacity: 20, occupancy: 2));
        var allocation = new ShelterAllocation
        {
            ShelterId = shelter.Id,
            RequestId = Guid.NewGuid(),
            PeopleCount = 5,
            AllocationDate = DateTime.UtcNow,
            Status = "Allocated"
        };
        db.ShelterAllocations.Add(allocation);
        await db.SaveChangesAsync();

        var act = () => Build(db).CancelAllocationAsync(allocation.Id);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*inconsistent*");
        (await db.Shelters.FindAsync(shelter.Id))!.CurrentOccupancy.Should().Be(2);
    }

    [Fact]
    public async Task GetAllocationsByRequestAsync_ReturnsOnlyAllocationsForThatRequest()
    {
        await using var db = NewDb();
        await SeedAsync(db, AllocationTestData.NewShelter(capacity: 100, occupancy: 0));
        var service = Build(db);
        var wanted = Guid.NewGuid();
        await service.AllocateShelterAsync(wanted, peopleCount: 2, requiresAccessibility: false);
        await service.AllocateShelterAsync(Guid.NewGuid(), peopleCount: 3, requiresAccessibility: false);

        var result = (await service.GetAllocationsByRequestAsync(wanted)).ToList();

        result.Should().HaveCount(1);
        result[0].RequestId.Should().Be(wanted);
    }
}
