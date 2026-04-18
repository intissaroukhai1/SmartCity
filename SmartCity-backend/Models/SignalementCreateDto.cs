namespace SmartCity.Models;

public class SignalementCreateDto
{
    public string Description { get; set; } = string.Empty;
    public string Statut { get; set; } = "SUBMITTED";
    public double Latitude { get; set; }
    public double Longitude { get; set; }

    public string? Zone { get; set; }
    public int? CategoryId { get; set; }
}