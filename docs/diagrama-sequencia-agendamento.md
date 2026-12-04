# Diagrama de sequência — agendamento de férias

O diagrama representa o fluxo implementado em `src/main.ts` e nos casos de uso
de `src/app/use-cases`. O domínio contém as regras em `src/domain`; as portas
definem os contratos usados pela aplicação e os adaptadores concretos estão em
`src/infrastructure`.

```mermaid
sequenceDiagram
    actor Main as src/main.ts
    participant Registrar as RegistrarSolicitacaoFerias
    participant Aprovar as AprovarSolicitacaoFerias
    participant PortaRepo as Repositorio (interface)
    participant Repo as RepositorioEmMemoria
    participant Solicitacao as SolicitacaoFerias
    participant Tipo as Tipo concreto
    participant Funcionario
    participant PortaNotificador as Notificador (interface)
    participant Notificador as NotificadorConsole

    Main->>Registrar: executar(solicitação)
    Registrar->>PortaRepo: salvar(solicitação)
    PortaRepo->>Repo: salvar(solicitação)
    Registrar->>PortaNotificador: enviar(confirmação)
    PortaNotificador->>Notificador: enviar(...)

    Main->>Aprovar: executar(id)
    Aprovar->>PortaRepo: buscarPorId(id)
    PortaRepo->>Repo: buscarPorId(id)
    Repo-->>Aprovar: solicitação
    Aprovar->>Solicitacao: aprovar()
    Solicitacao->>Tipo: validarRegrasEspecificas()
    alt Regra específica inválida
        Tipo-->>Aprovar: erro de validação
    else Regra específica válida
        Tipo-->>Solicitacao: validação concluída
        Solicitacao->>Funcionario: reservarDiasFerias(dias)
        alt Saldo insuficiente
            Funcionario-->>Aprovar: erro de saldo
        else Saldo suficiente
            Funcionario->>Funcionario: descontar saldo privado
            Solicitacao->>Solicitacao: atualizar status
            Aprovar->>PortaRepo: salvar(solicitação aprovada)
            Aprovar->>PortaNotificador: enviar(confirmação)
            Aprovar-->>Main: solicitação aprovada
        end
    end
```

## Conceitos de POO no fluxo

- **Encapsulamento:** `Funcionario` mantém o saldo privado e o altera por
  `reservarDiasFerias`, que valida a quantidade e o saldo disponível.
- **Herança:** `FeriasProgramadas` e `FeriasEmergenciais` estendem
  `SolicitacaoFerias` e reaproveitam seu fluxo de aprovação.
- **Abstração:** `SolicitacaoFerias` define os dados e passos comuns, deixando
  `validarRegrasEspecificas` para cada tipo concreto implementar.
- **Polimorfismo:** o processador opera sobre uma lista de
  `SolicitacaoFerias`; a chamada a `validarRegrasEspecificas` executa a regra
  apropriada ao tipo concreto de cada solicitação.
- **Interfaces e generics:** os casos de uso dependem das portas
  `Repositorio<T>` e `Notificador`, sem conhecer os adaptadores concretos.
- **Arquitetura:** `domain` guarda regras, `app` coordena os casos de uso e
  `infrastructure` implementa detalhes externos. As dependências apontam para
  contratos, permitindo trocar os adaptadores sem reescrever as regras.
