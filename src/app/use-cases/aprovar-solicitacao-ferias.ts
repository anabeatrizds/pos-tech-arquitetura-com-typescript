import type { SolicitacaoFerias } from "../../domain/solicitacao-ferias.js";
import type { Notificador } from "../ports/notificador.js";
import type { Repositorio } from "../ports/repositorio.js";

// APP: coordena a busca e a aprovação, enquanto a regra de aprovação
// (incluindo saldo e validação por tipo) fica no objeto de domínio.
export class AprovarSolicitacaoFerias {
  constructor(
    private readonly repositorio: Repositorio<SolicitacaoFerias>,
    private readonly notificador: Notificador,
  ) {}

  executar(id: number): SolicitacaoFerias {
    // A aplicação busca a entidade pela porta; ela não conhece o armazenamento real.
    const solicitacao = this.repositorio.buscarPorId(id);

    if (!solicitacao) {
      throw new Error(`Solicitação ${id} não encontrada.`);
    }

    // POLIMORFISMO: aprovar chama a validação adequada à classe concreta.
    solicitacao.aprovar();
    this.repositorio.salvar(solicitacao);
    this.notificador.enviar(
      solicitacao.funcionario.nome,
      `Sua solicitação de férias #${solicitacao.id} foi aprovada.`,
    );

    return solicitacao;
  }
}
