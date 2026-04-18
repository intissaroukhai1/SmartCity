using Microsoft.EntityFrameworkCore;
using SmartCity.Models;

namespace SmartCity.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Signalement>().HasKey(s => s.Id);
    }
    public DbSet<User> Users { get; set; }
    public DbSet<Category> Categories { get; set; }
    public DbSet<Signalement> Signalements { get; set; }
}