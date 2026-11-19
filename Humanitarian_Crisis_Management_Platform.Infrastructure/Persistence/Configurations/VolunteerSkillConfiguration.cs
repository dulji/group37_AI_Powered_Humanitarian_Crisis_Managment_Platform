using Humanitarian_Crisis_Management_Platform.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Humanitarian_Crisis_Management_Platform.Infrastructure.Persistence.Configurations;

public class VolunteerSkillConfiguration : IEntityTypeConfiguration<VolunteerSkill>
{
    public void Configure(EntityTypeBuilder<VolunteerSkill> builder)
    {
        builder.ToTable("VolunteerSkills");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Skill).IsRequired().HasMaxLength(100);
        builder.Property(x => x.Level).IsRequired().HasMaxLength(30);
        
        builder.HasIndex(x => x.VolunteerId);
        
        builder.HasIndex(x => new { x.VolunteerId, x.Skill }).IsUnique();
    }
}
