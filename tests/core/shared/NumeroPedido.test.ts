import NumeroPedido from "../../../src/core/shared/NumeroPedido";
import Erros from "../../../src/constants/Erros";

describe("NumeroPedido", () => {
  test("Deve criar um numero pedido valido", () => {
    const pedido = NumeroPedido.create("PED-2026-000125");
    expect(pedido).toBeInstanceOf(NumeroPedido);
  });

  test("Deve lancar erro ao tentar criar um numero de pedido com formato invalido", () => {
    expect(() => NumeroPedido.create("ped-2026-000125")).toThrow(Erros.NUMERO_PEDIDO_INVALIDO);
  });

  test("Deve lancar erro ao tentar criar um numero de pedido com string vazia", () => {
    expect(() => NumeroPedido.create("")).toThrow(Erros.NUMERO_PEDIDO_INVALIDO);
  });

  test("Deve lancar erro ao tentar criar um numero invalido", () => {
    expect(() => NumeroPedido.create("PED-2026-00125")).toThrow(Erros.NUMERO_PEDIDO_INVALIDO);
  });
});
