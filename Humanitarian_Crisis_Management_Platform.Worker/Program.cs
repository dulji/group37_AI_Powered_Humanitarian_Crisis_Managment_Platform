using Humanitarian_Crisis_Management_Platform.Infrastructure;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;
using Humanitarian_Crisis_Management_Platform.Worker;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddInfrastructure(builder.Configuration);     // database
builder.Services.AddMessagingModule(builder.Configuration);    // outbox repository, publisher, processor
builder.Services.AddHostedService<OutboxWorker>();

var host = builder.Build();
host.Run();
