using System.Text.Json.Serialization;

namespace BancoSenai.Api.Models;
public class Parcela {
    public int Id { get; set; }
    public int EmprestimoId { get; set; }
    public int Numero { get; set; }
    public decimal Valor { get; set; }
    public DateTime DataVencimento { get; set; }
    public string Status { get; set; } = "Pendente";

    [JsonIgnore]
    public Emprestimo? Emprestimo { get; set; }
}