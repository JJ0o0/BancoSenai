using BancoSenai.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BancoSenai.Api.Data;
public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) 
    : DbContext(options) {
    public DbSet<Agencia> Agencias { get; set; }
    public DbSet<Carteira> Carteiras { get; set; }
    public DbSet<Cliente> Clientes { get; set; }
    public DbSet<Conta> Contas { get; set; }
    public DbSet<TipoMovimentacao> TiposMovimentacao { get; set; }
    public DbSet<Movimentacao> Movimentacoes { get; set; }
    public DbSet<Emprestimo> Emprestimos { get; set; }
    public DbSet<Parcela> Parcelas { get; set; }
    public DbSet<Usuario> Usuarios { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Agencia>().ToTable("Agencia");
        modelBuilder.Entity<Carteira>().ToTable("Carteira");
        modelBuilder.Entity<Cliente>().ToTable("Cliente");
        modelBuilder.Entity<Conta>().ToTable("Conta");
        modelBuilder.Entity<TipoMovimentacao>().ToTable("TipoMovimentacao");
        modelBuilder.Entity<Movimentacao>().ToTable("Movimentacao");
        modelBuilder.Entity<Emprestimo>().ToTable("Emprestimo");
        modelBuilder.Entity<Parcela>().ToTable("Parcela");
        modelBuilder.Entity<Usuario>().ToTable("Usuario");

        modelBuilder.Entity<Cliente>()
            .HasOne(c => c.Agencia)
            .WithMany(a => a.Clientes)
            .HasForeignKey(c => c.AgenciaId)
            .OnDelete(DeleteBehavior.Restrict);
        
        modelBuilder.Entity<Conta>()
            .HasOne(c => c.Cliente)
            .WithMany(c => c.Contas)
            .HasForeignKey(c => c.ClienteId)
            .OnDelete(DeleteBehavior.Restrict);
        
        modelBuilder.Entity<Movimentacao>()
            .HasOne(m => m.Conta)
            .WithMany(c => c.Movimentacoes)
            .HasForeignKey(m => m.ContaId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Movimentacao>()
            .HasOne(m => m.TipoMovimentacao)
            .WithMany(t => t.Movimentacoes)
            .HasForeignKey(m => m.TipoMovimentacaoId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Emprestimo>()
            .HasOne(e => e.Conta)
            .WithMany(c => c.Emprestimos)
            .HasForeignKey(e => e.ContaId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Parcela>()
            .HasOne(p => p.Emprestimo)
            .WithMany(e => e.Parcelas)
            .HasForeignKey(p => p.EmprestimoId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}