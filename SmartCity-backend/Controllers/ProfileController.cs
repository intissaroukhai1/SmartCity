using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartCity.Data;

namespace SmartCity.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public ProfileController(AppDbContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    [HttpGet]
    public IActionResult GetMyProfile()
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value
                    ?? User.FindFirst("email")?.Value;

        if (string.IsNullOrWhiteSpace(email))
            return Unauthorized(new { message = "Email introuvable dans le token." });

        var user = _context.Users.FirstOrDefault(u => u.Email == email);

        if (user == null)
            return NotFound(new { message = "Utilisateur introuvable." });

        return Ok(new
        {
            user.Id,
            user.Nom,
            user.Email,
            user.Role,
            user.CreatedAt,
            user.PhotoUrl
        });
    }

    [HttpPost("upload-photo")]
    public async Task<IActionResult> UploadPhoto([FromForm] IFormFile file)
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value
                    ?? User.FindFirst("email")?.Value;

        if (string.IsNullOrWhiteSpace(email))
            return Unauthorized(new { message = "Email introuvable dans le token." });

        var user = _context.Users.FirstOrDefault(u => u.Email == email);

        if (user == null)
            return NotFound(new { message = "Utilisateur introuvable." });

        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Aucun fichier envoyé." });

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
            return BadRequest(new { message = "Format non autorisé. Utilisez jpg, jpeg, png ou webp." });

        var webRootPath = _environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        var uploadsFolder = Path.Combine(webRootPath, "uploads", "profiles");

        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        user.PhotoUrl = $"/uploads/profiles/{fileName}";
        _context.SaveChanges();

        return Ok(new
        {
            message = "Photo uploadée avec succès.",
            photoUrl = user.PhotoUrl
        });
    }
}