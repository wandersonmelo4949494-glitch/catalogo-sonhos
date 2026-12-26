import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VITRINE_WHATSAPP } from "@/config/vitrine";

function DeviceVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ((ref.current?.readyState ?? 0) >= 3) setReady(true);
  }, []);

  return (
    <div className="vitrine-screen">
      <video
        ref={ref}
        src={src}
        aria-label={label}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={() => setReady(true)}
        onLoadedData={() => setReady(true)}
        onError={() => setReady(false)}
      />
      {!ready && (
        <div className="vitrine-loading" role="status">
          <span className="vitrine-loading-dot" aria-hidden="true" />
          <span>Carregando...</span>
        </div>
      )}
    </div>
  );
}

export default function Vitrine() {
  const [logoLoaded, setLogoLoaded] = useState(false);

  return (
    <main className="vitrine">
      <header className="vitrine-brand">
        <img
          className="vitrine-logo"
          src="/images/vitrine/logo-agiliza-sonhos.png"
          alt="Agiliza Sonhos"
          style={{ display: logoLoaded ? "block" : "none" }}
          onLoad={() => setLogoLoaded(true)}
          onError={() => setLogoLoaded(false)}
        />
        {!logoLoaded && <span className="vitrine-brand-name">Agiliza Sonhos</span>}
        <span className="vitrine-brand-line" />
      </header>

      <section className="vitrine-content">
        <h1>
          SITE ON-LINE <span>24 HORAS</span>
        </h1>
        <p className="vitrine-description">
          Com todos os modelos de motos, além das tabelas de consórcio, LiberaCred e Guia Náutica, sempre atualizadas!
        </p>

        <div className="vitrine-devices">
          <div className="vitrine-notebook">
            <div className="vitrine-notebook-frame">
              <span className="vitrine-camera" />
              <DeviceVideo src="/videos/apresentacao-pc.mp4" label="Catálogo no notebook" />
            </div>
            <div className="vitrine-notebook-base"><span /></div>
          </div>

          <div className="vitrine-phone">
            <DeviceVideo src="/videos/apresentacao-celular.mp4" label="Catálogo no celular" />
            <span className="vitrine-phone-camera" />
          </div>
        </div>

        <p className="vitrine-video-notice">
          Espere o vídeo carregar dentro do mockup do PC e do celular para você visualizar o site.
        </p>

        <Button asChild variant="vitrine" size="lg" className="vitrine-cta">
          <a href={VITRINE_WHATSAPP} target="_blank" rel="noopener noreferrer">
            <img
              className="vitrine-whatsapp-icon"
              src="/images/vitrine/whatsapp.png"
              alt=""
              aria-hidden="true"
              onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
              onLoad={(event) => { event.currentTarget.style.visibility = "visible"; }}
            />
            QUERO MEU SITE!
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </section>
    </main>
  );
}