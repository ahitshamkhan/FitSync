using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // Tables (DbSet<User> Users, ...) come in T-010
}