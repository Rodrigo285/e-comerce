import { EntidadeProps } from "../shared/Entidade";
import Entidade from "../shared/Entidade";
import ItemPedido from "../item-pedido/ItemPedido";
import { StatusPedido } from "./StatusPedido";
import Erros from "../../constants/Erros";
import Preco from "../shared/Preco";
import Endereco from "../shared/Endereco";
import Id from "../shared/Id";
import EventoDominio from "../eventos/EventoDominio";
import PedidoConfirmado from "../eventos/PedidoConfirmado";

export interface PedidoProps extends EntidadeProps {
  clienteId: Id;
  enderecoEntrega: Endereco;
}

export default class Pedido extends Entidade<Pedido, PedidoProps> {
  private readonly _itens: ItemPedido[];
  private readonly _eventos: EventoDominio[] = [];
  private _status: StatusPedido;
  readonly enderecoEntrega: Endereco;

  private constructor(props: PedidoProps) {
    super(props);
    this._itens = [];
    this._status = StatusPedido.ABERTO;
    this.enderecoEntrega = props.enderecoEntrega;
  }

  registrarEvento(evento: EventoDominio): void {
    this._eventos.push(evento);
  }

  removerEvento(evento: EventoDominio): void {
    const indice = this._eventos.indexOf(evento);
    if (indice !== -1) {
      this._eventos.splice(indice, 1);
    }
  }

  obterEventosDominio(): EventoDominio[] {
    return [...this._eventos];
  }

  limparEventosDominio(): void {
    this._eventos.splice(0, this._eventos.length);
  }

  static create(props: PedidoProps): Pedido {
    return new Pedido(props);
  }

  adicionarItem(item: ItemPedido): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_RECEBER_ITENS);
    }
    this._itens.push(item);
  }

  removerItens(itens: ItemPedido): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    }

    const indice = this._itens.findIndex((item) => item.id === itens.id);
    if (indice === -1) {
      throw new Error(Erros.ITEM_NAO_ENCONTRADO);
    }
    this._itens.splice(indice, 1);
  }

  confirmarCompra(): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_CONFIRMADO);
    }
    if (this.itens.length === 0) {
      throw new Error(Erros.PEDIDOS_SEM_ITENS);
    }
    this._status = StatusPedido.CONFIRMADO;
    this.registrarEvento(new PedidoConfirmado(this.id));
  }

  confirmarPagamento(): void {
    if (this._status !== StatusPedido.CONFIRMADO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_PAGO);
    }
    this._status = StatusPedido.PAGO;
  }

  cancelar(): void {
    if (this._status === StatusPedido.CANCELADO) {
      throw new Error(Erros.PEDIDO_JA_CANCELADO);
    }
    if (
      this._status !== StatusPedido.ABERTO &&
      this._status !== StatusPedido.CONFIRMADO &&
      this._status !== StatusPedido.PAGO
    ) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_CANCELADO);
    }
    this._status = StatusPedido.CANCELADO;
  }

  confirmarEnvio(): void {
    if (this._status !== StatusPedido.PAGO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_ENVIADO);
    }
    this._status = StatusPedido.ENVIADO;
  }

  confirmarEntrega(): void {
    if (this._status !== StatusPedido.ENVIADO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_SER_ENTREGUE);
    }
    this._status = StatusPedido.ENTREGUE;
  }

  alterarQuantidadeItem(item: ItemPedido, novaQuantidade: number): void {
    if (this._status !== StatusPedido.ABERTO) {
      throw new Error(Erros.PEDIDO_NAO_PODE_ALTERAR_ITENS);
    }
    const existeItem = this._itens.some((elemento) => elemento.id === item.id);

    if (!existeItem) {
      throw new Error(Erros.ITEM_NAO_ENCONTRADO);
    }

    item.alterarQuantidade(novaQuantidade);
  }

  get status(): StatusPedido {
    return this._status;
  }

  get itens(): readonly ItemPedido[] {
    return Object.freeze([...this._itens]);
  }

  get clienteId(): Id {
    return this.props.clienteId;
  }

  total(): Preco {
    return this._itens.reduce((acumulador, item) => {
      return acumulador.soma(item.subtotal());
    }, Preco.create(0));
  }
}
