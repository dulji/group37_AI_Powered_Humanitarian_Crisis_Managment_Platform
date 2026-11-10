using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 5:
/// Owns CitizenProfiles, PublicAlerts, and Feedback.
/// </summary>
public static class CitizenModuleExtensions
{
    public static IServiceCollection AddCitizenModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Member 5: Register your citizen-facing repositories and services here
        return services;
    }
}

