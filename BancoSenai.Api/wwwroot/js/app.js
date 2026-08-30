const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const appContent = document.getElementById("appContent");
const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");

const buttons = document.querySelectorAll("[data-page]");

let agenciaEditando = null;
let clienteEditando = null;
let contaEditando = null;
let carteiraEditando = null;
let tipoMovimentacaoEditando = null;
let movimentacaoEditando = null;
let emprestimoEditando = null;
let parcelaEditando = null;

buttons.forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;
        carregarPagina(page);
    });
});

function carregarPagina(page) {
    switch (page) {
        case "dashboard":
            mostrarDashboard();
            break;

        case "agencias":
            mostrarAgencias();
            break;

        case "clientes":
            mostrarClientes();
            break;

        case "contas":
            mostrarContas();
            break;

        case "carteiras":
            mostrarCarteiras();
            break;

        case "tipos":
            mostrarTiposMovimentacao();
            break;

        case "movimentacoes":
            mostrarMovimentacoes();
            break;

        case "emprestimos":
            mostrarEmprestimos();
            break;

        case "parcelas":
            mostrarParcelas();
            break;
    }
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    if (!data) return "-";

    return new Date(data).toLocaleDateString("pt-BR");
}

async function obterJson(response) {
    if (!response) return null;

    const texto = await response.text();

    if (!texto) return null;

    try {
        return JSON.parse(texto);
    } catch {
        return texto;
    }
}

function mostrarMensagem(elemento, mensagem, erro = false) {
    const el = document.getElementById(elemento);

    if (!el) return;

    el.textContent = mensagem;
    el.className = erro ? "error" : "success";
}

async function mostrarDashboard() {
    pageTitle.textContent = "Dashboard";
    pageSubtitle.textContent = "Visão geral do Banco Senai";

    appContent.innerHTML = `
        <div class="cards">

            <div class="card">
                <h3>Agências</h3>
                <strong id="totalAgencias">...</strong>
            </div>

            <div class="card">
                <h3>Clientes</h3>
                <strong id="totalClientes">...</strong>
            </div>

            <div class="card">
                <h3>Contas</h3>
                <strong id="totalContas">...</strong>
            </div>

            <div class="card">
                <h3>Empréstimos</h3>
                <strong id="totalEmprestimos">...</strong>
            </div>

        </div>
    `;

    try {
        const [
            agenciasResponse,
            clientesResponse,
            contasResponse,
            emprestimosResponse
        ] = await Promise.all([
            apiFetch("/Agencias"),
            apiFetch("/Clientes"),
            apiFetch("/Contas"),
            apiFetch("/Emprestimos")
        ]);

        const agencias = await obterJson(agenciasResponse);
        const clientes = await obterJson(clientesResponse);
        const contas = await obterJson(contasResponse);
        const emprestimos = await obterJson(emprestimosResponse);

        document.getElementById("totalAgencias").textContent =
            agencias?.length ?? 0;

        document.getElementById("totalClientes").textContent =
            clientes?.length ?? 0;

        document.getElementById("totalContas").textContent =
            contas?.length ?? 0;

        document.getElementById("totalEmprestimos").textContent =
            emprestimos?.length ?? 0;

    } catch (error) {
        console.error(error);
    }
}

async function mostrarAgencias() {
    agenciaEditando = null;

    pageTitle.textContent = "Agências";
    pageSubtitle.textContent = "Gerenciamento de agências";

    appContent.innerHTML = `
        <div class="form-card">

            <h3 id="formTitulo">Nova Agência</h3>

            <form id="agenciaForm">

                <div class="form-grid">

                    <div>
                        <label>Número</label>
                        <input type="number" id="numero" required>
                    </div>

                    <div>
                        <label>Cidade</label>
                        <input type="text" id="cidade" required>
                    </div>

                    <div>
                        <label>UF</label>
                        <input type="text" id="uf" maxlength="2" required>
                    </div>

                </div>

                <button
                    type="submit"
                    class="primary-button"
                    id="salvarAgencia">
                    Cadastrar
                </button>

                <button
                    type="button"
                    id="cancelarEdicao"
                    style="display:none">
                    Cancelar
                </button>

            </form>

            <p id="agenciaMensagem"></p>

        </div>

        <div class="table-container">

            <h3>Agências cadastradas</h3>

            <table>

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Número</th>
                        <th>Cidade</th>
                        <th>UF</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="agenciasTabela"></tbody>

            </table>

        </div>
    `;

    document
        .getElementById("agenciaForm")
        .addEventListener("submit", salvarAgencia);

    document
        .getElementById("cancelarEdicao")
        .addEventListener("click", cancelarEdicaoAgencia);

    await carregarAgencias();
}

async function carregarAgencias() {
    const tabela = document.getElementById("agenciasTabela");

    try {
        const response = await apiFetch("/Agencias");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">Erro ao carregar.</td>
                </tr>
            `;

            return;
        }

        const agencias = await response.json();

        tabela.innerHTML = "";

        if (agencias.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">Nenhuma agência cadastrada.</td>
                </tr>
            `;

            return;
        }

        agencias.forEach(agencia => {
            tabela.innerHTML += `
                <tr>
                    <td>${agencia.id}</td>
                    <td>${agencia.numero}</td>
                    <td>${agencia.cidade}</td>
                    <td>${agencia.uf}</td>

                    <td>
                        <button
                            class="edit-button"
                            onclick="editarAgencia(${agencia.id})">
                            Editar
                        </button>

                        <button
                            class="danger-button"
                            onclick="excluirAgencia(${agencia.id})">
                            Excluir
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error(error);
    }
}

async function salvarAgencia(event) {
    event.preventDefault();

    const agencia = {
        numero: Number(
            document.getElementById("numero").value
        ),

        cidade:
            document.getElementById("cidade").value,

        uf:
            document
                .getElementById("uf")
                .value
                .toUpperCase()
    };

    try {
        let response;

        if (agenciaEditando) {
            agencia.id = agenciaEditando;

            response = await apiFetch(
                `/Agencias/${agenciaEditando}`,
                {
                    method: "PUT",
                    body: JSON.stringify(agencia)
                }
            );

        } else {
            response = await apiFetch(
                "/Agencias",
                {
                    method: "POST",
                    body: JSON.stringify(agencia)
                }
            );
        }

        if (!response.ok) {
            const erro = await obterJson(response);

            mostrarMensagem(
                "agenciaMensagem",
                erro?.title ||
                erro ||
                "Erro ao salvar agência.",
                true
            );

            return;
        }

        mostrarMensagem(
            "agenciaMensagem",
            agenciaEditando
                ? "Agência atualizada com sucesso!"
                : "Agência cadastrada com sucesso!"
        );

        agenciaEditando = null;

        document
            .getElementById("agenciaForm")
            .reset();

        document
            .getElementById("formTitulo")
            .textContent = "Nova Agência";

        document
            .getElementById("salvarAgencia")
            .textContent = "Cadastrar";

        document
            .getElementById("cancelarEdicao")
            .style.display = "none";

        await carregarAgencias();

    } catch (error) {
        console.error(error);

        mostrarMensagem(
            "agenciaMensagem",
            "Erro ao conectar com a API.",
            true
        );
    }
}

async function editarAgencia(id) {
    try {
        const response =
            await apiFetch(`/Agencias/${id}`);

        if (!response.ok) return;

        const agencia =
            await response.json();

        agenciaEditando = id;

        document.getElementById("numero").value =
            agencia.numero;

        document.getElementById("cidade").value =
            agencia.cidade;

        document.getElementById("uf").value =
            agencia.uf;

        document.getElementById("formTitulo").textContent =
            "Editar Agência";

        document.getElementById("salvarAgencia").textContent =
            "Salvar alterações";

        document.getElementById("cancelarEdicao").style.display =
            "inline-block";

    } catch (error) {
        console.error(error);
    }
}

function cancelarEdicaoAgencia() {
    agenciaEditando = null;

    document
        .getElementById("agenciaForm")
        .reset();

    document
        .getElementById("formTitulo")
        .textContent = "Nova Agência";

    document
        .getElementById("salvarAgencia")
        .textContent = "Cadastrar";

    document
        .getElementById("cancelarEdicao")
        .style.display = "none";
}

async function excluirAgencia(id) {
    if (!confirm("Deseja realmente excluir esta agência?"))
        return;

    try {
        const response =
            await apiFetch(`/Agencias/${id}`, {
                method: "DELETE"
            });

        if (!response.ok) {
            const erro =
                await obterJson(response);

            alert(
                typeof erro === "string"
                    ? erro
                    : erro?.title ||
                      "Não foi possível excluir."
            );

            return;
        }

        await carregarAgencias();

    } catch (error) {
        console.error(error);
    }
}

async function mostrarClientes() {
    clienteEditando = null;

    pageTitle.textContent = "Clientes";
    pageSubtitle.textContent =
        "Gerenciamento de clientes";

    appContent.innerHTML = `
        <div class="form-card">

            <h3 id="clienteFormTitulo">
                Novo Cliente
            </h3>

            <form id="clienteForm">

                <div class="form-grid">

                    <div>
                        <label>Nome</label>
                        <input
                            type="text"
                            id="clienteNome"
                            required>
                    </div>

                    <div>
                        <label>CPF</label>
                        <input
                            type="text"
                            id="clienteCpf"
                            maxlength="11"
                            required>
                    </div>

                    <div>
                        <label>Agência</label>
                        <select
                            id="clienteAgencia"
                            required>
                        </select>
                    </div>

                    <div>
                        <label>Saldo</label>
                        <input
                            type="number"
                            id="clienteSaldo"
                            step="0.01"
                            value="0">
                    </div>

                </div>

                <button
                    class="primary-button"
                    type="submit">
                    Salvar
                </button>

                <button
                    type="button"
                    id="cancelarCliente"
                    style="display:none">
                    Cancelar
                </button>

            </form>

            <p id="clienteMensagem"></p>

        </div>

        <div class="table-container">

            <h3>Clientes cadastrados</h3>

            <table>

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>CPF</th>
                        <th>Agência</th>
                        <th>Saldo</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="clientesTabela"></tbody>

            </table>

        </div>
    `;

    await carregarAgenciasSelect();

    document
        .getElementById("clienteForm")
        .addEventListener("submit", salvarCliente);

    document
        .getElementById("cancelarCliente")
        .addEventListener("click", cancelarCliente);

    await carregarClientes();
}

async function carregarAgenciasSelect() {
    const select =
        document.getElementById("clienteAgencia");

    const response =
        await apiFetch("/Agencias");

    if (!response?.ok) return;

    const agencias =
        await response.json();

    select.innerHTML =
        `<option value="">Selecione...</option>`;

    agencias.forEach(agencia => {
        select.innerHTML += `
            <option value="${agencia.id}">
                ${agencia.numero} -
                ${agencia.cidade}/${agencia.uf}
            </option>
        `;
    });
}

async function carregarClientes() {
    const tabela =
        document.getElementById("clientesTabela");

    const [
        clientesResponse,
        agenciasResponse
    ] = await Promise.all([
        apiFetch("/Clientes"),
        apiFetch("/Agencias")
    ]);

    if (
        !clientesResponse?.ok ||
        !agenciasResponse?.ok
    ) {
        return;
    }

    const clientes =
        await clientesResponse.json();

    const agencias =
        await agenciasResponse.json();

    const agenciasMap =
        new Map(
            agencias.map(
                agencia => [agencia.id, agencia]
            )
        );

    tabela.innerHTML = "";

    clientes.forEach(cliente => {
        const agencia =
            agenciasMap.get(cliente.agenciaId);

        const agenciaNome = agencia
            ? `${agencia.numero} - ${agencia.cidade}/${agencia.uf}`
            : "Agência não encontrada";

        tabela.innerHTML += `
            <tr>
                <td>${cliente.id}</td>
                <td>${cliente.nome}</td>
                <td>${cliente.cpf}</td>
                <td>${agenciaNome}</td>
                <td>${formatarMoeda(cliente.saldo)}</td>

                <td>
                    <button
                        class="edit-button"
                        onclick="editarCliente(${cliente.id})">
                        Editar
                    </button>

                    <button
                        class="danger-button"
                        onclick="excluirCliente(${cliente.id})">
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    });
}

async function salvarCliente(event) {
    event.preventDefault();

    const cliente = {
        nome:
            document.getElementById("clienteNome").value,

        cpf:
            document.getElementById("clienteCpf").value,

        agenciaId:
            Number(
                document
                    .getElementById("clienteAgencia")
                    .value
            ),

        saldo:
            Number(
                document
                    .getElementById("clienteSaldo")
                    .value
            )
    };

    try {
        let response;

        if (clienteEditando) {
            cliente.id = clienteEditando;

            response = await apiFetch(
                `/Clientes/${clienteEditando}`,
                {
                    method: "PUT",
                    body: JSON.stringify(cliente)
                }
            );

        } else {
            response = await apiFetch(
                "/Clientes",
                {
                    method: "POST",
                    body: JSON.stringify(cliente)
                }
            );
        }

        if (!response.ok) {
            const erro =
                await obterJson(response);

            mostrarMensagem(
                "clienteMensagem",
                erro?.title ||
                erro ||
                "Erro ao salvar cliente.",
                true
            );

            return;
        }

        mostrarMensagem(
            "clienteMensagem",
            "Cliente salvo com sucesso!"
        );

        cancelarCliente();

        await carregarClientes();

    } catch (error) {
        console.error(error);
    }
}

async function editarCliente(id) {
    const response =
        await apiFetch(`/Clientes/${id}`);

    if (!response?.ok) return;

    const cliente =
        await response.json();

    clienteEditando = id;

    document.getElementById("clienteNome").value =
        cliente.nome;

    document.getElementById("clienteCpf").value =
        cliente.cpf;

    document.getElementById("clienteAgencia").value =
        cliente.agenciaId;

    document.getElementById("clienteSaldo").value =
        cliente.saldo;

    document
        .getElementById("clienteFormTitulo")
        .textContent = "Editar Cliente";

    document
        .getElementById("cancelarCliente")
        .style.display = "inline-block";
}

function cancelarCliente() {
    clienteEditando = null;

    document
        .getElementById("clienteForm")
        .reset();

    document
        .getElementById("clienteFormTitulo")
        .textContent = "Novo Cliente";

    document
        .getElementById("cancelarCliente")
        .style.display = "none";
}

async function excluirCliente(id) {
    if (!confirm("Deseja excluir este cliente?"))
        return;

    const response =
        await apiFetch(`/Clientes/${id}`, {
            method: "DELETE"
        });

    if (!response.ok) {
        const erro =
            await obterJson(response);

        alert(
            typeof erro === "string"
                ? erro
                : erro?.title ||
                  "Não foi possível excluir."
        );

        return;
    }

    await carregarClientes();
}

async function mostrarContas() {
    pageTitle.textContent = "Contas";
    pageSubtitle.textContent = "Gerenciamento de contas";

    appContent.innerHTML = `
        <div class="form-card">
            <h3 id="formTituloConta">Nova Conta</h3>

            <form id="contaForm">
                <div class="form-grid">
                    <div>
                        <label for="clienteId">Cliente</label>
                        <select id="clienteId" required>
                            <option value="">Carregando clientes...</option>
                        </select>
                    </div>

                    <div>
                        <label for="numeroConta">Número</label>
                        <input
                            type="text"
                            id="numeroConta"
                            required
                        >
                    </div>

                    <div>
                        <label for="saldoConta">Saldo</label>
                        <input
                            type="number"
                            id="saldoConta"
                            step="0.01"
                            value="0"
                            required
                        >
                    </div>

                    <div>
                        <label for="statusConta">Status</label>
                        <select id="statusConta" required>
                            <option value="Em Analise">Em Análise</option>
                            <option value="Ativa">Ativa</option>
                            <option value="Bloqueada">Bloqueada</option>
                            <option value="Encerrada">Encerrada</option>
                        </select>
                    </div>

                    <div>
                        <label for="chavePix">Chave PIX</label>
                        <input
                            type="text"
                            id="chavePix"
                        >
                    </div>
                </div>

                <button
                    type="submit"
                    class="primary-button"
                    id="salvarConta"
                >
                    Cadastrar
                </button>

                <button
                    type="button"
                    id="cancelarEdicaoConta"
                    style="display: none;"
                >
                    Cancelar
                </button>
            </form>

            <p id="contaMensagem"></p>
        </div>

        <div class="table-container">
            <h3>Contas cadastradas</h3>
            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Número</th>
                        <th>Saldo</th>
                        <th>Status</th>
                        <th>Chave PIX</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="contasTabela">
                    <tr>
                        <td colspan="7">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    await carregarClientesSelect();
    configurarFormularioConta();
    await carregarContas();
}

async function carregarClientesSelect() {
    const select = document.getElementById("clienteId");

    try {
        const response = await apiFetch("/Clientes");

        if (!response || !response.ok) {
            select.innerHTML = `
                <option value="">
                    Erro ao carregar clientes
                </option>
            `;
            return;
        }

        const clientes = await response.json();

        select.innerHTML = `
            <option value="">Selecione um cliente</option>
        `;

        clientes.forEach(cliente => {
            const option = document.createElement("option");

            option.value = cliente.id;
            option.textContent = `${cliente.nome} - CPF: ${cliente.cpf}`;

            select.appendChild(option);
        });

    } catch (error) {
        console.error(error);

        select.innerHTML = `
            <option value="">
                Erro ao carregar clientes
            </option>
        `;
    }
}

async function carregarContas() {
    const tabela = document.getElementById("contasTabela");

    try {
        const response = await apiFetch("/Contas");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7">
                        Erro ao carregar contas.
                    </td>
                </tr>
            `;
            return;
        }

        const contas = await response.json();

        tabela.innerHTML = "";

        if (contas.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7">
                        Nenhuma conta cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        const clientesResponse = await apiFetch("/Clientes");

        let clientes = [];

        if (clientesResponse && clientesResponse.ok) {
            clientes = await clientesResponse.json();
        }

        contas.forEach(conta => {
            const cliente = clientes.find(
                c => c.id === conta.clienteId
            );

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${conta.id}</td>

                <td>
                    ${cliente ? cliente.nome : `Cliente #${conta.clienteId}`}
                </td>

                <td>${conta.numero}</td>

                <td>
                    R$ ${Number(conta.saldo).toFixed(2)}
                </td>

                <td>${conta.status}</td>

                <td>
                    ${conta.chavePix ?? "-"}
                </td>

                <td>
                    <button
                        class="edit-button"
                        onclick="editarConta(${conta.id})"
                    >
                        Editar
                    </button>

                    <button
                        class="danger-button"
                        onclick="excluirConta(${conta.id})"
                    >
                        Excluir
                    </button>
                </td>
            `;

            tabela.appendChild(linha);
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="7">
                    Erro ao carregar contas.
                </td>
            </tr>
        `;
    }
}

function configurarFormularioConta() {
    const form = document.getElementById("contaForm");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const mensagem = document.getElementById("contaMensagem");

        const conta = {
            clienteId: Number(
                document.getElementById("clienteId").value
            ),

            numero:
                document.getElementById("numeroConta").value,

            saldo: Number(
                document.getElementById("saldoConta").value
            ),

            status:
                document.getElementById("statusConta").value,

            chavePix:
                document.getElementById("chavePix").value || null
        };

        try {
            const response = await apiFetch("/Contas", {
                method: "POST",
                body: JSON.stringify(conta)
            });

            if (!response || !response.ok) {
                mensagem.textContent =
                    "Não foi possível cadastrar a conta.";
                return;
            }

            mensagem.textContent =
                "Conta cadastrada com sucesso.";

            form.reset();

            document.getElementById("saldoConta").value = "0";

            await carregarContas();

        } catch (error) {
            console.error(error);

            mensagem.textContent =
                "Erro ao cadastrar conta.";
        }
    });
}

async function editarConta(id) {
    try {
        const response = await apiFetch(`/Contas/${id}`);

        if (!response || !response.ok) {
            alert("Não foi possível carregar a conta.");
            return;
        }

        const conta = await response.json();

        document.getElementById("formTituloConta").textContent =
            "Editar Conta";

        document.getElementById("clienteId").value =
            conta.clienteId;

        document.getElementById("numeroConta").value =
            conta.numero;

        document.getElementById("saldoConta").value =
            conta.saldo;

        document.getElementById("statusConta").value =
            conta.status;

        document.getElementById("chavePix").value =
            conta.chavePix ?? "";

        document.getElementById("salvarConta").textContent =
            "Salvar alterações";

        document.getElementById("cancelarEdicaoConta").style.display =
            "inline-block";

        const form =
            document.getElementById("contaForm");

        form.onsubmit = async event => {
            event.preventDefault();

            const contaAtualizada = {
                id: id,

                clienteId: Number(
                    document.getElementById("clienteId").value
                ),

                numero:
                    document.getElementById("numeroConta").value,

                saldo: Number(
                    document.getElementById("saldoConta").value
                ),

                status:
                    document.getElementById("statusConta").value,

                chavePix:
                    document.getElementById("chavePix").value || null
            };

            const updateResponse = await apiFetch(
                `/Contas/${id}`,
                {
                    method: "PUT",
                    body: JSON.stringify(contaAtualizada)
                }
            );

            if (!updateResponse || !updateResponse.ok) {
                alert("Não foi possível atualizar a conta.");
                return;
            }

            form.reset();

            document.getElementById("formTituloConta").textContent =
                "Nova Conta";

            document.getElementById("salvarConta").textContent =
                "Cadastrar";

            document.getElementById(
                "cancelarEdicaoConta"
            ).style.display = "none";

            form.onsubmit = null;

            configurarFormularioConta();

            await carregarContas();
        };

    } catch (error) {
        console.error(error);
        alert("Erro ao carregar conta.");
    }
}

document.addEventListener("click", event => {
    if (event.target.id !== "cancelarEdicaoConta") {
        return;
    }

    const form = document.getElementById("contaForm");

    form.reset();

    document.getElementById("formTituloConta").textContent =
        "Nova Conta";

    document.getElementById("salvarConta").textContent =
        "Cadastrar";

    event.target.style.display = "none";

    form.onsubmit = null;

    configurarFormularioConta();
});

async function mostrarMovimentacoes() {
    pageTitle.textContent = "Movimentações";
    pageSubtitle.textContent = "Gerenciamento de movimentações";

    appContent.innerHTML = `
        <div class="form-card">
            <h3>Nova Movimentação</h3>

            <form id="movimentacaoForm">
                <div class="form-grid">
                    <div>
                        <label for="contaMovimentacao">
                            Conta
                        </label>

                        <select
                            id="contaMovimentacao"
                            required
                        >
                            <option value="">
                                Carregando contas...
                            </option>
                        </select>
                    </div>

                    <div>
                        <label for="tipoMovimentacao">
                            Tipo
                        </label>

                        <select
                            id="tipoMovimentacao"
                            required
                        >
                            <option value="">
                                Carregando tipos...
                            </option>
                        </select>
                    </div>

                    <div>
                        <label for="valorMovimentacao">
                            Valor
                        </label>

                        <input
                            type="number"
                            id="valorMovimentacao"
                            step="0.01"
                            min="0.01"
                            required
                        >
                    </div>

                    <div>
                        <label for="descricaoMovimentacao">
                            Descrição
                        </label>

                        <input
                            type="text"
                            id="descricaoMovimentacao"
                            maxlength="255"
                        >
                    </div>
                </div>

                <button
                    type="submit"
                    class="primary-button"
                >
                    Registrar
                </button>
            </form>

            <p id="movimentacaoMensagem"></p>
        </div>

        <div class="table-container">
            <h3>Movimentações cadastradas</h3>
            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Conta</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                        <th>Data</th>
                        <th>Descrição</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="movimentacoesTabela">
                    <tr>
                        <td colspan="7">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    await carregarContasMovimentacao();
    await carregarTiposMovimentacao();

    configurarFormularioMovimentacao();

    await carregarMovimentacoes();
}

async function carregarContasMovimentacao() {
    const select =
        document.getElementById("contaMovimentacao");

    try {
        const response = await apiFetch("/Contas");

        if (!response || !response.ok) {
            select.innerHTML = `
                <option value="">
                    Erro ao carregar contas
                </option>
            `;
            return;
        }

        const contas = await response.json();

        select.innerHTML = `
            <option value="">
                Selecione uma conta
            </option>
        `;

        contas.forEach(conta => {
            const option =
                document.createElement("option");

            option.value = conta.id;

            option.textContent =
                `${conta.numero} - ${conta.status}`;

            select.appendChild(option);
        });

    } catch (error) {
        console.error(error);

        select.innerHTML = `
            <option value="">
                Erro ao carregar contas
            </option>
        `;
    }
}

async function carregarTiposMovimentacao() {
    const select =
        document.getElementById("tipoMovimentacao");

    try {
        const response =
            await apiFetch("/TiposMovimentacao");

        if (!response || !response.ok) {
            select.innerHTML = `
                <option value="">
                    Erro ao carregar tipos
                </option>
            `;
            return;
        }

        const tipos = await response.json();

        select.innerHTML = `
            <option value="">
                Selecione um tipo
            </option>
        `;

        tipos.forEach(tipo => {
            const option =
                document.createElement("option");

            option.value = tipo.id;
            option.textContent = tipo.nome;

            select.appendChild(option);
        });

    } catch (error) {
        console.error(error);

        select.innerHTML = `
            <option value="">
                Erro ao carregar tipos
            </option>
        `;
    }
}

async function carregarMovimentacoes() {
    const tabela =
        document.getElementById("movimentacoesTabela");

    try {
        const response =
            await apiFetch("/Movimentacoes");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7">
                        Erro ao carregar movimentações.
                    </td>
                </tr>
            `;
            return;
        }

        const movimentacoes =
            await response.json();

        tabela.innerHTML = "";

        if (movimentacoes.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7">
                        Nenhuma movimentação cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        const contasResponse =
            await apiFetch("/Contas");

        const tiposResponse =
            await apiFetch("/TiposMovimentacao");

        let contas = [];
        let tipos = [];

        if (contasResponse && contasResponse.ok) {
            contas = await contasResponse.json();
        }

        if (tiposResponse && tiposResponse.ok) {
            tipos = await tiposResponse.json();
        }

        movimentacoes.forEach(movimentacao => {
            const conta = contas.find(
                c => c.id === movimentacao.contaId
            );

            const tipo = tipos.find(
                t => t.id === movimentacao.tipoMovimentacaoId
            );

            const data = movimentacao.data
                ? new Date(
                    movimentacao.data
                ).toLocaleString("pt-BR")
                : "-";

            const linha =
                document.createElement("tr");

            linha.innerHTML = `
                <td>${movimentacao.id}</td>

                <td>
                    ${conta
                        ? conta.numero
                        : `Conta #${movimentacao.contaId}`}
                </td>

                <td>
                    ${tipo
                        ? tipo.nome
                        : `Tipo #${movimentacao.tipoMovimentacaoId}`}
                </td>

                <td>
                    R$ ${Number(
                        movimentacao.valor
                    ).toFixed(2)}
                </td>

                <td>${data}</td>

                <td>
                    ${movimentacao.descricao ?? "-"}
                </td>

                <td>
                    <button
                        class="danger-button"
                        onclick="excluirMovimentacao(
                            ${movimentacao.id}
                        )"
                    >
                        Excluir
                    </button>
                </td>
            `;

            tabela.appendChild(linha);
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="7">
                    Erro ao carregar movimentações.
                </td>
            </tr>
        `;
    }
}

function configurarFormularioMovimentacao() {
    const form =
        document.getElementById("movimentacaoForm");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const mensagem =
            document.getElementById(
                "movimentacaoMensagem"
            );

        const movimentacao = {
            contaId: Number(
                document.getElementById(
                    "contaMovimentacao"
                ).value
            ),

            tipoMovimentacaoId: Number(
                document.getElementById(
                    "tipoMovimentacao"
                ).value
            ),

            valor: Number(
                document.getElementById(
                    "valorMovimentacao"
                ).value
            ),

            descricao:
                document.getElementById(
                    "descricaoMovimentacao"
                ).value || null
        };

        try {
            const response = await apiFetch(
                "/Movimentacoes",
                {
                    method: "POST",
                    body: JSON.stringify(movimentacao)
                }
            );

            if (!response || !response.ok) {
                const erro =
                    response
                        ? await response.text()
                        : "";

                console.error(erro);

                mensagem.textContent =
                    "Não foi possível registrar a movimentação.";

                return;
            }

            mensagem.textContent =
                "Movimentação registrada com sucesso.";

            form.reset();

            await carregarMovimentacoes();

        } catch (error) {
            console.error(error);

            mensagem.textContent =
                "Erro ao registrar movimentação.";
        }
    });
}

async function excluirMovimentacao(id) {
    if (!confirm(
        "Deseja realmente excluir esta movimentação?"
    )) {
        return;
    }

    try {
        const response = await apiFetch(
            `/Movimentacoes/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response || !response.ok) {
            alert(
                "Não foi possível excluir a movimentação."
            );
            return;
        }

        await carregarMovimentacoes();

    } catch (error) {
        console.error(error);

        alert(
            "Erro ao excluir movimentação."
        );
    }
}

async function mostrarEmprestimos() {
    pageTitle.textContent = "Empréstimos";
    pageSubtitle.textContent =
        "Gerenciamento de empréstimos e parcelas";

    appContent.innerHTML = `
        <div class="form-card">
            <h3>Novo Empréstimo</h3>

            <form id="emprestimoForm">
                <div class="form-grid">
                    <div>
                        <label for="contaEmprestimo">
                            Conta
                        </label>

                        <select
                            id="contaEmprestimo"
                            required
                        >
                            <option value="">
                                Carregando contas...
                            </option>
                        </select>
                    </div>

                    <div>
                        <label for="valorEmprestimo">
                            Valor
                        </label>

                        <input
                            type="number"
                            id="valorEmprestimo"
                            step="0.01"
                            min="0.01"
                            required
                        >
                    </div>

                    <div>
                        <label for="taxaJuros">
                            Taxa de juros anual (%)
                        </label>

                        <input
                            type="number"
                            id="taxaJuros"
                            step="0.01"
                            min="0"
                            required
                        >
                    </div>

                    <div>
                        <label for="numeroParcelas">
                            Número de parcelas
                        </label>

                        <input
                            type="number"
                            id="numeroParcelas"
                            min="1"
                            required
                        >
                    </div>
                </div>

                <button
                    type="submit"
                    class="primary-button"
                >
                    Solicitar empréstimo
                </button>
            </form>

            <p id="emprestimoMensagem"></p>
        </div>

        <div class="table-container">
            <h3>Empréstimos cadastrados</h3>
            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Conta</th>
                        <th>Valor</th>
                        <th>Taxa anual</th>
                        <th>Parcelas</th>
                        <th>Total</th>
                        <th>Data</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="emprestimosTabela">
                    <tr>
                        <td colspan="9">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div
            id="parcelasContainer"
            class="table-container"
            style="display: none;"
        >
            <h3>Parcelas</h3>
            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Número</th>
                        <th>Valor</th>
                        <th>Vencimento</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody id="parcelasTabela"></tbody>
            </table>
        </div>
    `;

    await carregarContasEmprestimo();
    configurarFormularioEmprestimo();
    await carregarEmprestimos();
}

async function carregarContasEmprestimo() {
    const select =
        document.getElementById("contaEmprestimo");

    try {
        const response =
            await apiFetch("/Contas");

        if (!response || !response.ok) {
            select.innerHTML = `
                <option value="">
                    Erro ao carregar contas
                </option>
            `;
            return;
        }

        const contas =
            await response.json();

        select.innerHTML = `
            <option value="">
                Selecione uma conta
            </option>
        `;

        contas.forEach(conta => {
            const option =
                document.createElement("option");

            option.value = conta.id;

            option.textContent =
                `${conta.numero} - ${conta.status}`;

            select.appendChild(option);
        });

    } catch (error) {
        console.error(error);

        select.innerHTML = `
            <option value="">
                Erro ao carregar contas
            </option>
        `;
    }
}

async function carregarEmprestimos() {
    const tabela =
        document.getElementById("emprestimosTabela");

    try {
        const response =
            await apiFetch("/Emprestimos");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="9">
                        Erro ao carregar empréstimos.
                    </td>
                </tr>
            `;
            return;
        }

        const emprestimos =
            await response.json();

        tabela.innerHTML = "";

        if (emprestimos.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="9">
                        Nenhum empréstimo cadastrado.
                    </td>
                </tr>
            `;
            return;
        }

        const contasResponse =
            await apiFetch("/Contas");

        let contas = [];

        if (contasResponse && contasResponse.ok) {
            contas =
                await contasResponse.json();
        }

        emprestimos.forEach(emprestimo => {
            const conta = contas.find(
                c => c.id === emprestimo.contaId
            );

            const data =
                emprestimo.dataSolicitacao
                    ? new Date(
                        emprestimo.dataSolicitacao
                    ).toLocaleDateString("pt-BR")
                    : "-";

            const linha =
                document.createElement("tr");

            linha.innerHTML = `
                <td>${emprestimo.id}</td>

                <td>
                    ${conta
                        ? conta.numero
                        : `Conta #${emprestimo.contaId}`}
                </td>

                <td>
                    R$ ${Number(
                        emprestimo.valor
                    ).toFixed(2)}
                </td>

                <td>
                    ${Number(
                        emprestimo.taxaJurosAnual
                    ).toFixed(2)}%
                </td>

                <td>
                    ${emprestimo.numeroParcelas}
                </td>

                <td>
                    R$ ${Number(
                        emprestimo.valorTotal
                    ).toFixed(2)}
                </td>

                <td>${data}</td>

                <td>${emprestimo.status}</td>

                <td>
                    <button
                        class="edit-button"
                        onclick="verParcelas(
                            ${emprestimo.id}
                        )"
                    >
                        Parcelas
                    </button>

                    <button
                        class="danger-button"
                        onclick="excluirEmprestimo(
                            ${emprestimo.id}
                        )"
                    >
                        Excluir
                    </button>
                </td>
            `;

            tabela.appendChild(linha);
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="9">
                    Erro ao carregar empréstimos.
                </td>
            </tr>
        `;
    }
}

function configurarFormularioEmprestimo() {
    const form =
        document.getElementById("emprestimoForm");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const mensagem =
            document.getElementById(
                "emprestimoMensagem"
            );

        const emprestimo = {
            contaId: Number(
                document.getElementById(
                    "contaEmprestimo"
                ).value
            ),

            valor: Number(
                document.getElementById(
                    "valorEmprestimo"
                ).value
            ),

            taxaJurosAnual: Number(
                document.getElementById(
                    "taxaJuros"
                ).value
            ),

            numeroParcelas: Number(
                document.getElementById(
                    "numeroParcelas"
                ).value
            )
        };

        try {
            const response = await apiFetch(
                "/Emprestimos",
                {
                    method: "POST",
                    body: JSON.stringify(emprestimo)
                }
            );

            if (!response || !response.ok) {
                const erro =
                    response
                        ? await response.text()
                        : "";

                console.error(erro);

                mensagem.textContent =
                    "Não foi possível criar o empréstimo.";

                return;
            }

            mensagem.textContent =
                "Empréstimo criado com sucesso.";

            form.reset();

            await carregarEmprestimos();

        } catch (error) {
            console.error(error);

            mensagem.textContent =
                "Erro ao criar empréstimo.";
        }
    });
}

async function verParcelas(emprestimoId) {
    const container =
        document.getElementById(
            "parcelasContainer"
        );

    const tabela =
        document.getElementById(
            "parcelasTabela"
        );

    container.style.display = "block";

    tabela.innerHTML = `
        <tr>
            <td colspan="5">
                Carregando parcelas...
            </td>
        </tr>
    `;

    try {
        const response =
            await apiFetch(
                `/Emprestimos/${emprestimoId}/parcelas`
            );

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">
                        Erro ao carregar parcelas.
                    </td>
                </tr>
            `;
            return;
        }

        const parcelas =
            await response.json();

        tabela.innerHTML = "";

        if (parcelas.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">
                        Nenhuma parcela encontrada.
                    </td>
                </tr>
            `;
            return;
        }

        parcelas.forEach(parcela => {
            const data =
                parcela.dataVencimento
                    ? new Date(
                        parcela.dataVencimento
                    ).toLocaleDateString("pt-BR")
                    : "-";

            const linha =
                document.createElement("tr");

            linha.innerHTML = `
                <td>${parcela.id}</td>

                <td>
                    ${parcela.numero}
                </td>

                <td>
                    R$ ${Number(
                        parcela.valor
                    ).toFixed(2)}
                </td>

                <td>${data}</td>

                <td>
                    ${parcela.status}
                </td>
            `;

            tabela.appendChild(linha);
        });

        container.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="5">
                    Erro ao carregar parcelas.
                </td>
            </tr>
        `;
    }
}

async function excluirEmprestimo(id) {
    if (!confirm(
        "Deseja realmente excluir este empréstimo?"
    )) {
        return;
    }

    try {
        const response =
            await apiFetch(
                `/Emprestimos/${id}`,
                {
                    method: "DELETE"
                }
            );

        if (!response || !response.ok) {
            alert(
                "Não foi possível excluir o empréstimo."
            );
            return;
        }

        document.getElementById(
            "parcelasContainer"
        ).style.display = "none";

        await carregarEmprestimos();

    } catch (error) {
        console.error(error);

        alert(
            "Erro ao excluir empréstimo."
        );
    }
}

async function mostrarCarteiras() {
    pageTitle.textContent = "Carteiras";
    pageSubtitle.textContent = "Gerenciamento de carteiras";

    appContent.innerHTML = `
        <div class="form-card">
            <h3>Nova Carteira</h3>

            <form id="carteiraForm">
                <div class="form-grid">
                    <div>
                        <label for="numeroCarteira">Número</label>
                        <input
                            type="number"
                            id="numeroCarteira"
                            required
                        >
                    </div>

                    <div>
                        <label for="nomeCarteira">Nome</label>
                        <input
                            type="text"
                            id="nomeCarteira"
                            required
                        >
                    </div>

                    <div>
                        <label for="apetiteCarteira">Apetite</label>
                        <input
                            type="number"
                            id="apetiteCarteira"
                            step="0.01"
                            min="0"
                            required
                        >
                    </div>
                </div>

                <button
                    type="submit"
                    class="primary-button"
                >
                    Cadastrar
                </button>
            </form>

            <p id="carteiraMensagem"></p>
        </div>

        <div class="table-container">
            <h3>Carteiras cadastradas</h3>

            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Número</th>
                        <th>Nome</th>
                        <th>Apetite</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="carteirasTabela">
                    <tr>
                        <td colspan="5">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    configurarFormularioCarteira();
    await carregarCarteiras();
}

async function carregarCarteiras() {
    const tabela =
        document.getElementById("carteirasTabela");

    try {
        const response =
            await apiFetch("/Carteiras");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">
                        Erro ao carregar carteiras.
                    </td>
                </tr>
            `;
            return;
        }

        const carteiras =
            await response.json();

        tabela.innerHTML = "";

        if (carteiras.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">
                        Nenhuma carteira cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        carteiras.forEach(carteira => {
            const linha =
                document.createElement("tr");

            linha.innerHTML = `
                <td>${carteira.id}</td>
                <td>${carteira.numero}</td>
                <td>${carteira.nome}</td>
                <td>${formatarMoeda(carteira.apetite)}</td>

                <td>
                    <button
                        class="danger-button"
                        onclick="excluirCarteira(${carteira.id})"
                    >
                        Excluir
                    </button>
                </td>
            `;

            tabela.appendChild(linha);
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="5">
                    Erro ao carregar carteiras.
                </td>
            </tr>
        `;
    }
}

function configurarFormularioCarteira() {
    const form =
        document.getElementById("carteiraForm");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const mensagem =
            document.getElementById(
                "carteiraMensagem"
            );

        const carteira = {
            numero: Number(
                document.getElementById(
                    "numeroCarteira"
                ).value
            ),

            nome:
                document.getElementById(
                    "nomeCarteira"
                ).value,

            apetite: Number(
                document.getElementById(
                    "apetiteCarteira"
                ).value
            )
        };

        try {
            const response =
                await apiFetch(
                    "/Carteiras",
                    {
                        method: "POST",
                        body: JSON.stringify(carteira)
                    }
                );

            if (!response || !response.ok) {
                mensagem.textContent =
                    "Não foi possível criar a carteira.";

                return;
            }

            mensagem.textContent =
                "Carteira criada com sucesso.";

            form.reset();

            await carregarCarteiras();

        } catch (error) {
            console.error(error);

            mensagem.textContent =
                "Erro ao criar carteira.";
        }
    });
}

async function excluirCarteira(id) {
    if (!confirm(
        "Deseja realmente excluir esta carteira?"
    )) {
        return;
    }

    try {
        const response =
            await apiFetch(
                `/Carteiras/${id}`,
                {
                    method: "DELETE"
                }
            );

        if (!response || !response.ok) {
            alert(
                "Não foi possível excluir a carteira."
            );
            return;
        }

        await carregarCarteiras();

    } catch (error) {
        console.error(error);

        alert(
            "Erro ao excluir carteira."
        );
    }
}

async function mostrarTiposMovimentacao() {
    pageTitle.textContent = "Tipos de Movimentação";
    pageSubtitle.textContent =
        "Gerenciamento dos tipos de movimentação";

    appContent.innerHTML = `
        <div class="form-card">
            <h3>Novo Tipo de Movimentação</h3>

            <form id="tipoForm">
                <div class="form-grid">
                    <div>
                        <label for="nomeTipo">
                            Nome
                        </label>

                        <input
                            type="text"
                            id="nomeTipo"
                            required
                        >
                    </div>
                </div>

                <button
                    type="submit"
                    class="primary-button"
                >
                    Cadastrar
                </button>
            </form>

            <p id="tipoMensagem"></p>
        </div>

        <div class="table-container">
            <h3>Tipos cadastrados</h3>

            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody id="tiposTabela">
                    <tr>
                        <td colspan="3">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    configurarFormularioTipo();
    await carregarTipos();
}

async function carregarTipos() {
    const select = document.getElementById("tipoMovimentacao");

    if (!select) return;

    try {
        const response = await apiFetch("/TipoMovimentacoes");

        if (!response || !response.ok) {
            throw new Error(`Erro HTTP: ${response?.status}`);
        }

        const tipos = await response.json();

        select.innerHTML = `
            <option value="">Selecione o tipo</option>
        `;

        tipos.forEach(tipo => {
            const option = document.createElement("option");

            option.value = tipo.id;
            option.textContent = tipo.nome;

            select.appendChild(option);
        });

    } catch (error) {
        console.error("Erro ao carregar tipos:", error);

        select.innerHTML = `
            <option value="">Erro ao carregar tipos</option>
        `;
    }
}

function configurarFormularioTipo() {
    const form =
        document.getElementById("tipoForm");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const mensagem =
            document.getElementById(
                "tipoMensagem"
            );

        const tipo = {
            nome:
                document.getElementById(
                    "nomeTipo"
                ).value
        };

        try {
            const response =
                await apiFetch(
                    "/TipoMovimentacoes",
                    {
                        method: "POST",
                        body: JSON.stringify(tipo)
                    }
                );

            if (!response || !response.ok) {
                mensagem.textContent =
                    "Não foi possível criar o tipo.";

                return;
            }

            mensagem.textContent =
                "Tipo criado com sucesso.";

            form.reset();

            await carregarTipos();

        } catch (error) {
            console.error(error);

            mensagem.textContent =
                "Erro ao criar tipo.";
        }
    });
}

async function excluirTipo(id) {
    if (!confirm(
        "Deseja realmente excluir este tipo?"
    )) {
        return;
    }

    try {
        const response =
            await apiFetch(
                `/TipoMovimentacoes/${id}`,
                {
                    method: "DELETE"
                }
            );

        if (!response || !response.ok) {
            alert(
                "Não foi possível excluir o tipo."
            );
            return;
        }

        await carregarTipos();

    } catch (error) {
        console.error(error);

        alert(
            "Erro ao excluir tipo."
        );
    }
}

async function mostrarParcelas() {
    pageTitle.textContent = "Parcelas";
    pageSubtitle.textContent =
        "Visualização das parcelas dos empréstimos";

    appContent.innerHTML = `
        <div class="table-container">
            <h3>Parcelas</h3>

            <br>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Empréstimo</th>
                        <th>Número</th>
                        <th>Valor</th>
                        <th>Vencimento</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody id="parcelasTabelaGeral">
                    <tr>
                        <td colspan="6">
                            Carregando...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    await carregarParcelas();
}

async function carregarParcelas() {
    const tabela =
        document.getElementById(
            "parcelasTabelaGeral"
        );

    try {
        const response =
            await apiFetch("/Parcelas");

        if (!response || !response.ok) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="6">
                        Erro ao carregar parcelas.
                    </td>
                </tr>
            `;
            return;
        }

        const parcelas =
            await response.json();

        tabela.innerHTML = "";

        if (parcelas.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="6">
                        Nenhuma parcela cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        parcelas.forEach(parcela => {
            const linha =
                document.createElement("tr");

            linha.innerHTML = `
                <td>${parcela.id}</td>
                <td>${parcela.emprestimoId}</td>
                <td>${parcela.numero}</td>
                <td>${formatarMoeda(parcela.valor)}</td>
                <td>${formatarData(parcela.dataVencimento)}</td>
                <td>${parcela.status}</td>
            `;

            tabela.appendChild(linha);
        });

    } catch (error) {
        console.error(error);

        tabela.innerHTML = `
            <tr>
                <td colspan="6">
                    Erro ao carregar parcelas.
                </td>
            </tr>
        `;
    }
}

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "login.html";
    });
}