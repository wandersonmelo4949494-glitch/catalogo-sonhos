import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Vitrine from "./Vitrine";

afterEach(cleanup);

describe("logotipo da vitrine", () => {
  it("usa o PNG público e mantém o nome até a imagem carregar", () => {
    render(<Vitrine />);
    const logo = screen.getByAltText("Agiliza Sonhos");
    expect(logo).toHaveAttribute("src", "/images/vitrine/logo-agiliza-sonhos.png");
    expect(logo).not.toBeVisible();
    expect(screen.getByText("Agiliza Sonhos", { selector: "span" })).toBeVisible();

    fireEvent.load(logo);
    expect(logo).toBeVisible();
    expect(screen.queryByText("Agiliza Sonhos", { selector: "span" })).toBeNull();
  });

  it("mostra o nome quando o PNG não está disponível", () => {
    render(<Vitrine />);
    const logo = screen.getByAltText("Agiliza Sonhos");
    fireEvent.load(logo);
    fireEvent.error(logo);
    expect(logo).not.toBeVisible();
    expect(screen.getByText("Agiliza Sonhos", { selector: "span" })).toBeVisible();
  });
});