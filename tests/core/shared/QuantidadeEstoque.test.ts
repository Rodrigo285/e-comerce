import Erros from "../../../src/constants/Erros";
import QuantidadeEstoque from "../../../src/core/shared/QuantidadeEstoque";

describe("QuantidadeEstoque", () => {
  test("Deve criar um QuantidadeEstoque valida", () => {
    const quantidadeEstoque = QuantidadeEstoque.create(20);
    expect(quantidadeEstoque.valor).toBe(20);
    expect(quantidadeEstoque).toBeInstanceOf(QuantidadeEstoque);
  });

  test("Deve lancar erro ao tentar criar um QuantidadeEstoque invalida", () => {
    expect(() => QuantidadeEstoque.create(-1)).toThrow(Erros.QUANTIDADE_ESTOQUE_INVALIDA);
  });

  test("Deve criar uma QuantidadeEstoque com valor 0  ", () => {
    const quantidadeEstoque = QuantidadeEstoque.create(0);
    expect(quantidadeEstoque.valor).toBe(0);
    expect(quantidadeEstoque).toBeInstanceOf(QuantidadeEstoque);
  });

  test("Deve somar duas QuantidadeEstoque", () => {
    const quantidadeEstoque = QuantidadeEstoque.create(5);
    const quantidadeEstoque1 = QuantidadeEstoque.create(10);
    expect(quantidadeEstoque.soma(quantidadeEstoque1).valor).toBe(15);
    expect(quantidadeEstoque).toBeInstanceOf(QuantidadeEstoque);
  });

  test("Criar uma nova instancia na soma", () => {
    const quantidadeEstoque = QuantidadeEstoque.create(5);
    const quantidadeEstoque1 = QuantidadeEstoque.create(10);

    const resultado = quantidadeEstoque.soma(quantidadeEstoque1);

    expect(resultado).not.toBe(quantidadeEstoque);
    expect(resultado).not.toBe(quantidadeEstoque1);
    expect(resultado.valor).toBe(15);
    expect(resultado).toBeInstanceOf(QuantidadeEstoque);
  });

  test("Deve verificar o valor da nova quantidade apartir da subtracao", () => {
    const quantidadeEStoque = QuantidadeEstoque.create(10);
    expect(quantidadeEStoque.subtracao(QuantidadeEstoque.create(5)).valor).toBe(5);
  });
});
