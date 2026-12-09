import Estoque from "../../../src/core/estoque/Estoque";
import QuantidadeEstoque from "../../../src/core/shared/QuantidadeEstoque";
import Erros from "../../../src/constants/Erros";

function criarEstoqueValido(fisica = 10, reservada = 1): Estoque {
  return Estoque.create({
    quantidadeFisica: QuantidadeEstoque.create(fisica),
    quantidadeReservada: QuantidadeEstoque.create(reservada),
  });
}

describe("Estoque", () => {
  test("Deve criar um estoque valido", () => {
    const estoque = criarEstoqueValido(10, 0);
    expect(estoque.quantidadeFisica).toBe(10);
    expect(estoque.quantidadeDisponivel).toBe(10);
    expect(estoque.quantidadeReservada).toBe(0);
  });

  test("Não deve criar estoque com quantidade reservada maior que a quantidade física", () => {
    expect(() => criarEstoqueValido(10, 11)).toThrow(
      Erros.ESTOQUE_INSUFICIENTE,
    );
  });

  test("Deve criar um estoque sem unidades fisicas e reservadas", () => {
    const estoque = criarEstoqueValido(0, 0);
    expect(estoque.quantidadeFisica).toBe(0);
    expect(estoque.quantidadeDisponivel).toBe(0);
    expect(estoque.quantidadeReservada).toBe(0);
  });

  test("Deve retornar um quantidade reservada", () => {
    const estoque = criarEstoqueValido(10, 2);
    const quantidadeReservada = estoque.reservar(QuantidadeEstoque.create(3));
    expect(quantidadeReservada.valor).toBe(5);
    expect(estoque.quantidadeReservada).toBe(5);
  });

  test("Deve lancar um erro ao tentar reservar um estoque acima do estoque disponivel", () => {
    const estoque = criarEstoqueValido(10, 2);
    expect(() => estoque.reservar(QuantidadeEstoque.create(15))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_INSUFICIENTE,
    );
    expect(estoque.quantidadeReservada).toBe(2);
  });
});
