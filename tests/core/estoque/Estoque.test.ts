import Estoque from "../../../src/core/estoque/Estoque";
import QuantidadeEstoque from "../../../src/core/shared/QuantidadeEstoque";
import Erros from "../../../src/constants/Erros";
import { createDiffieHellmanGroup } from "node:crypto";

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

  test("Deve lancar erro ao tentar reservar quantidade zero", () => {
    const estoque = criarEstoqueValido(20, 0);
    expect(() => estoque.reservar(QuantidadeEstoque.create(0))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_INSUFICIENTE,
    );
    expect(estoque.quantidadeFisica).toBe(20);
    expect(estoque.quantidadeReservada).toBe(0);
    expect(estoque.quantidadeDisponivel).toBe(20);
  });

  test("Deve aidicionar unidades a um estoque ja criado", () => {
    const estoque = criarEstoqueValido(50, 20);
    estoque.adicionarEstoque(QuantidadeEstoque.create(30));
    expect(estoque.quantidadeFisica).toBe(80);
    expect(estoque.quantidadeReservada).toBe(20);
    expect(estoque.quantidadeDisponivel).toBe(60);
  });

  test("Deve lancar um erro ao tentar adicionar quantidade 0 ao estoque", () => {
    const estoque = criarEstoqueValido(50, 20);
    expect(() => estoque.adicionarEstoque(QuantidadeEstoque.create(0))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_INVALIDA,
    );
    expect(estoque.quantidadeFisica).toBe(50);
    expect(estoque.quantidadeDisponivel).toBe(30);
    expect(estoque.quantidadeReservada).toBe(20);
  });

  test("Deve remover a quantidade do estoque", () => {
    const estoque = criarEstoqueValido(100, 30);
    expect(estoque.quantidadeFisica).toBe(100);
    expect(estoque.quantidadeReservada).toBe(30);
    expect(estoque.quantidadeDisponivel).toBe(70);
    estoque.removerEstoque(QuantidadeEstoque.create(69));
    expect(estoque.quantidadeFisica).toBe(31);
    expect(estoque.quantidadeDisponivel).toBe(1);
  });

  test("Deve lancar erro ao tentar remover quantidade maior que a quantidade disponivel", () => {
    const estoque = criarEstoqueValido(100, 30);
    expect(() => estoque.removerEstoque(QuantidadeEstoque.create(71))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_INVALIDA,
    );
    expect(estoque.quantidadeFisica).toBe(100);
    expect(estoque.quantidadeDisponivel).toBe(70);
    expect(estoque.quantidadeReservada).toBe(30);
  });

  test("Deve lancar erro os tentar liberar um quantidade solicitada igual a zero", () => {
    const estoque = criarEstoqueValido(100, 30);
    expect(estoque.quantidadeReservada).toBe(30);
    expect(() => estoque.liberarReserva(QuantidadeEstoque.create(0))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_INVALIDA,
    );
    expect(estoque.quantidadeFisica).toBe(100);
    expect(estoque.quantidadeReservada).toBe(30);
    expect(estoque.quantidadeDisponivel).toBe(70);
  });

  test("Deve lancar erro os tentar liberar um quantidade solicitada maior de que a reservada", () => {
    const estoque = criarEstoqueValido(100, 30);
    expect(estoque.quantidadeReservada).toBe(30);
    expect(() => estoque.liberarReserva(QuantidadeEstoque.create(50))).toThrow(
      Erros.QUANTIDADE_ESTOQUE_RESERVADA_INSUFICIENTE,
    );
    expect(estoque.quantidadeFisica).toBe(100);
    expect(estoque.quantidadeReservada).toBe(30);
    expect(estoque.quantidadeDisponivel).toBe(70);
  });
});
