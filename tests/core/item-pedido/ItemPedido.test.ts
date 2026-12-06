import Produto from "../../../src/core/produto/Produto";
import ItemPedido from "../../../src/core/item-pedido/ItemPedido";
import Erros from "../../../src/constants/Erros";
import Desconto from "../../../src/core/shared/Desconto";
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

  test("Deve criar um item pedido valido conforme o produto criado e depois calcular os desconto e subtotal", () => {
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
    const desconto = Desconto.create(10);
    item1.aplicarDesconto(desconto);
    expect(desconto.valor).toBe(10);
    expect(item1.subtotal().valor).toBe(6300);

    expect(item1).toBeInstanceOf(ItemPedido);
    expect(item1.produto).toBe(produto1);
  });

  test("Deve criar um item pedido valido conforme o produto criado e depois calcular os desconto e subtotal", () => {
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
    const desconto = Desconto.create(10);
    const desconto1 = Desconto.create(5);
    item1.aplicarDesconto(desconto);
    expect(desconto.valor).toBe(10);
    expect(item1.subtotal().valor).toBe(6300);
    item1.alterarQuantidade(3);
    expect(item1.subtotal().valor).toBe(9450);
    item1.aplicarDesconto(desconto1);
    expect(item1.subtotal().valor).toBe(8977.5);

    expect(item1).toBeInstanceOf(ItemPedido);
    expect(item1.produto).toBe(produto1);
  });

  test("Deve criar um item pedido valido conforme o produto, aplicar uma lista de descontos e verificar o subtotal", () => {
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
    const desconto1 = Desconto.create(10);
    const desconto2 = Desconto.create(5);
    const desconto3 = Desconto.create(8);

    item1.aplicarDesconto(desconto1);
    expect(item1.subtotal().valor).toBe(6300);

    item1.aplicarDesconto(desconto2);
    expect(item1.subtotal().valor).toBe(5985);

    item1.aplicarDesconto(desconto3);
    expect(item1.subtotal().valor).toBe(5506.2);
  });

  test("Deve aplicar uma lista de descontos, remover um desconto específico e recalcular o subtotal", () => {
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
    const desconto1 = Desconto.create(10);
    const desconto2 = Desconto.create(5);
    const desconto3 = Desconto.create(8);

    expect(item1.quantidade.valor).toBe(2);

    item1.aplicarDesconto(desconto1);
    expect(item1.subtotal().valor).toBe(6300);

    item1.aplicarDesconto(desconto2);
    expect(item1.subtotal().valor).toBe(5985);

    item1.aplicarDesconto(desconto3);
    expect(item1.subtotal().valor).toBe(5506.2);

    item1.removerDesconto(desconto2);
    expect(item1.subtotal().valor).toBe(5796);
  });
});
