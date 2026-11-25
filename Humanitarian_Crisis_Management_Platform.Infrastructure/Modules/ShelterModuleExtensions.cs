using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Services;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Resources.Services;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Allocations.Services;


namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 3:
/// Owns Shelters, ShelterAllocations, Resources, InventoryRecords, and ResourceAssignments.
/// </summary>
public static class ShelterModuleExtensions
{
    public static IServiceCollection AddShelterModule(this IServiceCollection services, IConfiguration configuration)
    {

        // Member 3: Register Shelter services
        services.AddScoped<IShelterService, ShelterService>();

        // Member 3: Register Resource services
        services.AddScoped<IResourceService, ResourceService>();
        services.AddScoped<IResourceAssignmentService, ResourceAssignmentService>();
        services.AddScoped<IPartnerResourceRequestService, PartnerResourceRequestService>();

        // Member 3: Register Allocation services
        services.AddScoped<IAllocationService, AllocationService>();
        services.AddScoped<IAllocationStrategy, CapacityBasedAllocationStrategy>();

        return services;
    }
}

