using System.Text.Json.Serialization;

namespace BancoSenai.Api.Models;
public class Movimentacao {
    public int Id { get; set; }
    public int ContaId { get; set; }
    public int TipoMovimentacaoId { get; set; }
    public decimal Valor { get; set; }
    public DateTime Data { get; set; }
    public string? Descricao { get; set; }

    [JsonIgnore]
    public Conta? Conta { get; set; }

    [JsonIgnore]
    public TipoMovimentacao? TipoMovimentacao { get; set; }
}