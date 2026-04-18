using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartCity.Data;
using SmartCity.Models;

namespace SmartCity.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CategoryController : ControllerBase
{
    private readonly AppDbContext _context;

    public CategoryController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public IActionResult GetCategories()
    {
        var categories = _context.Categories
            .Select(c => new
            {
                c.Id,
                c.Nom,
                c.Description,
                c.CreatedAt
            })
            .OrderBy(c => c.Nom)
            .ToList();

        return Ok(categories);
    }

    [HttpGet("{id}")]
    public IActionResult GetCategoryById(int id)
    {
        var category = _context.Categories
            .Where(c => c.Id == id)
            .Select(c => new
            {
                c.Id,
                c.Nom,
                c.Description,
                c.CreatedAt
            })
            .FirstOrDefault();

        if (category == null)
            return NotFound(new { message = "Category not found" });

        return Ok(category);
    }

    [HttpPost]
    public IActionResult AddCategory(Category category)
    {
        if (string.IsNullOrWhiteSpace(category.Nom))
            return BadRequest(new { message = "Le nom est obligatoire." });

        var exists = _context.Categories.Any(c => c.Nom.ToLower() == category.Nom.ToLower());
        if (exists)
            return BadRequest(new { message = "Cette catégorie existe déjà." });

        category.CreatedAt = DateTime.UtcNow;

        _context.Categories.Add(category);
        _context.SaveChanges();

        return Ok(new
        {
            category.Id,
            category.Nom,
            category.Description,
            category.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public IActionResult UpdateCategory(int id, Category updatedCategory)
    {
        var category = _context.Categories.Find(id);

        if (category == null)
            return NotFound(new { message = "Category not found" });

        if (string.IsNullOrWhiteSpace(updatedCategory.Nom))
            return BadRequest(new { message = "Le nom est obligatoire." });

        var exists = _context.Categories.Any(c =>
            c.Nom.ToLower() == updatedCategory.Nom.ToLower() && c.Id != id);

        if (exists)
            return BadRequest(new { message = "Cette catégorie existe déjà." });

        category.Nom = updatedCategory.Nom;
        category.Description = updatedCategory.Description;

        _context.SaveChanges();

        return Ok(new
        {
            category.Id,
            category.Nom,
            category.Description,
            category.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteCategory(int id)
    {
        var category = _context.Categories.Find(id);

        if (category == null)
            return NotFound(new { message = "Category not found" });

        _context.Categories.Remove(category);
        _context.SaveChanges();

        return Ok(new { message = "Category deleted successfully" });
    }
}