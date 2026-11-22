using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Security;
using Humanitarian_Crisis_Management_Platform.Worker;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddInfrastructure(builder.Configuration);     // database
builder.Services.AddMessagingModule(builder.Configuration);    // outbox repository, publisher, processor

// AddInfrastructure registers DbInitializer (Member 1's seeder), which needs IPasswordHasher.
// The Worker never seeds, but the container validates it at startup, so register the hasher.
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();

builder.Services.AddHostedService<OutboxWorker>();

var host = builder.Build();
host.Run();
