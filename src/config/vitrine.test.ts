import { describe, expect, it } from "vitest";
import { isVitrineLocation } from "./vitrine";

describe("isVitrineLocation", () => {
  it.each(["agilizasonhos.com.br", "www.agilizasonhos.com.br"])(
    "mostra a vitrine na raiz e em /modelo de %s",
    (hostname) => {
      expect(isVitrineLocation(hostname, "/")).toBe(true);
      expect(isVitrineLocation(hostname, "/modelo")).toBe(true);
    },
  );

  it("não mostra a vitrine em outros caminhos do domínio principal", () => {
    expect(isVitrineLocation("agilizasonhos.com.br", "/joao")).toBe(false);
    expect(isVitrineLocation("agilizasonhos.com.br", "/admin")).toBe(false);
    expect(isVitrineLocation("agilizasonhos.com.br", "/teste")).toBe(false);
  });

  it("abre a vitrine no endereço local modelo.localhost:8080", () => {
    const url = new URL("http://modelo.localhost:8080/");
    expect(url.hostname).toBe("modelo.localhost");
    expect(isVitrineLocation(url.hostname, url.pathname)).toBe(true);
    expect(isVitrineLocation(url.hostname, "/modelo")).toBe(true);
    expect(isVitrineLocation(url.hostname, "/joao")).toBe(false);
  });

  it.each(["joao", "maria", "modelo"])(
    "preserva o catálogo do vendedor %s nos subdomínios públicos",
    (vendor) => {
      for (const path of ["/", "/modelo", "/joao"]) {
        expect(isVitrineLocation(`${vendor}.agilizasonhos.com.br`, path)).toBe(false);
      }
    },
  );

  it.each(["joao.localhost", "maria.localhost", "modelo.localhost.exemplo.com"])(
    "não transforma o endereço %s em vitrine",
    (hostname) => {
      expect(isVitrineLocation(hostname, "/")).toBe(false);
      expect(isVitrineLocation(hostname, "/modelo")).toBe(false);
    },
  );

  it.each(["/", "/modelo", "/joao"])(
    "preserva o catálogo do subdomínio do vendedor em %s",
    (pathname) => {
      expect(isVitrineLocation("joao.agilizasonhos.com.br", pathname)).toBe(false);
    },
  );

  it("aceita apenas a raiz e /modelo na prévia deste projeto", () => {
    const hostname = "id-preview--d4ad3389-6c63-4d38-9d6f-4f61c636ebda.lovable.app";
    expect(isVitrineLocation(hostname, "/")).toBe(true);
    expect(isVitrineLocation(hostname, "/modelo/")).toBe(true);
    expect(isVitrineLocation(hostname, "/joao")).toBe(false);
  });

  it("normalizes capitalização e ponto final do domínio", () => {
    expect(isVitrineLocation("WWW.AGILIZASONHOS.COM.BR.", "/modelo")).toBe(true);
  });

  it("não libera a vitrine em domínios não relacionados", () => {
    expect(isVitrineLocation("exemplo.com.br", "/")).toBe(false);
    expect(isVitrineLocation("agilizasonhos.com.br.exemplo.com", "/modelo")).toBe(false);
  });
});
