import EventoDominio from "../../core/eventos/EventoDominio";

export default interface ManipuladorEvento {
  tratar(evento: EventoDominio): void;
}
