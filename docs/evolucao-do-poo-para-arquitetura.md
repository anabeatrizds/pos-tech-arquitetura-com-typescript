# Evolução: dos fundamentos de POO à arquitetura em camadas

Este documento explica a evolução do exemplo de férias: de um código didático
voltado aos fundamentos de Programação Orientada a Objetos (POO) para uma
organização inicial em domínio, casos de uso, portas e infraestrutura.

> **Sobre a comparação:** o código inicial e seu histórico não estão disponíveis
> neste repositório. Por isso, a etapa inicial é descrita conforme o objetivo
> informado — demonstrar os fundamentos de POO — e não como uma comparação
> linha a linha. A etapa atual, por outro lado, é descrita a partir dos arquivos
> existentes.

## 1. Ponto de partida: aprender POO

Na primeira etapa, o objetivo principal era representar conceitos do problema
com objetos e observar como eles colaboram. Em um exemplo de férias, esses
conceitos podem ser `Funcionario` e `SolicitacaoFerias`.

Os fundamentos trabalhados continuam presentes:

- **Encapsulamento:** o estado interno é protegido e alterado por métodos que
  aplicam validações. Em [funcionario.ts](../src/domain/funcionario.ts), o saldo
  é privado e só é consumido por `reservarDiasFerias`.
- **Abstração:** uma classe base representa o que diferentes solicitações têm
  em comum e deixa os detalhes específicos para os tipos concretos.
- **Herança:** `FeriasProgramadas` e `FeriasEmergenciais` estendem
  `SolicitacaoFerias` e especializam suas regras.
- **Polimorfismo:** o fluxo de aprovação trabalha com a abstração
  `SolicitacaoFerias`; cada subtipo fornece sua própria validação.

Esses conceitos não foram substituídos pela arquitetura. A arquitetura
organiza melhor onde cada responsabilidade fica e como os objetos colaboram.

## 2. O que mudou: separar responsabilidades

Em vez de concentrar criação de objetos, regras, coordenação e detalhes técnicos
em um único lugar, o projeto agora divide o código por responsabilidade:

| Parte | Responsabilidade | Exemplo no projeto |
|---|---|---|
| `domain` | Modelar conceitos do negócio, estado e regras que precisam ser verdadeiras. | [funcionario.ts](../src/domain/funcionario.ts) e [solicitacao-ferias.ts](../src/domain/solicitacao-ferias.ts) |
| `app/use-cases` | Coordenar ações completas que o sistema oferece. | [registrar-solicitacao-ferias.ts](../src/app/use-cases/registrar-solicitacao-ferias.ts) e [aprovar-solicitacao-ferias.ts](../src/app/use-cases/aprovar-solicitacao-ferias.ts) |
| `app/ports` | Definir contratos de que os casos de uso precisam, sem escolher a tecnologia concreta. | [repositorio.ts](../src/app/ports/repositorio.ts) e [notificador.ts](../src/app/ports/notificador.ts) |
| `infrastructure` | Implementar esses contratos com mecanismos concretos. | [repositorio-em-memoria.ts](../src/infrastructure/memoria/repositorio-em-memoria.ts) e [notificador-console.ts](../src/infrastructure/notificacoes/notificador-console.ts) |
| Ponto de entrada | Montar as implementações e iniciar o fluxo da aplicação. | [main.ts](../src/main.ts) |

### Domínio: regras e estado do negócio

O domínio não é apenas um conjunto de tipos de dados: ele protege as regras
essenciais do problema.

- `Funcionario` valida o saldo inicial e impede reservar uma quantidade
  inválida ou maior que o saldo disponível.
- `SolicitacaoFerias` valida identificador, data e quantidade de dias; também
  controla os estados `pendente` e `aprovada`.
- Ao aprovar, a solicitação valida as regras específicas do tipo, reserva os
  dias do funcionário e só então passa ao estado aprovado.
- `FeriasProgramadas` exige antecedência mínima de 30 dias.
- `FeriasEmergenciais` exige uma justificativa com pelo menos 20 caracteres.

Assim, a validade do negócio não depende de o caso de uso ou o ponto de entrada
lembrar de repetir todas essas verificações.

### Casos de uso: ações da aplicação

Um caso de uso representa uma ação reconhecível pelo usuário ou por outro
sistema. Neste exemplo:

- `RegistrarSolicitacaoFerias` salva a solicitação e pede uma notificação de
  registro.
- `AprovarSolicitacaoFerias` busca a solicitação, solicita sua aprovação ao
  domínio, salva o novo estado e pede uma notificação.

O caso de uso coordena a sequência, mas não implementa as regras de saldo,
antecedência ou justificativa: essas regras continuam no domínio.

### Portas e adaptadores: depender de contratos

Os casos de uso recebem as interfaces `Repositorio<T>` e `Notificador`, em vez
de instanciar diretamente um banco de dados ou um serviço de e-mail.
`RepositorioEmMemoria` e `NotificadorConsole` são adaptadores que implementam
esses contratos.

Isso aplica a **inversão de dependência** em uma forma simples: a aplicação
conhece os contratos de que precisa; a infraestrutura fornece implementações
concretas. Por consequência, é possível substituir o armazenamento em memória
ou o envio pelo console sem reescrever as regras de domínio ou o fluxo do caso
de uso.

Em [main.ts](../src/main.ts), o ponto de entrada instancia os adaptadores e os
injeta nos casos de uso pelo construtor. Essa montagem é a **composição** das
partes da aplicação e também exemplifica **injeção de dependência**.

## 3. Fluxo completo no exemplo atual

1. O ponto de entrada cria um funcionário, os tipos de solicitação, o
   repositório em memória e o notificador de console.
2. `RegistrarSolicitacaoFerias` recebe cada solicitação, salva-a pela porta do
   repositório e solicita uma notificação.
3. `AprovarSolicitacaoFerias` busca cada solicitação pela mesma porta.
4. A solicitação executa suas regras comuns e delega a regra particular ao
   subtipo concreto.
5. Se as regras forem válidas, o funcionário reserva os dias, a solicitação
   muda de estado, o caso de uso salva o resultado e solicita uma notificação.
6. Se ocorrer um erro — por exemplo, antecedência insuficiente ou saldo
   insuficiente — a aprovação falha e o ponto de entrada apresenta a mensagem.

O [diagrama de sequência](./diagrama-sequencia-agendamento.md) ilustra as
colaborações entre essas partes.

## 4. Antes e agora

| Aspecto | Etapa didática de POO | Organização atual |
|---|---|---|
| Foco | Aprender classes, objetos, estado e colaboração. | Além da POO, definir limites e responsabilidades entre as partes. |
| Regras | Exercitar comportamento nos objetos. | Permanecem nos objetos de domínio, com invariantes protegidas. |
| Fluxo da aplicação | Pode ficar junto da demonstração e da criação de objetos. | Fica explícito em classes de casos de uso. |
| Dependências técnicas | Podem ser usadas diretamente no fluxo principal. | São representadas por portas e fornecidas por adaptadores. |
| Troca de tecnologia | Pode exigir alterações no fluxo e nas regras. | O adaptador pode ser substituído mantendo os contratos, desde que cumpra o comportamento esperado. |
| Entrada do programa | Demonstração e lógica podem estar misturadas. | O ponto de entrada compõe dependências e executa o cenário. |

## 5. Benefícios e limites desta etapa

### Benefícios

- As regras centrais podem ser encontradas e entendidas sem percorrer detalhes
  de armazenamento ou notificação.
- Os casos de uso deixam explícitas as ações e a ordem de colaboração.
- Os contratos reduzem o acoplamento com mecanismos concretos.
- As regras de domínio continuam protegidas mesmo quando a aplicação muda.
- A estrutura cria pontos naturais para testes isolados: domínio, casos de uso e
  adaptadores podem ser verificados em separado.

### Limites atuais

Esta é uma arquitetura inicial para aprendizado, não um sistema de produção:

- O repositório guarda dados apenas em memória; eles desaparecem quando o
  processo termina.
- O notificador apenas escreve no console.
- Os casos de uso são síncronos e não há interface HTTP, banco de dados,
  autenticação ou configuração externa neste exemplo.
- A documentação e as interfaces ajudam a organizar dependências, mas não
  substituem testes automatizados.
- A substituição de um adaptador exige preservar o contrato e as expectativas
  do domínio; a interface sozinha não garante equivalência de comportamento.

## 6. Resumo

A mudança principal não foi “parar de usar POO”. Foi passar de um exemplo cujo
foco era demonstrar objetos e seus fundamentos para uma aplicação que também
separa **regras de negócio** (`domain`), **coordenação de ações**
(`use-cases`), **contratos** (`ports`) e **detalhes técnicos**
(`infrastructure`). A POO continua sendo a ferramenta usada para modelar e
compor essas partes.
