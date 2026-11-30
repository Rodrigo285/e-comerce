import { error } from "node:console";
import Erros from "../../constants/Erros";

export default class PrazoEntrega {
  readonly dataCompra: Date;
  readonly dataEntrega: Date;

  private constructor(dataCompra: Date, dataEntrega: Date) {
    this.dataCompra = dataCompra;
    this.dataEntrega = dataEntrega;
  }

  static create(dataCompra: Date, dataEntrega: Date): PrazoEntrega {
    this.validarData(dataCompra);
    this.validarData(dataEntrega);
    const dataCompraValida = this.normalizarData(dataCompra);
    const dataEntregaValida = this.normalizarData(dataEntrega);
    this.validarIntervalo(dataCompraValida, dataEntregaValida);
    return new PrazoEntrega(dataCompraValida, dataEntregaValida);
  }

  private static normalizarData(data: Date): Date {
    const copia = new Date(data.getTime());
    copia.setHours(0, 0, 0, 0);
    return copia;
  }

  private static validarIntervalo(dataCompra: Date, dataEntrega: Date): void {
    const compra = this.normalizarData(dataCompra);
    const entrega = this.normalizarData(dataEntrega);
    const compraMs = compra.getTime();
    const entregaMs = entrega.getTime();
    const diferencaMs = entregaMs - compraMs;
    const dias = diferencaMs / 86_400_000;
    if (dias < 3) {
      throw new Error(Erros.PRAZO_ENTREGA_INVALIDO);
    }
  }

  private static validarData(data: Date): void {
    if (Number.isNaN(data.getTime())) {
      throw new Error(Erros.PRAZO_ENTREGA_INVALIDO);
    }
  }
}
