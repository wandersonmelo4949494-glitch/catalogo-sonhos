import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import NotFound from "./pages/NotFound";
import Vitrine from "./pages/Vitrine";
import { isVitrineLocation } from "./config/vitrine";

const CatalogoVendedor = lazy(() => import("./pages/CatalogoVendedor"));
const queryClient = new QueryClient();

const App = () => {
  const mostrarVitrine = isVitrineLocation(window.location.hostname, window.location.pathname);
  const catalogo = (
    <Suspense fallback={null}>
      <CatalogoVendedor />
    </Suspense>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Rotas reservadas - não passam pelo VendorGuard */}
            <Route path="/login" element={<NotFound />} />
            <Route path="/checkout" element={<NotFound />} />
            <Route path="/api/*" element={<NotFound />} />

            {/* A vitrine só aparece no domínio principal; vendedores mantêm o catálogo. */}
            <Route path="/" element={mostrarVitrine ? <Vitrine /> : catalogo} />
            <Route path="/modelo" element={mostrarVitrine ? <Vitrine /> : catalogo} />

            {/* Rota dinâmica - funciona com path (ex: /joao) */}
            <Route path="/:vendor" element={catalogo} />

            {/* Catch-all para 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
