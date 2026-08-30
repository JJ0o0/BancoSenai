CREATE DATABASE BancoSenai;
GO

USE BancoSenai;
GO

CREATE TABLE Agencia (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Numero INT NOT NULL UNIQUE,
    Cidade VARCHAR(100) NOT NULL,
    UF CHAR(2) NOT NULL
);
GO

CREATE TABLE Carteira (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Numero INT NOT NULL UNIQUE,
    Nome VARCHAR(100) NOT NULL,
    Apetite DECIMAL(18,2) NOT NULL DEFAULT 1000000.00
);
GO

CREATE TABLE Cliente (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(150) NOT NULL,
    CPF VARCHAR(11) NOT NULL UNIQUE,
    AgenciaId INT NOT NULL,
    Saldo DECIMAL(18,2) NOT NULL DEFAULT 0.00,

    CONSTRAINT FK_Cliente_Agencia
        FOREIGN KEY (AgenciaId)
        REFERENCES Agencia(Id)
);
GO

CREATE TABLE Conta (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ClienteId INT NOT NULL,
    Numero VARCHAR(20) NOT NULL UNIQUE,
    Saldo DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    Status VARCHAR(20) NOT NULL DEFAULT 'Em Analise',
    ChavePix VARCHAR(150) NULL UNIQUE,

    CONSTRAINT FK_Conta_Cliente
        FOREIGN KEY (ClienteId)
        REFERENCES Cliente(Id)
);
GO

CREATE TABLE TipoMovimentacao (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(50) NOT NULL UNIQUE
);
GO

CREATE TABLE Movimentacao (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ContaId INT NOT NULL,
    TipoMovimentacaoId INT NOT NULL,
    Valor DECIMAL(18,2) NOT NULL,
    Data DATETIME2 NOT NULL DEFAULT GETDATE(),
    Descricao VARCHAR(255) NULL,

    CONSTRAINT FK_Movimentacao_Conta
        FOREIGN KEY (ContaId)
        REFERENCES Conta(Id),

    CONSTRAINT FK_Movimentacao_Tipo
        FOREIGN KEY (TipoMovimentacaoId)
        REFERENCES TipoMovimentacao(Id)
);
GO

CREATE TABLE Emprestimo (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ContaId INT NOT NULL,
    Valor DECIMAL(18,2) NOT NULL,
    TaxaJurosAnual DECIMAL(8,4) NOT NULL,
    NumeroParcelas INT NOT NULL,
    ValorTotal DECIMAL(18,2) NOT NULL,
    DataSolicitacao DATETIME2 NOT NULL DEFAULT GETDATE(),
    Status VARCHAR(20) NOT NULL DEFAULT 'Solicitado',

    CONSTRAINT FK_Emprestimo_Conta
        FOREIGN KEY (ContaId)
        REFERENCES Conta(Id)
);
GO

CREATE TABLE Parcela (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmprestimoId INT NOT NULL,
    Numero INT NOT NULL,
    Valor DECIMAL(18,2) NOT NULL,
    DataVencimento DATE NOT NULL,
    Status VARCHAR(20) NOT NULL DEFAULT 'Pendente',

    CONSTRAINT FK_Parcela_Emprestimo
        FOREIGN KEY (EmprestimoId)
        REFERENCES Emprestimo(Id)
);
GO

CREATE TABLE Usuario (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(150) NOT NULL,
    Login VARCHAR(100) NOT NULL UNIQUE,
    SenhaHash VARCHAR(255) NOT NULL
);
GO

INSERT INTO TipoMovimentacao (Nome)
VALUES
    ('PIX'),
    ('Deposito'),
    ('Saque'),
    ('Transferencia'),
    ('Pagamento');
GO

INSERT INTO Carteira (Numero, Nome, Apetite)
VALUES
    (1, 'Agro', 1000000.00),
    (2, 'Varejo', 1000000.00),
    (3, 'Atacado', 1000000.00);
GO