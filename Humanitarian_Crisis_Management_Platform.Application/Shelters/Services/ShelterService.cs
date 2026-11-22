using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Application.Common.Interfaces;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.DTOs;
using Humanitarian_Crisis_Management_Platform.Application.Shelters.Interfaces;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Humanitarian_Crisis_Management_Platform.Application.Common.Exceptions;

namespace Humanitarian_Crisis_Management_Platform.Application.Shelters.Services
{
    public class ShelterService : IShelterService
    {
        private readonly IAppDbContext _dbContext;

        public ShelterService(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        // Get all active shelters
        public async Task<IEnumerable<ShelterResponseDto>> GetAllSheltersAsync()
        {
            var shelters = await _dbContext.Shelters
                .Where(s => s.IsActive)
                .AsNoTracking()
                .ToListAsync();

            return shelters.Select(MapToDto);
        }

        // Get a shelter by ID
        public async Task<ShelterResponseDto?> GetShelterByIdAsync(Guid id)
        {
            var shelter = await _dbContext.Shelters
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            return shelter == null ? null : MapToDto(shelter);
        }

        // Create a new shelter
        public async Task<ShelterResponseDto> CreateShelterAsync(CreateShelterDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                throw new BadRequestException("Shelter name is required.");

            if (string.IsNullOrWhiteSpace(dto.Address))
                throw new BadRequestException("Shelter address is required.");

            var shelter = new Shelter
            {
                Name = dto.Name,
                Address = dto.Address,
                Capacity = dto.Capacity,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                IsAccessible = dto.IsAccessible,
                Facilities = dto.Facilities,
                CurrentOccupancy = 0,
                IsActive = true
            };

            _dbContext.Shelters.Add(shelter);
            await _dbContext.SaveChangesAsync();

            return MapToDto(shelter);
        }

        // Update an existing shelter
        public async Task<ShelterResponseDto?> UpdateShelterAsync(
            Guid id, UpdateShelterDto dto)
        {
            if (id == Guid.Empty)
                throw new BadRequestException("A valid shelter ID is required.");

            if (string.IsNullOrWhiteSpace(dto.Name))
                throw new BadRequestException("Shelter name is required.");

            if (string.IsNullOrWhiteSpace(dto.Address))
                throw new BadRequestException("Shelter address is required.");

            var shelter = await _dbContext.Shelters
        .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            if (shelter == null)
                return null;

            // Prevent capacity from being lower than current occupancy
            if (dto.Capacity < shelter.CurrentOccupancy)
            {
                throw new BadRequestException(
                    "Shelter capacity cannot be less than current occupancy.");
            }

            shelter.Name = dto.Name;
            shelter.Address = dto.Address;
            shelter.Capacity = dto.Capacity;
            shelter.Latitude = dto.Latitude;
            shelter.Longitude = dto.Longitude;
            shelter.IsAccessible = dto.IsAccessible;
            shelter.Facilities = dto.Facilities;
            shelter.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return MapToDto(shelter);
        }

        // Soft-delete a shelter

       
        public async Task<bool> DeleteShelterAsync(Guid id)
        {
            if (id == Guid.Empty)
                throw new BadRequestException("A valid shelter ID is required.");

            var shelter = await _dbContext.Shelters
                .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            if (shelter == null)
                return false;

            if (shelter.CurrentOccupancy > 0)
            {
                throw new BadRequestException(
                    "Cannot delete a shelter while people are allocated to it.");
            }

            shelter.IsActive = false;
            shelter.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return true;
        }




        // Convert Shelter entity to Response DTO
        private static ShelterResponseDto MapToDto(Shelter shelter)
        {
            return new ShelterResponseDto
            {
                Id = shelter.Id,
                Name = shelter.Name,
                Address = shelter.Address,
                Capacity = shelter.Capacity,
                Occupancy = shelter.CurrentOccupancy,
                AvailableCapacity = Math.Max(0, shelter.Capacity - shelter.CurrentOccupancy),
                Latitude = shelter.Latitude,
                Longitude = shelter.Longitude,
                IsAccessible = shelter.IsAccessible,
                Facilities = shelter.Facilities
            };
        }
    }
}
