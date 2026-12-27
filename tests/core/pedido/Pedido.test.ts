import CEP from "../../../src/core/shared/CEP";
import Cliente from "../../../src/core/cliente/Cliente";
import Desconto from "../../../src/core/shared/Desconto";
import Erros from "../../../src/constants/Erros";
import ItemPedido, { ItemPedidoProps } from "../../../src/core/item-pedido/ItemPedido";
import Pedido from "../../../src/core/pedido/Pedido";
import Preco from "../../../src/core/shared/Preco";
import Produto, { ProdutoProps } from "../../../src/core/produto/Produto";
import { StatusPedido } from "../../../src/core/pedido/StatusPedido";
import Endereco from "../../../src/core/shared/Endereco";
import Id from "../../../src/core/shared/Id";
import PedidoConfirmado from "../../../src/core/eventos/PedidoConfirmado";

function criarEnderecoValido(): Endereco {
  return Endereco.create({
    cep: CEP.create("14786050"),
    logradouro: "rua jam 9",
    numero: "234",
    complemento: "perto da academia",
    bairro: "jardim anastácio",
    cidade: "barretos",
    estado: "sp",
    pais: "brasil",
  });
}

describe("Pedido", () => {
  function criarClienteIdValido(): Id {
    return Cliente.create({
      nome: "Rodrigo de Souza borges",
      email: "borgesrodrigo@outlook.com",
      cpf: "52998224725",
      telefone: "17 991234567",
      endereco: {
        cep: CEP.create("14786050"),
        logradouro: "rua jam 9",
        numero: "234",
        complemento: "perto da academia",
        bairro: "jardim anastácio",
        cidade: "barretos",
        estado: "sp",
        pais: "brasil",
      },
    }).id;
  }

  function criarProdutoValido(dados: ProdutoProps): Produto {
    return Produto.create(dados);
  }
  const produto1 = criarProdutoValido({
    sku: "NOT-001-CZ",
    nomeProduto: "Notebook",
    preco: 3500,
    peso: 2.5,
    dimensoes: {
      altura: 30,
      largura: 40,
      comprimento: 20,
    },
  });

  const produto2 = criarProdutoValido({
    sku: "MOU-001-PR",
    nomeProduto: "Mouse sem fio",
    preco: 120,
    peso: 0.15,
    dimensoes: {
      altura: 5,
      largura: 7,
      comprimento: 12,
    },
  });

  const produto3 = criarProdutoValido({
    sku: "TEC-001-PR",
    nomeProduto: "Teclado mecânico",
    preco: 280,
    peso: 0.85,
    dimensoes: {
      altura: 4,
      largura: 15,
      comprimento: 45,
    },
  });

  function criarItemPedidoValido(dados: ItemPedidoProps): ItemPedido {
    return ItemPedido.create(dados);
  }

  const item1 = criarItemPedidoValido({
    produto: produto1,
    quantidade: 1,
    precoUnitario: produto1.preco.valor,
  });

  const item2 = criarItemPedidoValido({
    produto: produto2,
    quantidade: 2,
    precoUnitario: produto2.preco.valor,
  });

  const item3 = criarItemPedidoValido({
    produto: produto3,
    quantidade: 1,
    precoUnitario: produto3.preco.valor,
  });

  const itemNaoAdicionado = ItemPedido.create({
    produto: produto1,
    quantidade: 2,
    precoUnitario: produto1.preco.valor,
  });

  test("Deve criar um pedido valido", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(pedido).toBeInstanceOf(Pedido);
    expect(pedido.itens).toHaveLength(3);
    expect(pedido.itens[0]).toBe(item1);
    expect(pedido.total().valor).toBe(4020);
    expect(pedido.total()).toBeInstanceOf(Preco);
  });

  test("Deve criar um pedido valido, e alterar o status de ABERTO para CONFIRMADO ao confirmar a compra", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
  });

  test("Deve criar um pedido valido, e alterar o status de ABERTO para CONFIRMADO ao confirmar a compra e verificar o evento ", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    const eventos = pedido.obterEventosDominio();
    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toBeInstanceOf(PedidoConfirmado);
    expect(eventos[0]?.pedidoId).toBe(pedido.id);

    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
  });

  test("Deve lancar erro ao tentar adicionar itens com pedido concluido", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(() => pedido.adicionarItem(item1)).toThrow(Erros.PEDIDO_NAO_PODE_RECEBER_ITENS);
  });

  test("Deve criar um pedido valido, e lancar um erro ao tentar confirmar novamente a compra ", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(() => pedido.confirmarCompra()).toThrow(Erros.PEDIDO_NAO_PODE_SER_CONFIRMADO);
  });

  test("Deve criar um pedido valido, confirmar o pagamento apos ter comfirmado  a compra", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
  });

  test("Deve criar um pedido valido, e lancar um erro ao tentar confirmar o pagamento antes de comfirmar a compra", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.confirmarPagamento()).toThrow(Erros.PEDIDO_NAO_PODE_SER_PAGO);
  });

  test("Deve lançar erro ao tentar confirmar o pagamento de um pedido já pago", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);

    expect(() => pedido.confirmarPagamento()).toThrow(Erros.PEDIDO_NAO_PODE_SER_PAGO);
  });

  test("Deve se possivel cancelar um pedido com status aberto", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve lancar erro ao tentar cancelar um pedido ja cancelado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.cancelar();
    expect(() => pedido.cancelar()).toThrow(Erros.PEDIDO_JA_CANCELADO);
  });

  test("Deve se possivel cancelar um pedido com status confirmado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve se possivel cancelar um pedido que foi pago", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve lancar um erro ao tentar pagar um pedido cancelado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
    expect(() => pedido.confirmarPagamento()).toThrow(Erros.PEDIDO_NAO_PODE_SER_PAGO);
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve lancar um erro ao tentar adicionar itens a um pedido cancelado ", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.cancelar();
    expect(() => pedido.adicionarItem(item1)).toThrow(Erros.PEDIDO_NAO_PODE_RECEBER_ITENS);
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
    expect(pedido.itens.length).toBe(3);
  });

  test("Deve lancar um erro ao tentar confirmar compra com um pedido sem itens ", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.confirmarCompra()).toThrow(Erros.PEDIDOS_SEM_ITENS);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(pedido.total().valor).toBe(0);
  });

  test("Deve lancar um erro ao tentar adicionar um item atraves do getter", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    expect(() => {
      (pedido.itens as ItemPedido[]).push(item1);
    }).toThrow(TypeError);
    expect(pedido.itens.length).toBe(0);
  });

  test("Deve remover um item de um pedido aberto", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.removerItens(item1);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(pedido.itens.length).toBe(2);
    expect(pedido.itens).not.toContain(item1);
  });

  test("Deve lancar erro ao tentar remover o item de um pedido confirmado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(() => pedido.removerItens(item1)).toThrow(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    expect(pedido.itens.length).toBe(3);
  });

  test("Deve lancar erro ao tentar remorer um item que nao foi adicionado ao pedido", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.removerItens(item3)).toThrow(Erros.ITEM_NAO_ENCONTRADO);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(pedido.itens.length).toBe(2);
  });

  test("Deve remover um item de um pedido pago", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    expect(() => pedido.removerItens(item1)).toThrow(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    expect(pedido.status).toBe(StatusPedido.PAGO);
    expect(pedido.itens).toHaveLength(3);
  });

  test("Deve lancar erro ao tentar remover item de um pedido enviado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
    expect(() => pedido.removerItens(item1)).toThrow(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
  });

  test("Deve lancar erro ao tentar remover item de um pedido entregue", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
    pedido.confirmarEntrega();
    expect(pedido.status).toBe(StatusPedido.ENTREGUE);
    expect(() => pedido.removerItens(item1)).toThrow(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    expect(pedido.status).toBe(StatusPedido.ENTREGUE);
  });

  test("Nao deve remover um item de um pedido cancelado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
    expect(() => pedido.removerItens(item1)).toThrow(Erros.ITEM_NAO_PODE_SER_REMOVIDO);
    expect(pedido.itens).toHaveLength(3);
    expect(pedido.itens).toContain(item1);
    expect(pedido.itens).toContain(item2);
    expect(pedido.itens).toContain(item3);
  });

  test("Deve calcular o total do pedido considerando os descontos dos intens", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const item = criarItemPedidoValido({
      produto: produto1,
      quantidade: 2,
      precoUnitario: 3500,
    });
    const descontoDez = Desconto.create(10);
    const descontoCinco = Desconto.create(5);

    item.aplicarDesconto(descontoDez);
    item.aplicarDesconto(descontoCinco);

    pedido.adicionarItem(item);
    expect(pedido.total().valor).toBe(5985);
  });

  test("Deve confirmar o envio de um pedido pago", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const item = criarItemPedidoValido({
      produto: produto1,
      quantidade: 2,
      precoUnitario: 3500,
    });
    pedido.adicionarItem(item);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
  });

  test("Deve lancar o erro ao tentar enviar um pedido aberto", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const item = criarItemPedidoValido({
      produto: produto1,
      quantidade: 2,
      precoUnitario: 3500,
    });
    pedido.adicionarItem(item);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.confirmarEnvio()).toThrow(Erros.PEDIDO_NAO_PODE_SER_ENVIADO);
  });

  test("Deve confirmar a entrega de um pedido enviado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const item = criarItemPedidoValido({
      produto: produto1,
      quantidade: 2,
      precoUnitario: 3500,
    });
    pedido.adicionarItem(item);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
    pedido.confirmarEntrega();
    expect(pedido.status).toBe(StatusPedido.ENTREGUE);
  });

  test("Deve lancar um erro ao tentar confirmar um entrega de um pedido nao enviado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const item = criarItemPedidoValido({
      produto: produto1,
      quantidade: 2,
      precoUnitario: 3500,
    });
    pedido.adicionarItem(item);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.confirmarEntrega()).toThrow(Erros.PEDIDO_NAO_PODE_SER_ENTREGUE);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
  });

  test("Deve criar um pedido valido e alterar a quantidade pelo metodo do pedido", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.alterarQuantidadeItem(item1, 5);
    expect(item1.quantidade.valor).toBe(5);
  });

  test("Deve lancar erro ao tentar alterar a quantidade pelo metodo do pedido", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    expect(() => pedido.alterarQuantidadeItem(item1, 5)).toThrow(
      Erros.PEDIDO_NAO_PODE_ALTERAR_ITENS,
    );
    expect(item1.quantidade.valor).toBe(5);
  });

  test("Deve lancar erro ao tentar alterar a quantidade de item que nao foi encontrado", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    expect(() => pedido.alterarQuantidadeItem(itemNaoAdicionado, 5)).toThrow(
      Erros.ITEM_NAO_ENCONTRADO,
    );
  });

  test("deve retornar o ID do cliente", () => {
    const clienteId = criarClienteIdValido();

    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });

    expect(pedido.clienteId).toBe(clienteId);
  });

  test("Deve cancelar um pedido com status aberto", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve cancelar um pedido com status confirmado", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve cancelar um pedido com status pago", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve lancar erro ao tentar cancelar um pedido ja cancelado", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.cancelar();
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
    expect(() => pedido.cancelar()).toThrow(Erros.PEDIDO_JA_CANCELADO);
    expect(pedido.status).toBe(StatusPedido.CANCELADO);
  });

  test("Deve lancar erro ao tentar cancelar um pedido com status enviado", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
    expect(() => pedido.cancelar()).toThrow(Erros.PEDIDO_NAO_PODE_SER_CANCELADO);
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
  });

  test("Deve lancar erro ao tentar cancelar um pedido com status entregue", () => {
    const clienteId = criarClienteIdValido();
    const pedido = Pedido.create({
      clienteId,
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);
    pedido.confirmarPagamento();
    expect(pedido.status).toBe(StatusPedido.PAGO);
    pedido.confirmarEnvio();
    expect(pedido.status).toBe(StatusPedido.ENVIADO);
    pedido.confirmarEntrega();
    expect(() => pedido.cancelar()).toThrow(Erros.PEDIDO_NAO_PODE_SER_CANCELADO);
    expect(pedido.status).toBe(StatusPedido.ENTREGUE);
  });
});
