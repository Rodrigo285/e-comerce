import Pedido from "../../core/pedido/Pedido";
import DistribuidorEventos from "./DistribuidorEventos";

export default class ProcessadorEventos {
  private readonly _distribuidor: DistribuidorEventos;

  constructor(distribuidor: DistribuidorEventos) {
    this._distribuidor = distribuidor;
  }

  processarEventos(pedido: Pedido) {
    const listaEventos = pedido.obterEventosDominio();
    for (const evento of listaEventos) {
      try {
        this._distribuidor.distribuir(evento.tipo, evento);
        pedido.removerEvento(evento);
      } catch (erro) {
        console.error("Falha ao processar evento:", erro);
      }
    }
  }
}
