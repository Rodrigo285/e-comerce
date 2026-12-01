import Produto from "../../../src/core/produto/Produto";
import ItemPedido from "../../../src/core/item-pedido/ItemPedido";
import Erros from "../../../src/constants/Erros";
import Quantidade from "../../../src/core/shared/Quantidade";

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
    expect(item1.produto).toBe(produto1);
  });

  test("Deve criar um item pedido valido conforme o produto criado e verificar o valor do subtotal", () => {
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
      quantidade: 2,
      precoUnitario: produto1.preco.valor,
    });

    expect(item1).toBeInstanceOf(ItemPedido);
    expect(item1.produto).toBe(produto1);
    expect(item1.subtotal().valor).toBe(7000);
  });

  test("Deve criar um item pedido valido conforme o produto criado e verificar o valor do subtotal alterar a quantidade e depois verificar o subtotal", () => {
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
      quantidade: 2,
      precoUnitario: produto1.preco.valor,
    });

    expect(item1.subtotal().valor).toBe(7000);

    item1.alterarQuantidade(5);
    expect(item1.subtotal().valor).toBe(17500);
  });

  test("Deve criar um item pedido valido conforme o produto criado e verificar o valor do subtotal alterar a quantidade e depois verificar o subtotal", () => {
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
      quantidade: 2,
      precoUnitario: produto1.preco.valor,
    });

    expect(item1.subtotal().valor).toBe(7000);
    expect(() => {
      item1.alterarQuantidade(0);
    }).toThrow(Erros.QUANTIDADE_INVALIDA);
    expect(item1.subtotal().valor).toBe(7000);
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

  test("Deve lancar um erro ao tentar criar um item pedido com preco unitario invalido ", () => {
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
        quantidade: 1,
        precoUnitario: -3500,
      }),
    ).toThrow(Erros.PRECO_INVALIDO);
  });
});
