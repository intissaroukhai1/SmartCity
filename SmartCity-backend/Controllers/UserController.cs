using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartCity.Data;
using SmartCity.Models;

namespace SmartCity.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _context;

    public UserController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult GetUsers()
    {
        var users = _context.Users
            .Select(u => new
            {
                u.Id,
                u.Nom,
                u.Email,
                u.Role,
                u.CreatedAt
            })
            .ToList();

        return Ok(users);
    }

    [HttpGet("{id}")]
    public IActionResult GetUserById(int id)
    {
        var user = _context.Users
            .Where(u => u.Id == id)
            .Select(u => new
            {
                u.Id,
                u.Nom,
                u.Email,
                u.Role,
                u.CreatedAt
            })
            .FirstOrDefault();

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        return Ok(user);
    }

    [HttpPost]
    public IActionResult AddUser(User user)
    {
        if (_context.Users.Any(u => u.Email == user.Email))
        {
            return BadRequest(new { message = "Email already exists" });
        }

        if (string.IsNullOrWhiteSpace(user.Role))
        {
            user.Role = "Citizen";
        }

        user.CreatedAt = DateTime.UtcNow;

        _context.Users.Add(user);
        _context.SaveChanges();

        return Ok(new
        {
            user.Id,
            user.Nom,
            user.Email,
            user.Role,
            user.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public IActionResult UpdateUser(int id, User updatedUser)
    {
        var user = _context.Users.Find(id);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        if (_context.Users.Any(u => u.Email == updatedUser.Email && u.Id != id))
        {
            return BadRequest(new { message = "Email already exists" });
        }

        user.Nom = updatedUser.Nom;
        user.Email = updatedUser.Email;
        user.Role = string.IsNullOrWhiteSpace(updatedUser.Role) ? user.Role : updatedUser.Role;

        if (!string.IsNullOrWhiteSpace(updatedUser.MotDePasse))
        {
            user.MotDePasse = updatedUser.MotDePasse;
        }

        _context.SaveChanges();

        return Ok(new
        {
            user.Id,
            user.Nom,
            user.Email,
            user.Role,
            user.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteUser(int id)
    {
        var user = _context.Users.Find(id);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        _context.Users.Remove(user);
        _context.SaveChanges();

        return Ok(new { message = "User deleted successfully" });
    }
}