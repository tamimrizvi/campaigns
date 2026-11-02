"use client";

import DealModal from "@/components/modals/DealModal";
import { useVariants } from "@/lib/variants";

// Renders whichever first-session modal is open (from settings or on arrival).
export default function ModalHost() {
  const { activeModal, closeModal } = useVariants();
  if (!activeModal) return null;
  return <DealModal key={activeModal} id={activeModal} onClose={closeModal} />;
}
