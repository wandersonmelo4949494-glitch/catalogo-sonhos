import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Info,
  Ruler,
  Cog,
  Disc,
  Waves,
  Cpu,
  BatteryCharging,
  Radio,
  ClipboardList,
  Loader2,
} from "lucide-react";
import type { Motorcycle } from "@/data/motorcyclesData";
import { useVendedor } from "@/hooks/useVendedor";
import { useModalHistory } from "@/hooks/useModalHistory";
import { useInformacoesYamaha } from "@/hooks/useInformacoesYamaha";

interface BikeDetailsModalProps {
  bike: Motorcycle | null;
  isOpen: boolean;
  onClose: () => void;
  onConsorcioClick: (bike: Motorcycle) => void;
  /**
   * Quando true, ignora as categorias do banco e exibe toda a ficha técnica
   * em blocos chamados "GERAL" com no máximo 7 informações cada.
   * (Usado hoje apenas para produtos NÁUTICA — estrutura reutilizável.)
   */
  agruparEmGeral?: boolean;
}

const BLUE = "#003DA5";
const ITENS_POR_BLOCO_GERAL = 7;
const ORDEM_CATEGORIAS_PRIORITARIAS = ["MOTOR", "DIMENSOES", "SUSPENSAO", "FREIOS"];

const normalizeCategoryName = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();

const ICON_BY_CATEGORY: Record<string, React.ComponentType<{ className?: string }>> = {
  DIMENSOES: Ruler,
  DIMENSÕES: Ruler,
  MOTOR: Cog,
  FREIOS: Disc,
  SUSPENSAO: Waves,
  SUSPENSÃO: Waves,
  TECNOLOGIA: Cpu,
  BATERIA: BatteryCharging,
  "BATERIA AUXILIAR": BatteryCharging,
  ANATEL: Radio,
  OBSERVACOES: ClipboardList,
  OBSERVAÇÕES: ClipboardList,
};

const getCategoryIcon = (nome: string) => {
  const key = nome.toUpperCase().trim();
  return ICON_BY_CATEGORY[key] ?? ClipboardList;
};

export const BikeDetailsModal = ({
  bike,
  isOpen,
  onClose,
  agruparEmGeral = false,
}: BikeDetailsModalProps) => {
  const { vendedor } = useVendedor();
  const { categorias, mostrarObservacoes, observacoes, loading, hasData } =
    useInformacoesYamaha(bike?.name);

  useModalHistory(isOpen, onClose, "bike-details");

  // ============ GALERIA ============
  const [selectedImage, setSelectedImage] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) setSelectedImage(0);
  }, [isOpen, bike?.name]);

  const images = bike?.images ?? [];
  const safeSelected = Math.min(selectedImage, Math.max(0, images.length - 1));
  const currentImage = images[safeSelected];

  // Auto-play da galeria (5s). Trocar imagem manualmente reinicia o timer via dep.
  useEffect(() => {
    if (!isOpen || images.length <= 1) return;
    const t = setTimeout(() => {
      setSelectedImage((p) => (p + 1) % images.length);
    }, 5000);
    return () => clearTimeout(t);
  }, [isOpen, safeSelected, images.length]);

  const advanceImage = useCallback(() => {
    if (images.length <= 1) return;
    setSelectedImage((p) => (p + 1) % images.length);
  }, [images.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (touchStartX.current == null || touchEndX.current == null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (Math.abs(distance) < 50) return;
    if (distance > 0) setSelectedImage((p) => (p + 1) % images.length);
    else setSelectedImage((p) => (p - 1 + images.length) % images.length);
    touchStartX.current = null;
    touchEndX.current = null;
  };

  // ============ CATEGORIAS (montagem final com observação) ============
  const categoriasFinais = useMemo(() => {
    let list: Array<{ tipo: "categoria"; nome: string; itens: { label: string; valor: string }[] }>;

    if (agruparEmGeral) {
      // Junta todos os itens de todas as categorias e divide em blocos de 7,
      // todos sob o nome "GERAL".
      const todos = categorias.flatMap((c) => c.itens);
      list = [];
      for (let i = 0; i < todos.length; i += ITENS_POR_BLOCO_GERAL) {
        list.push({
          tipo: "categoria",
          nome: "GERAL",
          itens: todos.slice(i, i + ITENS_POR_BLOCO_GERAL),
        });
      }
    } else {
      const categoriasOrdenadas = [
        ...ORDEM_CATEGORIAS_PRIORITARIAS.flatMap((nomePrioritario) =>
          categorias.filter((categoria) => normalizeCategoryName(categoria.nome) === nomePrioritario)
        ),
        ...categorias.filter(
          (categoria) => !ORDEM_CATEGORIAS_PRIORITARIAS.includes(normalizeCategoryName(categoria.nome))
        ),
      ];

      list = categoriasOrdenadas.map((c) => ({
        tipo: "categoria" as const,
        nome: c.nome,
        itens: c.itens,
      }));
    }

    if (mostrarObservacoes && observacoes) {
      list.push({
        tipo: "categoria",
        nome: "OBSERVAÇÕES",
        itens: [{ label: "__obs__", valor: observacoes }],
      });
    }
    return list;
  }, [categorias, mostrarObservacoes, observacoes, agruparEmGeral]);

  const [catIndex, setCatIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setCatIndex(0);
      setAutoPlay(true);
    }
  }, [isOpen, bike?.name]);

  useEffect(() => {
    if (catIndex >= categoriasFinais.length) setCatIndex(0);
  }, [categoriasFinais.length, catIndex]);

  useEffect(() => {
    if (!isOpen || !autoPlay || categoriasFinais.length <= 1) return;
    const t = setTimeout(() => {
      setCatIndex((p) => (p + 1) % categoriasFinais.length);
    }, 7000);
    return () => clearTimeout(t);
  }, [isOpen, autoPlay, catIndex, categoriasFinais.length]);

  const goPrevCat = useCallback(() => {
    setCatIndex((p) => (p - 1 + categoriasFinais.length) % Math.max(categoriasFinais.length, 1));
  }, [categoriasFinais.length]);
  const goNextCat = useCallback(() => {
    setCatIndex((p) => (p + 1) % Math.max(categoriasFinais.length, 1));
  }, [categoriasFinais.length]);

  // ===== Navegação por gesto (celular/tablet) =====
  const catTouchStartX = useRef<number | null>(null);
  const catTouchStartY = useRef<number | null>(null);
  const CAT_SWIPE_MIN = 50;

  const handleCatTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    catTouchStartX.current = t.clientX;
    catTouchStartY.current = t.clientY;
  };

  const handleCatTouchEnd = (e: React.TouchEvent) => {
    if (catTouchStartX.current === null || catTouchStartY.current === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - catTouchStartX.current;
    const dy = t.clientY - catTouchStartY.current;
    catTouchStartX.current = null;
    catTouchStartY.current = null;
    if (Math.abs(dx) < CAT_SWIPE_MIN || Math.abs(dx) <= Math.abs(dy)) return;
    if (categoriasFinais.length <= 1) return;
    if (dx < 0) goNextCat();
    else goPrevCat();
  };


  // ============ WHATSAPP / CONTATO ============
  const whatsappIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/whatscolorido.png";
  const instagramIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/instacolorido.png";

  const handleWhatsAppDirect = () => {
    if (!vendedor?.whatsapp || !bike) return;
    const phone = vendedor.whatsapp.replace(/\D/g, "");
    const message = `Acessei o site, consultei a ficha técnica e tenho interesse na ${bike.name}.`;
    window.open(
      `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  const formatPhoneDisplay = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    let clean = digits;
    if (clean.length > 10 && clean.startsWith("55")) {
      clean = clean.slice(2);
    }
    if (clean.length === 10) {
      return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
    }
    if (clean.length === 11) {
      return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
    }
    return phone;
  };

  const instagramUrl = vendedor?.instagram
    ? vendedor.instagram.startsWith("http")
      ? vendedor.instagram
      : `https://instagram.com/${vendedor.instagram.replace("@", "")}`
    : null;


  if (!bike) return null;

  const currentCat = categoriasFinais[catIndex];
  const CategoryIcon = currentCat ? getCategoryIcon(currentCat.nome) : ClipboardList;
  const isObsCat = currentCat?.nome?.toUpperCase() === "OBSERVAÇÕES";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto p-0 bg-white rounded-2xl">
        <DialogTitle className="sr-only">{bike.name} - Ficha Técnica</DialogTitle>
        <DialogDescription className="sr-only">
          Ficha técnica detalhada da {bike.name}
        </DialogDescription>

        {/* ============ FAIXA SUPERIOR AZUL (IDÊNTICA AO FINANCIAMENTO) ============ */}
        {vendedor && (
          <div className="relative bg-[#003DA5] text-white rounded-t-xl overflow-hidden">
            {/* Botão Fechar */}
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="absolute top-1 right-1 z-50 w-6 h-6 flex items-center justify-center bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all"
            >
              <span className="text-white text-lg font-bold">✕</span>
            </button>

            <div className="px-4 py-4 md:px-8 md:py-3">
              {/* Layout CELULAR */}
              <div className="flex items-start gap-4 md:hidden">
                <div className="flex-shrink-0 mt-1">
                  <div className="relative">
                    {vendedor.logoUrl && (
                      <div className="absolute -top-2 -right-2 w-12 aspect-square rounded-full shadow-xl overflow-hidden z-10">
                        <img src={vendedor.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="bg-white p-1 rounded-2xl shadow-xl">
                      <img src={vendedor.fotoPerfilUrl} alt={vendedor.nome} className="w-28 h-28 rounded-xl object-cover" />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <h2 className="text-2xl font-display font-bold tracking-wide">{vendedor.nome}</h2>
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    {vendedor.whatsapp && (
                      <button onClick={handleWhatsAppDirect} className="flex items-center gap-1.5 bg-white text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md hover:bg-gray-50 transition-all">
                        <img src={whatsappIcon} className="w-4 h-4 flex-shrink-0" alt="WhatsApp" />
                        <span className="whitespace-nowrap">{formatPhoneDisplay(vendedor.whatsapp)}</span>
                      </button>
                    )}
                    {instagramUrl && (
                      <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md hover:bg-gray-50 transition-all max-w-full overflow-hidden">
                        <img src={instagramIcon} className="w-4 h-4 flex-shrink-0" alt="Instagram" />
                        <span className="truncate max-w-[140px]">@{vendedor.instagram.replace("@", "")}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Layout PC/TABLET */}
              <div className="hidden md:flex items-center justify-between gap-6">
                <div className="flex-shrink-0">
                  <div className="bg-white p-1 rounded-2xl shadow-xl">
                    <img src={vendedor.fotoPerfilUrl} alt={vendedor.nome} className="w-28 h-28 lg:w-32 lg:h-32 rounded-xl object-cover" />
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-3">
                  <div>
                    <h2 className="text-3xl font-display font-bold tracking-wide">{vendedor.nome}</h2>
                    <p className="text-white/90 text-sm">Ficha Técnica — Conheça todos os detalhes!</p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {vendedor.whatsapp && (
                      <button onClick={handleWhatsAppDirect} className="flex items-center gap-2 bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-semibold shadow-md hover:bg-gray-50 hover:scale-105 transition-all">
                        <img src={whatsappIcon} className="w-5 h-5 flex-shrink-0" alt="WhatsApp" />
                        <span className="whitespace-nowrap">{formatPhoneDisplay(vendedor.whatsapp)}</span>
                      </button>
                    )}
                    {instagramUrl && (
                      <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-semibold shadow-md hover:bg-gray-50 hover:scale-105 transition-all">
                        <img src={instagramIcon} className="w-5 h-5 flex-shrink-0" alt="Instagram" />
                        <span className="whitespace-nowrap">@{vendedor.instagram.replace("@", "")}</span>
                      </a>
                    )}
                  </div>
                </div>

                {vendedor.logoUrl && (
                  <div className="flex-shrink-0 bg-white rounded-xl p-2 shadow-xl overflow-hidden">
                    <img src={vendedor.logoUrl} alt="Logo Concessionária" className="w-16 h-16 lg:w-20 lg:h-20 object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============ TÍTULO ============ */}
        <div className="bg-slate-50/50 pt-6 md:pt-8 pb-2 md:pb-3 text-center px-4">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.24em] text-[#003DA5] mb-1">
            Ficha Técnica
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-extrabold tracking-tight text-slate-900">
            {bike.name}
          </h2>
        </div>


        {/* ============ CORPO ============ */}
        <div className="p-4 md:p-6 lg:p-8 bg-slate-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
            {/* ============ ESQUERDA: GALERIA ============ */}
            <div className="flex flex-col gap-3">
              <div
                className="relative bg-white rounded-2xl shadow-[0_10px_40px_-15px_rgba(0,61,165,0.25)] border border-slate-100 overflow-hidden flex items-center justify-center min-h-[240px] md:min-h-[340px]"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {currentImage ? (
                  <img
                    key={currentImage.url}
                    src={currentImage.url}
                    alt={`${bike.name} - ${currentImage.color || ""}`}
                    onClick={advanceImage}
                    className="w-full h-full object-contain max-h-[280px] md:max-h-[380px] p-4 animate-fade-in cursor-pointer select-none"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://via.placeholder.com/600x400?text=Moto";
                    }}
                  />
                ) : (
                  <div className="text-slate-400 text-sm">Sem imagem disponível</div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setSelectedImage((p) => (p - 1 + images.length) % images.length)
                      }
                      aria-label="Imagem anterior"
                      className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white shadow-md rounded-full items-center justify-center transition-all"
                      style={{ color: BLUE }}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setSelectedImage((p) => (p + 1) % images.length)}
                      aria-label="Próxima imagem"
                      className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white shadow-md rounded-full items-center justify-center transition-all"
                      style={{ color: BLUE }}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1 px-0.5 justify-start md:justify-center">
                  {images.map((image, index) => {
                    const active = safeSelected === index;
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        aria-label={`Miniatura ${index + 1}`}
                        className={`relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-white ${
                          active
                            ? "shadow-md scale-105"
                            : "opacity-60 hover:opacity-100"
                        }`}
                        style={{
                          borderColor: active ? BLUE : "transparent",
                          boxShadow: active
                            ? `0 6px 18px -8px ${BLUE}66`
                            : undefined,
                        }}
                      >
                        <img
                          src={image.url}
                          alt={image.color}
                          className="w-full h-full object-contain p-1"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://via.placeholder.com/80?text=Moto";
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ============ DIREITA: CATEGORIAS ============ */}
            <div className="flex flex-col">
              {loading ? (
                <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center text-slate-500">
                  <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: BLUE }} />
                  <span className="text-sm">Carregando ficha técnica…</span>
                </div>
              ) : !hasData && !mostrarObservacoes ? (
                <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center text-center px-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${BLUE}12`, color: BLUE }}
                  >
                    <Info className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">
                    Ficha técnica em breve
                  </h3>
                  <p className="text-sm text-slate-500 max-w-xs">
                    A ficha técnica ainda não foi cadastrada.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col h-full">
                  {/* Header categoria + botão play/pause */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 md:w-12 md:h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm"
                        style={{
                          backgroundColor: `${BLUE}10`,
                          color: BLUE,
                        }}
                      >
                        <CategoryIcon className="w-5 h-5 md:w-6 md:h-6" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">
                          Categoria
                        </span>
                        <h3 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-800 truncate">
                          {currentCat?.nome ?? "—"}
                        </h3>
                      </div>
                    </div>

                    {categoriasFinais.length > 1 && (
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {autoPlay && (
                          <span className="text-[10px] font-light text-slate-500 leading-none">
                            Para ler, pause aqui!
                          </span>
                        )}
                        <button
                          onClick={() => setAutoPlay((p) => !p)}
                          aria-label={autoPlay ? "Pausar" : "Reproduzir"}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold shadow-sm transition-all"
                          style={{
                            backgroundColor: autoPlay ? `${BLUE}10` : BLUE,
                            color: autoPlay ? BLUE : "white",
                          }}
                        >
                          {autoPlay ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Reproduzir</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cards da categoria */}
                  <div
                    className="relative flex-1 min-h-[280px]"
                    onTouchStart={handleCatTouchStart}
                    onTouchEnd={handleCatTouchEnd}
                  >
                    <div
                      key={catIndex}
                      className="animate-fade-in grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {isObsCat ? (
                        <div className="sm:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_8px_24px_-12px_rgba(0,61,165,0.15)] flex gap-4">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${BLUE}12`, color: BLUE }}
                          >
                            <Info className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400 mb-1">
                              Informações adicionais
                            </p>
                            <p className="text-sm md:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                              {currentCat?.itens?.[0]?.valor}
                            </p>
                          </div>
                        </div>
                      ) : (
                        currentCat?.itens?.map((it, i) => (
                          <div
                            key={i}
                            className="bg-white border border-slate-100 rounded-2xl p-4 shadow-[0_8px_24px_-14px_rgba(0,61,165,0.18)] hover:shadow-[0_10px_28px_-10px_rgba(0,61,165,0.28)] hover:-translate-y-0.5 transition-all"
                          >
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-1.5">
                              {it.label}
                            </p>
                            <p className="text-base md:text-lg font-bold text-slate-800 leading-snug">
                              {it.valor}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Controles de navegação */}
                  {categoriasFinais.length > 1 && (
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <button
                        onClick={goPrevCat}
                        aria-label="Categoria anterior"
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
                        style={{ color: BLUE }}
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-2 flex-wrap justify-center">
                        {categoriasFinais.map((c, i) => {
                          const active = i === catIndex;
                          return (
                            <button
                              key={`${c.nome}-${i}`}
                              onClick={() => setCatIndex(i)}
                              aria-label={`Ir para ${c.nome}`}
                              className="rounded-full transition-all"
                              style={{
                                width: active ? 22 : 8,
                                height: 8,
                                backgroundColor: active ? BLUE : "#cbd5e1",
                              }}
                            />
                          );
                        })}
                      </div>

                      <button
                        onClick={goNextCat}
                        aria-label="Próxima categoria"
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
                        style={{ color: BLUE }}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ============ BOTÃO WHATSAPP ============ */}
          <div className="mt-6 md:mt-8">
            <Button
              onClick={handleWhatsAppDirect}
              className="w-full text-white rounded-full py-6 text-base md:text-lg font-bold shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: BLUE }}
            >
              <img src={whatsappIcon} className="w-6 h-6 mr-2" alt="WhatsApp" />
              Entre em contato pelo WhatsApp!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
