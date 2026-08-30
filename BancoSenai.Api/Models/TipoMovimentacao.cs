namespace BancoSenai.Api.Models;
public class TipoMovimentacao {
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public ICollection<Movimentacao> Movimentacoes { get; set; } = new List<Movimentacao>();
}