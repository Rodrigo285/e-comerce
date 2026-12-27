import CEP from "../../../src/core/shared/CEP";
import Cliente from "../../../src/core/cliente/Cliente";
import Endereco from "../../../src/core/shared/Endereco";
import Id from "../../../src/core/shared/Id";
import ItemPedido, { ItemPedidoProps } from "../../../src/core/item-pedido/ItemPedido";
import Pedido from "../../../src/core/pedido/Pedido";
import PedidoConfirmado from "../../../src/core/eventos/PedidoConfirmado";
import Produto, { ProdutoProps } from "../../../src/core/produto/Produto";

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

describe("PedidoConfirmado", () => {
  test("Deve armazenar  o id do pedido recebido", () => {
    const pedidoId = Id.create();
    const evento = new PedidoConfirmado(pedidoId);
    expect(evento.pedidoId).toBe(pedidoId);
  });

  test("Deve armazenar a data da ocorrencia do pedido recebido", () => {
    const pedidoId = Id.create();
    const evento = new PedidoConfirmado(pedidoId);
    expect(evento.dataOcorrencia).toBeInstanceOf(Date);
  });

  test("Deve registrar um evento na lista de eventos", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const pedidoId = Id.create();
    const evento = new PedidoConfirmado(pedidoId);
    pedido.registrarEvento(evento);
    expect(pedido.obterEventosDominio()).toContain(evento);
  });

  test("Deve devolver um copia da lista de eventos", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const pedidoId1 = Id.create();
    const pedidoId2 = Id.create();
    const evento1 = new PedidoConfirmado(pedidoId1);
    pedido.registrarEvento(evento1);
    const copia = pedido.obterEventosDominio();
    const evento2 = new PedidoConfirmado(pedidoId2);
    copia.push(evento2);
    expect(pedido.obterEventosDominio()).not.toContain(evento2);
  });

  test("Deve verificar se a lista esta vazia", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    const pedidoId = Id.create();
    const evento = new PedidoConfirmado(pedidoId);
    pedido.registrarEvento(evento);
    pedido.limparEventosDominio();
    expect(pedido.obterEventosDominio()).toHaveLength(0);
  });
});
