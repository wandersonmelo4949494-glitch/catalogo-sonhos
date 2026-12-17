import { VendorGuard } from "@/components/VendorGuard";
import Index from "@/pages/Index";

export default function CatalogoVendedor() {
  return (
    <VendorGuard>
      <Index />
    </VendorGuard>
  );
}
