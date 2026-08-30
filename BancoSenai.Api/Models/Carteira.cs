namespace BancoSenai.Api.Models;
public class Carteira {
    public int Id { get; set; }
    public int Numero { get; set; }
    public string Nome { get; set; } = string.Empty;
    public decimal Apetite { get; set; }
}