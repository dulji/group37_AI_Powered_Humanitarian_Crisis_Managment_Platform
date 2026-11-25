using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Resources.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Resources.Interfaces
{
    public interface IPartnerResourceRequestService
    {
        Task<PartnerResourceRequestResponseDto> CreateRequestAsync(
           CreatePartnerResourceRequestDto dto);

        Task<IEnumerable<PartnerResourceRequestResponseDto>> GetAllRequestsAsync();

        Task<PartnerResourceRequestResponseDto?> ReviewRequestAsync(
            Guid requestId,
            string status);
    }
}
