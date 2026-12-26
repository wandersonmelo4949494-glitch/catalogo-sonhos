export interface InformacaoYamahaRow {
  id: string;
  moto_codigo: string;
  categoria: string;
  item_label: string;
  item_valor: string;
  ordem_categoria: number;
  ordem_item: number;
  mostrar_anatel: boolean;
  mostrar_observacoes: boolean;
  observacoes: string | null;
}

export interface CategoriaAgrupada {
  nome: string;
  ordem: number;
  itens: Array<{ label: string; valor: string }>;
}