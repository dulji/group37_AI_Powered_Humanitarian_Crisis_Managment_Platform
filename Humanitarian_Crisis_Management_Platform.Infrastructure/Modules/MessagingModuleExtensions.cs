using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http.Resilience;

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
        services.AddSingleton(new GeminiOptions
        {
            ApiKey = configuration["Gemini:ApiKey"] ?? string.Empty,
            Model = configuration["Gemini:Model"] ?? "gemini-2.5-flash"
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
        // Member 4: Register your background workers, outbox processor, and external service adapters here
        return services;
    }
}