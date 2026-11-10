using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 1 (Lead):
/// Owns Users, Roles, Organisations, RefreshTokens, and Authentication services.
/// </summary>
public static class IdentityModuleExtensions
{
    public static IServiceCollection AddIdentityModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Member 1: Register your repositories, services, and JWT handlers here
        return services;
    }
}

