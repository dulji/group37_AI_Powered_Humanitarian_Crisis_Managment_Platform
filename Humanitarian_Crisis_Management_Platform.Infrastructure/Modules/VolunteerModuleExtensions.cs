using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 6:
/// Owns Volunteers, VolunteerSkills, VolunteerAvailability, VolunteerTasks, Donors, Campaigns, Donations, and Metrics.
/// </summary>
public static class VolunteerModuleExtensions
{
    public static IServiceCollection AddVolunteerModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Member 6: Register your volunteer and donation repositories and services here
        return services;
    }
}

