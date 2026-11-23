using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class GeocodedLocationConfiguration : IEntityTypeConfiguration<GeocodedLocation>
{
    public void Configure(EntityTypeBuilder<GeocodedLocation> builder)
    {
        builder.ToTable("GeocodedLocations");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Address).IsRequired().HasMaxLength(500);
        builder.Property(x => x.Provider).IsRequired().HasMaxLength(100);
        builder.HasIndex(x => x.RequestId);
    }
}
