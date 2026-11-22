using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Notifications;

public class NotificationService : INotificationService
{
    private const string Channel = "Email";

    private readonly AppDbContext _db;
    private readonly IEmailSender _email;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(AppDbContext db, IEmailSender email, ILogger<NotificationService> logger)
    {
        _db = db;
        _email = email;
        _logger = logger;
    }

    public async Task<bool> SendEmailOnceAsync(
        Guid eventId, Guid? requestId, string recipient, string subject, string body, CancellationToken ct = default)
    {
        var notification = await _db.Notifications
            .FirstOrDefaultAsync(n => n.EventId == eventId && n.Channel == Channel, ct);

        if (notification is { Status: "Sent" })
        {
            _logger.LogInformation("Duplicate event {EventId}: email already sent, skipping", eventId);
            return false;
        }

        if (notification is null)
        {
            notification = new Notification
            {
                EventId = eventId,
                RequestId = requestId,
                Channel = Channel,
                Recipient = recipient,
                Message = body,
                Status = "Pending"
            };
            _db.Notifications.Add(notification);

            try
            {
                await _db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
            {
                _db.Entry(notification).State = EntityState.Detached;
                _logger.LogInformation("Duplicate event {EventId}: notification already recorded, skipping", eventId);
                return false;
            }
        }

        try
        {
            await _email.SendAsync(recipient, subject, body, ct);
            notification.Status = "Sent";
            notification.SentAt = DateTime.UtcNow;
        }
        catch
        {
            notification.Status = "Failed";
            notification.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
            throw;
        }

        notification.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        _logger.LogInformation("Email sent to {Recipient} for event {EventId}", recipient, eventId);
        return true;
    }
}
