
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class OperationalAreaConfiguration : IEntityTypeConfiguration<OperationalArea>
{
    public void Configure(EntityTypeBuilder<OperationalArea> builder)
    {
        builder.ToTable("OperationalAreas");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.CrisisEventId).IsRequired();
        builder.Property(x => x.Name).IsRequired();
        builder.Property(x => x.CentreLatitude).IsRequired();
        builder.Property(x => x.CentreLongitude).IsRequired();
        builder.Property(x => x.RadiusKm).IsRequired();

        
        builder.HasOne<CrisisEvent>()
            .WithMany()
            .HasForeignKey(x => x.CrisisEventId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
    }
}

