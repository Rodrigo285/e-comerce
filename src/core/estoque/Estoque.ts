import Erros from "../../constants/Erros";
import Entidade, { EntidadeProps } from "../shared/Entidade";
import QuantidadeEstoque from "../shared/QuantidadeEstoque";

export interface EstoqueProps extends EntidadeProps {
  quantidadeFisica: QuantidadeEstoque;
  quantidadeReservada: QuantidadeEstoque;
}

export default class Estoque extends Entidade<Estoque, EstoqueProps> {
  private _quantidadeFisica: QuantidadeEstoque;
  private _quantidadeReservada: QuantidadeEstoque;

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
  reservar(quantidadeSolicitada: QuantidadeEstoque): QuantidadeEstoque {
    if (quantidadeSolicitada.valor > this.quantidadeDisponivel) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INSUFICIENTE);
    }

    if (quantidadeSolicitada.valor === 0) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INSUFICIENTE);
    }
    this._quantidadeReservada = this._quantidadeReservada.soma(quantidadeSolicitada);

    return this._quantidadeReservada;
  }

  liberarReserva(quantidade: QuantidadeEstoque): QuantidadeEstoque {
    if (quantidade.valor === 0) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INVALIDA);
    }
    if (quantidade.valor > this._quantidadeReservada.valor) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_RESERVADA_INSUFICIENTE);
    }
    this._quantidadeReservada = this._quantidadeReservada.subtracao(quantidade);
    return this._quantidadeReservada;
  }

  adicionarEstoque(novaQuantidadeEstoque: QuantidadeEstoque): void {
    if (novaQuantidadeEstoque.valor === 0) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INVALIDA);
    }
    this._quantidadeFisica = this._quantidadeFisica.soma(novaQuantidadeEstoque);
  }

  removerEstoque(quantidadeRemover: QuantidadeEstoque): void {
    if (quantidadeRemover.valor === 0 || quantidadeRemover.valor > this.quantidadeDisponivel) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INVALIDA);
    }
    this._quantidadeFisica = this._quantidadeFisica.subtracao(quantidadeRemover);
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
