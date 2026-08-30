using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ParcelasController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Parcela>>> GetParcelas() {
        return await _context.Parcelas
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Parcela>> GetParcela(int id) {
        var parcela = await _context.Parcelas
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);

        if (parcela == null) return NotFound();

        return parcela;
    }

    [HttpPost("{id}/pagar")]
    public async Task<IActionResult> PagarParcela(int id) {
        var parcela = await _context.Parcelas
            .Include(p => p.Emprestimo)
            .ThenInclude(e => e!.Conta)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (parcela == null) return NotFound("Parcela não encontrada.");

        if (parcela.Status == "Paga") return BadRequest("Esta parcela já foi paga.");

        if (parcela.Emprestimo == null || parcela.Emprestimo.Conta == null) {
            return BadRequest(
                "Não foi possível encontrar a conta do empréstimo."
            );
        }

        var conta = parcela.Emprestimo.Conta;

        if (conta.Status != "Aprovada") {
            return BadRequest(
                "A conta precisa estar aprovada."
            );
        }

        if (conta.Saldo < parcela.Valor) {
            return BadRequest(
                "Saldo insuficiente para pagar a parcela."
            );
        }

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try {
            conta.Saldo -= parcela.Valor;

            parcela.Status = "Paga";

            var movimentacao = new Movimentacao {
                ContaId = conta.Id,
                TipoMovimentacaoId = 5,
                Valor = parcela.Valor,
                Data = DateTime.Now,
                Descricao =
                    $"Pagamento da parcela {parcela.Numero}"
            };

            _context.Movimentacoes.Add(movimentacao);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new {
                mensagem = "Parcela paga com sucesso.",
                parcelaId = parcela.Id,
                valor = parcela.Valor,
                saldo = conta.Saldo
            });
        } catch {
            await transaction.RollbackAsync();
            throw;
        }
    }
}