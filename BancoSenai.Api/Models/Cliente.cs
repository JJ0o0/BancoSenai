using System.Text.Json.Serialization;

namespace BancoSenai.Api.Models;
public class Cliente {
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string CPF { get; set; } = string.Empty;
    public int AgenciaId { get; set; }
    public decimal Saldo { get; set; }

    [JsonIgnore]
    public Agencia? Agencia { get; set; }
    
    public ICollection<Conta> Contas { get; set; } = new List<Conta>();
}