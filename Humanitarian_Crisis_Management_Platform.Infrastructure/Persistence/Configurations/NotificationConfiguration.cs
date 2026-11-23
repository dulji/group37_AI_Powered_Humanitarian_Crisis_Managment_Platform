using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("Notifications");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Channel).IsRequired().HasMaxLength(20);
        builder.Property(x => x.Recipient).IsRequired().HasMaxLength(320);
        builder.Property(x => x.Message).IsRequired().HasMaxLength(2000);
        builder.Property(x => x.Status).IsRequired().HasMaxLength(30);
        // Same event + same channel can only be stored once: no duplicate notifications
        builder.HasIndex(x => new { x.EventId, x.Channel }).IsUnique();
    }
}
