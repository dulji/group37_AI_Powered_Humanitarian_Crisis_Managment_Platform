using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Humanitarian_Crisis_Management_Platform.Application.Features.Organisations.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;

public interface IOrganisationService
{
    Task<IEnumerable<OrganisationResponse>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<OrganisationResponse> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<OrganisationResponse> CreateAsync(CreateOrganisationRequest request, CancellationToken cancellationToken = default);
    Task<OrganisationResponse> UpdateAsync(Guid id, UpdateOrganisationRequest request, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}