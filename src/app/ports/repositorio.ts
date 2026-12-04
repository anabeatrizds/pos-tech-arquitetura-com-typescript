// PORTA da aplicação: descreve o que um repositório precisa fazer,
// sem escolher se os dados serão guardados em memória, arquivo ou banco.
// GENERIC T mantém os métodos tipados para a entidade que será persistida.
export interface Repositorio<T extends { id: number }> {
  salvar(item: T): void;
  buscarPorId(id: number): T | undefined;
  listar(): T[];
}
