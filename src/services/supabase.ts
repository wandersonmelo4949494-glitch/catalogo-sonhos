import { supabase } from '@/config/supabase';
import type { Vendedor, ConfigGlobal } from '@/types/firebase';

export type VendorResult = 
  | { status: 'found'; vendedor: Vendedor }
  | { status: 'not_found' }
  | { status: 'inactive'; vendedor: Vendedor };

/**
 * Busca os dados de um vendedor específico pelo subdomínio
 * Retorna status diferenciado: found, not_found, ou inactive
 */
export const getVendedorWithStatus = async (subdominio: string): Promise<VendorResult> => {
  try {
    // Busca vendedor SEM filtro de ativo para detectar inativos
    const { data, error } = await supabase
      .from('vendors_yamaha')
      .select('*')
      .eq('id', subdominio)
      .single();

    if (error || !data) {
      return { status: 'not_found' };
    }

    // Busca configuração do vendedor
    let mostrarValorCredito = false;
    let mostrarValorPlanoLiberacred = false;
    let mostrarVantagensConsorcio = false;
    let vantagensNauticaTitulo: string | null = null;
    let vantagensNauticaItens: string[] = [];
    const { data: configData } = await supabase
      .from('vendedor_config_yamaha')
      .select('mostrar_valor_credito, mostrar_valor_plano_liberacred, mostrar_vantagens_consorcio')
      .eq('vendedor_id', subdominio)
      .single();

    if (configData) {
      mostrarValorCredito = configData.mostrar_valor_credito ?? false;
      mostrarValorPlanoLiberacred = configData.mostrar_valor_plano_liberacred === true;
      mostrarVantagensConsorcio = configData.mostrar_vantagens_consorcio === true;
    }

    // Náutica usa o controle geral (mostrar_vantagens_consorcio);
    // colunas vantagens_nautica_* não existem no banco — não consultar.

    const vendedor: Vendedor = {
      nome: data.nome,
      whatsapp: data.whatsapp,
      instagram: data.instagram,
      logoUrl: data.logo_url,
      fotoPerfilUrl: data.foto_perfil_url,
      ativo: data.ativo,
      mostrarValorCredito,
      mostrarValorPlanoLiberacred,
      mostrarVantagensConsorcio,
      // Náutica usa o MESMO controle das motos (mostrar_vantagens_consorcio)
      mostrarVantagensNautica: mostrarVantagensConsorcio,
      vantagensNauticaTitulo,
      vantagensNauticaItens,
    };

    // Verifica se está inativo
    if (!data.ativo) {
      return { status: 'inactive', vendedor };
    }

    return { status: 'found', vendedor };
  } catch (error) {
    console.error('Erro ao buscar vendedor:', error);
    return { status: 'not_found' };
  }
};

/**
 * Busca os dados de um vendedor específico pelo subdomínio (legacy)
 */
export const getVendedor = async (subdominio: string): Promise<Vendedor | null> => {
  const result = await getVendedorWithStatus(subdominio);
  if (result.status === 'found') {
    return result.vendedor;
  }
  return null;
};

/**
 * Busca a configuração global do site
 * Tenta id='site' primeiro; se não existir, cai para a primeira linha da tabela.
 */
export const getConfigGlobal = async (): Promise<ConfigGlobal | null> => {
  try {
    // 1) Tenta id='site' (padrão histórico)
    let { data, error } = await supabase
      .from('config_global_yamaha')
      .select('*')
      .eq('id', 'site')
      .maybeSingle();

    if (error) {
      console.error('[configGlobal] erro em id=site:', error.message);
    }

    // 2) Fallback: primeira linha disponível
    if (!data) {
      console.warn('[configGlobal] id=site não encontrado, buscando primeira linha...');
      const fallback = await supabase
        .from('config_global_yamaha')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (fallback.error) {
        console.error('[configGlobal] erro no fallback:', fallback.error.message);
      }
      data = fallback.data as typeof data;
    }

    if (!data) {
      console.warn('[configGlobal] nenhuma linha encontrada em config_global_yamaha');
      return null;
    }

    console.log('[configGlobal] carregado id=', (data as any).id,
      'banners=', Array.isArray((data as any).banners) ? (data as any).banners.length : 'N/A',
      'motos=', Array.isArray((data as any).motos) ? (data as any).motos.length : 'N/A');

    return {
      banners: (data as any).banners,
      bannerNautico: (data as any).banner_nautico ?? [],
      tabelaConsorcio: (data as any).tabela_consorcio,
      descricaoGlobal: (data as any).descricao_global,
      motos: (data as any).motos,
    };
  } catch (error) {
    console.error('Erro ao buscar configuração global:', error);
    return null;
  }
};

/**
 * Escuta mudanças em tempo real dos dados do vendedor
 */
export const subscribeToVendedor = (
  subdominio: string,
  callback: (vendedor: Vendedor | null) => void
): (() => void) => {
  const channel = supabase
    .channel(`vendor_${subdominio}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'vendors_yamaha',
        filter: `id=eq.${subdominio}`,
      },
      async () => {
        const vendedor = await getVendedor(subdominio);
        callback(vendedor);
      }
    )
    .subscribe();

  // Busca inicial
  getVendedor(subdominio).then(callback);

  return () => {
    supabase.removeChannel(channel);
  };
};

/**
 * Escuta mudanças em tempo real da configuração global
 */
export const subscribeToConfigGlobal = (
  callback: (config: ConfigGlobal | null) => void
): (() => void) => {
  const channel = supabase
    .channel('config_global_yamaha')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'config_global_yamaha',
        filter: 'id=eq.site',
      },
      async () => {
        const config = await getConfigGlobal();
        callback(config);
      }
    )
    .subscribe();

  // Busca inicial
  getConfigGlobal().then(callback);

  return () => {
    supabase.removeChannel(channel);
  };
};
