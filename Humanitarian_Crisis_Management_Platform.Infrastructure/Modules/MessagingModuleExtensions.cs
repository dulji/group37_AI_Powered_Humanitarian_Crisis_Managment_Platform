using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Messaging;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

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
        services.AddScoped<IRequestScoringService, RuleBasedScoringService>();

        // Member 4: Register your background workers, outbox processor, and external service adapters here
        return services;
    }
}