import { ShieldOff } from "lucide-react";
import { NoticeScreen } from "@/components/notice/NoticeLayout";

const VendorInactive = () => {
  return (
    <NoticeScreen
      icon={ShieldOff}
      title="Catálogo Digital indisponível no momento!"
      message="Este catálogo digital não está ativo no momento."
      footnote="Se você for o responsável, entre em contato com nossa equipe para reativar o acesso."
    />
  );
};

export default VendorInactive;