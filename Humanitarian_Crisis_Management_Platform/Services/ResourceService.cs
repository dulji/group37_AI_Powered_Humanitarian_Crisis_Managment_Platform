using Humanitarian_Crisis_Management_Platform.Models.DTOs.Resources;
using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Humanitarian_Crisis_Management_Platform.Repositories.Interfaces;
using Humanitarian_Crisis_Management_Platform.Services.Interfaces;

namespace Humanitarian_Crisis_Management_Platform.Services
{
    public class ResourceService : IResourceService
    {
        private readonly IResourceRepository _repository;

        public ResourceService(IResourceRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ResourceResponseDto>> GetAllAsync()
        {
            var resources = await _repository.GetAllAsync();

            return resources.Select(MapToDto);
        }

        public async Task<ResourceResponseDto?> GetByIdAsync(int id)
        {
            var resource = await _repository.GetByIdAsync(id);

            if (resource == null)
                return null;

            return MapToDto(resource);
        }

        public async Task<ResourceResponseDto> CreateAsync(CreateResourceDto dto)
        {
            var resource = new Resource
            {
                Name = dto.Name.Trim(),
                Category = dto.Category.Trim(),
                Unit = dto.Unit.Trim(),
                Description = dto.Description.Trim(),
                IsActive = true
            };

            await _repository.AddAsync(resource);

            return MapToDto(resource);
        }

        public async Task<bool> UpdateAsync(int id, UpdateResourceDto dto)
        {
            var resource = await _repository.GetByIdAsync(id);

            if (resource == null)
                return false;

            resource.Name = dto.Name.Trim();
            resource.Category = dto.Category.Trim();
            resource.Unit = dto.Unit.Trim();
            resource.Description = dto.Description.Trim();
            resource.IsActive = dto.IsActive;

            await _repository.UpdateAsync(resource);

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var resource = await _repository.GetByIdAsync(id);

            if (resource == null)
                return false;

            await _repository.DeleteAsync(resource);

            return true;
        }

        private static ResourceResponseDto MapToDto(Resource resource)
        {
            return new ResourceResponseDto
            {
                Id = resource.Id,
                Name = resource.Name,
                Category = resource.Category,
                Unit = resource.Unit,
                Description = resource.Description,
                IsActive = resource.IsActive
            };
        }
    }
}