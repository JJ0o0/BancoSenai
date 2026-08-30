using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClientesController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Cliente>>> GetClientes() {
        return await _context.Clientes
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Cliente>> GetCliente(int id) {
        var cliente = await _context.Clientes
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (cliente == null) return NotFound();

        return cliente;
    }

    [HttpPost]
    public async Task<ActionResult<Cliente>> PostCliente(Cliente cliente) {
        var agenciaExiste = await _context.Agencias
            .AnyAsync(a => a.Id == cliente.AgenciaId);

        if (!agenciaExiste) return BadRequest("A agência informada não existe.");

        _context.Clientes.Add(cliente);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetCliente),
            new { id = cliente.Id },
            cliente
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutCliente(
        int id,
        Cliente cliente
    ) {
        if (id != cliente.Id) return BadRequest();

        var agenciaExiste = await _context.Agencias
            .AnyAsync(a => a.Id == cliente.AgenciaId);

        if (!agenciaExiste) return BadRequest("A agência informada não existe.");

        _context.Entry(cliente).State = EntityState.Modified;

        try {
            await _context.SaveChangesAsync();
        } catch (DbUpdateConcurrencyException) {
            if (!ClienteExists(id)) return NotFound();
            throw;
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCliente(int id) {
        var cliente = await _context.Clientes
            .FindAsync(id);

        if (cliente == null) return NotFound();

        _context.Clientes.Remove(cliente);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool ClienteExists(int id) {
        return _context.Clientes.Any(e => e.Id == id);
    }
}