using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Notifications;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 4:
/// Owns OutboxMessages, Notifications, GeocodedLocations, Background Workers, and External API Adapters.
/// </summary>
public static class MessagingModuleExtensions
{
    public static IServiceCollection AddMessagingModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Outbox: "drop a note in the mailbox"
        // Scoped, so they share the same DbContext (and the same transaction) as the calling service
        services.AddScoped<IOutboxMessageRepository, OutboxMessageRepository>();
        services.AddScoped<IMessagePublisher, OutboxMessagePublisher>();
        services.AddScoped<IOutboxEventProcessor, StubOutboxEventProcessor>();

        // AI scoring: Gemini first, rule-based fallback if it fails
        services.AddSingleton(new GeminiOptions
        {
            ApiKey = configuration["Gemini:ApiKey"] ?? string.Empty,
            Model = configuration["Gemini:Model"] ?? "gemini-3.5-flash"
        });
        services.AddScoped<RuleBasedScoringService>();
        services.AddHttpClient<GeminiScoringService>()
            .AddStandardResilienceHandler(options =>
            {
                options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(8);
                options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(25);
                options.Retry.MaxRetryAttempts = 2;
            });
        services.AddScoped<IRequestScoringService, ResilientScoringService>();

        // AI Multilingual Translation Service
        services.AddHttpClient<GeminiTranslationService>()
            .AddStandardResilienceHandler(options =>
            {
                options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(10);
                options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(30);
                options.Retry.MaxRetryAttempts = 2;
            });
        services.AddScoped<IGeminiTranslationService, GeminiTranslationService>();

        // Notifications: email at most once per event
        var smtpPort = int.TryParse(configuration["Smtp:Port"], out var parsedPort) ? parsedPort : 587;
        services.AddSingleton(new SmtpOptions
        {
            Host = configuration["Smtp:Host"] ?? string.Empty,
            Port = smtpPort,
            User = configuration["Smtp:User"] ?? string.Empty,
            Password = configuration["Smtp:Password"] ?? string.Empty,
            From = configuration["Smtp:From"] ?? "noreply@humanitarian.local"
        });
        services.AddScoped<IEmailSender>(sp =>
        {
            var options = sp.GetRequiredService<SmtpOptions>();
            return string.IsNullOrWhiteSpace(options.Host)
                ? new LoggingEmailSender(sp.GetRequiredService<ILogger<LoggingEmailSender>>())
                : new SmtpEmailSender(options);
        });
        services.AddScoped<INotificationService, NotificationService>();

                // Maps: Nominatim with timeout and retries; null result if it is down
        services.AddHttpClient<IGeocodingService, NominatimGeocodingService>(client =>
            {
                client.BaseAddress = new Uri("https://nominatim.openstreetmap.org/");
                client.DefaultRequestHeaders.UserAgent.ParseAdd("HumanitarianCrisisPlatform-StudentProject/1.0");
            })
            .AddStandardResilienceHandler(options =>
            {
                options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(5);
                options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(12);
                options.Retry.MaxRetryAttempts = 2;
            });

        return services;
    }
}