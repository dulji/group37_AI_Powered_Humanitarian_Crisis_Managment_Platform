using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Services;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Resources;

/// <summary>
/// Partner organisation requests for extra resources: validation and the pending-to-reviewed workflow.
/// Uses ResourceTestData from ResourceTests.cs.
/// </summary>
public class PartnerResourceRequestServiceTests
{
    private static CreatePartnerResourceRequestDto ValidDto(Guid resourceId) => new()
    {
        PartnerName = "Red Cross",
        ResourceId = resourceId,
        RequestedQuantity = 40,
        Notes = "Needed for the northern camp"
    };

    private static async Task<PartnerResourceRequest> SeedRequestAsync(
        AppDbContext db, Guid resourceId, string status = "Pending", DateTime? createdAt = null)
    {
        var request = new PartnerResourceRequest
        {
            PartnerName = "Seeded Partner",
            ResourceId = resourceId,
            RequestedQuantity = 10,
            Notes = "",
            Status = status,
            CreatedAt = createdAt ?? DateTime.UtcNow
        };
        db.PartnerResourceRequests.Add(request);
        await db.SaveChangesAsync();
        return request;
    }

    [Fact]
    public async Task CreateRequestAsync_ValidDto_SavesPendingRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);

        var result = await new PartnerResourceRequestService(db).CreateRequestAsync(ValidDto(resource.Id));

        result.Status.Should().Be("Pending");
        result.RequestedQuantity.Should().Be(40);
        result.ResourceId.Should().Be(resource.Id);
        result.ReviewedAt.Should().BeNull();
        (await db.PartnerResourceRequests.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task CreateRequestAsync_TrimsPartnerNameAndNotes()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var dto = ValidDto(resource.Id);
        dto.PartnerName = "  Red Cross  ";
        dto.Notes = "  urgent  ";

        var result = await new PartnerResourceRequestService(db).CreateRequestAsync(dto);

        result.PartnerName.Should().Be("Red Cross");
        result.Notes.Should().Be("urgent");
    }

    [Fact]
    public async Task CreateRequestAsync_EmptyPartnerName_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var dto = ValidDto(resource.Id);
        dto.PartnerName = "   ";

        var act = () => new PartnerResourceRequestService(db).CreateRequestAsync(dto);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Partner name*");
        (await db.PartnerResourceRequests.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task CreateRequestAsync_EmptyResourceId_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new PartnerResourceRequestService(db).CreateRequestAsync(ValidDto(Guid.Empty));

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*resource ID*");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-10)]
    public async Task CreateRequestAsync_NonPositiveQuantity_ThrowsBadRequest(int quantity)
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var dto = ValidDto(resource.Id);
        dto.RequestedQuantity = quantity;

        var act = () => new PartnerResourceRequestService(db).CreateRequestAsync(dto);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*greater than zero*");
    }

    [Fact]
    public async Task CreateRequestAsync_UnknownResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();

        var act = () => new PartnerResourceRequestService(db).CreateRequestAsync(ValidDto(Guid.NewGuid()));

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }

    [Fact]
    public async Task CreateRequestAsync_InactiveResource_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var closed = await ResourceTestData.SeedResourceAsync(db, active: false);

        var act = () => new PartnerResourceRequestService(db).CreateRequestAsync(ValidDto(closed.Id));

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*not found*");
    }

    [Fact]
    public async Task GetAllRequestsAsync_ReturnsNewestFirst()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var now = DateTime.UtcNow;
        var oldest = await SeedRequestAsync(db, resource.Id, createdAt: now.AddHours(-3));
        var newest = await SeedRequestAsync(db, resource.Id, createdAt: now.AddHours(-1));
        var middle = await SeedRequestAsync(db, resource.Id, createdAt: now.AddHours(-2));

        var result = (await new PartnerResourceRequestService(db).GetAllRequestsAsync()).Select(r => r.Id).ToList();

        result.Should().Equal(newest.Id, middle.Id, oldest.Id);
    }

    [Fact]
    public async Task ReviewRequestAsync_Approve_SetsApprovedAndReviewedAt()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var request = await SeedRequestAsync(db, resource.Id);

        var result = await new PartnerResourceRequestService(db).ReviewRequestAsync(request.Id, "Approved");

        result.Should().NotBeNull();
        result!.Status.Should().Be("Approved");
        result.ReviewedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task ReviewRequestAsync_StatusIsCaseInsensitive_AndNormalisedOnSave()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var request = await SeedRequestAsync(db, resource.Id);

        var result = await new PartnerResourceRequestService(db).ReviewRequestAsync(request.Id, "rEjEcTeD");

        result!.Status.Should().Be("Rejected");
    }

    [Theory]
    [InlineData("Pending")]
    [InlineData("Cancelled")]
    [InlineData("maybe")]
    public async Task ReviewRequestAsync_StatusOtherThanApprovedOrRejected_ThrowsBadRequest(string status)
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var request = await SeedRequestAsync(db, resource.Id);

        var act = () => new PartnerResourceRequestService(db).ReviewRequestAsync(request.Id, status);

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Approved or Rejected*");
        (await db.PartnerResourceRequests.FindAsync(request.Id))!.Status.Should().Be("Pending");
    }

    [Fact]
    public async Task ReviewRequestAsync_AlreadyReviewed_ThrowsAndKeepsOriginalDecision()
    {
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db);
        var request = await SeedRequestAsync(db, resource.Id, status: "Approved");

        var act = () => new PartnerResourceRequestService(db).ReviewRequestAsync(request.Id, "Rejected");

        await act.Should().ThrowAsync<BadRequestException>().WithMessage("*Only pending*");
        (await db.PartnerResourceRequests.FindAsync(request.Id))!.Status.Should().Be("Approved");
    }

    [Fact]
    public async Task ReviewRequestAsync_UnknownRequest_ReturnsNull()
    {
        await using var db = ResourceTestData.NewDb();

        var result = await new PartnerResourceRequestService(db).ReviewRequestAsync(Guid.NewGuid(), "Approved");

        result.Should().BeNull();
    }

    [Fact]
    public async Task ReviewRequestAsync_EmptyIdOrStatus_ThrowsBadRequest()
    {
        await using var db = ResourceTestData.NewDb();
        var service = new PartnerResourceRequestService(db);

        var emptyId = () => service.ReviewRequestAsync(Guid.Empty, "Approved");
        var emptyStatus = () => service.ReviewRequestAsync(Guid.NewGuid(), " ");

        await emptyId.Should().ThrowAsync<BadRequestException>().WithMessage("*request ID*");
        await emptyStatus.Should().ThrowAsync<BadRequestException>().WithMessage("*Status is required*");
    }

    [Fact]
    public async Task ReviewRequestAsync_Approval_DoesNotChangeStockLevels()
    {
        // Documents current behaviour: approving a partner request only records the decision.
        await using var db = ResourceTestData.NewDb();
        var resource = await ResourceTestData.SeedResourceAsync(db, total: 100, available: 100);
        var request = await SeedRequestAsync(db, resource.Id);

        await new PartnerResourceRequestService(db).ReviewRequestAsync(request.Id, "Approved");

        var stored = await db.Resources.FindAsync(resource.Id);
        stored!.AvailableQuantity.Should().Be(100);
        stored.TotalQuantity.Should().Be(100);
        (await db.InventoryRecords.CountAsync()).Should().Be(0);
    }
}
