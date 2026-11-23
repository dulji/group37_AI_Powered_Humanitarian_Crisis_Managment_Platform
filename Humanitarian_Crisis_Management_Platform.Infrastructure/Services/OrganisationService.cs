using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Features.Organisations.DTOs;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Services;

public class OrganisationService : IOrganisationService
{
    private readonly AppDbContext _context;

    public OrganisationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<OrganisationResponse>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Organisations
            .AsNoTracking()
            .Select(o => MapToResponse(o))
            .ToListAsync(cancellationToken);
    }

    public async Task<OrganisationResponse> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var organisation = await _context.Organisations
            .AsNoTracking()
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (organisation == null)
        {
            throw new NotFoundException(nameof(Organisation), id);
        }

        return MapToResponse(organisation);
    }

    public async Task<OrganisationResponse> CreateAsync(CreateOrganisationRequest request, CancellationToken cancellationToken = default)
    {
        var emailExists = await _context.Organisations
            .AnyAsync(o => o.ContactEmail.ToLower() == request.ContactEmail.ToLower(), cancellationToken);

        if (emailExists)
        {
            throw new BadRequestException($"An organisation with contact email '{request.ContactEmail}' already exists.");
        }

        var organisation = new Organisation
        {
            Name = request.Name,
            Type = request.Type,
            ContactEmail = request.ContactEmail.ToLower(),
            ContactPhone = request.ContactPhone,
            Address = request.Address,
            IsActive = true
        };

        _context.Organisations.Add(organisation);
        await _context.SaveChangesAsync(cancellationToken);

        return MapToResponse(organisation);
    }

    public async Task<OrganisationResponse> UpdateAsync(Guid id, UpdateOrganisationRequest request, CancellationToken cancellationToken = default)
    {
        var organisation = await _context.Organisations
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (organisation == null)
        {
            throw new NotFoundException(nameof(Organisation), id);
        }

        // Ensure email uniqueness across other organisations
        var emailExists = await _context.Organisations
            .AnyAsync(o => o.Id != id && o.ContactEmail.ToLower() == request.ContactEmail.ToLower(), cancellationToken);

        if (emailExists)
        {
            throw new BadRequestException($"Another organisation with contact email '{request.ContactEmail}' already exists.");
        }

        organisation.Name = request.Name;
        organisation.Type = request.Type;
        organisation.ContactEmail = request.ContactEmail.ToLower();
        organisation.ContactPhone = request.ContactPhone;
        organisation.Address = request.Address;
        organisation.IsActive = request.IsActive;
        organisation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return MapToResponse(organisation);
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var organisation = await _context.Organisations
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (organisation == null)
        {
            throw new NotFoundException(nameof(Organisation), id);
        }

        // Soft delete to protect relational integrity with users and relief records
        organisation.IsActive = false;
        organisation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static OrganisationResponse MapToResponse(Organisation o) => new()
    {
        Id = o.Id,
        Name = o.Name,
        Type = o.Type,
        ContactEmail = o.ContactEmail,
        ContactPhone = o.ContactPhone,
        Address = o.Address,
        IsActive = o.IsActive,
        CreatedAt = o.CreatedAt
    };
}