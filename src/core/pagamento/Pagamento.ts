import Entidade, { EntidadeProps } from "../shared/Entidade";
import FormaPagamento from "./FormaPagamento";
import Preco from "../shared/Preco";
import StatusPagamento from "./StatusPagamento";
import Erros from "../../constants/Erros";
import Id from "../shared/Id";

export interface PagamentoProps extends EntidadeProps {
  pedidoId: Id;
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
    return new Pagamento(props);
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
