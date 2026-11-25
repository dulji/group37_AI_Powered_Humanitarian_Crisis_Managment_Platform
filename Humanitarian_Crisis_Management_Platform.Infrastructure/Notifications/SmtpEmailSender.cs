using System.Net;
using System.Net.Mail;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Notifications;

public class SmtpEmailSender : IEmailSender
{
    private readonly SmtpOptions _options;

    public SmtpEmailSender(SmtpOptions options)
    {
        _options = options;
    }

    public async Task SendAsync(string to, string subject, string body, CancellationToken ct = default)
    {
        using var client = new SmtpClient(_options.Host, _options.Port)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(_options.User, _options.Password),
            Timeout = 10000
        };
        using var message = new MailMessage(_options.From, to, subject, body);
        await client.SendMailAsync(message, ct);
    }
}
