
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class PublicAlertConfiguration : IEntityTypeConfiguration<PublicAlert>
{
    public void Configure(EntityTypeBuilder<PublicAlert> builder)
    {
        builder.ToTable("PublicAlerts");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(x => x.Message)
            .IsRequired()
            .HasMaxLength(4000);

        builder.Property(x => x.Language)
            .IsRequired()
            .HasMaxLength(10);

        builder.Property(x => x.Severity)
            .IsRequired()
            .HasMaxLength(30);

        builder.HasIndex(x => x.CrisisEventId);

        builder.HasIndex(x => x.PublishedById);

        builder.HasIndex(x => x.PublishedAt);
    }
}
