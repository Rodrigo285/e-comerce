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
  private _quantidade: Quantidade;
  readonly precoUnitario: Preco;

  private constructor(props: ItemPedidoProps) {
    super(props);
    this.produto = props.produto;
    this._quantidade = Quantidade.create(props.quantidade);
    this.precoUnitario = Preco.create(props.precoUnitario);
  }

  get quantidade(): Quantidade {
    return this._quantidade;
  }

  static create(props: ItemPedidoProps): ItemPedido {
    return new ItemPedido(props);
  }

  alterarQuantidade(novaQuantidade: number): void {
    this._quantidade = Quantidade.create(novaQuantidade);
  }

  subtotal(): Preco {
    return this.precoUnitario.multiplicar(this.quantidade.valor);
  }
}
