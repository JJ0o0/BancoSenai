using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OperacoesController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpPost("deposito")]
    public async Task<IActionResult> Deposito(
        int contaId,
        decimal valor
    ) {
        if (valor <= 0) return BadRequest("O valor do depósito deve ser maior que zero.");

        var conta = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == contaId);

        if (conta == null) return NotFound("Conta não encontrada.");

        if (conta.Status != "Aprovada") {
            return BadRequest(
                "A conta precisa estar aprovada para realizar operações."
            );
        }

        conta.Saldo += valor;

        var movimentacao = new Movimentacao {
            ContaId = conta.Id,
            TipoMovimentacaoId = 2,
            Valor = valor,
            Data = DateTime.Now,
            Descricao = "Depósito"
        };

        _context.Movimentacoes.Add(movimentacao);

        await _context.SaveChangesAsync();

        return Ok(new {
            mensagem = "Depósito realizado com sucesso.",
            contaId = conta.Id,
            saldo = conta.Saldo
        });
    }

    [HttpPost("saque")]
    public async Task<IActionResult> Saque(
        int contaId,
        decimal valor
    ) {
        if (valor <= 0) {
            return BadRequest(
                "O valor do saque deve ser maior que zero."
            );
        }

        var conta = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == contaId);

        if (conta == null) return NotFound("Conta não encontrada.");

        if (conta.Status != "Aprovada") {
            return BadRequest(
                "A conta precisa estar aprovada para realizar operações."
            );
        }

        if (conta.Saldo < valor) {
            return BadRequest(
                "Saldo insuficiente para realizar o saque."
            );
        }

        conta.Saldo -= valor;

        var movimentacao = new Movimentacao {
            ContaId = conta.Id,
            TipoMovimentacaoId = 3,
            Valor = valor,
            Data = DateTime.Now,
            Descricao = "Saque"
        };

        _context.Movimentacoes.Add(movimentacao);

        await _context.SaveChangesAsync();

        return Ok(new {
            mensagem = "Saque realizado com sucesso.",
            contaId = conta.Id,
            valor,
            saldo = conta.Saldo
        });
    }

    [HttpPost("pix")]
    public async Task<IActionResult> Pix(
        int contaOrigemId,
        string chavePixDestino,
        decimal valor
    ) {
        if (valor <= 0) {
            return BadRequest(
                "O valor do PIX deve ser maior que zero."
            );
        }

        var contaOrigem = await _context.Contas
            .FirstOrDefaultAsync(c => c.Id == contaOrigemId);

        if (contaOrigem == null) return NotFound("Conta de origem não encontrada.");

        if (contaOrigem.Status != "Aprovada") {
            return BadRequest(
                "A conta de origem precisa estar aprovada."
            );
        }

        var contaDestino = await _context.Contas
            .FirstOrDefaultAsync(c =>
                c.ChavePix == chavePixDestino);

        if (contaDestino == null) {
            return NotFound(
                "Conta de destino não encontrada."
            );
        }

        if (contaDestino.Status != "Aprovada") {
            return BadRequest(
                "A conta de destino precisa estar aprovada."
            );
        }

        if (contaOrigem.Id == contaDestino.Id) {
            return BadRequest(
                "A conta de origem e destino não podem ser iguais."
            );
        }

        if (contaOrigem.Saldo < valor) {
            return BadRequest(
                "Saldo insuficiente para realizar o PIX."
            );
        }

        contaOrigem.Saldo -= valor;
        contaDestino.Saldo += valor;

        var movimentacaoOrigem = new Movimentacao {
            ContaId = contaOrigem.Id,
            TipoMovimentacaoId = 1,
            Valor = valor,
            Data = DateTime.Now,
            Descricao = $"PIX enviado para {chavePixDestino}"
        };

        var movimentacaoDestino = new Movimentacao {
            ContaId = contaDestino.Id,
            TipoMovimentacaoId = 1,
            Valor = valor,
            Data = DateTime.Now,
            Descricao = $"PIX recebido"
        };

        _context.Movimentacoes.Add(movimentacaoOrigem);
        _context.Movimentacoes.Add(movimentacaoDestino);

        await using var transaction = await _context.Database.BeginTransactionAsync();
        try {
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
        } catch {
            await transaction.RollbackAsync();
            throw;
        }

        return Ok(new {
            mensagem = "PIX realizado com sucesso.",
            origem = new
            {
                contaId = contaOrigem.Id,
                saldo = contaOrigem.Saldo
            },
            destino = new
            {
                contaId = contaDestino.Id,
                saldo = contaDestino.Saldo
            }
        });
    }
}