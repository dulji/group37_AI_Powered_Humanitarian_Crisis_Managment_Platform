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
        // Member 4: Register your background workers, outbox processor, and external service adapters here
        return services;
    }
}

