
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class CrisisEventConfiguration : IEntityTypeConfiguration<CrisisEvent>
{
    public void Configure(EntityTypeBuilder<CrisisEvent> builder)
    {
        builder.ToTable("CrisisEvents");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).IsRequired();
        builder.Property(x => x.Type).IsRequired();
        builder.Property(x => x.Country).IsRequired();
        builder.Property(x => x.Status).IsRequired();
        builder.Property(x => x.StartedAt).IsRequired();
        builder.Property(x => x.ClosedAt).IsRequired(false);

        
        builder.HasMany<AssistanceRequest>()
            .WithOne()
            .HasForeignKey(x => x.CrisisEventId)
            .OnDelete(DeleteBehavior.Restrict);

        
        builder.HasMany<OperationalArea>()
            .WithOne()
            .HasForeignKey(x => x.CrisisEventId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
