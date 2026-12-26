// A vitrine institucional nunca substitui o catálogo de um subdomínio de vendedor.
export const ROTAS_VITRINE = ["/modelo"] as const;

const DOMINIOS_PRINCIPAIS = ["agilizasonhos.com.br", "www.agilizasonhos.com.br"];
const DOMINIOS_PREVIEW = [
  "localhost",
  "modelo.localhost",
  "127.0.0.1",
  "[::1]",
  "id-preview--d4ad3389-6c63-4d38-9d6f-4f61c636ebda.lovable.app",
];

// Endereços de rede local não representam subdomínios de vendedores.
const IP_REDE_LOCAL = /^(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01])|127\.\d{1,3})\.\d{1,3}\.\d{1,3}$/;

export function isVitrineLocation(hostname: string, pathname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  const path = pathname.replace(/\/+$/, "") || "/";
  const dominioPermitido =
    DOMINIOS_PRINCIPAIS.includes(host) ||
    DOMINIOS_PREVIEW.includes(host) ||
    IP_REDE_LOCAL.test(host);

  return dominioPermitido && (path === "/" || ROTAS_VITRINE.includes(path as "/modelo"));
}

// Mesmo contato comercial já utilizado no rodapé do catálogo Agiliza Sonhos.
export const VITRINE_WHATSAPP =
  "https://wa.me/5594991894540?text=Ol%C3%A1!%20Quero%20ter%20meu%20site%20Agiliza%20Sonhos.%20Como%20fa%C3%A7o%3F";
