import Erros from "../../constants/Erros";
import Entidade, { EntidadeProps } from "../shared/Entidade";
import Quantidade from "../shared/Quantidade";

export interface EstoqueProps extends EntidadeProps {
  quantidadeFisica: Quantidade;
  quantidadeReservada: Quantidade;
}

export default class Estoque extends Entidade<Estoque, EstoqueProps> {
  private _quantidadeFisica: Quantidade;
  private _quantidadeReservada: Quantidade;

  private constructor(props: EstoqueProps) {
    super(props);
    if (props.quantidadeReservada.valor > props.quantidadeFisica.valor) {
      throw new Error(Erros.ESTOQUE_INSUFICIENTE);
    }
    this._quantidadeFisica = props.quantidadeFisica;
    this._quantidadeReservada = props.quantidadeReservada;
  }

  static create(props: EstoqueProps): Estoque {
    return new Estoque(props);
  }

  get quantidadeDisponivel(): number {
    return this._quantidadeFisica.valor - this._quantidadeReservada.valor;
  }

  get quantidadeFisica(): number {
    return this._quantidadeFisica.valor;
  }

  get quantidadeReservada(): number {
    return this._quantidadeReservada.valor;
  }
}
