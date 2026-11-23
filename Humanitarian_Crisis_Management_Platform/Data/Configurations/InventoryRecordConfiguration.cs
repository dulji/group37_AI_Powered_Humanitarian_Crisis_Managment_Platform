using Humanitarian_Crisis_Management_Platform.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Data.Configurations
{
    public class InventoryRecordConfiguration
        : IEntityTypeConfiguration<InventoryRecord>
    {
        public void Configure(EntityTypeBuilder<InventoryRecord> builder)
        {
            builder.ToTable("InventoryRecords", table =>
            {
                table.HasCheckConstraint(
                    "CK_InventoryRecords_Quantity",
                    "[Quantity] >= 0");

                table.HasCheckConstraint(
                    "CK_InventoryRecords_ReservedQuantity",
                    "[ReservedQuantity] >= 0 AND [ReservedQuantity] <= [Quantity]");

                table.HasCheckConstraint(
                    "CK_InventoryRecords_MinimumStockLevel",
                    "[MinimumStockLevel] >= 0");
            });

            builder.HasKey(i => i.Id);

            builder.Property(i => i.Location)
                .IsRequired()
                .HasMaxLength(150);

            builder.Property(i => i.Quantity)
                .IsRequired();

            builder.Property(i => i.ReservedQuantity)
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(i => i.MinimumStockLevel)
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(i => i.LastUpdated)
                .IsRequired();

            builder.Ignore(i => i.AvailableQuantity);

            builder.HasIndex(i => new { i.ResourceId, i.Location })
                .IsUnique();

            builder.HasOne(i => i.Resource)
                .WithMany()
                .HasForeignKey(i => i.ResourceId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}