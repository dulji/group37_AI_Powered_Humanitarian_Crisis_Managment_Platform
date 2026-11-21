using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.Auth.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;

    public AuthService(
        AppDbContext context,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        // 1. Check if email is already registered
        var emailExists = await _context.Users
            .AnyAsync(u => u.Email.ToLower() == request.Email.ToLower(), cancellationToken);

        if (emailExists)
        {
            throw new BadRequestException($"Email '{request.Email}' is already registered.");
        }

        // 2. Validate that the requested role is a valid domain UserRole enum
        if (!Enum.TryParse<UserRole>(request.Role, true, out var parsedRole))
        {
            throw new BadRequestException($"'{request.Role}' is not a valid system role.");
        }

        // 3. Security: Prevent privilege escalation. Public self-registration only allows Citizen or Volunteer
        if (parsedRole != UserRole.Citizen && parsedRole != UserRole.Volunteer)
        {
            throw new BadRequestException("Self-registration is only permitted for Citizen or Volunteer roles.");
        }

        // 4. Find the role in the database; create it safely only if it's the verified enum role
        var role = await _context.Roles
            .FirstOrDefaultAsync(r => r.Name.ToLower() == parsedRole.ToString().ToLower(), cancellationToken);

        if (role == null)
        {
            role = new Role 
            { 
                Name = parsedRole.ToString(), 
                Description = $"{parsedRole} role" 
            };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync(cancellationToken);
        }

        // 5. Hash password and save new User
        var user = new User
        {
            Email = request.Email.ToLower(),
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            FirstName = request.FirstName,
            LastName = request.LastName,
            PhoneNumber = request.PhoneNumber,
            OrganisationId = request.OrganisationId,
            RoleId = role.Id,
            IsActive = true
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        // 6. Issue initial JWT and Refresh Token
        return await GenerateAuthResponseAsync(user, role.Name, cancellationToken);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        // 1. Look up user by email
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower(), cancellationToken);

        // Generic error message prevents username enumeration attacks
        if (user == null || !user.IsActive)
        {
            throw new BadRequestException("Invalid email or password.");
        }

        // 2. Verify password with BCrypt
        var isValid = _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);
        if (!isValid)
        {
            throw new BadRequestException("Invalid email or password.");
        }

        // 3. Retrieve user's role
        var role = await _context.Roles.FindAsync(new object[] { user.RoleId }, cancellationToken);
        var roleName = role?.Name ?? UserRole.Citizen.ToString();

        // 4. Issue tokens
        return await GenerateAuthResponseAsync(user, roleName, cancellationToken);
    }

    public async Task<AuthResponse> RefreshTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        var existingToken = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == token, cancellationToken);

        if (existingToken == null)
        {
            throw new BadRequestException("Invalid refresh token.");
        }

        // Replay Attack Defense (Coat-Check Metaphor):
        // If an already-revoked token is submitted, someone is reusing compromised credentials!
        if (existingToken.IsRevoked)
        {
            // Terminate ALL active sessions for this user immediately
            var allUserTokens = await _context.RefreshTokens
                .Where(rt => rt.UserId == existingToken.UserId && !rt.IsRevoked)
                .ToListAsync(cancellationToken);

            foreach (var t in allUserTokens)
            {
                t.IsRevoked = true;
                t.RevokedAtUtc = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync(cancellationToken);
            throw new BadRequestException("Compromised token detected. All active sessions have been terminated.");
        }

        if (existingToken.IsExpired)
        {
            throw new BadRequestException("Refresh token has expired. Please log in again.");
        }

        // Token is valid: Rotate it
        var user = await _context.Users.FindAsync(new object[] { existingToken.UserId }, cancellationToken);
        if (user == null || !user.IsActive)
        {
            throw new BadRequestException("User account not found or inactive.");
        }

        var role = await _context.Roles.FindAsync(new object[] { user.RoleId }, cancellationToken);
        var roleName = role?.Name ?? UserRole.Citizen.ToString();

        // Generate replacement token
        var newRefreshToken = _jwtTokenService.GenerateRefreshToken();
        existingToken.IsRevoked = true;
        existingToken.RevokedAtUtc = DateTime.UtcNow;
        existingToken.ReplacedByToken = newRefreshToken;

        var replacementTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            Token = newRefreshToken,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(7),
            IsRevoked = false
        };

        _context.RefreshTokens.Add(replacementTokenEntity);
        await _context.SaveChangesAsync(cancellationToken);

        var accessToken = _jwtTokenService.GenerateAccessToken(user, roleName);

        return new AuthResponse
        {
            AccessToken = accessToken,
            RefreshToken = newRefreshToken,
            ExpiresAtUtc = DateTime.UtcNow.AddMinutes(15),
            UserId = user.Id,
            Email = user.Email,
            Role = roleName
        };
    }

    public async Task<bool> RevokeTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        var refreshToken = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == token, cancellationToken);

        if (refreshToken == null || !refreshToken.IsActive)
        {
            return false;
        }

        refreshToken.IsRevoked = true;
        refreshToken.RevokedAtUtc = DateTime.UtcNow;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task<AuthResponse> GenerateAuthResponseAsync(User user, string roleName, CancellationToken cancellationToken)
    {
        var accessToken = _jwtTokenService.GenerateAccessToken(user, roleName);
        var refreshTokenString = _jwtTokenService.GenerateRefreshToken();

        var refreshToken = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenString,
            ExpiresAtUtc = DateTime.UtcNow.AddDays(7),
            IsRevoked = false
        };

        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync(cancellationToken);

        return new AuthResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenString,
            ExpiresAtUtc = DateTime.UtcNow.AddMinutes(15),
            UserId = user.Id,
            Email = user.Email,
            Role = roleName
        };
    }
}