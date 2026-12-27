import Id from "../shared/Id";
import EventoDominio from "./EventoDominio";
export default class PedidoConfirmado implements EventoDominio {
  readonly tipo = "PedidoConfirmado";
  readonly pedidoId: Id;
  readonly dataOcorrencia: Date;
  constructor(pedidoId: Id) {
    this.pedidoId = pedidoId;
    this.dataOcorrencia = new Date();
  }
}
