using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CarteirasController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Carteira>>> GetCarteiras() {
        return await _context.Carteiras
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Carteira>> GetCarteira(int id) {
        var carteira = await _context.Carteiras
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (carteira == null) return NotFound();

        return carteira;
    }

    [HttpPost]
    public async Task<ActionResult<Carteira>> PostCarteira(Carteira carteira) {
        _context.Carteiras.Add(carteira);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetCarteira),
            new { id = carteira.Id },
            carteira
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutCarteira(
        int id,
        Carteira carteira
    ) {
        if (id != carteira.Id) return BadRequest();

        _context.Entry(carteira).State = EntityState.Modified;

        try {
            await _context.SaveChangesAsync();
        } catch (DbUpdateConcurrencyException) {
            if (!CarteiraExists(id)) return NotFound();
            throw;
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCarteira(int id) {
        var carteira = await _context.Carteiras.FindAsync(id);
        if (carteira == null) return NotFound();

        _context.Carteiras.Remove(carteira);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool CarteiraExists(int id) {
        return _context.Carteiras.Any(c => c.Id == id);
    }
}