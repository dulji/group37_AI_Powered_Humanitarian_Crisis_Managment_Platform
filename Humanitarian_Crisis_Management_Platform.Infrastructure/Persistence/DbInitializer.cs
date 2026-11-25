using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;

public class DbInitializer
{
    private readonly AppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ILogger<DbInitializer> _logger;

    public DbInitializer(
        AppDbContext context,
        IPasswordHasher passwordHasher,
        ILogger<DbInitializer> logger)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task SeedAsync()
    {
        try
        {
            // 1. Auto-apply any pending database migrations
            if (_context.Database.IsSqlServer())
            {
                await _context.Database.MigrateAsync();
            }

            // 2. Seed System Roles
            await SeedRolesAsync();

            // 3. Seed Starter Organisations
            await SeedOrganisationsAsync();

            // 4. Seed Default Admin & Operator Accounts
            await SeedUsersAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }

    private async Task SeedRolesAsync()
    {
        var systemRoles = Enum.GetValues<UserRole>();

        foreach (var roleEnum in systemRoles)
        {
            var roleName = roleEnum.ToString();
            var roleExists = await _context.Roles.AnyAsync(r => r.Name.ToLower() == roleName.ToLower());

            if (!roleExists)
            {
                _context.Roles.Add(new Role
                {
                    Name = roleName,
                    Description = $"{roleName} system role for humanitarian crisis operations"
                });
                _logger.LogInformation("Seeded role: {Role}", roleName);
            }
        }

        await _context.SaveChangesAsync();
    }

    private async Task SeedOrganisationsAsync()
    {
        if (await _context.Organisations.AnyAsync())
        {
            return; // Organisations already seeded
        }

        var organisations = new List<Organisation>
        {
            new()
            {
                Name = "Disaster Management Centre (DMC)",
                Type = OrganisationType.Government,
                ContactEmail = "contact@dmc.gov.lk",
                ContactPhone = "+94112136136",
                Address = "Vidya Mawatha, Colombo 07, Sri Lanka",
                IsActive = true
            },
            new()
            {
                Name = "Sri Lanka Red Cross Society",
                Type = OrganisationType.NonGovernmental,
                ContactEmail = "info@redcross.lk",
                ContactPhone = "+94112691095",
                Address = "106 Dharmapala Mawatha, Colombo 07, Sri Lanka",
                IsActive = true
            },
            new()
            {
                Name = "UNICEF Sri Lanka",
                Type = OrganisationType.UnitedNations,
                ContactEmail = "colombo@unicef.org",
                ContactPhone = "+94112771000",
                Address = "UN Compound, Bauddhaloka Mawatha, Colombo 07, Sri Lanka",
                IsActive = true
            }
        };

        _context.Organisations.AddRange(organisations);
        await _context.SaveChangesAsync();
        _logger.LogInformation("Seeded 3 default humanitarian relief organisations.");
    }

    private async Task SeedUsersAsync()
    {
        var superAdminRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == UserRole.SuperAdmin.ToString());
        var crisisManagerRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == UserRole.CrisisManager.ToString());
        var fieldResponderRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == UserRole.FieldResponder.ToString());

        var dmcOrg = await _context.Organisations.FirstOrDefaultAsync(o => o.ContactEmail == "contact@dmc.gov.lk");
        var redCrossOrg = await _context.Organisations.FirstOrDefaultAsync(o => o.ContactEmail == "info@redcross.lk");

        // 1. Seed SuperAdmin (Platform Administrator)
        if (!await _context.Users.AnyAsync(u => u.Email == "admin@crisis.org"))
        {
            _context.Users.Add(new User
            {
                Email = "admin@crisis.org",
                PasswordHash = _passwordHasher.HashPassword("Admin@12345!"),
                FirstName = "System",
                LastName = "Administrator",
                PhoneNumber = "+94771234567",
                RoleId = superAdminRole!.Id,
                IsActive = true
            });
            _logger.LogInformation("Seeded SuperAdmin: admin@crisis.org");
        }

        // 2. Seed Crisis Manager (DMC Lead)
        if (!await _context.Users.AnyAsync(u => u.Email == "manager@dmc.gov.lk"))
        {
            _context.Users.Add(new User
            {
                Email = "manager@dmc.gov.lk",
                PasswordHash = _passwordHasher.HashPassword("Manager@12345!"),
                FirstName = "Relief",
                LastName = "Coordinator",
                PhoneNumber = "+94772345678",
                OrganisationId = dmcOrg?.Id,
                RoleId = crisisManagerRole!.Id,
                IsActive = true
            });
            _logger.LogInformation("Seeded CrisisManager: manager@dmc.gov.lk");
        }

        // 3. Seed Field Responder (Red Cross Worker)
        if (!await _context.Users.AnyAsync(u => u.Email == "responder@redcross.lk"))
        {
            _context.Users.Add(new User
            {
                Email = "responder@redcross.lk",
                PasswordHash = _passwordHasher.HashPassword("Responder@12345!"),
                FirstName = "Field",
                LastName = "Responder",
                PhoneNumber = "+94773456789",
                OrganisationId = redCrossOrg?.Id,
                RoleId = fieldResponderRole!.Id,
                IsActive = true
            });
            _logger.LogInformation("Seeded FieldResponder: responder@redcross.lk");
        }

        await _context.SaveChangesAsync();
    }
}