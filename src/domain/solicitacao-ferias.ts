import type { Funcionario } from "./funcionario.js";

export type StatusSolicitacao = "pendente" | "aprovada";

// DOMAIN: a classe base concentra dados e comportamento compartilhados.
// abstract impede criar uma solicitação genérica sem uma regra de férias concreta.
export abstract class SolicitacaoFerias {
  private statusAtual: StatusSolicitacao = "pendente";
  private readonly dataInicioValue: Date;

  protected constructor(
    public readonly id: number,
    public readonly funcionario: Funcionario,
    dataInicio: Date,
    public readonly dias: number,
  ) {
    // As invariantes são verificadas na criação para o objeto nunca nascer inválido.
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("O identificador deve ser um inteiro positivo.");
    }

    if (Number.isNaN(dataInicio.getTime())) {
      throw new Error("A data de início informada é inválida.");
    }

    if (!Number.isInteger(dias) || dias <= 0 || dias > 30) {
      throw new Error("A solicitação deve ter entre 1 e 30 dias.");
    }

    this.dataInicioValue = new Date(dataInicio);
  }

  get dataInicio(): Date {
    // Entregar uma cópia evita que código externo altere a data guardada internamente.
    return new Date(this.dataInicioValue);
  }

  get status(): StatusSolicitacao {
    return this.statusAtual;
  }

  // ABSTRAÇÃO: subclasses precisam fornecer sua identificação e sua regra particular.
  abstract get tipo(): string;
  protected abstract validarRegrasEspecificas(): void;

  // Este fluxo é comum aos tipos: validar, reservar saldo e então mudar o estado.
  aprovar(): void {
    if (this.statusAtual !== "pendente") {
      throw new Error(`A solicitação ${this.id} já foi processada.`);
    }

    this.validarRegrasEspecificas();
    this.funcionario.reservarDiasFerias(this.dias);
    this.statusAtual = "aprovada";
  }

  resumo(): string {
    return `${this.tipo} #${this.id} — ${this.funcionario.nome}, ` +
      `${this.dias} dia(s) a partir de ${this.dataInicio.toLocaleDateString("pt-BR")}`;
  }
}

// HERANÇA: reutiliza as regras comuns e especializa a validação de antecedência.
export class FeriasProgramadas extends SolicitacaoFerias {
  constructor(
    id: number,
    funcionario: Funcionario,
    dataInicio: Date,
    dias: number,
  ) {
    super(id, funcionario, dataInicio, dias);
  }

  get tipo(): string {
    return "Férias programadas";
  }

  protected validarRegrasEspecificas(): void {
    const diasDeAntecedencia = diferencaEmDias(new Date(), this.dataInicio);

    if (diasDeAntecedencia < 30) {
      throw new Error("Férias programadas precisam ser solicitadas com 30 dias de antecedência.");
    }
  }
}

// HERANÇA: reutiliza o fluxo comum, mas exige uma justificativa para a exceção.
export class FeriasEmergenciais extends SolicitacaoFerias {
  constructor(
    id: number,
    funcionario: Funcionario,
    dataInicio: Date,
    dias: number,
    private readonly justificativa: string,
  ) {
    super(id, funcionario, dataInicio, dias);
  }

  get tipo(): string {
    return "Férias emergenciais";
  }

  protected validarRegrasEspecificas(): void {
    if (this.justificativa.trim().length < 20) {
      throw new Error("A justificativa precisa ter pelo menos 20 caracteres.");
    }
  }
}

function diferencaEmDias(de: Date, ate: Date): number {
  const inicio = Date.UTC(de.getFullYear(), de.getMonth(), de.getDate());
  const fim = Date.UTC(ate.getFullYear(), ate.getMonth(), ate.getDate());
  return Math.floor((fim - inicio) / (1000 * 60 * 60 * 24));
}
