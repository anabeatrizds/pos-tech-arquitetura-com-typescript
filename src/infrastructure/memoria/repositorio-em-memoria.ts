import type { Repositorio } from "../../app/ports/repositorio.js";

// INFRASTRUCTURE (infraestrutura): adaptador concreto para a porta Repositorio.
// É simples e volátil: os dados existem apenas enquanto o processo está rodando.
// O GENERIC permite reutilizar a implementação com qualquer tipo que tenha id.
export class RepositorioEmMemoria<T extends { id: number }> implements Repositorio<T> {
  private readonly itens = new Map<number, T>();

  salvar(item: T): void {
    this.itens.set(item.id, item);
  }

  buscarPorId(id: number): T | undefined {
    return this.itens.get(id);
  }

  listar(): T[] {
    return [...this.itens.values()];
  }
}
