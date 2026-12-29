"use client";

import { useState } from "react";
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
        Rules
      </button>
      <Modal isVisible={showModal} onClose={() => setShowModal(false)} title={<span lang="mr">प्रश्नमंजुषाचे नियम</span>}>
        <RulesList />
      </Modal>
    </>
  );
}
