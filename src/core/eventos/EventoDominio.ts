import Id from "../shared/Id";

export default interface EventoDominio {
  readonly tipo: string;
  pedidoId: Id;
  readonly dataOcorrencia: Date;
}
