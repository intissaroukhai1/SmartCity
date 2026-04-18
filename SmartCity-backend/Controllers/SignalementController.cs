using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCity.Data;
using SmartCity.Models;

namespace SmartCity.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SignalementController : ControllerBase
{
    private readonly AppDbContext _context;

    public SignalementController(AppDbContext context)
    {
        _context = context;
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var signalements = await _context.Signalements
            .Include(s => s.User)
            .ToListAsync();

        return Ok(signalements);
    }

    [Authorize]
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var signalement = await _context.Signalements
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (signalement == null)
            return NotFound(new { message = "Signalement not found" });

        return Ok(signalement);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SignalementCreateDto dto)
    {
        var email =
            User.FindFirst(ClaimTypes.Email)?.Value
            ?? User.FindFirst(ClaimTypes.Name)?.Value;

        if (string.IsNullOrWhiteSpace(email))
            return Unauthorized(new { message = "Utilisateur non identifié dans le token." });

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return Unauthorized(new { message = "Utilisateur introuvable en base." });

        var signalement = new Signalement
        {
            Description = dto.Description,
            Statut = dto.Statut,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            DateCreation = DateTime.UtcNow,
            UserId = user.Id
        };

        _context.Signalements.Add(signalement);
        await _context.SaveChangesAsync();

        return Ok(signalement);
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] SignalementCreateDto dto)
    {
        var signalement = await _context.Signalements.FindAsync(id);

        if (signalement == null)
            return NotFound(new { message = "Signalement not found" });

        signalement.Description = dto.Description;
        signalement.Statut = dto.Statut;
        signalement.Latitude = dto.Latitude;
        signalement.Longitude = dto.Longitude;

        await _context.SaveChangesAsync();

        return Ok(signalement);
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var signalement = await _context.Signalements.FindAsync(id);

        if (signalement == null)
            return NotFound(new { message = "Signalement not found" });

        _context.Signalements.Remove(signalement);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Signalement deleted successfully" });
    }
}