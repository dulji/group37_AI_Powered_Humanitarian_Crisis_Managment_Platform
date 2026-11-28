
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Humanitarian_Crisis_Management_Platform.Application.Features.CitizenProfiles.Services;
using Humanitarian_Crisis_Management_Platform.Application.Features.PublicAlerts.Services;
using Humanitarian_Crisis_Management_Platform.Application.Features.Feedback.Services;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;

/// <summary>
/// Module Extension for Member 5:
/// Owns CitizenProfiles, PublicAlerts, and Feedback.
/// </summary>
public static class CitizenModuleExtensions
{
    public static IServiceCollection AddCitizenModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddScoped<ICitizenProfileRepository, CitizenProfileRepository>();

        services.AddScoped<IPublicAlertRepository, PublicAlertRepository>();

        services.AddScoped<IFeedbackRepository, FeedbackRepository>();

        services.AddScoped<CitizenProfileService>();

        services.AddScoped<PublicAlertService>();

        services.AddScoped<FeedbackService>();

        return services;
    }
}
