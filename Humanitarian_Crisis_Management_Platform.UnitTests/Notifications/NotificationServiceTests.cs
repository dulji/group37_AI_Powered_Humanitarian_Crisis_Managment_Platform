using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Notifications;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Notifications;

/// <summary>
/// Idempotent notifications: the same event must never produce two emails.
/// </summary>
public class NotificationServiceTests
{
    private static AppDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static NotificationService Build(AppDbContext db, Mock<IEmailSender> email)
        => new(db, email.Object, NullLogger<NotificationService>.Instance);

    [Fact]
    public async Task SendEmailOnceAsync_SameEventTwice_SendsOnlyOneEmail()
    {
        await using var db = NewDb();
        var email = new Mock<IEmailSender>();
        var service = Build(db, email);
        var eventId = Guid.NewGuid();

        var first = await service.SendEmailOnceAsync(eventId, null, "citizen@example.com", "Subject", "Body");
        var second = await service.SendEmailOnceAsync(eventId, null, "citizen@example.com", "Subject", "Body");

        first.Should().BeTrue();
        second.Should().BeFalse();
        email.Verify(e => e.SendAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Once);
        (await db.Notifications.CountAsync()).Should().Be(1);
        (await db.Notifications.SingleAsync()).Status.Should().Be("Sent");
    }

    [Fact]
    public async Task SendEmailOnceAsync_DifferentEvents_SendsOneEmailEach()
    {
        await using var db = NewDb();
        var email = new Mock<IEmailSender>();
        var service = Build(db, email);

        await service.SendEmailOnceAsync(Guid.NewGuid(), null, "citizen@example.com", "Subject", "Body");
        await service.SendEmailOnceAsync(Guid.NewGuid(), null, "citizen@example.com", "Subject", "Body");

        email.Verify(e => e.SendAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Exactly(2));
        (await db.Notifications.CountAsync()).Should().Be(2);
    }

    [Fact]
    public async Task SendEmailOnceAsync_WhenSendFailsThenRetried_SendsOnceSuccessfullyWithoutDuplicateRow()
    {
        await using var db = NewDb();
        var email = new Mock<IEmailSender>();
        email.SetupSequence(e => e.SendAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("SMTP down"))
            .Returns(Task.CompletedTask);
        var service = Build(db, email);
        var eventId = Guid.NewGuid();

        var firstAttempt = () => service.SendEmailOnceAsync(eventId, null, "citizen@example.com", "Subject", "Body");
        await firstAttempt.Should().ThrowAsync<InvalidOperationException>();
        (await db.Notifications.SingleAsync()).Status.Should().Be("Failed");

        var retried = await service.SendEmailOnceAsync(eventId, null, "citizen@example.com", "Subject", "Body");

        retried.Should().BeTrue();
        (await db.Notifications.CountAsync()).Should().Be(1);
        (await db.Notifications.SingleAsync()).Status.Should().Be("Sent");
    }
}
