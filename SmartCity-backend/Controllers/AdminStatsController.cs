using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCity.Data;
using SmartCity.Models;

namespace SmartCity.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminStatsController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminStatsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult GetStats()
    {
        var totalSignalements = _context.Signalements.Count();

        var parCategorie = _context.Signalements
            .Include(s => s.Category)
            .AsEnumerable()
            .GroupBy(s => s.Category != null ? s.Category.Nom : "Non catégorisé")
            .Select(g => new StatItemDto
            {
                Nom = g.Key,
                Total = g.Count()
            })
            .OrderByDescending(x => x.Total)
            .ToList();

        var parZone = _context.Signalements
            .AsEnumerable()
            .GroupBy(s => !string.IsNullOrWhiteSpace(s.Zone) ? s.Zone : "Zone non définie")
            .Select(g => new StatItemDto
            {
                Nom = g.Key,
                Total = g.Count()
            })
            .OrderByDescending(x => x.Total)
            .ToList();

        var result = new AdminStatsDto
        {
            TotalSignalements = totalSignalements,
            ParCategorie = parCategorie,
            ParZone = parZone
        };

        return Ok(result);
    }
}