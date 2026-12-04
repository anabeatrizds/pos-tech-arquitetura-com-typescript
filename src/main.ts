import { AprovarSolicitacaoFerias } from "./app/use-cases/aprovar-solicitacao-ferias.js";
import { RegistrarSolicitacaoFerias } from "./app/use-cases/registrar-solicitacao-ferias.js";
import { Funcionario } from "./domain/funcionario.js";
import {
  FeriasEmergenciais,
  FeriasProgramadas,
} from "./domain/solicitacao-ferias.js";
import { NotificadorConsole } from "./infrastructure/notificacoes/notificador-console.js";
import { RepositorioEmMemoria } from "./infrastructure/memoria/repositorio-em-memoria.js";

// Ponto de entrada/composição: instancia adaptadores e injeta suas interfaces
// nos casos de uso. As regras de negócio não precisam conhecer este arquivo.
function dataDaquiA(dias: number): Date {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data;
}

const funcionaria = new Funcionario("Ana", 15);
const repositorio = new RepositorioEmMemoria<
  FeriasProgramadas | FeriasEmergenciais
>();
const notificador = new NotificadorConsole();
// Injeção de dependência: os casos de uso recebem implementações das portas
// Repositorio e Notificador pelo construtor.
const registrar = new RegistrarSolicitacaoFerias(repositorio, notificador);
const aprovar = new AprovarSolicitacaoFerias(repositorio, notificador);

const solicitacoes = [
  new FeriasProgramadas(1, funcionaria, dataDaquiA(45), 10),
  new FeriasEmergenciais(
    2,
    funcionaria,
    dataDaquiA(3),
    5,
    "Necessidade familiar urgente",
  ),
  new FeriasProgramadas(3, funcionaria, dataDaquiA(60), 5),
];

for (const solicitacao of solicitacoes) {
  registrar.executar(solicitacao);
}

for (const solicitacao of repositorio.listar()) {
  try {
    // Ambos os tipos são tratados pela abstração comum SolicitacaoFerias.
    const aprovada = aprovar.executar(solicitacao.id);
    console.log(`APROVADA: ${aprovada.resumo()}`);
  } catch (erro: unknown) {
    const mensagem = erro instanceof Error ? erro.message : "Erro desconhecido.";
    console.log(`NÃO APROVADA: ${solicitacao.resumo()} — ${mensagem}`);
  }
}

console.log(`Saldo final de ${funcionaria.nome}: ${funcionaria.saldoDeFerias} dia(s).`);
