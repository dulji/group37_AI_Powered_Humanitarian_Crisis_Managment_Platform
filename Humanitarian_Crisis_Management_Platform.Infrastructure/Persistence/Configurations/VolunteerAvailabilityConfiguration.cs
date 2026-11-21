using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class VolunteerAvailabilityConfiguration : IEntityTypeConfiguration<VolunteerAvailability>
{
    public void Configure(EntityTypeBuilder<VolunteerAvailability> builder)
    {
        builder.ToTable("VolunteerAvailabilities");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.DayOfWeek).IsRequired();
        builder.Property(x => x.StartTime).IsRequired();
        builder.Property(x => x.EndTime).IsRequired();
        
        builder.HasIndex(x => x.VolunteerId);
       
        builder.HasIndex(x => new { x.VolunteerId, x.DayOfWeek });
    }
}
