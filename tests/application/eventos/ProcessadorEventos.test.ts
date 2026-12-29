import CEP from "../../../src/core/shared/CEP";
import Cliente from "../../../src/core/cliente/Cliente";
import Desconto from "../../../src/core/shared/Desconto";
import Erros from "../../../src/constants/Erros";
import ItemPedido, {
  ItemPedidoProps,
} from "../../../src/core/item-pedido/ItemPedido";
import Pedido from "../../../src/core/pedido/Pedido";
import Preco from "../../../src/core/shared/Preco";
import Produto, { ProdutoProps } from "../../../src/core/produto/Produto";
import { StatusPedido } from "../../../src/core/pedido/StatusPedido";
import Endereco from "../../../src/core/shared/Endereco";
import Id from "../../../src/core/shared/Id";
import PedidoConfirmado from "../../../src/core/eventos/PedidoConfirmado";
import DistribuidorEventos from "../../../src/application/eventos/DistribuidorEventos";
import ManipuladorEvento from "../../../src/application/eventos/ManipuladorEvento";
import RegistrarHistoricoEvento from "../../../src/application/eventos/RegistrarHistoricoEvento";
import ProcessadorEventos from "../../../src/application/eventos/ProcessadorEventos";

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
describe("ProcessadorEventos", () => {
  test("Deve distribuir eventos registrados no pedido", () => {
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
    const distribuidor = new DistribuidorEventos();
    const manipulador = new RegistrarHistoricoEvento();
    const evento = pedido.obterEventosDominio()[0]!;
    expect(evento).toBeDefined();
    distribuidor.inscrever(evento.tipo, manipulador);
    const processador = new ProcessadorEventos(distribuidor);
    const espiao = jest.spyOn(manipulador, "tratar");
    processador.processarEventos(pedido);
    expect(espiao).toHaveBeenCalledWith(evento);
    expect(pedido.obterEventosDominio()).toHaveLength(0);
  });

  test("Deve presevar o evento quando a distribuicao falhar", () => {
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

    const distribuidor = new DistribuidorEventos();
    const manipulador = new RegistrarHistoricoEvento();
    const evento = pedido.obterEventosDominio()[0]!;

    distribuidor.inscrever(evento.tipo, manipulador);
    jest.spyOn(manipulador, "tratar").mockImplementation(() => {
      throw new Error("Falha ao tratar evento");
    });

    const processador = new ProcessadorEventos(distribuidor);
    processador.processarEventos(pedido);

    expect(pedido.obterEventosDominio()).toHaveLength(1);
  });

  test("Deve continuar processando os demais eventos quando ocorrer uma falha na distribuicao", () => {
    const pedido = Pedido.create({
      clienteId: criarClienteIdValido(),
      enderecoEntrega: criarEnderecoValido(),
    });
    pedido.adicionarItem(item1);
    pedido.adicionarItem(item2);
    pedido.adicionarItem(item3);

    const manipulador = new RegistrarHistoricoEvento();

    jest.spyOn(manipulador, "tratar").mockImplementationOnce(() => {
      throw new Error("Falha ao tratar primeiro evento");
    });

    expect(pedido.status).toBe(StatusPedido.ABERTO);
    pedido.confirmarCompra();
    expect(pedido.status).toBe(StatusPedido.CONFIRMADO);

    const distribuidor = new DistribuidorEventos();
    const evento = pedido.obterEventosDominio()[0]!;

    const segundoEvento = new PedidoConfirmado(pedido.id);
    pedido.registrarEvento(segundoEvento);

    distribuidor.inscrever(evento.tipo, manipulador);
    distribuidor.inscrever(segundoEvento.tipo, manipulador);

    const processador = new ProcessadorEventos(distribuidor);
    processador.processarEventos(pedido);

    expect(pedido.obterEventosDominio()).toHaveLength(1);
  });
});
