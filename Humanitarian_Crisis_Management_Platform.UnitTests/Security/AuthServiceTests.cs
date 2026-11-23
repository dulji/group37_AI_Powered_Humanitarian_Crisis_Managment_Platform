using System;
using System.Threading;
using System.Threading.Tasks;
using FluentAssertions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.Auth.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace Humanitarian_Crisis_Management_Platform.UnitTests.Services;

public class AuthServiceTests
{
    private readonly AppDbContext _context;
    private readonly Mock<IPasswordHasher> _mockPasswordHasher = new();
    private readonly Mock<IJwtTokenService> _mockJwtTokenService = new();
    private readonly AuthService _authService;

    public AuthServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new AppDbContext(options);

        _mockPasswordHasher.Setup(h => h.HashPassword(It.IsAny<string>()))
            .Returns("HashedPassword123!");
        _mockPasswordHasher.Setup(h => h.VerifyPassword(It.IsAny<string>(), It.IsAny<string>()))
            .Returns(true);

        _mockJwtTokenService.Setup(j => j.GenerateAccessToken(It.IsAny<User>(), It.IsAny<string>()))
            .Returns("fake-jwt-token");
        _mockJwtTokenService.Setup(j => j.GenerateRefreshToken())
            .Returns("fake-refresh-token");

        _authService = new AuthService(_context, _mockPasswordHasher.Object, _mockJwtTokenService.Object);
    }

    [Fact]
    public async Task RegisterAsync_ShouldBlockSelfRegistration_WhenPrivilegedRoleIsRequested()
    {
        // Arrange: An attacker tries to register as SuperAdmin
        var request = new RegisterRequest
        {
            Email = "hacker@test.com",
            Password = "Password123!",
            FirstName = "Evil",
            LastName = "Attacker",
            Role = "SuperAdmin"
        };

        // Act
        Func<Task> act = async () => await _authService.RegisterAsync(request, CancellationToken.None);

        // Assert: System must throw BadRequestException and reject registration
        await act.Should().ThrowAsync<BadRequestException>()
            .WithMessage("Self-registration is only permitted for Citizen or Volunteer roles.");
    }

    [Fact]
    public async Task RegisterAsync_ShouldSucceed_WhenRegisteringAsCitizen()
    {
        // Arrange
        var request = new RegisterRequest
        {
            Email = "citizen@test.com",
            Password = "Password123!",
            FirstName = "Regular",
            LastName = "Citizen",
            Role = "Citizen"
        };

        // Act
        var result = await _authService.RegisterAsync(request, CancellationToken.None);

        // Assert
        result.Should().NotBeNull();
        result.Email.Should().Be("citizen@test.com");
        result.Role.Should().Be("Citizen");
        result.AccessToken.Should().Be("fake-jwt-token");

        var userInDb = await _context.Users.FirstOrDefaultAsync(u => u.Email == "citizen@test.com");
        userInDb.Should().NotBeNull();
        userInDb!.PasswordHash.Should().Be("HashedPassword123!");
    }

    [Fact]
    public async Task RefreshTokenAsync_ShouldTriggerReplayAttackDefense_WhenTokenIsAlreadyRevoked()
    {
        // Arrange: Seed an already-revoked refresh token
        var userId = Guid.NewGuid();
        var compromisedToken = new RefreshToken
        {
            UserId = userId,
            Token = "stolen-old-token",
            IsRevoked = true,
            ReplacedByToken = "new-legit-token",
            ExpiresAtUtc = DateTime.UtcNow.AddDays(7)
        };

        var activeSessionToken = new RefreshToken
        {
            UserId = userId,
            Token = "active-session-token",
            IsRevoked = false,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(7)
        };

        _context.RefreshTokens.AddRange(compromisedToken, activeSessionToken);
        await _context.SaveChangesAsync();

        // Act: Attacker submits the stolen old token
        Func<Task> act = async () => await _authService.RefreshTokenAsync("stolen-old-token", CancellationToken.None);

        // Assert: Throws exception AND terminates all active tokens for that user
        await act.Should().ThrowAsync<BadRequestException>()
    .WithMessage("Compromised token detected. All active sessions have been terminated.");

        var activeTokenAfterDefense = await _context.RefreshTokens.FirstAsync(t => t.Token == "active-session-token");
        activeTokenAfterDefense.IsRevoked.Should().BeTrue("All active sessions must be terminated upon replay attack detection");
    }
}