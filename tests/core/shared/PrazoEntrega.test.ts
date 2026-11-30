import Erros from "../../../src/constants/Erros";
import PrazoEntrega from "../../../src/core/shared/PrazoEntrega";

describe("PrazoEntrega", () => {
  test("Deve criar um prazo de entrega valido", () => {
    const compra = new Date("2026-12-05");
    const entrega = new Date("2026-12-10");
    const prazo = PrazoEntrega.create(compra, entrega);
    expect(prazo).toBeInstanceOf(PrazoEntrega);
  });

  test("Deve criar um prazo de entrega valido dentro dos limites de tempo", () => {
    const compra = new Date("2026-12-05");
    const entrega = new Date("2026-12-08");
    const prazo = PrazoEntrega.create(compra, entrega);
    expect(prazo).toBeInstanceOf(PrazoEntrega);
  });

  test("Deve lancar erro ao tentar criar um prazo entrega com a data da compra invalida", () => {
    const compra = new Date("data invalida");
    const entrega = new Date("2026-12-08");
    expect(() => PrazoEntrega.create(compra, entrega)).toThrow(Erros.PRAZO_ENTREGA_INVALIDO);
  });

  test("Deve lancar erro ao tentar criar um prazo entrega com a data da entrega invalida", () => {
    const compra = new Date("2026-12-05");
    const entrega = new Date("data invalida");
    expect(() => PrazoEntrega.create(compra, entrega)).toThrow(Erros.PRAZO_ENTREGA_INVALIDO);
  });

  test("Deve lancar erro ao tentar criar um prazo entrega com a data da entrega anterior a data da compra", () => {
    const compra = new Date("2026-12-05");
    const entrega = new Date("2026-12-04");
    expect(() => PrazoEntrega.create(compra, entrega)).toThrow(Erros.PRAZO_ENTREGA_INVALIDO);
  });

  test("Deve lancar erro ao tentar criar um prazo entrega com a data da entrega com apenas dois dias da compra  ", () => {
    const compra = new Date("2026-12-05");
    const entrega = new Date("2026-12-07");
    expect(() => PrazoEntrega.create(compra, entrega)).toThrow(Erros.PRAZO_ENTREGA_INVALIDO);
  });
});
