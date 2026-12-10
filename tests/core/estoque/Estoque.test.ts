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
    expect(() => criarEstoqueValido(10, 11)).toThrow(Erros.ESTOQUE_INSUFICIENTE);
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

  test("Deve veririficar o limite do esttoque", () => {
    const estoque = criarEstoqueValido(10, 2);
    const quantidadeReservada = estoque.reservar(QuantidadeEstoque.create(8));
    expect(quantidadeReservada.valor).toBe(10);
    expect(estoque.quantidadeDisponivel).toBe(0);
  });

  test("Deve lancar erro ao tentar liberar um quantidade de estoque invalida", () => {
    const estoque = criarEstoqueValido(20, 8);
    expect(estoque.quantidadeReservada).toBe(8);
    expect(() => estoque.liberarReserva(QuantidadeEstoque.create(10))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_RESERVADA_INSUFICIENTE,
    );
    expect(estoque.quantidadeReservada).toBe(8);
  });

  test("Deve atualizar a quantidade reservada do estoque", () => {
    const estoque = criarEstoqueValido(20, 8);
    expect(estoque.quantidadeDisponivel).toBe(12);
    estoque.liberarReserva(QuantidadeEstoque.create(8));
    expect(estoque.quantidadeReservada).toBe(0);
    expect(estoque.quantidadeDisponivel).toBe(20);
  });

  test("Deve verificar se houve mudança no estoque com reserva em 0", () => {
    const estoque = criarEstoqueValido(20, 0);
    estoque.reservar(QuantidadeEstoque.create(0));
    expect(estoque.quantidadeFisica).toBe(20);
    expect(estoque.quantidadeDisponivel).toBe(20);
  });
});
