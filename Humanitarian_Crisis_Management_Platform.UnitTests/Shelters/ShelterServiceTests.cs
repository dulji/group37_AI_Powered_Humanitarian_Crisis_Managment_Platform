using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Services;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Shelters;

public class ShelterServiceTests
{
    private static AppDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static CreateShelterDto ValidCreateDto(int capacity = 50) => new()
    {
        Name = "Central School Shelter",
        Address = "12 Temple Road, Colombo",
        Capacity = capacity,
        Latitude = 6.9271,
        Longitude = 79.8612,
        IsAccessible = true,
        Facilities = "Water, Medical"
    };

    private static UpdateShelterDto ValidUpdateDto(int capacity) => new()
    {
        Name = "Central School Shelter",
        Address = "12 Temple Road, Colombo",
        Capacity = capacity,
        Latitude = 6.9271,
        Longitude = 79.8612,
        IsAccessible = true,
        Facilities = "Water, Medical"
    };

    private static async Task<Shelter> SeedShelterAsync(AppDbContext db, int capacity, int occupancy)
    {
        var shelter = new Shelter
        {
            Name = "Seeded Shelter",
            Address = "1 Test Street",
            Capacity = capacity,
            CurrentOccupancy = occupancy,
            IsActive = true
        };
        db.Shelters.Add(shelter);
        await db.SaveChangesAsync();
        return shelter;
    }

    [Fact]
    public async Task CreateShelterAsync_ValidDto_StartsWithZeroOccupancy()
    {
        await using var db = NewDb();
        var service = new ShelterService(db);

        var result = await service.CreateShelterAsync(ValidCreateDto(capacity: 50));

        result.Occupancy.Should().Be(0);
        result.AvailableCapacity.Should().Be(50);
        (await db.Shelters.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task CreateShelterAsync_EmptyName_ThrowsBadRequest()
    {
        await using var db = NewDb();
        var service = new ShelterService(db);
        var dto = ValidCreateDto();
        dto.Name = "   ";

        var act = () => service.CreateShelterAsync(dto);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*name*");
        (await db.Shelters.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task CreateShelterAsync_EmptyAddress_ThrowsBadRequest()
    {
        await using var db = NewDb();
        var service = new ShelterService(db);
        var dto = ValidCreateDto();
        dto.Address = "";

        var act = () => service.CreateShelterAsync(dto);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*address*");
    }

    [Fact]
    public async Task UpdateShelterAsync_CapacityBelowOccupancy_ThrowsBadRequest()
    {
        await using var db = NewDb();
        var shelter = await SeedShelterAsync(db, capacity: 50, occupancy: 30);
        var service = new ShelterService(db);

        var act = () => service.UpdateShelterAsync(shelter.Id, ValidUpdateDto(capacity: 20));

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*capacity*occupancy*");
        (await db.Shelters.FindAsync(shelter.Id))!.Capacity.Should().Be(50);
    }

    [Fact]
    public async Task UpdateShelterAsync_CapacityEqualToOccupancy_IsAllowed()
    {
        await using var db = NewDb();
        var shelter = await SeedShelterAsync(db, capacity: 50, occupancy: 30);
        var service = new ShelterService(db);

        var result = await service.UpdateShelterAsync(shelter.Id, ValidUpdateDto(capacity: 30));

        result.Should().NotBeNull();
        result!.Capacity.Should().Be(30);
        result.AvailableCapacity.Should().Be(0);
    }

    [Fact]
    public async Task UpdateShelterAsync_UnknownId_ReturnsNull()
    {
        await using var db = NewDb();
        var service = new ShelterService(db);

        var result = await service.UpdateShelterAsync(Guid.NewGuid(), ValidUpdateDto(capacity: 40));

        result.Should().BeNull();
    }

    [Fact]
    public async Task DeleteShelterAsync_WithOccupants_ThrowsBadRequestAndKeepsShelterActive()
    {
        await using var db = NewDb();
        var shelter = await SeedShelterAsync(db, capacity: 50, occupancy: 5);
        var service = new ShelterService(db);

        var act = () => service.DeleteShelterAsync(shelter.Id);

        await act.Should().ThrowAsync<BadRequestException>();
        (await db.Shelters.FindAsync(shelter.Id))!.IsActive.Should().BeTrue();
    }

    [Fact]
    public async Task DeleteShelterAsync_EmptyShelter_SoftDeletesAndHidesFromQueries()
    {
        await using var db = NewDb();
        var shelter = await SeedShelterAsync(db, capacity: 50, occupancy: 0);
        var service = new ShelterService(db);

        var deleted = await service.DeleteShelterAsync(shelter.Id);

        deleted.Should().BeTrue();
        (await db.Shelters.FindAsync(shelter.Id))!.IsActive.Should().BeFalse();
        (await service.GetShelterByIdAsync(shelter.Id)).Should().BeNull();
        (await service.GetAllSheltersAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task GetAllSheltersAsync_ReturnsOnlyActiveShelters()
    {
        await using var db = NewDb();
        await SeedShelterAsync(db, capacity: 40, occupancy: 10);
        db.Shelters.Add(new Shelter { Name = "Closed", Address = "x", Capacity = 10, IsActive = false });
        await db.SaveChangesAsync();
        var service = new ShelterService(db);

        var result = (await service.GetAllSheltersAsync()).ToList();

        result.Should().HaveCount(1);
        result[0].AvailableCapacity.Should().Be(30);
    }
}