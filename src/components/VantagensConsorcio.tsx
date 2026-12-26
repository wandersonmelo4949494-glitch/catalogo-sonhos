import { useMemo } from "react";

const vantagensMotosDefault = [
  "Sem taxa de adesão",
  "Consórcio Yamaha sem juros",
  "Garantia de entrega da fábrica",
  "Suporte até a entrega da moto",
  "Qualidade e tecnologia Yamaha",
  "Planos que cabem no seu bolso",
  "Possibilidade de diluir o lance",
];

export const vantagensNauticaDefault = [
  "Sem taxa de adesão",
  "Consórcio sem juros",
  "Garantia de entrega da fábrica",
  "Suporte até a entrega do motor de popa",
  "Qualidade e tecnologia Yamaha",
  "Planos que cabem no seu bolso",
  "Possibilidade de diluir o lance",
];

interface VantagensConsorcioProps {
  show?: boolean;
  /** Título customizado (usado pela Náutica) */
  titulo?: string;
  /** Destaque colorido do título */
  tituloDestaque?: string;
  /** Lista de vantagens customizada (usada pela Náutica) */
  itens?: string[];
}

export const VantagensConsorcio = ({
  show = true,
  titulo = "Benefícios do Consórcio",
  tituloDestaque = "– Yamaha 0 km!",
  itens,
}: VantagensConsorcioProps) => {
  const vantagens = itens && itens.length > 0 ? itens : vantagensMotosDefault;

  // Duplicar várias vezes para garantir loop sem espaços vazios
  const loopItems = useMemo(
    () => [...vantagens, ...vantagens, ...vantagens, ...vantagens],
    [vantagens]
  );

  if (!show) return null;

  return (
    <section className="py-6 md:py-8">
      <div className="container mx-auto px-4 mb-4 md:mb-5">
        <h2 className="text-center text-xl md:text-3xl font-extrabold tracking-tight text-foreground">
          {titulo}{" "}
          {tituloDestaque && <span className="text-[#003DA5]">{tituloDestaque}</span>}
        </h2>
      </div>

      <div className="container mx-auto px-3 md:px-4">
        <div
          className="group relative overflow-hidden rounded-full h-[70px] flex items-center
                     bg-gradient-to-r from-[#0b4f9c] via-[#1257ad] to-[#1e64b8]
                     shadow-[0_10px_30px_-10px_rgba(11,79,156,0.55)]
                     transition-all duration-300 hover:brightness-110
                     hover:shadow-[0_14px_36px_-10px_rgba(11,79,156,0.7)]"
        >
          {/* Fades laterais */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 md:w-16 bg-gradient-to-r from-[#0b4f9c] to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 md:w-16 bg-gradient-to-l from-[#1e64b8] to-transparent z-10" />

          {/* Trilho do marquee */}
          <div
            className="flex w-max items-center will-change-transform"
            style={{ animation: "vantagens-marquee 60s linear infinite" }}
          >
            {loopItems.map((v, i) => (
              <div key={i} className="flex items-center">
                <span className="px-8 md:px-12 whitespace-nowrap text-white text-sm md:text-base font-medium tracking-wide">
                  {v}
                </span>
                <span className="h-6 md:h-7 w-px bg-white/25" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes vantagens-marquee {
          0%   { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .group:hover [style*="vantagens-marquee"] {
          animation-play-state: paused !important;
        }
      `}</style>
    </section>
  );
};