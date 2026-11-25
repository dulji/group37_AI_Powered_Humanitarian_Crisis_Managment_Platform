using System.Net;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Ai;
using Microsoft.Extensions.Logging.Abstractions;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Ai;

/// <summary>
/// Simulated AI outage: the Gemini call fails, and the system must still score the request
/// using the rule-based fallback.
/// </summary>
public class ResilientScoringServiceTests
{
    private sealed class ConnectionFailureHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            => throw new HttpRequestException("Simulated AI outage: connection refused");
    }

    private sealed class ServerErrorHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            => Task.FromResult(new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));
    }

    private static ResilientScoringService Build(HttpMessageHandler handler)
    {
        var http = new HttpClient(handler) { BaseAddress = new Uri("https://generativelanguage.googleapis.com/") };
        var options = new GeminiOptions { ApiKey = "fake-key-for-tests", Model = "test-model" };
        var gemini = new GeminiScoringService(http, options);
        return new ResilientScoringService(gemini, new RuleBasedScoringService(), NullLogger<ResilientScoringService>.Instance);
    }

    [Fact]
    public async Task ScoreAsync_WhenAiConnectionFails_FallsBackToRuleBasedScoring()
    {
        var service = Build(new ConnectionFailureHandler());

        var score = await service.ScoreAsync("We have no drinking water and a baby at home");

        score.Source.Should().Be("RuleBased");
        score.Category.Should().Be("Water");
    }

    [Fact]
    public async Task ScoreAsync_WhenAiReturnsServerError_FallsBackToRuleBasedScoring()
    {
        var service = Build(new ServerErrorHandler());

        var score = await service.ScoreAsync("We have no drinking water and a baby at home");

        score.Source.Should().Be("RuleBased");
        score.Urgency.Should().BeGreaterThan(0);
    }
}
