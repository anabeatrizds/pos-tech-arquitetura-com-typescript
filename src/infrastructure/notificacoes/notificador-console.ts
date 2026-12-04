import type { Notificador } from "../../app/ports/notificador.js";

// Adaptador de infraestrutura que cumpre a porta Notificador usando o console.
// Pode ser substituído por e-mail sem mudar os casos de uso.
export class NotificadorConsole implements Notificador {
  enviar(destinatario: string, mensagem: string): void {
    console.log(`Notificação para ${destinatario}: ${mensagem}`);
  }
}
