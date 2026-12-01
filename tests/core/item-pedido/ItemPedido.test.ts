import Produto from "../../../src/core/produto/Produto";
import ItemPedido from "../../../src/core/item-pedido/ItemPedido";
import Erros from "../../../src/constants/Erros";

describe("ItemPedido", () => {
  test("Deve criar um item pedido valido conforme o produto criado ", () => {
    const props = {
      sku: "NOT-001-CZ",
      nomeProduto: "Notebook",
      preco: 3500,
      peso: 2.5,
      dimensoes: {
        altura: 30,
        largura: 40,
        comprimento: 20,
      },
    };
    const produto1 = Produto.create(props);
    const item1 = ItemPedido.create({
      produto: produto1,
      quantidade: 1,
      precoUnitario: produto1.preco.valor,
    });

    expect(item1).toBeInstanceOf(ItemPedido);
  });

  test("Deve lancar um erro ao tentar criar um item pedido coma quantidade zero ", () => {
    const props = {
      sku: "NOT-001-CZ",
      nomeProduto: "Notebook",
      preco: 3500,
      peso: 2.5,
      dimensoes: {
        altura: 30,
        largura: 40,
        comprimento: 20,
      },
    };
    const produto1 = Produto.create(props);

    expect(() =>
      ItemPedido.create({
        produto: produto1,
        quantidade: 0,
        precoUnitario: produto1.preco.valor,
      }),
    ).toThrow(Erros.QUANTIDADE_INVALIDA);
  });
});
