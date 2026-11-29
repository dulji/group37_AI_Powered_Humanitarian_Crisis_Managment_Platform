using System.Threading.RateLimiting;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Infrastructure;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Modules;
using Humanitarian_Crisis_Management_Platform.Middleware;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.OpenApi;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Controllers
builder.Services.AddControllers();
// 1.1 Add CORS Policy for React Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:5174", "http://localhost:5175","http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// 2. Configure OpenAPI with JWT Bearer Security Scheme
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        document.Info = new()
        {
            Title = "AI-Powered Humanitarian Crisis Management Platform API",
            Version = "v1",
            Description = "Group 37 NSBM Final Project - Identity, Crisis Management & Relief Operations API"
        };

        document.Components ??= new();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Enter your JWT Access Token retrieved from /api/auth/login"
        };

        return Task.CompletedTask;
    });
});

// 3. Configure Brute-Force Defense (Rate Limiting)
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    // Fixed Window: Max 5 login attempts per minute per IP
    options.AddFixedWindowLimiter("auth-login-policy", opt =>
    {
        opt.PermitLimit = 5;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        opt.QueueLimit = 0; // Reject immediately once limit is reached
    });
});

// 4. Register Core Infrastructure (DbContext, Shared Services)
builder.Services.AddInfrastructure(builder.Configuration);

// 5. Pre-wired Module Registrations (One per team member)
builder.Services.AddIdentityModule(builder.Configuration);   // Member 1 (Lead): Auth, Users, Roles, Orgs
builder.Services.AddRequestsModule(builder.Configuration);   // Member 2: Crises, AssistanceRequests, AI Decisions
builder.Services.AddShelterModule(builder.Configuration);    // Member 3: Shelters, Resources, Inventory
builder.Services.AddMessagingModule(builder.Configuration);  // Member 4: Outbox, Notifications, Geocoding
builder.Services.AddCitizenModule(builder.Configuration);    // Member 5: Citizen Profiles, Public Alerts, Feedback
builder.Services.AddVolunteerModule(builder.Configuration);  // Member 6: Volunteers, Tasks, Donations, Metrics

var app = builder.Build();

// 6. Global Exception Handling Middleware
app.UseMiddleware<GlobalExceptionHandlerMiddleware>();

// 7. Interactive API Explorer (Development Mode)
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options.WithTitle("Crisis Platform API Reference")
               .WithTheme(ScalarTheme.Moon);
    });
}

app.UseHttpsRedirection();

app.UseCors("AllowFrontend");

// 8. Pipeline Order: Rate Limiter -> Authentication -> Authorization
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
using (var scope = app.Services.CreateScope())
{
    var seeder = scope.ServiceProvider.GetRequiredService<DbInitializer>();
    await seeder.SeedAsync();
}

app.MapGet("/api/system/status", (IConfiguration config) =>
{
    var hasGemini = !string.IsNullOrWhiteSpace(config["Gemini:ApiKey"]);
    return Results.Ok(new { isAiLive = hasGemini, online = true });
});

app.MapPost("/api/ai/translate", async (TranslateBatchRequest request, IGeminiTranslationService translationService, CancellationToken ct) =>
{
    if (request.Texts == null || request.Texts.Count == 0)
    {
        return Results.BadRequest(new { message = "At least one text string is required for translation." });
    }

    var targetLang = request.TargetLanguage ?? "en";
    var results = await translationService.TranslateBatchAsync(request.Texts, targetLang, ct);
    return Results.Ok(new { translations = results, targetLanguage = targetLang });
});

app.MapGet("/api/geocode", async (string? address, Guid? requestId, IGeocodingService geocodingService, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(address) || address.Trim().Length > 300)
    {
        return Results.BadRequest(new { message = "A valid address (1-300 characters) is required." });
    }

    var normalized = address.Trim();
    var result = await geocodingService.GeocodeAsync(normalized, requestId, ct);
    if (result is null)
    {
        return Results.NotFound(new
        {
            message = $"Could not resolve coordinates for '{normalized}'. Try adding a city or district, or enter coordinates manually."
        });
    }

    return Results.Ok(new
    {
        address = normalized,
        latitude = result.Latitude,
        longitude = result.Longitude,
        provider = result.Provider
    });
});

app.Run();

public record TranslateBatchRequest(List<string> Texts, string? TargetLanguage);