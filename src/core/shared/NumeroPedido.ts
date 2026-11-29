import Erros from "../../constants/Erros";
import Validador from "../../utils/Validador";

export default class NumeroPedido {
  readonly valor: string;
  static readonly REGEX = /^PED-\d{4}-\d{6}$/;
  private constructor(valor: string) {
    this.valor = valor;
  }
  static create(valor: string): NumeroPedido {
    const erro = Validador.regex(valor, this.REGEX, Erros.NUMERO_PEDIDO_INVALIDO);
    if (erro !== null) {
      throw new Error(erro);
    }
    return new NumeroPedido(valor);
  }
}
