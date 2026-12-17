import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVendedor } from "@/hooks/useVendedor";
import { useVisualViewport } from "@/hooks/useVisualViewport";
import { useIsMobile } from "@/hooks/use-mobile";
import { useModalHistory } from "@/hooks/useModalHistory";
import { User, DollarSign, Send, Check } from "lucide-react";
import type { Motorcycle } from "@/data/motorcyclesData";

interface FinanciamentoModalProps {
  bike: Motorcycle | null;
  isOpen: boolean;
  onClose: () => void;
}

const FRASES_DINAMICAS = [
  "Simule agora e descubra suas possibilidades.",
  "Dê o Próximo Passo para Realizar Seu Sonho.",
  "O momento de realizar seu sonho é agora.",
];

export const FinanciamentoModal = ({ bike, isOpen, onClose }: FinanciamentoModalProps) => {
  const { vendedor } = useVendedor();
  const { isKeyboardOpen } = useVisualViewport();
  const isMobile = useIsMobile();
  
  // Hook para fechar modal com botão voltar do navegador
  useModalHistory(isOpen, onClose, 'financiamento');
  
  // Estado do formulário
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [celular, setCelular] = useState("");
  const [valorEntrada, setValorEntrada] = useState("");
  const [situacaoProfissional, setSituacaoProfissional] = useState("");
  const [possuiCnh, setPossuiCnh] = useState("");
  const [rendaMensal, setRendaMensal] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [currentFrase, setCurrentFrase] = useState(0);
  const [currentColorIdx, setCurrentColorIdx] = useState(0);

  // Auto-troca de frases
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setCurrentFrase((prev) => (prev + 1) % FRASES_DINAMICAS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Auto-troca de cores da moto (a cada 5s)
  useEffect(() => {
    if (!isOpen || !bike?.images || bike.images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentColorIdx((prev) => (prev + 1) % bike.images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isOpen, bike]);

  // Reset índice de cor ao abrir/trocar moto
  useEffect(() => {
    setCurrentColorIdx(0);
  }, [isOpen, bike?.name]);

  const instagramIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/instacolorido.png";
  const whatsappIcon =
    "https://ftdrizgpingochpxghmg.supabase.co/storage/v1/object/public/images/logos/whatscolorido.png";

  // Reset ao fechar
  useEffect(() => {
    if (!isOpen) {
      setNome("");
      setCpf("");
      setDataNascimento("");
      setCelular("");
      setValorEntrada("");
      setSituacaoProfissional("");
      setPossuiCnh("");
      setRendaMensal("");
      setEnviado(false);
      setCurrentFrase(0);
    }
  }, [isOpen]);

  // Determinar passo atual
  const passoAtual = useMemo(() => {
    const dadosPessoaisCompletos = nome.trim() && cpf.trim() && dataNascimento.trim() && celular.trim();
    const temDadosPessoais = nome.trim() || cpf.trim() || dataNascimento.trim() || celular.trim();
    const dadosFinanceirosCompletos = valorEntrada.trim() && rendaMensal.trim();
    const temDadosFinanceiros = valorEntrada.trim() || rendaMensal.trim();

    if (dadosPessoaisCompletos && dadosFinanceirosCompletos && situacaoProfissional && possuiCnh) return 3;
    if (dadosPessoaisCompletos && (temDadosFinanceiros || situacaoProfissional || possuiCnh)) return 2;
    if (temDadosPessoais) return 1;
    return 0;
  }, [nome, cpf, dataNascimento, celular, valorEntrada, rendaMensal, situacaoProfissional, possuiCnh]);

  // Verificar se formulário está completo
  const formularioCompleto = useMemo(() => {
    return (
      nome.trim() &&
      cpf.trim() &&
      dataNascimento.trim() &&
      celular.trim() &&
      valorEntrada.trim() &&
      situacaoProfissional &&
      possuiCnh &&
      rendaMensal.trim()
    );
  }, [nome, cpf, dataNascimento, celular, valorEntrada, situacaoProfissional, possuiCnh, rendaMensal]);

  // Formatação de CPF
  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  // Formatação de data
  const formatData = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  };

  // Formatação de celular
  const formatCelular = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : "";
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  // Formatação de moeda
  const formatMoeda = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";
    const numero = parseInt(digits, 10) / 100;
    return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  // Função para exibição do telefone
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

  const handleWhatsAppDirect = () => {
    if (!vendedor?.whatsapp || !bike) return;
    const phone = vendedor.whatsapp.replace(/\D/g, "");
    const mensagem = `Acessei o site e tenho interesse em fazer um financiamento da ${bike.name}.`;
    window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(mensagem)}`, "_blank");
  };

  const instagramUrl = vendedor?.instagram
    ? vendedor.instagram.startsWith("http")
      ? vendedor.instagram
      : `https://instagram.com/${vendedor.instagram.replace("@", "")}`
    : null;

  // Enviar formulário
  const handleEnviar = () => {
    if (!formularioCompleto || !vendedor?.whatsapp || !bike) return;

    // Na guia Náutica o produto é identificado como "Motor" em vez de "Moto"
    const isNautica = (bike.category || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim() === "nautica";
    const rotuloProduto = isNautica ? "Motor" : "Moto";

    const mensagem = `SOLICITAÇÃO DE FINANCIAMENTO

${rotuloProduto}: ${bike.name}

DADOS PESSOAIS
Nome Completo: ${nome}
CPF: ${cpf}
Data de Nascimento: ${dataNascimento}
Celular: ${celular}

INFORMAÇÕES FINANCEIRAS
Valor de Entrada: ${valorEntrada}
Situação Profissional: ${situacaoProfissional}
Possui CNH: ${possuiCnh}
Renda Mensal: ${rendaMensal}

----------------------------------------
Enviado pelo site Agiliza Sonhos.`;

    const phone = vendedor.whatsapp.replace(/\D/g, "");
    window.open(
      `https://wa.me/55${phone}?text=${encodeURIComponent(mensagem)}`,
      "_blank"
    );
    setEnviado(true);
  };

  // Texto e estilo do botão
  const getBotaoConfig = () => {
    if (enviado) {
      return {
        texto: "Enviado ✓",
        className: "bg-green-600 hover:bg-green-700 text-white cursor-default",
        disabled: true,
      };
    }
    if (formularioCompleto) {
      return {
        texto: "Enviar agora",
        className: "bg-[#003DA5] hover:bg-[#002D7A] text-white",
        disabled: false,
      };
    }
    return {
      texto: "Falta Pouco…",
      className: "bg-gray-400 text-gray-200 cursor-not-allowed",
      disabled: true,
    };
  };

  const botaoConfig = getBotaoConfig();

  if (!bike) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0">
        <DialogTitle className="sr-only">{bike.name} - Financiamento</DialogTitle>
        <DialogDescription className="sr-only">Formulário de financiamento para {bike.name}</DialogDescription>
        {/* ===== FAIXA AZUL DO VENDEDOR ===== */}
        {vendedor && (
          <div className="relative bg-[#003DA5] text-white rounded-t-xl overflow-hidden">
            {/* Botão Fechar */}
            <button
              onClick={onClose}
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
                    <p className="text-white/90 text-sm">Chegou a Hora de Realizar Seu Sonho — Financie Agora!</p>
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

        {/* ===== CONTEÚDO PRINCIPAL ===== */}
        <div className="bg-gradient-to-b from-slate-50 via-white to-slate-50 p-4 md:p-8 space-y-7 md:space-y-9">
          {/* ===== HERO DA MOTO — card premium ===== */}
          <div
            key={bike.name}
            className="relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_20px_60px_-25px_rgba(0,61,165,0.35)] animate-scale-in"
          >
            {/* Fundo com camadas: grade sutil + halo azul */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.35]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(0,61,165,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,61,165,0.06) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                maskImage: "radial-gradient(ellipse 80% 70% at 50% 55%, black 45%, transparent 80%)",
                WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 55%, black 45%, transparent 80%)",
              }}
            />
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70%] aspect-square rounded-full bg-[radial-gradient(circle,#003DA5_0%,transparent_65%)] opacity-[0.12] blur-3xl pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#003DA5]/[0.06] to-transparent pointer-events-none" />

            {/* Tag superior */}
            <div className="relative flex items-center justify-between px-5 pt-5 md:px-8 md:pt-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#003DA5]/20 bg-white/80 backdrop-blur px-3 py-1 text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#003DA5] shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#003DA5] animate-pulse" />
                Simulação de Financiamento
              </span>
              <span className="hidden md:inline text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Modelo em destaque
              </span>
            </div>

            {/* Imagem da moto */}
            <div className="relative flex items-center justify-center px-4 pt-3 md:pt-2">
              <div className="relative w-full h-56 md:h-80 lg:h-[22rem] flex items-center justify-center">
                {bike.images.map((img, idx) => (
                  <img
                    key={img.url}
                    src={img.url}
                    alt={`${bike.name} - ${img.color || ""}`}
                    className={`absolute inset-0 m-auto h-full max-w-full object-contain drop-shadow-[0_20px_25px_rgba(0,61,165,0.15)] transition-all duration-700 ease-in-out ${
                      idx === currentColorIdx ? "opacity-100 scale-100" : "opacity-0 scale-95"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Pedestal / reflexo */}
            <div className="relative mx-auto h-6 w-3/4 -mt-2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(0,61,165,0.18),transparent_70%)] blur-md" />

            {/* Nome + frase */}
            <div className="relative px-6 pb-6 md:pb-8 text-center">
              <h3 className="text-2xl md:text-3xl font-display font-bold text-slate-900 tracking-tight">
                {bike.name}
              </h3>
              <p
                key={currentFrase}
                className="mt-2 text-xs md:text-sm font-medium italic text-slate-500 animate-fade-in"
              >
                “{FRASES_DINAMICAS[currentFrase]}”
              </p>

              {/* Dots das cores */}
              {bike.images.length > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  {bike.images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentColorIdx(idx)}
                      aria-label={`Cor ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        idx === currentColorIdx
                          ? "w-8 bg-[#003DA5]"
                          : "w-1.5 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ===== INDICADOR DE ETAPAS — linha de progresso premium ===== */}
          {(() => {
            const steps = [
              { id: 1, label: "Dados Pessoais", icon: User },
              { id: 2, label: "Perfil & Valores", icon: DollarSign },
              { id: 3, label: "Envio", icon: Send },
            ];
            const progressPct =
              passoAtual >= 3 ? 100 : passoAtual === 2 ? 66 : passoAtual === 1 ? 33 : 6;

            return (
              <div
                className={`z-10 -mx-4 px-4 md:mx-0 md:px-0 ${
                  isMobile && isKeyboardOpen ? "relative" : "sticky top-0"
                } bg-gradient-to-b from-slate-50 via-slate-50 to-transparent py-3 md:static md:bg-transparent md:py-0`}
              >
                <div className="relative rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur px-4 md:px-8 py-5 md:py-6 shadow-[0_10px_30px_-15px_rgba(15,23,42,0.15)]">
                  {/* Linha de fundo */}
                  <div className="absolute left-8 right-8 md:left-16 md:right-16 top-[42px] md:top-[46px] h-[3px] rounded-full bg-slate-200/80" />
                  {/* Linha de progresso */}
                  <div
                    className="absolute left-8 md:left-16 top-[42px] md:top-[46px] h-[3px] rounded-full bg-gradient-to-r from-[#003DA5] via-[#003DA5] to-[#16a34a] transition-all duration-700 ease-out shadow-[0_0_12px_rgba(0,61,165,0.5)]"
                    style={{ width: `calc((100% - 4rem) * ${progressPct} / 100)`, maxWidth: "calc(100% - 4rem)" }}
                  />

                  <div className="relative grid grid-cols-3 gap-2">
                    {steps.map((step) => {
                      const isDone = passoAtual > step.id || (step.id === 3 && passoAtual >= 3);
                      const isActive = passoAtual === step.id || (step.id === 3 && passoAtual >= 3);
                      const reached = passoAtual >= step.id;
                      const isFinal = step.id === 3;
                      const Icon = isDone && !isFinal ? Check : step.icon;
                      const activeColor = isFinal && passoAtual >= 3 ? "#16a34a" : "#003DA5";

                      return (
                        <div key={step.id} className="flex flex-col items-center gap-2 md:gap-3">
                          <div
                            className={`relative flex items-center justify-center w-11 h-11 md:w-14 md:h-14 rounded-full transition-all duration-500 ${
                              reached
                                ? "text-white shadow-lg"
                                : "bg-white text-slate-400 border-2 border-slate-200"
                            } ${isActive ? "scale-110" : ""}`}
                            style={
                              reached
                                ? {
                                    background: `linear-gradient(135deg, ${activeColor}, ${activeColor}dd)`,
                                    boxShadow: `0 10px 25px -8px ${activeColor}80`,
                                  }
                                : undefined
                            }
                          >
                            <Icon className="w-4 h-4 md:w-6 md:h-6" strokeWidth={2.5} />
                            {isActive && (
                              <span
                                className="absolute inset-0 rounded-full animate-ping opacity-40"
                                style={{ background: activeColor }}
                              />
                            )}
                          </div>
                          <div className="text-center">
                            <div
                              className={`text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] leading-none ${
                                reached ? "opacity-70" : "text-slate-400"
                              }`}
                              style={reached ? { color: activeColor } : undefined}
                            >
                              Etapa {step.id}
                            </div>
                            <div
                              className={`mt-1 text-[11px] md:text-sm font-semibold leading-tight transition-colors ${
                                reached ? "text-slate-800" : "text-slate-400"
                              }`}
                            >
                              {step.label}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ===== FORMULÁRIO — cards seccionados ===== */}
          <div className="space-y-5 md:space-y-6">
            {/* Dados Pessoais */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.25)] animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#003DA5]/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-[#003DA5]" strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.22em] text-[#003DA5]">
                    Etapa 01
                  </h4>
                  <h5 className="text-base md:text-lg font-display font-bold text-slate-900 leading-tight">
                    Dados Pessoais
                  </h5>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="group space-y-2">
                  <Label htmlFor="nome" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">Nome Completo</Label>
                  <Input id="nome" placeholder="Digite seu nome" value={nome} onChange={(e) => setNome(e.target.value)}
                    className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                </div>
                <div className="group space-y-2">
                  <Label htmlFor="cpf" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">CPF</Label>
                  <Input id="cpf" placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(formatCPF(e.target.value))} inputMode="numeric"
                    className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                </div>
                <div className="group space-y-2">
                  <Label htmlFor="dataNascimento" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">Data de Nascimento</Label>
                  <Input id="dataNascimento" placeholder="DD/MM/AAAA" value={dataNascimento} onChange={(e) => setDataNascimento(formatData(e.target.value))} inputMode="numeric"
                    className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                </div>
                <div className="group space-y-2">
                  <Label htmlFor="celular" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">Celular</Label>
                  <Input id="celular" placeholder="(00) 00000-0000" value={celular} onChange={(e) => setCelular(formatCelular(e.target.value))} inputMode="tel"
                    className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                </div>
              </div>
            </section>

            {/* Perfil Profissional & Valores */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.25)] animate-fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#003DA5]/10 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-[#003DA5]" strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.22em] text-[#003DA5]">
                    Etapa 02
                  </h4>
                  <h5 className="text-base md:text-lg font-display font-bold text-slate-900 leading-tight">
                    Perfil & Valores
                  </h5>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Situação profissional</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Assalariado", "Autônomo"].map((opcao) => (
                      <button key={opcao} type="button" onClick={() => setSituacaoProfissional(opcao)}
                        className={`h-14 text-sm font-semibold rounded-2xl border-2 transition-all duration-300 hover:-translate-y-0.5 ${
                          situacaoProfissional === opcao
                            ? "border-[#003DA5] bg-[#003DA5] text-white shadow-[0_10px_25px_-10px_rgba(0,61,165,0.6)]"
                            : "border-slate-200 bg-white text-slate-600 hover:border-[#003DA5]/50 hover:bg-slate-50"
                        }`}>
                        {opcao}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Possui CNH?</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Sim", "Não"].map((opcao) => (
                      <button key={opcao} type="button" onClick={() => setPossuiCnh(opcao)}
                        className={`h-14 text-sm font-semibold rounded-2xl border-2 transition-all duration-300 hover:-translate-y-0.5 ${
                          possuiCnh === opcao
                            ? "border-[#003DA5] bg-[#003DA5] text-white shadow-[0_10px_25px_-10px_rgba(0,61,165,0.6)]"
                            : "border-slate-200 bg-white text-slate-600 hover:border-[#003DA5]/50 hover:bg-slate-50"
                        }`}>
                        {opcao}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="group space-y-2">
                    <Label htmlFor="valorEntrada" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">Valor de entrada</Label>
                    <Input id="valorEntrada" placeholder="R$ 0,00" value={valorEntrada} onChange={(e) => setValorEntrada(formatMoeda(e.target.value))} inputMode="numeric"
                      className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                  </div>
                  <div className="group space-y-2">
                    <Label htmlFor="rendaMensal" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-focus-within:text-[#003DA5] transition-colors">Renda mensal</Label>
                    <Input id="rendaMensal" placeholder="R$ 0,00" value={rendaMensal} onChange={(e) => setRendaMensal(formatMoeda(e.target.value))} inputMode="numeric"
                      className="h-14 text-base rounded-2xl border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white focus:border-[#003DA5] focus:ring-2 focus:ring-[#003DA5]/20 focus-visible:ring-2 focus-visible:ring-[#003DA5]/20 focus-visible:ring-offset-0 transition-all" />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ===== BOTÃO DE ENVIO — premium ===== */}
          <div className="pt-2">
            <Button
              onClick={handleEnviar}
              disabled={botaoConfig.disabled}
              className={`group relative w-full h-16 text-base md:text-lg font-bold rounded-2xl transition-all duration-300 shadow-[0_15px_35px_-12px_rgba(0,61,165,0.5)] hover:shadow-[0_20px_45px_-12px_rgba(0,61,165,0.6)] hover:-translate-y-0.5 overflow-hidden ${botaoConfig.className}`}
            >
              {!botaoConfig.disabled && (
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              )}
              <span className="relative flex items-center justify-center gap-2">
                {enviado ? <Check className="w-6 h-6" /> : <Send className="w-5 h-5" />}
                {botaoConfig.texto}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
