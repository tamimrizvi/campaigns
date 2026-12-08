"use client";

import { usePathname } from "next/navigation";

import CompetitorModal from "@/components/competitor/CompetitorModal";
import { competitorBySlug } from "@/components/competitor/data";
import { useCompetitorModal } from "@/components/competitor/modalVariant";
import DealModal, {
  CYBER_MODAL,
  DealModalView,
} from "@/components/modals/DealModal";
import { useTheme } from "@/lib/theme";
import { useVariants } from "@/lib/variants";

// Renders whichever first-session modal is open (from settings or on arrival). On the competitor
// pages that's the comparison modal, in the design picked in settings, instead of the deal modal.
export default function ModalHost() {
  const { activeModal, closeModal } = useVariants();
  const competitor = competitorBySlug(usePathname().slice(1));
  const variant = useCompetitorModal();
  const theme = useTheme();
  if (!activeModal) return null;
  if (competitor)
    return (
      <CompetitorModal
        key={`${competitor.id}-${variant}`}
        page={competitor}
        variant={variant}
        onClose={closeModal}
      />
    );
  // Cyber Monday theme: the Cyber Monday modal, whichever of the two was asked for.
  if (theme === "flat-lime")
    return (
      <DealModalView
        content={CYBER_MODAL}
        labelId="modal-cyber-title"
        onClose={closeModal}
      />
    );
  return <DealModal key={activeModal} id={activeModal} onClose={closeModal} />;
}
