using System;
using System.Collections.Generic;
using System.Text;
using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations
{
    public class ShelterConfiguration : IEntityTypeConfiguration<Shelter>
    {
        public void Configure(EntityTypeBuilder<Shelter> builder)
        {
            builder.Property(s => s.RowVersion)
                .IsRowVersion();
        }








    }
    
    
}
