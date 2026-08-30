using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ContasController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Conta>>> GetContas() {
        return await _context.Contas
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Conta>> GetConta(int id) {
        var conta = await _context.Contas
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (conta == null) return NotFound();

        return conta;
    }

    [HttpPost]
    public async Task<ActionResult<Conta>> PostConta(Conta conta) {
        var clienteExiste = await _context.Clientes
            .AnyAsync(c => c.Id == conta.ClienteId);

        if (!clienteExiste) return BadRequest("O cliente informado não existe.");

        conta.Saldo = 0;
        conta.Status = "Em Analise";

        _context.Contas.Add(conta);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetConta),
            new { id = conta.Id },
            conta
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutConta(
        int id,
        Conta conta
    ) {
        if (id != conta.Id) return BadRequest();

        var clienteExiste = await _context.Clientes
            .AnyAsync(c => c.Id == conta.ClienteId);

        if (!clienteExiste) return BadRequest("O cliente informado não existe.");

        _context.Entry(conta).State = EntityState.Modified;

        try {
            await _context.SaveChangesAsync();
        } catch (DbUpdateConcurrencyException) {
            if (!ContaExists(id)) return NotFound();
            throw;
        }

        return NoContent();
    }

    [HttpPatch("{id}/aprovar")]
    public async Task<IActionResult> AprovarConta(int id) {
        var conta = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == id);

        if (conta == null) return NotFound("Conta não encontrada.");

        if (conta.Status != "Em Analise") {
            return BadRequest(
                "Apenas contas em análise podem ser aprovadas."
            );
        }

        conta.Status = "Aprovada";

        await _context.SaveChangesAsync();

        return Ok(new {
            mensagem = "Conta aprovada com sucesso.",
            contaId = conta.Id,
            status = conta.Status
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteConta(int id) {
        var conta = await _context.Contas
            .FindAsync(id);

        if (conta == null) return NotFound();

        _context.Contas.Remove(conta);

        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool ContaExists(int id) {
        return _context.Contas.Any(c => c.Id == id);
    }
}