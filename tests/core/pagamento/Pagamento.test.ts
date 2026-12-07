import CEP from "../../../src/core/shared/CEP";
import Cliente from "../../../src/core/cliente/Cliente";
import ItemPedido from "../../../src/core/item-pedido/ItemPedido";
import Pedido from "../../../src/core/pedido/Pedido";
import Produto from "../../../src/core/produto/Produto";
import { ItemPedidoProps } from "../../../src/core/item-pedido/ItemPedido";
import { ProdutoProps } from "../../../src/core/produto/Produto";
import Pagamento from "../../../src/core/pagamento/Pagamento";
import { PagamentoProps } from "../../../src/core/pagamento/Pagamento";
import FormaPagamento from "../../../src/core/pagamento/FormaPagamento";
import Preco from "../../../src/core/shared/Preco";
import StatusPagamento from "../../../src/core/pagamento/StatusPagamento";
import Erros from "../../../src/constants/Erros";
import { StatusPedido } from "../../../src/core/pedido/StatusPedido";

function criarClienteValido(): Cliente {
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
  });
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

function criarPedidoConfirmado(): Pedido {
  const pedido = Pedido.create({
    cliente: criarClienteValido(),
  });
  pedido.adicionarItem(item1);
  pedido.adicionarItem(item2);
  pedido.adicionarItem(item3);

  pedido.confirmarCompra();

  return pedido;
}

describe("Pagamento", () => {
  test("Deve criar um pagamento para um pedido confirmado", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.PIX,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
  });

  test("Deve criar um pagamento para um pedido confirmado e verificar a mudança de status", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.PIX,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.aprovarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
  });

  test("Deve impedir a aprovaçao de um pagamento ja aprovado", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.CARTAO_CREDITO,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.aprovarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
    expect(() => pagamento.aprovarPagamento()).toThrow(Erros.PAGAMENTO_NAO_PODE_SER_APROVADO);
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
  });

  test("Deve impedir a recusa de um pagamento que nao esteja pendente", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.CARTAO_DEBITO,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.aprovarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
    expect(() => pagamento.recusarPagamento()).toThrow(Erros.PAGAMENTO_NAO_PODE_SER_RECUSADO);
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
  });

  test("Deve permitir cancelar um  pagamento com status aprovado", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.CARTAO_DEBITO,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.aprovarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
    pagamento.cancelarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.CANCELADO);
  });

  test("Deve impedir o cancelamento de um pagamento cancelado", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.CARTAO_DEBITO,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.aprovarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.APROVADO);
    pagamento.cancelarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.CANCELADO);
    expect(() => pagamento.cancelarPagamento()).toThrow(Erros.PAGAMENTO_NAO_PODE_SER_CANCELADO);
    expect(pagamento.status).toBe(StatusPagamento.CANCELADO);
  });

  test("Deve impedir a criaçao de pagamento para um pedido nao confirmado", () => {
    const pedido = Pedido.create({ cliente: criarClienteValido() });
    pedido.adicionarItem(item1);
    expect(() =>
      Pagamento.create({
        pedido: pedido,
        formaPagamento: FormaPagamento.BOLETO,
        valor: pedido.total(),
      }),
    ).toThrow(Erros.PEDIDO_NAO_PODE_RECEBER_PAGAMENTO);
    expect(pedido.status).toBe(StatusPedido.ABERTO);
  });

  test("Deve permitir recusar um pagamento pendente", () => {
    const pedido = criarPedidoConfirmado();
    const pagamento = Pagamento.create({
      pedido: pedido,
      formaPagamento: FormaPagamento.CARTAO_DEBITO,
      valor: pedido.total(),
    });
    expect(pagamento.status).toBe(StatusPagamento.PENDENTE);
    pagamento.recusarPagamento();
    expect(pagamento.status).toBe(StatusPagamento.RECUSADO);
  });
});
