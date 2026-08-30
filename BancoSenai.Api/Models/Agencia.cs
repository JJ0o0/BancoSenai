namespace BancoSenai.Api.Models;
public class Agencia {
    public int Id { get; set; }
    public int Numero { get; set; }
    public string Cidade { get; set; } = string.Empty;
    public string UF { get; set; } = string.Empty;
    public ICollection<Cliente> Clientes { get; set; } = new List<Cliente>();
}