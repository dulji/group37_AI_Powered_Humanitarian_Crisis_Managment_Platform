using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;

namespace Humanitarian_Crisis_Management_Platform.Application.Shelters.Interfaces
{
    public interface IShelterService
    {
        Task<IEnumerable<ShelterResponseDto>> GetAllSheltersAsync();

        Task<ShelterResponseDto?> GetShelterByIdAsync(Guid id);

        Task<ShelterResponseDto> CreateShelterAsync(CreateShelterDto dto);

        Task<ShelterResponseDto?> UpdateShelterAsync(Guid id, UpdateShelterDto dto);

        Task<bool> DeleteShelterAsync(Guid id);
    }
}
