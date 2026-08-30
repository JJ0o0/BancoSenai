using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AgenciasController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Agencia>>> GetAgencias() {
        return await _context.Agencias
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Agencia>> GetAgencia(int id) {
        var agencia = await _context.Agencias
            .AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == id);

        if (agencia == null) return NotFound();

        return agencia;
    }

    [HttpPost]
    public async Task<ActionResult<Agencia>> PostAgencia(Agencia agencia) {
        _context.Agencias.Add(agencia);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetAgencia),
            new { id = agencia.Id },
            agencia
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutAgencia(int id, Agencia agencia) {
        if (id != agencia.Id) return BadRequest();

        _context.Entry(agencia).State = EntityState.Modified;

        try {
            await _context.SaveChangesAsync();
        } catch (DbUpdateConcurrencyException) {
            if (!AgenciaExists(id)) return NotFound();
            throw;
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAgencia(int id) {
        var agencia = await _context.Agencias.FindAsync(id);
        if (agencia == null) return NotFound();

        var possuiClientes = await _context.Clientes
            .AnyAsync(c => c.AgenciaId == id);

        if (possuiClientes)
        {
            return Conflict(
                "Não é possível excluir uma agência que possui clientes."
            );
        }

        _context.Agencias.Remove(agencia);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool AgenciaExists(int id) {
        return _context.Agencias.Any(e => e.Id == id);
    }
}