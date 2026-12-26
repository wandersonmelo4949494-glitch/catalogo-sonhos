import { useState, useEffect, useRef } from "react";
import domtoimage from "dom-to-image-more";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { NoticeContent } from "@/components/notice/NoticeLayout";
import { Share2, SmartphoneNfc, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Motorcycle } from "@/data/motorcyclesData";
import type { LiberacredPlano } from "@/types/liberacred";
import { subscribeToLiberacred } from "@/services/liberacredService";
import { useVendedor } from "@/hooks/useVendedor";
import { useModalHistory } from "@/hooks/useModalHistory";
import { useIsMobile } from "@/hooks/use-mobile";

interface LiberacredModalProps {
  bike: Motorcycle | null;
  isOpen: boolean;
  onClose: () => void;
  parcelasBloqueadas?: number[];
  tabelasLiberacred?: string[];
  parcelasLiberacredOcultar?: number[] | null;
  entradasLiberacredOcultar?: number[] | null;
}

const BRAND = "#003DA5";

const formatBRL = (v: number | null | undefined) =>
  Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const LiberacredModal = ({
  bike,
  isOpen,
  onClose,
  parcelasBloqueadas = [],
  tabelasLiberacred = [],
  parcelasLiberacredOcultar,
  entradasLiberacredOcultar,
}: LiberacredModalProps) => {
  const parcelasOcultas = Array.isArray(parcelasLiberacredOcultar) ? parcelasLiberacredOcultar : [];
  const entradasOcultas = Array.isArray(entradasLiberacredOcultar) ? entradasLiberacredOcultar : [];
  const isPlanoVisivel = (p: LiberacredPlano) =>
    !parcelasBloqueadas.includes(p.quantidade_parcelas) &&
    !parcelasOcultas.includes(Number(p.quantidade_parcelas)) &&
    !entradasOcultas.includes(Number(p.entrada_percentual));
  const [planos, setPlanos] = useState<LiberacredPlano[]>([]);
  const [parcelaSelecionada, setParcelaSelecionada] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [firstImageLoaded, setFirstImageLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showInAppWarning, setShowInAppWarning] = useState(false);
  const [showIosWarning, setShowIosWarning] = useState(false);
  const { vendedor } = useVendedor();
  const modalRef = useRef<HTMLDivElement>(null);

  useModalHistory(isOpen, onClose, 'liberacred');

  const instagramIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/instacolorido.png";
  const whatsappIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/whatscolorido.png";

  useEffect(() => {
    if (isOpen) {
      setFirstImageLoaded(false);
      setCurrentImage(0);
      setParcelaSelecionada(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!bike || !isOpen) return;
    setIsLoading(true);

    if (!tabelasLiberacred || tabelasLiberacred.length === 0) {
      setPlanos([]);
      setIsLoading(false);
      return;
    }

    const unsubscribe = subscribeToLiberacred(bike.name, tabelasLiberacred, (data) => {
      setPlanos(data);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [bike, isOpen, tabelasLiberacred]);

  useEffect(() => {
    if (!bike?.images?.length) return;
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1 >= bike.images.length ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(interval);
  }, [bike]);

  // ===== Carrossel dos blocos de planos (mesma lógica do modal de Informações) =====
  const [planoIndex, setPlanoIndex] = useState(0);
  const isMobile = useIsMobile();
  const planoTouchStartX = useRef<number | null>(null);
  const planoTouchStartY = useRef<number | null>(null);
  const PLANO_SWIPE_MIN = 50;

  // Derivações puras (sem hooks) — usadas pelos efeitos abaixo
  const planosVisiveisCalc = planos.filter(isPlanoVisivel);
  const opcoesParcelasCalc = Array.from(
    new Set(planosVisiveisCalc.map((p) => p.quantidade_parcelas))
  ).sort((a, b) => a - b);
  const parcelaAtivaCalc =
    parcelaSelecionada !== null && opcoesParcelasCalc.includes(parcelaSelecionada)
      ? parcelaSelecionada
      : opcoesParcelasCalc[opcoesParcelasCalc.length - 1] ?? null;
  const planosFiltradosCount = planosVisiveisCalc.filter(
    (p) => p.quantidade_parcelas === parcelaAtivaCalc
  ).length;
  const planoPageCount = isMobile ? planosFiltradosCount : Math.ceil(planosFiltradosCount / 3);

  useEffect(() => {
    if (isOpen) setPlanoIndex(0);
  }, [isOpen, bike?.name, parcelaAtivaCalc]);

  useEffect(() => {
    if (planoIndex >= planoPageCount) setPlanoIndex(0);
  }, [planoPageCount, planoIndex]);

  if (!bike) return null;

  const isInAppBrowser = (): boolean => {
    const ua = navigator.userAgent.toLowerCase();
    return /instagram|fbav|fban|fb_iab|messenger|twitter|tiktok|musical_ly|bytedancewebview|snapchat|linkedin|telegram|tg\//i.test(ua);
  };

  const isIOS = (): boolean => {
    const ua = navigator.userAgent;
    return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  };

  const handlePrintModal = async () => {
    if (!modalRef.current || isSaving) return;
    if (isIOS()) { setShowIosWarning(true); return; }
    if (isInAppBrowser()) { setShowInAppWarning(true); return; }

    setIsSaving(true);
    try {
      const targetWidth = 2460;
      const targetHeight = 3055;
      const clone = modalRef.current.cloneNode(true) as HTMLElement;

      clone.style.position = 'absolute';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      clone.style.width = '800px';
      clone.style.height = 'auto';
      clone.style.overflow = 'visible';
      clone.style.backgroundColor = '#ffffff';
      document.body.appendChild(clone);

      const hideElements = clone.querySelectorAll('[data-html2canvas-ignore="true"], .print-hide');
      hideElements.forEach(el => el.remove());

      const mobileElements = clone.querySelectorAll('.md\\:hidden');
      const pcElements = clone.querySelectorAll('.hidden.md\\:flex');
      mobileElements.forEach(el => (el as HTMLElement).style.display = 'none');
      pcElements.forEach(el => { (el as HTMLElement).style.display = 'flex'; });

      const watermarkGrids = clone.querySelectorAll('.watermark-grid');
      watermarkGrids.forEach(el => (el as HTMLElement).style.animation = 'none');

      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 300));

      const cloneHeight = clone.scrollHeight;
      const cloneWidth = clone.offsetWidth;

      const dataUrl = await domtoimage.toJpeg(clone, {
        quality: 0.88,
        width: cloneWidth,
        height: cloneHeight,
        style: { transform: 'scale(1)', transformOrigin: 'top left', imageRendering: 'high-quality' },
        bgcolor: '#ffffff',
        cacheBust: true,
      });

      document.body.removeChild(clone);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = dataUrl;
      });

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = targetWidth;
      finalCanvas.height = targetHeight;
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) throw new Error('Erro ao criar canvas');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);

      const imgAspect = img.width / img.height;
      const targetAspect = targetWidth / targetHeight;
      let drawWidth, drawHeight, offsetX, offsetY;
      if (imgAspect > targetAspect) {
        drawWidth = targetWidth;
        drawHeight = targetWidth / imgAspect;
        offsetX = 0;
        offsetY = (targetHeight - drawHeight) / 2;
      } else {
        drawHeight = targetHeight;
        drawWidth = targetHeight * imgAspect;
        offsetX = (targetWidth - drawWidth) / 2;
        offsetY = 0;
      }
      ctx.drawImage(img, Math.round(offsetX), Math.round(offsetY), Math.round(drawWidth), Math.round(drawHeight));

      const link = document.createElement('a');
      link.download = `liberacred-${bike.name}.jpg`;
      link.href = finalCanvas.toDataURL('image/jpeg', 0.88);
      link.click();
    } catch (error) {
      console.error('Erro ao gerar imagem:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleWhatsApp = () => {
    if (!vendedor?.whatsapp) return;
    const phone = vendedor.whatsapp.replace(/\D/g, "");
    const message = `Acessei o site e quero fazer o Liberacred da ${bike.name}!`;
    window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const instagramUrl = vendedor?.instagram
    ? vendedor.instagram.startsWith("http")
      ? vendedor.instagram
      : `https://instagram.com/${vendedor.instagram.replace("@", "")}`
    : null;

  const formatPhoneDisplay = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    let clean = digits;
    if (clean.length > 10 && clean.startsWith("55")) clean = clean.slice(2);
    if (clean.length === 10) return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
    if (clean.length === 11) return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
    return phone;
  };

  // Filtra planos respeitando parcelas bloqueadas do vendedor
  const planosVisiveis = planos.filter(isPlanoVisivel);

  // Opções de parcelas existentes (dinâmicas, sem valores fixos)
  const opcoesParcelas = Array.from(
    new Set(planosVisiveis.map((p) => p.quantidade_parcelas))
  ).sort((a, b) => a - b);

  const parcelaAtiva =
    parcelaSelecionada !== null && opcoesParcelas.includes(parcelaSelecionada)
      ? parcelaSelecionada
      : opcoesParcelas[opcoesParcelas.length - 1] ?? null;

  const planosFiltrados = planosVisiveis.filter(
    (p) => p.quantidade_parcelas === parcelaAtiva
  );

  const goPrevPlano = () => {
    if (planoPageCount <= 1) return;
    setPlanoIndex((p) => (p - 1 + planoPageCount) % planoPageCount);
  };
  const goNextPlano = () => {
    if (planoPageCount <= 1) return;
    setPlanoIndex((p) => (p + 1) % planoPageCount);
  };

  const handlePlanoTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    planoTouchStartX.current = t.clientX;
    planoTouchStartY.current = t.clientY;
  };
  const handlePlanoTouchEnd = (e: React.TouchEvent) => {
    if (planoTouchStartX.current === null || planoTouchStartY.current === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - planoTouchStartX.current;
    const dy = t.clientY - planoTouchStartY.current;
    planoTouchStartX.current = null;
    planoTouchStartY.current = null;
    if (Math.abs(dx) < PLANO_SWIPE_MIN || Math.abs(dx) <= Math.abs(dy)) return;
    if (dx < 0) goNextPlano();
    else goPrevPlano();
  };

  const safePlanoIndex = Math.min(planoIndex, Math.max(0, planoPageCount - 1));
  // A última página mantém três balões, sem deixar espaço vazio no final.
  const planoOffset = isMobile ? safePlanoIndex : Math.min(safePlanoIndex * 3, Math.max(0, planosFiltrados.length - 3));
  const planoAtual = planosFiltrados[safePlanoIndex];

  // Centralizar e ampliar blocos quando houver apenas 1 ou 2 blocos disponíveis
  const fewBlocks = planosFiltrados.length === 1 || planosFiltrados.length === 2;

  // Valor base do plano / valor da moto para o rodapé
  const valorBasePlano = planosVisiveis.find((p) => p.valor_base_plano)?.valor_base_plano;

  return (
    <>
    <style>{`
      @media (min-width: 768px) and (max-width: 1199px) {
        .liberacred-plan-card {
          min-width: 0;
          container-type: inline-size;
        }
        .liberacred-plan-card .liberacred-plan-body {
          min-width: 0;
          padding: 6px;
        }
        .liberacred-plan-card .liberacred-plan-monthly {
          min-width: 0;
          padding-left: 4px;
          padding-right: 4px;
        }
        .liberacred-plan-card .liberacred-plan-value {
          font-size: clamp(0.75rem, 11cqw, 1.125rem);
        }
        .liberacred-plan-card .liberacred-plan-total {
          font-size: clamp(0.625rem, 9cqw, 0.875rem);
        }
        .liberacred-plan-card .liberacred-plan-label {
          letter-spacing: normal;
        }
        .liberacred-plan-card .liberacred-plan-value,
        .liberacred-plan-card .liberacred-plan-total,
        .liberacred-plan-card .liberacred-plan-label {
          white-space: normal;
          overflow-wrap: anywhere;
          max-width: 100%;
        }
        .liberacred-plan-card .liberacred-plan-body > div {
          min-width: 0;
          overflow-wrap: anywhere;
        }
      }
      @media (max-width: 767px) {
        .liberacred-modal-shell {
          top: calc(env(safe-area-inset-top) + 0.75rem) !important;
          right: 0.75rem !important;
          left: 0.75rem !important;
          width: auto !important;
          max-width: calc(100vw - 1.5rem) !important;
          height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 1.5rem) !important;
          max-height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 1.5rem) !important;
          transform: none !important;
          display: block !important;
          overflow: hidden !important;
          padding: 0 !important;
          gap: 0 !important;
        }
        .liberacred-modal-scroll {
          height: 100%;
          min-height: 0;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
        }
      }
    `}</style>
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="liberacred-modal-shell max-w-6xl max-h-[90vh] overflow-y-auto overflow-x-hidden p-4 md:p-6 gap-2 md:gap-4">
        <DialogTitle className="sr-only">{bike.name} - Liberacred</DialogTitle>
        <DialogDescription className="sr-only">Planos Liberacred para {bike.name}</DialogDescription>
        <button
          onClick={onClose}
          className="absolute top-1 right-1 z-50 hidden w-6 h-6 items-center justify-center bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all print-hide max-md:flex"
          data-html2canvas-ignore="true"
        >
          <span className="text-white text-lg font-bold">✕</span>
        </button>
        <div ref={modalRef} className="liberacred-modal-scroll bg-white">
          {/* ===== HEADER ===== */}
          {vendedor && (
            <div className="relative text-white rounded-t-xl overflow-hidden" style={{ backgroundColor: BRAND }}>
              <button
                onClick={onClose}
                className="absolute top-1 right-1 z-50 w-6 h-6 items-center justify-center bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all print-hide hidden md:flex"
                data-html2canvas-ignore="true"
              >
                <span className="text-white text-lg font-bold">✕</span>
              </button>

              <div className="px-4 py-4 md:px-8 md:py-3">
                {/* Mobile */}
                <div className="flex items-start gap-4 md:hidden">
                  <div className="flex-shrink-0 mt-1">
                    <div className="relative">
                      {vendedor.logoUrl && (
                        <div className="absolute -top-2 -right-2 w-12 md:w-14 aspect-square rounded-full shadow-xl overflow-hidden z-10">
                          <img src={vendedor.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="bg-white p-1 rounded-2xl shadow-xl">
                        <img src={vendedor.fotoPerfilUrl} alt={vendedor.nome} className="w-28 h-28 rounded-xl object-cover" />
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="text-left">
                      <h2 className="text-2xl font-display font-bold tracking-wide">{vendedor.nome}</h2>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {vendedor.whatsapp && (
                        <button onClick={handleWhatsApp} className="flex items-center gap-1.5 bg-white text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md">
                          <img src={whatsappIcon} className="w-4 h-4 flex-shrink-0" alt="WhatsApp" />
                          <span className="whitespace-nowrap">{formatPhoneDisplay(vendedor.whatsapp)}</span>
                        </button>
                      )}
                      {instagramUrl && (
                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md max-w-full overflow-hidden">
                          <img src={instagramIcon} className="w-4 h-4 flex-shrink-0" alt="Instagram" />
                          <span className="truncate max-w-[140px]">@{vendedor.instagram.replace("@", "")}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Desktop/Tablet */}
                <div className="hidden md:flex items-center justify-between gap-6">
                  <div className="flex-shrink-0">
                    <div className="bg-white p-1 rounded-2xl shadow-xl">
                      <img src={vendedor.fotoPerfilUrl} alt={vendedor.nome} className="w-28 h-28 lg:w-32 lg:h-32 rounded-xl object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-3">
                    <div>
                      <h2 className="text-3xl font-display font-bold tracking-wide">{vendedor.nome}</h2>
                      <p className="text-white/90 text-sm">Realize Seu Sonho com o Liberacred!</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      {vendedor.whatsapp && (
                        <button onClick={handleWhatsApp} className="flex items-center gap-2 bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-semibold shadow-md hover:scale-105 transition-all">
                          <img src={whatsappIcon} className="w-5 h-5 flex-shrink-0" alt="WhatsApp" />
                          <span className="whitespace-nowrap">{formatPhoneDisplay(vendedor.whatsapp)}</span>
                        </button>
                      )}
                      {instagramUrl && (
                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-semibold shadow-md hover:scale-105 transition-all">
                          <img src={instagramIcon} className="w-5 h-5 flex-shrink-0" alt="Instagram" />
                          <span className="whitespace-nowrap">@{vendedor.instagram.replace("@", "")}</span>
                        </a>
                      )}
                    </div>
                  </div>
                  {vendedor.logoUrl && (
                    <div className="flex-shrink-0 bg-white rounded-xl p-2 shadow-xl mt-4 overflow-hidden">
                      <img src={vendedor.logoUrl} alt="Logo Concessionária" className="w-16 h-16 lg:w-20 lg:h-20 object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div>
          {/* ===== TÍTULO ===== */}
          <DialogHeader className="space-y-0 md:space-y-1.5">
            <DialogTitle className="text-2xl md:text-3xl font-display font-bold tracking-wide text-center mt-1 md:mt-4 mb-0 md:mb-1 leading-none">
              <span className="block md:inline">Yamaha Liberacred -</span> {bike.name}
            </DialogTitle>
          </DialogHeader>

          {/* ===== CONTEÚDO PRINCIPAL ===== */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.35fr] gap-2 md:gap-6 mt-1 md:mt-4 px-2 md:px-4">
            {/* Imagem */}
            <div className="relative flex items-center justify-center min-h-[360px] md:min-h-[420px] bg-white rounded-2xl px-4 py-0 md:p-6 overflow-hidden md:mt-2 self-start">
              {!firstImageLoaded && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-gray-200 rounded-full animate-spin" style={{ borderTopColor: BRAND }} />
                  <p className="text-sm text-gray-500">Carregando imagem...</p>
                </div>
              )}
              <img
                src={bike.images[currentImage]?.url}
                alt={bike.name}
                className={`w-full h-full object-contain scale-[1.15] md:scale-[1.35] ${!firstImageLoaded ? 'hidden' : ''}`}
                onLoad={() => { if (!firstImageLoaded) setFirstImageLoaded(true); }}
              />
            </div>

            {/* Cards de planos */}
            <div className="flex flex-col gap-3 md:gap-4 md:min-w-0">
              {isLoading && (
                <div className="flex items-center justify-center py-10">
                  <div className="w-8 h-8 border-4 border-gray-200 rounded-full animate-spin" style={{ borderTopColor: BRAND }} />
                </div>
              )}

              {!isLoading && planosVisiveis.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  Nenhum plano Liberacred disponível no momento!
                </div>
              )}

              {!isLoading && planosVisiveis.length > 0 && (
                <>
                {opcoesParcelas.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs md:text-sm font-semibold text-gray-600 text-center uppercase tracking-wider">
                      Escolha o número de parcelas:
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {opcoesParcelas.map((qtd) => {
                        const ativo = qtd === parcelaAtiva;
                        return (
                          <button
                            key={qtd}
                            type="button"
                            onClick={() => setParcelaSelecionada(qtd)}
                            className={`min-w-[64px] rounded-full border-2 px-4 py-2 text-sm md:text-base font-bold transition-all ${
                              ativo ? "text-white shadow-md scale-105" : "bg-white hover:bg-gray-50"
                            }`}
                            style={{
                              borderColor: BRAND,
                              backgroundColor: ativo ? BRAND : undefined,
                              color: ativo ? "#fff" : BRAND,
                            }}
                          >
                            {qtd}x
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div
                  className="relative"
                  onTouchStart={handlePlanoTouchStart}
                  onTouchEnd={handlePlanoTouchEnd}
                >
                  <div className="overflow-hidden">
                    <div
                      className={`flex items-stretch transition-transform duration-300 ease-out -mx-1.5 md:mx-0 ${fewBlocks ? "justify-center" : ""} [--lc-item:45%] md:[--lc-item:33.3333333333%]`}
                      style={{
                        transform: fewBlocks ? "none" : `translateX(calc(var(--lc-item) * -${planoOffset}))`,
                        ...(fewBlocks
                          ? { ["--lc-item" as string]: planosFiltrados.length === 1 ? "92%" : "48%" }
                          : {}),
                      }}
                    >
                    {planosFiltrados.map((planoAtual) => (
                    <div
                      key={planoAtual.id}
                      className="shrink-0 basis-[var(--lc-item)] w-[var(--lc-item)] px-1.5 flex"
                    >
                    <div
                      className="liberacred-plan-card relative rounded-2xl overflow-hidden shadow-md bg-white border-2 flex flex-col w-full animate-fade-in"
                      style={{ borderColor: BRAND }}
                    >

                      {/* Marca d'água */}
                      {vendedor?.nome && (
                        <div className="absolute inset-0 z-[100] pointer-events-none">
                          <div className="watermark-grid">
                            {Array.from({ length: 40 }).map((_, i) => (
                              <span key={i} className="watermark-text">{vendedor.nome}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Cabeçalho do card */}
                      <div className="relative z-10 text-white text-center py-3 px-2" style={{ backgroundColor: BRAND }}>
                        <div className="text-[10px] uppercase tracking-widest opacity-90">Entrada</div>
                        <div className="text-3xl font-extrabold leading-none mt-0.5">
                          {planoAtual.entrada_percentual}%
                        </div>
                      </div>

                      {/* Corpo */}
                      <div className="liberacred-plan-body relative z-10 p-3 flex flex-col gap-2 flex-1">
                        <div className="liberacred-plan-monthly rounded-lg px-3 py-3 text-center text-white" style={{ backgroundColor: BRAND }}>
                          <div className="liberacred-plan-label text-[10px] uppercase tracking-wider opacity-90 whitespace-nowrap">Parcela mensal</div>
                          <div className="liberacred-plan-value text-xl md:text-2xl font-extrabold leading-tight my-1 whitespace-nowrap">{formatBRL(planoAtual.valor_parcela)}</div>
                          <div className="text-[11px] opacity-90 mt-0.5">em {planoAtual.quantidade_parcelas}x</div>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-1.5 text-center">
                          <div className="liberacred-plan-label text-[9px] uppercase text-gray-500 tracking-wider whitespace-nowrap">Valor acumulado</div>
                          <div className="liberacred-plan-total text-sm font-bold text-gray-900 whitespace-nowrap">{formatBRL(planoAtual.valor_acumulado)}</div>
                        </div>

                        {planoAtual.frase_campanha && (
                          <div
                            className="mt-auto rounded-lg border-l-4 bg-blue-50 px-2 py-2 text-[11px] leading-snug text-gray-700 italic"
                            style={{ borderColor: BRAND }}
                          >
                            {planoAtual.frase_campanha}
                          </div>
                        )}
                      </div>
                    </div>
                    </div>
                    ))}
                    </div>
                  </div>


                  {/* Controles de navegação do carrossel */}
                  {planoPageCount > 1 && (
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <button
                        onClick={goPrevPlano}
                        aria-label="Bloco anterior"
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
                        style={{ color: BRAND }}
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-2 flex-wrap justify-center">
                        {planosFiltrados.slice(0, planoPageCount).map((p, i) => {
                          const active = i === safePlanoIndex;
                          return (
                            <button
                              key={`${p.id}-${i}`}
                              onClick={() => setPlanoIndex(i)}
                              aria-label={`Ir para o bloco ${i + 1}`}
                              className="rounded-full transition-all"
                              style={{
                                width: active ? 22 : 8,
                                height: 8,
                                backgroundColor: active ? BRAND : "#cbd5e1",
                              }}
                            />
                          );
                        })}
                      </div>

                      <button
                        onClick={goNextPlano}
                        aria-label="Próximo bloco"
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
                        style={{ color: BRAND }}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
                </>
              )}

              {!isLoading && valorBasePlano && vendedor?.mostrarValorPlanoLiberacred === true && (
                <div className="mt-1 flex items-center justify-center gap-2 rounded-2xl border p-3 shadow-sm bg-white"
                  style={{ borderColor: `${BRAND}55` }}>
                  <p className="text-sm md:text-base font-semibold text-gray-700">Valor do Plano:</p>
                  <span className="text-gray-400">|</span>
                  <p className="text-xl md:text-2xl font-bold" style={{ color: BRAND }}>
                    {formatBRL(valorBasePlano)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {!isLoading && planosVisiveis.length > 0 && (
            <div className="mt-4 px-4">
              <p className="text-xs text-gray-500 text-center">
                *Os valores estão sujeitos a alterações.
              </p>
            </div>
          )}

          <div className="space-y-3 mt-6 px-4 pb-6">
            <Button
              onClick={handleWhatsApp}
              className="w-full text-white rounded-2xl py-6 text-lg font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 md:gap-4 px-6 md:px-8 h-auto min-h-[3rem]"
              style={{ backgroundColor: BRAND }}
            >
              <img src={whatsappIcon} className="w-6 h-6 flex-shrink-0 object-contain" alt="Ícone WhatsApp" />
              <span className="leading-tight text-base md:text-lg">Entre em contato pelo WhatsApp!</span>
            </Button>
          </div>
          </div>

          <style>{`
            .watermark-grid {
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
              grid-auto-rows: 22px;
              gap: 20px;
              padding: 16px;
              animation: watermarkMove 18s linear infinite;
            }
            .watermark-text {
              font-size: 11px;
              font-weight: 600;
              color: black;
              opacity: 0.06;
              text-align: center;
              white-space: nowrap;
              transform: rotate(-18deg);
            }
            @keyframes watermarkMove {
              0% { transform: translateX(0); }
              50% { transform: translateX(16px); }
              100% { transform: translateX(0); }
            }
          `}</style>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog open={showInAppWarning} onOpenChange={setShowInAppWarning}>
      <DialogContent className="max-w-sm rounded-3xl border-notice-border bg-card p-7 text-center shadow-[0_24px_60px_-24px_hsl(var(--notice-accent)/0.35)]">
        <DialogTitle className="sr-only">Aviso</DialogTitle>
        <DialogDescription className="sr-only">Abra no navegador para baixar</DialogDescription>
        <NoticeContent
          icon={Share2}
          title="Você abriu o site por uma rede social."
          message="Para baixar a imagem, abra o site no navegador do celular (de preferência no Google Chrome)."
          actions={
            <Button variant="ghost" onClick={() => setShowInAppWarning(false)} className="w-full rounded-xl text-sm text-notice-muted">
              Fechar
            </Button>
          }
        />
      </DialogContent>
    </Dialog>

    <Dialog open={showIosWarning} onOpenChange={setShowIosWarning}>
      <DialogContent className="max-w-sm rounded-3xl border-notice-border bg-card p-7 text-center shadow-[0_24px_60px_-24px_hsl(var(--notice-accent)/0.35)]">
        <DialogTitle className="sr-only">Aviso</DialogTitle>
        <DialogDescription className="sr-only">Download indisponível no iOS</DialogDescription>
        <NoticeContent
          icon={SmartphoneNfc}
          title="Vimos que você está acessando pelo iPhone (iOS)."
          message="A função de baixar imagens está disponível apenas para PC (Windows) ou celulares Android."
          actions={
            <Button variant="ghost" onClick={() => setShowIosWarning(false)} className="w-full rounded-xl text-sm text-notice-muted">
              Fechar
            </Button>
          }
        />
      </DialogContent>
    </Dialog>
    </>
  );
};
