

using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class AssistanceRequestConfiguration : IEntityTypeConfiguration<AssistanceRequest>
{
    public void Configure(EntityTypeBuilder<AssistanceRequest> builder)
    {
        builder.ToTable("AssistanceRequests");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.CitizenId).IsRequired();
        builder.Property(x => x.CrisisEventId).IsRequired();
        builder.Property(x => x.Category).IsRequired();
        builder.Property(x => x.Urgency).IsRequired();
        builder.Property(x => x.Description).IsRequired();
        builder.Property(x => x.Latitude).IsRequired();
        builder.Property(x => x.Longitude).IsRequired();
        builder.Property(x => x.Status).IsRequired();
        builder.Property(x => x.Priority).IsRequired();
        builder.Property(x => x.IsPossibleDuplicate).IsRequired();
        builder.Property(x => x.DuplicateOfId).IsRequired(false);

        
        builder.HasMany<RequestHistory>()
            .WithOne()
            .HasForeignKey(x => x.RequestId)
            .OnDelete(DeleteBehavior.Cascade);

        
        builder.HasMany<AiRecommendation>()
            .WithOne()
            .HasForeignKey(x => x.RequestId)
            .OnDelete(DeleteBehavior.Cascade);

        
        builder.HasOne<AssistanceRequest>()
            .WithMany()
            .HasForeignKey(x => x.DuplicateOfId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
