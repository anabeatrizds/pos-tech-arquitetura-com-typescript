import type { SolicitacaoFerias } from "../../domain/solicitacao-ferias.js";
import type { Notificador } from "../ports/notificador.js";
import type { Repositorio } from "../ports/repositorio.js";

// APP (aplicação): um caso de uso coordena uma ação do sistema.
// Ele depende de contratos (portas), não das implementações externas.
export class RegistrarSolicitacaoFerias {
  constructor(
    private readonly repositorio: Repositorio<SolicitacaoFerias>,
    private readonly notificador: Notificador,
  ) {}

  executar(solicitacao: SolicitacaoFerias): void {
    // Primeiro persiste; depois avisa. As regras e estado da solicitação
    // continuam pertencendo ao domínio.
    this.repositorio.salvar(solicitacao);
    this.notificador.enviar(
      solicitacao.funcionario.nome,
      `Sua solicitação de ${solicitacao.dias} dia(s) foi registrada.`,
    );
  }
}
