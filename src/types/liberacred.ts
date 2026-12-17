export interface LiberacredPlano {
  id: string;
  tabela_id: string;
  moto_codigo: string;
  entrada_percentual: number;
  quantidade_parcelas: number;
  valor_entrada: number;
  valor_parcela: number;
  valor_acumulado: number;
  frase_campanha: string | null;
  valor_base_plano: number | null;
  ordem: number;
}
