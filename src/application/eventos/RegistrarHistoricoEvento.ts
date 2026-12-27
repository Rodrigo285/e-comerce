import EventoDominio from "../../core/eventos/EventoDominio";
import ManipuladorEvento from "./ManipuladorEvento";

export default class RegistrarHistoricoEvento implements ManipuladorEvento {
  tratar(evento: EventoDominio): void {
    console.log("Evento recebido", evento);
  }
}
