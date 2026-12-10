import Erros from "../../constants/Erros";

export default class QuantidadeEstoque {
  readonly valor: number;

  private constructor(valor: number) {
    if (!QuantidadeEstoque.isValido(valor)) {
      throw new Error(Erros.QUANTIDADE_ESTOQUE_INVALIDA);
    }
    this.valor = valor;
  }

  static create(valor: number): QuantidadeEstoque {
    return new QuantidadeEstoque(valor);
  }

  static isValido(valor: number): boolean {
    return Number.isFinite(valor) && valor >= 0;
  }

  soma(outra: QuantidadeEstoque): QuantidadeEstoque {
    return QuantidadeEstoque.create(this.valor + outra.valor);
  }

  subtracao(outra: QuantidadeEstoque): QuantidadeEstoque {
    return QuantidadeEstoque.create(this.valor - outra.valor);
  }
}
