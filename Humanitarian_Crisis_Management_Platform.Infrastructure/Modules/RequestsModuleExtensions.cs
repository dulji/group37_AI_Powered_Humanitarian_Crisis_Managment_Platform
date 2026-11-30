using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Humanitarian_Crisis_Management_Platform.Application.Features.CrisisEvents;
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
        services.AddScoped<IAssistanceRequestService, AssistanceRequestService>();
        services.AddScoped<ICrisisEventService, CrisisEventService>();
        return services;
    }
}
