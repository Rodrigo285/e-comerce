import Cliente from "../cliente/Cliente";
import { EntidadeProps } from "../shared/Entidade";
import Entidade from "../shared/Entidade";
import ItemPedido from "../item-pedido/ItemPedido";
import { StatusPedido } from "./StatusPedido";
import Erros from "../../constants/Erros";

export interface PedidoProps extends EntidadeProps {
  cliente: Cliente;
}

export default class Pedido extends Entidade<Pedido, PedidoProps> {
  readonly itens: ItemPedido[];
  private _status: StatusPedido;

  private constructor(props: PedidoProps) {
    super(props);
    this.itens = [];
    this._status = StatusPedido.ABERTO;
  }

  static create(props: PedidoProps): Pedido {
    return new Pedido(props);
  }

  adicionarItem(item: ItemPedido): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_RECEBER_ITENS);
    }
    this.itens.push(item);
  }

  confirmarCompra(): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_CONFIRMADO);
    }
    this._status = StatusPedido.CONFIRMADO;
  }

  confirmarPagamento(): void {
    if (this._status !== StatusPedido.CONFIRMADO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_PAGO);
    }
    this._status = StatusPedido.PAGO;
  }

  get status(): StatusPedido {
    return this._status;
  }
}
