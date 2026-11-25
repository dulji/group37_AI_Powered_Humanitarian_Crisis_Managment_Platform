
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class HumanDecisionConfiguration : IEntityTypeConfiguration<HumanDecision>
{
    public void Configure(EntityTypeBuilder<HumanDecision> builder)
    {
        builder.ToTable("HumanDecisions");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.RecommendationId).IsRequired();
        builder.Property(x => x.Decision).IsRequired();
        builder.Property(x => x.DecidedById).IsRequired();
        builder.Property(x => x.DecidedAt).IsRequired();
        builder.Property(x => x.Note).IsRequired();

        
        builder.HasOne<AiRecommendation>()
            .WithMany()
            .HasForeignKey(x => x.RecommendationId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
    }
}
