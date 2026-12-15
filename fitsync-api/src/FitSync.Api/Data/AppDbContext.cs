using System.Text.Json;
using FitSync.Api.Domain.Entities.Account;
using FitSync.Api.Domain.Entities.Health;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace FitSync.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<WaterLog> WaterLogs => Set<WaterLog>();
    public DbSet<SleepLog> SleepLogs => Set<SleepLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("users");
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.FullName).HasMaxLength(100);
            e.Property(u => u.Email).HasMaxLength(254);
            e.Property(u => u.Role).HasMaxLength(20);
        });

        modelBuilder.Entity<WaterLog>(e =>
        {
            e.ToTable("water_logs");
            e.HasIndex(w => new { w.MemberId, w.Date }).IsUnique();
            e.HasOne<User>().WithMany().HasForeignKey(w => w.MemberId);
        });

        modelBuilder.Entity<SleepLog>(e =>
        {
            e.ToTable("sleep_logs");
            e.HasIndex(s => new { s.MemberId, s.NightDate }).IsUnique();
            e.HasOne<User>().WithMany().HasForeignKey(s => s.MemberId);
        });

        // Column names in snake_case, as in SDS 3.5 (FullName -> full_name).
        foreach (var property in modelBuilder.Model.GetEntityTypes().SelectMany(t => t.GetProperties()))
        {
            property.SetColumnName(JsonNamingPolicy.SnakeCaseLower.ConvertName(property.Name));
        }
    }

    /// <summary>True when a save failed because a UNIQUE index already has that value.</summary>
    public static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
}
