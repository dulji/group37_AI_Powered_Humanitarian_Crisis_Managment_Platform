using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations
{
    public class ShelterAllocationConfiguration : IEntityTypeConfiguration<ShelterAllocation>
    {
        public void Configure(EntityTypeBuilder<ShelterAllocation> builder)
        {
            builder.ToTable("ShelterAllocations");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Status)
                .IsRequired()
                .HasMaxLength(50);

            builder.HasIndex(x => x.ShelterId);

            builder.HasIndex(x => x.RequestId);

            builder.HasIndex(x => x.AllocationDate);
        }
    }
}
