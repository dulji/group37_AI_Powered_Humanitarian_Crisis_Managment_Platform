
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class AiRecommendationConfiguration : IEntityTypeConfiguration<AiRecommendation>
{
    public void Configure(EntityTypeBuilder<AiRecommendation> builder)
    {
        builder.ToTable("AiRecommendations");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.RequestId).IsRequired();
        builder.Property(x => x.Type).IsRequired();
        builder.Property(x => x.Suggestion).IsRequired();
        builder.Property(x => x.Confidence).IsRequired();
        builder.Property(x => x.Rationale).IsRequired();

       
        builder.HasOne<AssistanceRequest>()
            .WithMany()
            .HasForeignKey(x => x.RequestId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
    }
}
