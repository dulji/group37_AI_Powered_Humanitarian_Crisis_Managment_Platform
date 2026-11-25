using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Notifications;

public class LoggingEmailSender : IEmailSender
{
    private readonly ILogger<LoggingEmailSender> _logger;

    public LoggingEmailSender(ILogger<LoggingEmailSender> logger)
    {
        _logger = logger;
    }

    public Task SendAsync(string to, string subject, string body, CancellationToken ct = default)
    {
        _logger.LogInformation("[EMAIL not sent, no SMTP configured] To: {To} | {Subject} | {Body}", to, subject, body);
        return Task.CompletedTask;
    }
}
