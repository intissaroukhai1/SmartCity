namespace SmartCity.Models
{
    public class AdminStatsDto
    {
        public int TotalSignalements { get; set; }
        public List<StatItemDto> ParCategorie { get; set; } = new();
        public List<StatItemDto> ParZone { get; set; } = new();
    }

    public class StatItemDto
    {
        public string Nom { get; set; } = string.Empty;
        public int Total { get; set; }
    }
}