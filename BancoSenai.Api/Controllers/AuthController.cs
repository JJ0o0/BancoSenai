using BancoSenai.Api.Data;
using BancoSenai.Api.Models;
using BancoSenai.Api.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace BancoSenai.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class AuthController(ApplicationDbContext context, IConfiguration configuration) : ControllerBase {
    private readonly ApplicationDbContext _context = context;
    private readonly IConfiguration _configuration = configuration;

    private string GerarToken(Usuario usuario) {
        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException(
                "JWT Key não configurada."
            );

        var issuer = _configuration["Jwt:Issuer"];
        var audience = _configuration["Jwt:Audience"];

        var claims = new[] {
            new Claim(
                ClaimTypes.NameIdentifier,
                usuario.Id.ToString()
            ),

            new Claim(
                ClaimTypes.Name,
                usuario.Nome
            ),

            new Claim(
                "login",
                usuario.Login
            )
        };

        var securityKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(key)
        );

        var credentials = new SigningCredentials(
            securityKey,
            SecurityAlgorithms.HmacSha256
        );

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    [HttpPost("registrar")]
    public async Task<IActionResult> Registrar(
        string nome,
        string login,
        string senha
    ) {
        var existe = await _context.Usuarios
            .AnyAsync(u => u.Login == login);

        if (existe) return BadRequest("Login já cadastrado.");

        var usuario = new Usuario {
            Nome = nome,
            Login = login,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(senha)
        };

        _context.Usuarios.Add(usuario);

        await _context.SaveChangesAsync();

        return Ok(new {
            usuario.Id,
            usuario.Nome,
            usuario.Login
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request) {
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Login == request.Login);

        if (usuario == null) return Unauthorized("Login ou senha inválidos.");

        var senhaValida = BCrypt.Net.BCrypt.Verify(
            request.Senha,
            usuario.SenhaHash
        );

        if (!senhaValida) return Unauthorized("Login ou senha inválidos.");

        var token = GerarToken(usuario);

        return Ok(new {
            mensagem = "Login realizado com sucesso.",
            token
        });
    }
}