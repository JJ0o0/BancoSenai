using System.Text.Json.Serialization;

namespace BancoSenai.Api.Models;
public class Emprestimo {
    public int Id { get; set; }
    public int ContaId { get; set; }
    public decimal Valor { get; set; }
    public decimal TaxaJurosAnual { get; set; }
    public int NumeroParcelas { get; set; }
    public decimal ValorTotal { get; set; }
    public DateTime DataSolicitacao { get; set; }
    public string Status { get; set; } = "Solicitado";
    
    [JsonIgnore]
    public Conta? Conta { get; set; }
    
    public ICollection<Parcela> Parcelas { get; set; } = new List<Parcela>();
}