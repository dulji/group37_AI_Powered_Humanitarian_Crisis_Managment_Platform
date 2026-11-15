using System;
using System.Collections.Generic;
using System.Text;

using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations
{
    public class ResourceAssignmentConfiguration : IEntityTypeConfiguration<ResourceAssignment>
    {
        public void Configure(EntityTypeBuilder<ResourceAssignment> builder)
        {
            builder.ToTable("ResourceAssignments");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Status)
                .IsRequired()
                .HasMaxLength(50);

            builder.HasIndex(x => x.ResourceId);

            builder.HasIndex(x => x.RequestId);

            builder.HasIndex(x => x.AssignmentDate);
        }
        
    }
}
