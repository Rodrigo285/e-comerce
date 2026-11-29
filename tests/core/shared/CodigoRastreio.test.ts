import Erros from "../../../src/constants/Erros";
import CodigoRastreio from "../../../src/core/shared/CodigoRastreio";
describe("CodigoRastreio", () => {
  test("Dever criar um codigo rastreio valido", () => {
    const codigo = CodigoRastreio.create("ab123456789br");
    expect(codigo).toBeInstanceOf(CodigoRastreio);
  });

  test("Dever criar um codigo rastreio valido mesmo com espaços ", () => {
    const codigo = CodigoRastreio.create(" ab 123456789 br ");
    expect(codigo).toBeInstanceOf(CodigoRastreio);
    expect(codigo.valor).toBe("AB123456789BR");
  });

  test("Deve lancar um erro ao tentar criar codigo rastreio com a quantidade de numero incorreta", () => {
    expect(() => CodigoRastreio.create("ad12345678br")).toThrow(Erros.CODIGO_RASTREIO_INVALIDO);
  });

  test("Deve lancar um erro ao tentar criar codigo rastreio com sufixo diferente de br ", () => {
    expect(() => CodigoRastreio.create("ad123456789rr")).toThrow(Erros.CODIGO_RASTREIO_INVALIDO);
  });

  test("Deve lancar um erro ao tentar criar codigo rastreio com caracter invalido", () => {
    expect(() => CodigoRastreio.create("AB12345678@BR")).toThrow(Erros.CODIGO_RASTREIO_INVALIDO);
  });
});
