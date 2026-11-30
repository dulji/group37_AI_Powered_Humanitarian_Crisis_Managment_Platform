using Humanitarian_Crisis_Management_Platform.Application.Features.AssistanceRequests;
using Microsoft.Extensions.DependencyInjection;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Modules
{
    public static class CrisisRequestModuleExtensions
    {
        public static IServiceCollection AddCrisisRequestModule(this IServiceCollection services)
        

           
        {
            // Here we will register our Repositories and Services for Member 2
            services.AddScoped<IAssistanceRequestService, AssistanceRequestService>();

            return services;
        }
            

           
          
    }
}