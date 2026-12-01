import Produto from "../produto/Produto";
import Quantidade from "../shared/Quantidade";
import Entidade, { EntidadeProps } from "../shared/Entidade";
import Preco from "../shared/Preco";

export interface ItemPedidoProps extends EntidadeProps {
  produto: Produto;
  quantidade: number;
  precoUnitario: number;
}
export default class ItemPedido extends Entidade<ItemPedido, ItemPedidoProps> {
  readonly produto: Produto;
  readonly quantidade: Quantidade;
  readonly precoUnitario: Preco;

  private constructor(props: ItemPedidoProps) {
    super(props);
    this.produto = props.produto;
    this.quantidade = Quantidade.create(props.quantidade);
    this.precoUnitario = Preco.create(props.precoUnitario);
  }

  static create(props: ItemPedidoProps): ItemPedido {
    return new ItemPedido(props);
  }
}
