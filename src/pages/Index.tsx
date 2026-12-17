import { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { BikeCard } from "@/components/BikeCard";
import { BikeDetailsModal } from "@/components/BikeDetailsModal";
import { ConsorcioModal } from "@/components/ConsorcioModal";
import { LiberacredModal } from "@/components/LiberacredModal";
import { FinanciamentoModal } from "@/components/FinanciamentoModal";
import { SearchBar } from "@/components/SearchBar";
import { VantagensConsorcio, vantagensNauticaDefault } from "@/components/VantagensConsorcio";
import { subscribeToConfigGlobal } from "@/services/supabase";
import { useVendedorMotos } from "@/hooks/useVendedorMotos";
import { useVendedor } from "@/hooks/useVendedor";
import { useLancamentos } from "@/hooks/useLancamentos";
import type { MotoFirebase } from "@/types/firebase";
import type { Motorcycle } from "@/data/motorcyclesData";
import type { VendedorMotoConfig } from "@/types/vendorMoto";
import { Button } from "@/components/ui/button";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";

// Tipo estendido com config do vendedor
interface MotorcycleWithVendorConfig extends Motorcycle {
  vendorConfig?: VendedorMotoConfig;
}

const Index = () => {
  const [allMotorcycles, setAllMotorcycles] = useState<Motorcycle[]>([]);
  const [loadingMotos, setLoadingMotos] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBike, setSelectedBike] = useState<MotorcycleWithVendorConfig | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConsorcioModal, setShowConsorcioModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showLiberacredModal, setShowLiberacredModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"motos" | "nautica">("motos");

  // Hook para configurações do vendedor
  const { configs: vendorConfigs, loading: loadingVendor, hasConfig, getConfigForMoto } = useVendedorMotos();
  
  // Hook para dados do vendedor (inclui mostrarVantagensConsorcio)
  const { vendedor } = useVendedor();

  // Hook para lançamentos do banco de dados
  const { isLancamento } = useLancamentos();
  useEffect(() => {
    const unsubscribe = subscribeToConfigGlobal((config) => {
      if (config?.motos) {
        // Motos vêm apenas do config_global - ficha técnica agora vem da tabela ficha_tecnica_motos
        const motosConvertidas: Motorcycle[] = config.motos.map((moto, index) => {
          return {
            id: moto.nome.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
            name: moto.nome,
            category: moto.categoria || "Street",
            preco: moto.preco,
            images: [
              { color: "default", url: moto.imagemPrincipal },
              ...(moto.galeria || []).map((url, i) => ({ color: `cor-${i + 1}`, url }))
            ],
            specs: {}, // Specs vazias - ficha técnica vem da tabela separada
            consorcio: {
              parcelas: (moto.consorcioPlanos || []).map(p => ({ 
                meses: p.parcelas, 
                valor: p.valor 
              })),
              creditoAdicional: moto.creditoAdicional || "10%"
            }
          };
        });
        setAllMotorcycles(motosConvertidas);
      }
      setLoadingMotos(false);
    });

    return () => unsubscribe();
  }, []);

  // Filtrar motos baseado na configuração do vendedor
  const motorcycles = useMemo((): MotorcycleWithVendorConfig[] => {
    console.log('[Index] Estado atual:', { 
      loadingVendor, 
      loadingMotos, 
      hasConfig, 
      allMotorcyclesCount: allMotorcycles.length,
      vendorConfigsCount: vendorConfigs.length
    });

    // Se ainda carregando, retorna vazio
    if (loadingVendor || loadingMotos) {
      console.log('[Index] Ainda carregando...');
      return [];
    }

    // Se não há configuração no banco, não mostrar nenhuma moto
    // (regra: moto sem config não existe para o vendedor)
    if (!hasConfig) {
      console.log('[Index] Sem configuração de vendedor no banco');
      return [];
    }

    // Filtrar apenas motos que têm configuração ativa
    const filtered: MotorcycleWithVendorConfig[] = [];
    
    console.log('[Index] Motos disponíveis:', allMotorcycles.map(m => ({ id: m.id, name: m.name })));
    
    for (const moto of allMotorcycles) {
      // Tentar encontrar config pelo ID gerado ou pelo nome original
      let config = getConfigForMoto(moto.id);
      
      // Se não encontrar pelo ID, tenta pelo nome da moto
      if (!config) {
        config = getConfigForMoto(moto.name);
      }
      
      console.log('[Index] Verificando moto:', moto.name, 'id:', moto.id, 'config encontrada:', !!config, config?.ativo);
      
      if (config && config.ativo) {
        filtered.push({
          ...moto,
          vendorConfig: config,
        });
      }
    }
    
    console.log('[Index] Motos filtradas para exibição:', filtered.length);
    return filtered.sort((a, b) => (a.vendorConfig?.ordem_exibicao || 0) - (b.vendorConfig?.ordem_exibicao || 0));
  }, [allMotorcycles, vendorConfigs, loadingVendor, loadingMotos, hasConfig, getConfigForMoto]);

  const loading = loadingMotos || loadingVendor;

  const handleDetailsClick = (bike: MotorcycleWithVendorConfig) => {
    setSelectedBike(bike);
    setShowDetailsModal(true);
  };

  const handleConsorcioClick = (bike: MotorcycleWithVendorConfig) => {
    setSelectedBike(bike);
    setShowConsorcioModal(true);
  };

  const handleFinanciamentoClick = (bike: MotorcycleWithVendorConfig) => {
    setSelectedBike(bike);
    setShowContactModal(true);
  };

  const handleLiberacredClick = (bike: MotorcycleWithVendorConfig) => {
    setSelectedBike(bike);
    setShowLiberacredModal(true);
  };

  const searchLower = search.toLowerCase().trim();

  // Normaliza categoria (remove acentos) para detectar "NÁUTICA"
  const isNautica = (categoria?: string) =>
    (categoria || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim() === "nautica";

  // Produtos náuticos do vendedor
  const nauticaProducts = useMemo(
    () => motorcycles.filter((m) => isNautica(m.category)),
    [motorcycles]
  );

  // Só mostra as guias se o vendedor tiver pelo menos 1 produto náutico
  const hasNautica = nauticaProducts.length > 0;
  const hasMotos = motorcycles.some((m) => !isNautica(m.category));
  // Somente náutica: abre direto na náutica, sem guias
  const effectiveTab: "motos" | "nautica" = hasNautica && !hasMotos ? "nautica" : activeTab;
  const showTabs = hasNautica && hasMotos;

  const baseList = effectiveTab === "nautica" && hasNautica
    ? nauticaProducts
    : motorcycles.filter((m) => !isNautica(m.category));

  const filteredMotorcycles = baseList.filter((moto) =>
    moto.name.toLowerCase().includes(searchLower)
  );

  const searchPlaceholder =
    effectiveTab === "nautica" && hasNautica ? "Qual Motor Deseja?" : "Qual Yamaha deseja?";

  const isNauticaTab = effectiveTab === "nautica" && hasNautica;

  return (
    <div className="min-h-screen bg-white">
      <Header isNautica={isNauticaTab} />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <SearchBar search={search} setSearch={setSearch} placeholder={searchPlaceholder} />

        {/* Guias MOTOS | NÁUTICA - só aparecem se o vendedor tiver produtos náuticos */}
        {!loading && showTabs && (
          <div className="flex justify-center gap-3 mb-6">
            <button
              onClick={() => setActiveTab("motos")}
              className={`px-6 py-2 rounded-full font-bold text-sm uppercase tracking-wide transition-all duration-300 border-2 border-[#003DA5] ${
                activeTab === "motos"
                  ? "bg-[#003DA5] text-white shadow-md"
                  : "bg-white text-[#003DA5] hover:bg-[#003DA5]/10"
              }`}
            >
              Motos
            </button>
            <button
              onClick={() => setActiveTab("nautica")}
              className={`px-6 py-2 rounded-full font-bold text-sm uppercase tracking-wide transition-all duration-300 border-2 border-[#003DA5] ${
                activeTab === "nautica"
                  ? "bg-[#003DA5] text-white shadow-md"
                  : "bg-white text-[#003DA5] hover:bg-[#003DA5]/10"
              }`}
            >
              Náutica
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-lg shadow-md p-4 space-y-4">
                <div className="w-full h-48 bg-muted animate-pulse rounded" />
                <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
                <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredMotorcycles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary text-lg">
              {search 
                ? "Nenhum resultado encontrado para sua busca." 
                : !hasConfig 
                  ? "Nenhum item configurado para este vendedor."
                  : "Nenhum item disponível no momento."
              }
            </p>
          </div>
        ) : (
          <>
            {/* Seção de Motos */}
            {filteredMotorcycles.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMotorcycles.map((bike) => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    vendorConfig={bike.vendorConfig}
                    isLancamento={isLancamento(bike.name)}
                    onDetailsClick={handleDetailsClick}
                    onConsorcioClick={handleConsorcioClick}
                    onFinanciamentoClick={handleFinanciamentoClick}
                    onLiberacredClick={handleLiberacredClick}
                  />
                ))}
              </div>
            )}

            {/* Seção Vantagens — Motos e Náutica são independentes */}
            {isNauticaTab ? (
              <VantagensConsorcio
                show={vendedor?.mostrarVantagensConsorcio === true && search.trim() === ""}
                titulo={vendedor?.vantagensNauticaTitulo || "Motor de Popa"}
                tituloDestaque={vendedor?.vantagensNauticaTitulo ? "" : "– Consórcio Yamaha!"}
                itens={
                  vendedor?.vantagensNauticaItens && vendedor.vantagensNauticaItens.length > 0
                    ? vendedor.vantagensNauticaItens
                    : vantagensNauticaDefault
                }
              />
            ) : (
              <VantagensConsorcio
                show={vendedor?.mostrarVantagensConsorcio === true && search.trim() === ""}
              />
            )}
          </>
        )}
        {/* Espaço extra para o botão "Voltar ao topo" não cobrir o rodapé */}
        <div className="h-20 md:h-0" />
      </main>

      {/* Footer - Compra Acelerada */}
      <footer className="mt-3 md:mt-4 py-2 md:py-3">
        <div className="container mx-auto px-4 text-center">
          <p className="text-foreground text-[10px] sm:text-xs md:text-sm">
            Site Criado Por: <span className="text-[#4b4b4b] font-semibold">Agiliza Sonhos</span>
          </p>
          <p className="text-foreground text-[10px] sm:text-xs md:text-sm mt-0.5">
            Quer Ter Um Site Como Este?{" "}
            <a
              href="https://wa.me/5594991894540?text=Quero%20Fazer%20Meu%20Site%20Yamaha!"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#003DA5] font-semibold hover:underline transition-all"
            >
              Clique Aqui!
            </a>
          </p>
        </div>
      </footer>

      {/* Modals */}
      <BikeDetailsModal
        bike={selectedBike}
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onConsorcioClick={handleConsorcioClick}
        agruparEmGeral={isNautica(selectedBike?.category)}
      />

      <ConsorcioModal
        bike={selectedBike}
        isOpen={showConsorcioModal}
        onClose={() => setShowConsorcioModal(false)}
        parcelasBloqueadas={selectedBike?.vendorConfig?.parcelas_bloqueadas}
        tabelasConsorcio={selectedBike?.vendorConfig?.tabelas_consorcio}
      />

      <ScrollToTopButton hidden={search.trim().length > 0} />

      <FinanciamentoModal
        bike={selectedBike}
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
      />

      <LiberacredModal
        bike={selectedBike}
        isOpen={showLiberacredModal}
        onClose={() => setShowLiberacredModal(false)}
        parcelasBloqueadas={selectedBike?.vendorConfig?.parcelas_bloqueadas}
        tabelasLiberacred={selectedBike?.vendorConfig?.tabelas_liberacred}
        parcelasLiberacredOcultar={selectedBike?.vendorConfig?.parcelas_liberacred_ocultar}
        entradasLiberacredOcultar={selectedBike?.vendorConfig?.entradas_liberacred_ocultar}
      />


    </div>
  );
};

export default Index;