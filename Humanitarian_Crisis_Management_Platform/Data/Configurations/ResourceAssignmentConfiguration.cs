using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Data.Configurations
{
    public class ResourceAssignmentConfiguration
        : IEntityTypeConfiguration<ResourceAssignment>
    {
        public void Configure(EntityTypeBuilder<ResourceAssignment> builder)
        {
            builder.ToTable("ResourceAssignments", table =>
            {
                table.HasCheckConstraint(
                    "CK_ResourceAssignments_Quantity",
                    "[Quantity] > 0");

                table.HasCheckConstraint(
                    "CK_ResourceAssignments_Status",
                    "[Status] IN ('Reserved', 'Dispatched', 'Delivered', 'Cancelled')");
            });

            builder.HasKey(a => a.Id);

            builder.Property(a => a.Quantity)
                .IsRequired();

            builder.Property(a => a.Destination)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(a => a.AssignedTo)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(a => a.Status)
                .IsRequired()
                .HasMaxLength(20)
                .HasDefaultValue("Reserved");

            builder.Property(a => a.AssignedAt)
                .IsRequired();

            builder.HasOne(a => a.InventoryRecord)
                .WithMany()
                .HasForeignKey(a => a.InventoryRecordId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(a => a.InventoryRecordId);

            builder.HasIndex(a => a.Status);
        }
    }
}