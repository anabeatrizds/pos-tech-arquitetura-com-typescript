// PORTA da aplicação: define o contrato de notificação sem acoplar
// os casos de uso a console, e-mail ou qualquer outro meio de envio.
export interface Notificador {
  enviar(destinatario: string, mensagem: string): void;
}
