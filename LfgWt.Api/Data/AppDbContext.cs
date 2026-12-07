using LfgWt.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LfgWt.Api.Data;

public class AppDbContext : DbContext {
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<Announcement> Announcements => Set<Announcement>();
    public DbSet<SquadMember> SquadMembers => Set<SquadMember>();
    public DbSet<SessionReview> SessionReviews => Set<SessionReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasOne(u => u.Profile)
            .WithOne(p => p.User)
            .HasForeignKey<UserProfile>(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<SquadMember>()
            .HasKey(sm => new { sm.AnnouncementId, sm.UserId });

        modelBuilder.Entity<SquadMember>()
            .HasOne(sm => sm.Announcement)
            .WithMany(a => a.Members)
            .HasForeignKey(sm => sm.AnnouncementId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<SquadMember>()
            .HasOne(sm => sm.User)
            .WithMany(u => u.SquadMemberships)
            .HasForeignKey(sm => sm.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<SessionReview>()
            .HasOne(sr => sr.Reviewer)
            .WithMany()
            .HasForeignKey(sr => sr.ReviewerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<SessionReview>()
            .HasOne(sr => sr.TargetUser)
            .WithMany()
            .HasForeignKey(sr => sr.TargetUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}