
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class FeedbackConfiguration : IEntityTypeConfiguration<Feedback>
{
    public void Configure(EntityTypeBuilder<Feedback> builder)
    {
        builder.ToTable("Feedbacks");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Comment)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(x => x.Rating)
            .IsRequired();

        builder.HasIndex(x => x.RequestId);

        builder.HasIndex(x => x.CitizenId);

        builder.HasIndex(x => x.SubmittedAt);
    }
}
