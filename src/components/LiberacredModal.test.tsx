import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LiberacredModal } from "./LiberacredModal";

const fixture = vi.hoisted(() => ({ mobile: false, count: 7 }));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => fixture.mobile }));
vi.mock("@/hooks/useVendedor", () => ({ useVendedor: () => ({ vendedor: null }) }));
vi.mock("@/hooks/useModalHistory", () => ({ useModalHistory: () => undefined }));
vi.mock("@/services/liberacredService", () => ({
  subscribeToLiberacred: (_bike: string, _tables: string[], callback: Function) => {
    callback(Array.from({ length: fixture.count }, (_, i) => ({
      id: `plano-${i}`, quantidade_parcelas: 48, entrada_percentual: i * 10,
      valor_parcela: 100, valor_acumulado: 4800,
    })));
    return () => undefined;
  },
}));

afterEach(() => { cleanup(); fixture.mobile = false; fixture.count = 7; });

function openModal() {
  render(<LiberacredModal bike={{ name: "Moto teste", images: [], specs: {}, consorcio: { parcelas: [] } } as any}
    isOpen onClose={() => undefined} tabelasLiberacred={["teste"]} />);
}
function track() {
  return screen.getByText("0%", { exact: true }).closest(".shrink-0")!.parentElement!;
}

describe("páginas dos balões LiberaCred", () => {
  it("PC e tablet avançam por três e mantêm três na última página", () => {
    openModal();
    expect(screen.getAllByRole("button", { name: /Ir para o bloco/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Próximo bloco" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -3))");
    fireEvent.click(screen.getByRole("button", { name: "Próximo bloco" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -4))");
    fireEvent.click(screen.getByRole("button", { name: "Próximo bloco" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -0))");
    fireEvent.click(screen.getByRole("button", { name: "Bloco anterior" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -4))");
    fireEvent.click(screen.getByRole("button", { name: "Ir para o bloco 2" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -3))");
  });

  it("celular mantém um indicador por plano e avanço individual", () => {
    fixture.mobile = true;
    openModal();
    expect(screen.getAllByRole("button", { name: /Ir para o bloco/ })).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: "Próximo bloco" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -1))");
    fireEvent.click(screen.getByRole("button", { name: "Ir para o bloco 7" }));
    expect(track().style.transform).toBe("translateX(calc(var(--lc-item) * -6))");
  });

  it("três planos no PC cabem em uma página sem controles desnecessários", () => {
    fixture.count = 3;
    openModal();
    expect(screen.queryByRole("button", { name: "Próximo bloco" })).toBeNull();
  });
});