namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IEmailSender
{
    Task SendAsync(string to, string subject, string body, CancellationToken ct = default);
}

public interface INotificationService
{
    Task<bool> SendEmailOnceAsync(Guid eventId, Guid? requestId, string recipient, string subject, string body, CancellationToken ct = default);
}
