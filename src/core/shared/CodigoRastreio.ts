import Erros from "../../constants/Erros";
import Validador from "../../utils/Validador";

export default class CodigoRastreio {
  readonly valor: string;
  static readonly REGEX = /^[A-Z]{2}[0-9]{9}BR$/;

  private constructor(valor: string) {
    const codigoNormalizado = valor.trim().replace(/\s+/g, "").toUpperCase();
    const erro = Validador.regex(
      codigoNormalizado,
      CodigoRastreio.REGEX,
      Erros.CODIGO_RASTREIO_INVALIDO,
    );
    if (erro !== null) {
      throw new Error(erro);
    }
    this.valor = codigoNormalizado;
  }

  static create(valor: string): CodigoRastreio {
    return new CodigoRastreio(valor);
  }
}
