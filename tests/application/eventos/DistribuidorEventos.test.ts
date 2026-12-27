import DistribuidorEventos from "../../../src/application/eventos/DistribuidorEventos";
import RegistrarHistoricoEvento from "../../../src/application/eventos/RegistrarHistoricoEvento";
import PedidoConfirmado from "../../../src/core/eventos/PedidoConfirmado";
import Id from "../../../src/core/shared/Id";
describe("DistribuidorEventos", () => {
  test("Deve entregar o evento ao manipulador inscrito", () => {
    const distribuidor = new DistribuidorEventos();
    const manipulador = new RegistrarHistoricoEvento();
    const espiao = jest.spyOn(manipulador, "tratar");
    distribuidor.inscrever("PedidoConfirmado", manipulador);
    const evento = new PedidoConfirmado(Id.create());
    distribuidor.distribuir("PedidoConfirmado", evento);
    expect(espiao).toHaveBeenCalledWith(evento);
  });

  test("Deve verificar sem tem mais de um manipulador para um evento", () => {
    const distribuidor = new DistribuidorEventos();
    const manipulador = new RegistrarHistoricoEvento();
    const outroManipulador = {
      tratar: jest.fn(),
    };
    const espiao = jest.spyOn(manipulador, "tratar");
    distribuidor.inscrever("PedidoConfirmado", manipulador);
    distribuidor.inscrever("PedidoConfirmado", outroManipulador);
    const evento = new PedidoConfirmado(Id.create());
    distribuidor.distribuir("PedidoConfirmado", evento);
    expect(espiao).toHaveBeenCalledWith(evento);
    expect(outroManipulador.tratar).toHaveBeenCalledWith(evento);
  });

  test("Deve permitir distribuir evento sem manipuladores inscritos", () => {
    const distribuidor = new DistribuidorEventos();
    const evento = new PedidoConfirmado(Id.create());
    expect(() => {
      distribuidor.distribuir("PedidoConfirmado", evento);
    }).not.toThrow();
  });
});
