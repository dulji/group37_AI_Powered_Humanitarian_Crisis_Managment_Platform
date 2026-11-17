
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class CitizenProfileConfiguration : IEntityTypeConfiguration<CitizenProfile>
{
    public void Configure(EntityTypeBuilder<CitizenProfile> builder)
    {
        builder.ToTable("CitizenProfiles");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.PreferredLanguage)
            .IsRequired()
            .HasMaxLength(10);

        builder.Property(x => x.Phone)
            .HasMaxLength(30);

        builder.Property(x => x.Address)
            .HasMaxLength(500);

        builder.Property(x => x.AccessibilityNeeds)
            .HasMaxLength(1000);

        builder.HasIndex(x => x.UserId);
    }
}
