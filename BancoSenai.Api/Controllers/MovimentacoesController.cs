using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MovimentacoesController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Movimentacao>>> GetMovimentacoes() {
        return await _context.Movimentacoes
            .AsNoTracking()
            .Include(m => m.TipoMovimentacao)
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Movimentacao>> GetMovimentacao(int id) {
        var movimentacao = await _context.Movimentacoes
            .AsNoTracking()
            .Include(m => m.TipoMovimentacao)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (movimentacao == null) return NotFound();

        return movimentacao;
    }

    [HttpPost]
    public async Task<ActionResult<Movimentacao>> PostMovimentacao(Movimentacao movimentacao) {
        var conta = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == movimentacao.ContaId);

        if (conta == null) return BadRequest("Conta não encontrada.");

        var tipo = await _context.TiposMovimentacao
            .FirstOrDefaultAsync(t =>
                t.Id == movimentacao.TipoMovimentacaoId);

        if (tipo == null) return BadRequest("Tipo de movimentação não encontrado.");

        _context.Movimentacoes.Add(movimentacao);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetMovimentacao),
            new { id = movimentacao.Id },
            movimentacao
        );
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMovimentacao(int id) {
        var movimentacao = await _context.Movimentacoes
            .FindAsync(id);

        if (movimentacao == null) return NotFound();

        _context.Movimentacoes.Remove(movimentacao);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}