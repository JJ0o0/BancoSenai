using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmprestimosController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Emprestimo>>> GetEmprestimos() {
        return await _context.Emprestimos
            .AsNoTracking()
            .Include(e => e.Parcelas)
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Emprestimo>> GetEmprestimo(int id) {
        var emprestimo = await _context.Emprestimos
            .AsNoTracking()
            .Include(e => e.Parcelas)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (emprestimo == null) return NotFound();

        return emprestimo;
    }

    [HttpPost]
    public async Task<ActionResult<Emprestimo>> SolicitarEmprestimo(Emprestimo emprestimo) {
        if (emprestimo.Valor <= 0) {
            return BadRequest(
                "O valor do empréstimo deve ser maior que zero."
            );
        }

        if (emprestimo.NumeroParcelas <= 0) {
            return BadRequest(
                "O número de parcelas deve ser maior que zero."
            );
        }

        var conta = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == emprestimo.ContaId);

        if (conta == null) return NotFound("Conta não encontrada.");

        if (conta.Status != "Aprovada") {
            return BadRequest(
                "A conta precisa estar aprovada para solicitar um empréstimo."
            );
        }

        emprestimo.DataSolicitacao = DateTime.Now;
        emprestimo.Status = "Solicitado";

        var juros = emprestimo.Valor * (emprestimo.TaxaJurosAnual / 100);
        emprestimo.ValorTotal = emprestimo.Valor + juros;

        _context.Emprestimos.Add(emprestimo);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetEmprestimo),
            new { id = emprestimo.Id },
            emprestimo
        );
    }

    [HttpPatch("{id}/aprovar")]
    public async Task<IActionResult> AprovarEmprestimo(int id) {
        var emprestimo = await _context.Emprestimos
            .Include(e => e.Parcelas)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (emprestimo == null) return NotFound("Empréstimo não encontrado.");

        if (emprestimo.Status != "Solicitado") {
            return BadRequest(
                "Apenas empréstimos solicitados podem ser aprovados."
            );
        }

        if (emprestimo.Parcelas.Count != 0) {
            return BadRequest(
                "Este empréstimo já possui parcelas."
            );
        }

        var valorParcela = emprestimo.ValorTotal / emprestimo.NumeroParcelas;

        for (int i = 1; i <= emprestimo.NumeroParcelas; i++) {
            emprestimo.Parcelas.Add(new Parcela {
                Numero = i,
                Valor = Math.Round(
                    valorParcela,
                    2,
                    MidpointRounding.AwayFromZero
                ),
                DataVencimento = DateTime.Now.AddMonths(i),
                Status = "Pendente"
            });
        }

        emprestimo.Status = "Aprovado";

        await _context.SaveChangesAsync();

        return Ok(new {
            mensagem = "Empréstimo aprovado com sucesso.",
            emprestimoId = emprestimo.Id,
            valorTotal = emprestimo.ValorTotal,
            parcelas = emprestimo.Parcelas
        });
    }
}