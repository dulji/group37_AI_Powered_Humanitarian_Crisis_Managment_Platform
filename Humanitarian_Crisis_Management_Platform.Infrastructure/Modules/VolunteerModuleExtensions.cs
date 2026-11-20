using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Volunteers;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Volunteers;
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
        services.AddScoped<IVolunteerRepository, VolunteerRepository>();
        services.AddScoped<IVolunteerService, VolunteerService>();
        return services;
    }
}

