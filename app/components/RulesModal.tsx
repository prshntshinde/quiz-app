"use client";

import { useState } from "react";
import { ScrollText } from "lucide-react";
import Modal from "@/app/components/Modal";
import RulesList from "@/app/components/RulesList";

export default function RulesModal() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="btn btn-quiet focus-ring"
        aria-haspopup="dialog"
        aria-expanded={showModal}
      >
        <ScrollText className="h-5 w-5" aria-hidden="true" />
        Rules
      </button>
      <Modal isVisible={showModal} onClose={() => setShowModal(false)} title={<span lang="mr">प्रश्नमंजुषाचे नियम</span>}>
        <RulesList />
      </Modal>
    </>
  );
}
