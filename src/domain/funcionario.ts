// DOMAIN (domínio): representa um conceito e uma regra central do negócio.
// Esta classe protege o saldo e só permite alterá-lo através de uma operação validada.
export class Funcionario {
  // private impede outras classes de modificar o saldo sem passar pelas regras.
  private saldoDiasDisponiveis: number;

  constructor(
    public readonly nome: string,
    saldoInicial: number,
  ) {
    if (!Number.isInteger(saldoInicial) || saldoInicial < 0) {
      throw new Error("O saldo inicial deve ser um número inteiro não negativo.");
    }

    this.saldoDiasDisponiveis = saldoInicial;
  }

  get saldoDeFerias(): number {
    return this.saldoDiasDisponiveis;
  }

  // O método é a única porta para consumir dias: valida antes de mudar o estado.
  reservarDiasFerias(dias: number): void {
    if (!Number.isInteger(dias) || dias <= 0) {
      throw new Error("A quantidade de dias deve ser um inteiro positivo.");
    }

    if (dias > this.saldoDiasDisponiveis) {
      throw new Error(
        `${this.nome} tem apenas ${this.saldoDiasDisponiveis} dia(s) de férias disponíveis.`,
      );
    }

    this.saldoDiasDisponiveis -= dias;
  }
}
