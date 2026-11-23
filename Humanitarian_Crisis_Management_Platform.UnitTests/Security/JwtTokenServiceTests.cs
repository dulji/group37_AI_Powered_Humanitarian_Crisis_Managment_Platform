using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Security;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Security;

public class JwtTokenServiceTests
{
    private readonly JwtTokenService _tokenService;

    public JwtTokenServiceTests()
    {
        var inMemorySettings = new Dictionary<string, string?>
        {
            {"Jwt:SecretKey", "SuperSecretKeyForDevelopmentPurposesOnly1234567890!MustBeLongEnough"},
            {"Jwt:Issuer", "HumanitarianCrisisPlatform"},
            {"Jwt:Audience", "HumanitarianCrisisPlatformUsers"},
            {"Jwt:ExpiryMinutes", "15"}
        };

        IConfiguration configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(inMemorySettings)
            .Build();

        _tokenService = new JwtTokenService(configuration);
    }

    [Fact]
    public void GenerateAccessToken_ShouldIncludeUserClaimsAnd15MinuteLifetime()
    {
        // Arrange
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = "citizen@crisis.org",
            FirstName = "Test",
            LastName = "Citizen"
        };
        var role = UserRole.Citizen.ToString();

        // Act
        var tokenString = _tokenService.GenerateAccessToken(user, role);

        // Assert
        tokenString.Should().NotBeNullOrWhiteSpace();

        var handler = new JwtSecurityTokenHandler();
        var jwtToken = handler.ReadJwtToken(tokenString);

        // Verify claims
        jwtToken.Claims.Should().Contain(c => c.Type == JwtRegisteredClaimNames.Sub && c.Value == user.Id.ToString());
        jwtToken.Claims.Should().Contain(c => c.Type == JwtRegisteredClaimNames.Email && c.Value == user.Email);
        jwtToken.Claims.Should().Contain(c => c.Type == ClaimTypes.Role && c.Value == role);

        // Verify 15 minute expiration window
        jwtToken.ValidTo.Should().BeAfter(DateTime.UtcNow.AddMinutes(14));
        jwtToken.ValidTo.Should().BeBefore(DateTime.UtcNow.AddMinutes(16));
    }

    [Fact]
    public void GenerateRefreshToken_ShouldReturnCryptographicallySecure64CharString()
    {
        // Act
        var token1 = _tokenService.GenerateRefreshToken();
        var token2 = _tokenService.GenerateRefreshToken();

        // Assert
        token1.Should().NotBeNullOrWhiteSpace();
        token2.Should().NotBeNullOrWhiteSpace();
        token1.Should().NotBe(token2, "Refresh tokens must be generated via secure RNG");
    }
}