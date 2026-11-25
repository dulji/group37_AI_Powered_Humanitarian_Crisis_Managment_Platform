
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class RequestHistoryConfiguration : IEntityTypeConfiguration<RequestHistory>
{
    public void Configure(EntityTypeBuilder<RequestHistory> builder)
    {
        builder.ToTable("RequestHistories");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.RequestId).IsRequired();
        builder.Property(x => x.OldStatus).IsRequired();
        builder.Property(x => x.NewStatus).IsRequired();
        builder.Property(x => x.ChangedById).IsRequired();
        builder.Property(x => x.ChangedAt).IsRequired();
        builder.Property(x => x.Note).IsRequired();

        
        builder.HasOne<AssistanceRequest>()
            .WithMany()
            .HasForeignKey(x => x.RequestId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);
    }
}

