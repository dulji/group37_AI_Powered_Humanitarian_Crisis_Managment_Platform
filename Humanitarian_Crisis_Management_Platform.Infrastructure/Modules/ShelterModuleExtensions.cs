using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 3:
/// Owns Shelters, ShelterAllocations, Resources, InventoryRecords, and ResourceAssignments.
/// </summary>
public static class ShelterModuleExtensions
{
    public static IServiceCollection AddShelterModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Member 3: Register your repositories, services, and allocation strategies here
        return services;
    }
}

