using System.Text.Json.Serialization;

namespace BancoSenai.Api.Models;
public class Conta {
    public int Id { get; set; }
    public int ClienteId { get; set; }
    public string Numero { get; set; } = string.Empty;
    public decimal Saldo { get; set; }
    public string Status { get; set; } = "Em Analise";
    public string? ChavePix { get; set; }

    [JsonIgnore]
    public Cliente? Cliente { get; set; }
    
    public ICollection<Movimentacao> Movimentacoes { get; set; } = new List<Movimentacao>();
    public ICollection<Emprestimo> Emprestimos { get; set; } = new List<Emprestimo>();
}