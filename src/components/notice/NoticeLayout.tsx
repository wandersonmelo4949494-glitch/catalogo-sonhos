import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NoticeContentProps {
  icon: LucideIcon;
  title: ReactNode;
  message?: ReactNode;
  footnote?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Conteúdo visual padrão dos avisos (ícone grande + título + mensagem + ações).
 * Apenas apresentação — nenhuma lógica.
 */
export const NoticeContent = ({
  icon: Icon,
  title,
  message,
  footnote,
  actions,
  className,
}: NoticeContentProps) => (
  <div className={cn("font-notice flex flex-col items-center text-center", className)}>
    <div className="notice-fade-up" style={{ animationDelay: "40ms" }}>
      <div className="relative flex items-center justify-center">
        <span className="absolute inset-0 -m-3 rounded-full bg-notice-ring/50 blur-[2px]" aria-hidden />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-notice-ring sm:h-24 sm:w-24">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-notice-accent shadow-[0_10px_24px_-8px_hsl(var(--notice-accent)/0.7)] sm:h-16 sm:w-16">
            <Icon className="h-7 w-7 text-notice-accent-foreground sm:h-8 sm:w-8" strokeWidth={2.4} />
          </span>
        </span>
      </div>
    </div>

    <h1
      className="notice-fade-up mt-6 text-balance text-xl font-extrabold leading-tight tracking-tight text-notice-title sm:text-2xl"
      style={{ animationDelay: "120ms" }}
    >
      {title}
    </h1>

    {message && (
      <div
        className="notice-fade-up mt-3 max-w-sm text-[15px] font-normal leading-relaxed text-notice-body"
        style={{ animationDelay: "180ms" }}
      >
        {message}
      </div>
    )}

    {footnote && (
      <div
        className="notice-fade-up mt-3 max-w-sm text-[13px] leading-relaxed text-notice-muted"
        style={{ animationDelay: "220ms" }}
      >
        {footnote}
      </div>
    )}

    {actions && (
      <div
        className="notice-fade-up mt-7 flex w-full flex-col items-stretch gap-2"
        style={{ animationDelay: "260ms" }}
      >
        {actions}
      </div>
    )}
  </div>
);

/** Tela cheia de aviso: fundo azul claro + card branco centralizado. */
export const NoticeScreen = (props: NoticeContentProps) => (
  <div className="min-h-screen w-full overflow-x-hidden bg-notice-bg bg-[radial-gradient(60%_50%_at_50%_0%,hsl(var(--notice-bg-glow)),transparent_70%)] flex items-center justify-center px-4 py-10">
    <div className="notice-card-in w-full max-w-md rounded-3xl border border-notice-border bg-card p-7 shadow-[0_24px_60px_-24px_hsl(var(--notice-accent)/0.35)] sm:p-10">
      <NoticeContent {...props} />
    </div>
  </div>
);
