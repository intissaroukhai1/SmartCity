namespace SmartCity.Models;

public class Signalement
{
    public int Id { get; set; }

    public string Description { get; set; } = string.Empty;
    public string Statut { get; set; } = "SUBMITTED";
    public DateTime DateCreation { get; set; } = DateTime.UtcNow;

    public double Latitude { get; set; }
    public double Longitude { get; set; }

    public string? Zone { get; set; }

    public int? CategoryId { get; set; }
    public Category? Category { get; set; }

    public int UserId { get; set; }
    public User? User { get; set; }
}