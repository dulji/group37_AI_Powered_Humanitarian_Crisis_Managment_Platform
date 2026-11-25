using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 2:
/// Owns CrisisEvents, OperationalAreas, AssistanceRequests, RequestHistory, AuditEvents, and AI Recommendations/Decisions.
/// </summary>
public static class RequestsModuleExtensions
{
    public static IServiceCollection AddRequestsModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Member 2: Register your repositories, services, and validation handlers here
        services.AddScoped<
    IAssistanceRequestService,
    AssistanceRequestService>();


        return services;
    }
}

    