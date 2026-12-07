import Entidade, { EntidadeProps } from "../shared/Entidade";
import Pedido from "../pedido/Pedido";
import FormaPagamento from "./FormaPagamento";
import Preco from "../shared/Preco";
import { StatusPedido } from "../pedido/StatusPedido";
import StatusPagamento from "./StatusPagamento";
import Erros from "../../constants/Erros";

export interface PagamentoProps extends EntidadeProps {
  pedido: Pedido;
  formaPagamento: FormaPagamento;
  valor: Preco;
}

export default class Pagamento extends Entidade<Pagamento, PagamentoProps> {
  private _status: StatusPagamento;
  private constructor(props: PagamentoProps) {
    super(props);
    this._status = StatusPagamento.PENDENTE;
  }

  static create(props: PagamentoProps): Pagamento {
    if (props.pedido.status === StatusPedido.CONFIRMADO) {
      return new Pagamento(props);
    }
    throw new Error(Erros.PEDIDO_NAO_PODE_RECEBER_PAGAMENTO);
  }

  get status(): StatusPagamento {
    return this._status;
  }

  aprovarPagamento(): void {
    if (this._status !== StatusPagamento.PENDENTE) {
      throw new Error(Erros.PAGAMENTO_NAO_PODE_SER_APROVADO);
    }
    this._status = StatusPagamento.APROVADO;
  }

  recusarPagamento(): void {
    if (this._status !== StatusPagamento.PENDENTE) {
      throw new Error(Erros.PAGAMENTO_NAO_PODE_SER_RECUSADO);
    }
    this._status = StatusPagamento.RECUSADO;
  }

  cancelarPagamento(): void {
    if (this._status !== StatusPagamento.PENDENTE && this._status !== StatusPagamento.APROVADO) {
      throw new Error(Erros.PAGAMENTO_NAO_PODE_SER_CANCELADO);
    }
    this._status = StatusPagamento.CANCELADO;
  }
}
