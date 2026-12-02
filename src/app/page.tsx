"use client";

import { useState } from "react";
import { OwnerProvider, useOwner } from "@/components/owner-provider";
import { Shell } from "@/components/shell";
import { HomeSection } from "@/components/home";
import { ContractSection } from "@/components/contract";
import { DocumentsSection } from "@/components/documents";
import { QscSection } from "@/components/inspection";
import { MaterialsSection } from "@/components/materials";
import type { SectionKey } from "@/lib/types";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <div className="flex flex-col items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-lg font-black text-white shadow-pop">
          한
        </span>
        <div className="flex items-center gap-2 text-[12px] font-medium text-white/50">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-brand-400" />
          내 매장 데이터를 불러오는 중…
        </div>
      </div>
    </div>
  );
}

function Workspace() {
  const { ready } = useOwner();
  const [section, setSection] = useState<SectionKey>("home");

  if (!ready) return <LoadingScreen />;

  const go = (next: SectionKey) => {
    setSection(next);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  return (
    <Shell section={section} onSection={go}>
      {section === "home" ? <HomeSection onSection={go} /> : null}
      {section === "contract" ? <ContractSection /> : null}
      {section === "docs" ? <DocumentsSection /> : null}
      {section === "qsc" ? <QscSection /> : null}
      {section === "materials" ? <MaterialsSection /> : null}
    </Shell>
  );
}

export default function Page() {
  return (
    <OwnerProvider>
      <Workspace />
    </OwnerProvider>
  );
}
