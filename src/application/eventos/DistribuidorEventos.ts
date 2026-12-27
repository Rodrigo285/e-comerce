import EventoDominio from "../../core/eventos/EventoDominio";
import ManipuladorEvento from "./ManipuladorEvento";

export default class DistribuidorEventos {
  private readonly _manipuladores: Map<string, ManipuladorEvento[]> = new Map();

  inscrever(tipoEvento: string, manipulador: ManipuladorEvento): void {
    if (!this._manipuladores.has(tipoEvento)) {
      this._manipuladores.set(tipoEvento, []);
    }
    const lista = this._manipuladores.get(tipoEvento);
    if (lista) {
      lista.push(manipulador);
    }
  }

  distribuir(tipoEvento: string, evento: EventoDominio): void {
    const lista = this._manipuladores.get(tipoEvento);
    if (lista) {
      for (const manipulador of lista) {
        manipulador.tratar(evento);
      }
    }
  }
}
