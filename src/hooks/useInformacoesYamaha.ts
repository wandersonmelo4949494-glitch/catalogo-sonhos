import { useEffect, useState } from "react";
import { supabase } from "@/config/supabase";
import type { CategoriaAgrupada, InformacaoYamahaRow } from "@/types/informacoesYamaha";

interface UseInformacoesYamahaResult {
  categorias: CategoriaAgrupada[];
  mostrarObservacoes: boolean;
  observacoes: string | null;
  loading: boolean;
  error: string | null;
  hasData: boolean;
}

export const useInformacoesYamaha = (motoId: string | undefined): UseInformacoesYamahaResult => {
  const [categorias, setCategorias] = useState<CategoriaAgrupada[]>([]);
  const [mostrarObservacoes, setMostrarObservacoes] = useState(false);
  const [observacoes, setObservacoes] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (!motoId) {
        setCategorias([]);
        setMostrarObservacoes(false);
        setObservacoes(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const { data, error: err } = await supabase
        .from("informacoes_yamaha")
        .select("*")
        .eq("moto_codigo", motoId)
        .order("ordem_categoria", { ascending: true })
        .order("ordem_item", { ascending: true });

      if (cancelled) return;

      if (err) {
        setError(err.message);
        setCategorias([]);
        setMostrarObservacoes(false);
        setObservacoes(null);
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as InformacaoYamahaRow[];

      // Flags no nível da moto: pegar da primeira linha (todas devem ter o mesmo valor)
      const flagsRow = rows[0];
      const showObs = flagsRow?.mostrar_observacoes ?? false;
      const obsText = flagsRow?.observacoes ?? null;

      // Agrupar por categoria mantendo a ordem (todas as categorias do banco são exibidas)
      const mapa = new Map<string, CategoriaAgrupada>();
      for (const row of rows) {
        const cat = (row.categoria || "").trim();
        if (!cat) continue;

        if (!mapa.has(cat)) {
          mapa.set(cat, {
            nome: cat,
            ordem: row.ordem_categoria ?? 0,
            itens: [],
          });
        }
        mapa.get(cat)!.itens.push({
          label: row.item_label,
          valor: row.item_valor,
        });
      }

      const cats = Array.from(mapa.values())
        .filter((c) => c.itens.length > 0)
        .sort((a, b) => a.ordem - b.ordem);

      setCategorias(cats);
      setMostrarObservacoes(showObs && !!obsText && obsText.trim().length > 0);
      setObservacoes(obsText);
      setLoading(false);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [motoId]);

  return {
    categorias,
    mostrarObservacoes,
    observacoes,
    loading,
    error,
    hasData: categorias.length > 0,
  };
};