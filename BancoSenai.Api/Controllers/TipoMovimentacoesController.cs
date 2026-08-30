using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TipoMovimentacoesController(ApplicationDbContext context) : ControllerBase {
    private readonly ApplicationDbContext _context = context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TipoMovimentacao>>> GetTipos() {
        return await _context.TiposMovimentacao
            .AsNoTracking()
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TipoMovimentacao>> GetTipo(int id) {
        var tipo = await _context.TiposMovimentacao
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == id);
            
        if (tipo == null) return NotFound();

        return tipo;
    }
}