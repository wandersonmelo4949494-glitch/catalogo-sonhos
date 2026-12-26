import { Unlink } from "lucide-react";
import { NoticeScreen } from "@/components/notice/NoticeLayout";

const VendorNotFound = () => {
  return (
    <NoticeScreen
      icon={Unlink}
      title="Vendedor não encontrado"
      message={
        <>
          Seu link está incorreto.
          <br />
          Não foi possível localizar seu vendedor.
          <br />
          Verifique a digitação e utilize o link correto do seu vendedor.
        </>
      }
    />
  );
};

export default VendorNotFound;
