import { supabase } from '@/config/supabase';
import type { LiberacredPlano } from '@/types/liberacred';

/**
 * Busca os planos Liberacred para uma moto específica, considerando
 * apenas as tabelas Liberacred vinculadas ao vendedor.
 */
export const getLiberacredParaMoto = async (
  motoCodigo: string,
  tabelasLiberacred: string[]
): Promise<LiberacredPlano[]> => {
  try {
    if (!tabelasLiberacred || tabelasLiberacred.length === 0) return [];

    const { data, error } = await supabase
      .from('liberacred_precos_yamaha')
      .select('*')
      .eq('moto_codigo', motoCodigo)
      .in('tabela_id', tabelasLiberacred)
      .order('ordem', { ascending: true });

    if (error) {
      console.error('Erro ao buscar Liberacred:', error);
      return [];
    }
    return (data || []) as LiberacredPlano[];
  } catch (error) {
    console.error('Erro ao buscar Liberacred:', error);
    return [];
  }
};

export const subscribeToLiberacred = (
  motoCodigo: string,
  tabelasLiberacred: string[],
  callback: (planos: LiberacredPlano[]) => void
): (() => void) => {
  getLiberacredParaMoto(motoCodigo, tabelasLiberacred).then(callback);

  const channel = supabase
    .channel(`liberacred_${motoCodigo}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'liberacred_precos_yamaha' },
      async () => {
        const planos = await getLiberacredParaMoto(motoCodigo, tabelasLiberacred);
        callback(planos);
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'liberacred_tabelas_yamaha' },
      async () => {
        const planos = await getLiberacredParaMoto(motoCodigo, tabelasLiberacred);
        callback(planos);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
