"use client";

import { useMemo, useState } from "react";
import { useOwner } from "@/components/owner-provider";
import { Badge, Button, Card, CardHeader, Icon, Modal, ProgressBar, cx } from "@/components/ui";
import { fmtDate } from "@/lib/seed";
import type { Material } from "@/lib/types";

const KIND_TONE: Record<Material["kind"], "dark" | "brand" | "gray"> = {
  공문: "dark",
  레시피: "brand",
  매뉴얼: "gray",
};

const KIND_ICON: Record<Material["kind"], string> = {
  공문: "send",
  레시피: "spark",
  매뉴얼: "doc",
};

function MaterialModal({ material, onClose }: { material: Material | null; onClose: () => void }) {
  const { store, markRead, pushToast } = useOwner();
  if (!material) return null;
  const read = material.readBy.includes(store.id);

  return (
    <Modal
      open={Boolean(material)}
      onClose={onClose}
      title={material.title}
      subtitle={`${material.kind} · ${fmtDate(material.date)} 배포 · ${material.readBy.length}개 지점 확인`}
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10.5px] text-ink-400">{read ? "열람 확인이 완료되었습니다." : "확인을 누르면 본사에 열람 이력이 전달됩니다."}</p>
          <Button
            variant={read ? "secondary" : "primary"}
            disabled={read}
            onClick={() => {
              markRead(material.id);
              pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
            }}
          >
            <Icon name="check" className="h-4 w-4" />
            {read ? "확인 완료" : "열람 확인"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-ink-100 bg-ink-50/40 px-4 py-3 text-[11.5px] font-medium text-ink-600">
          {material.summary}
        </div>
        <div className="space-y-2.5">
          {material.body.map((paragraph) => (
            <p key={paragraph} className="text-[12.5px] leading-relaxed text-ink-700">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="flex items-start gap-2 rounded-xl bg-brand-50/70 px-3 py-2.5 text-[10.5px] leading-relaxed text-brand-900 ring-1 ring-inset ring-brand-600/10">
          <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          확인하지 않은 공문은 본사 열람 현황에 ‘미확인’으로 표시됩니다. 확인 후 매장 운영에 반영해 주세요.
        </div>
      </div>
    </Modal>
  );
}

export function MaterialsSection() {
  const { store, data, markRead, pushToast } = useOwner();
  const [kind, setKind] = useState<"all" | Material["kind"] | "unread">("all");
  const [open, setOpen] = useState<Material | null>(null);

  const unread = data.materials.filter((material) => !material.readBy.includes(store.id));
  const readCount = data.materials.length - unread.length;
  const rate = data.materials.length > 0 ? Math.round((readCount / data.materials.length) * 100) : 0;

  const visible = useMemo(
    () =>
      data.materials.filter((material) => {
        if (kind === "all") return true;
        if (kind === "unread") return !material.readBy.includes(store.id);
        return material.kind === kind;
      }),
    [data.materials, kind, store.id],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">공문 · 자료실</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">본사가 배포한 공문·매뉴얼·레시피를 확인하고 열람 확인을 남깁니다.</p>
        </div>
        <Badge tone={unread.length > 0 ? "brand" : "green"} dot>
          미확인 {unread.length}건
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-ink-200/70 bg-white px-4 py-3 shadow-card">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium text-ink-500">열람 확인률</p>
            <span className="text-[10px] font-semibold text-ink-400">
              {readCount}/{data.materials.length}
            </span>
          </div>
          <p className="mt-1 text-lg font-extrabold tracking-tight text-ink-900">{rate}%</p>
          <ProgressBar value={rate} tone={rate === 100 ? "green" : "brand"} className="mt-1.5" />
        </div>
        <div className="rounded-xl border border-ink-200/70 bg-white px-4 py-3 shadow-card">
          <p className="text-[10.5px] font-medium text-ink-500">미확인 공문</p>
          <p className="mt-1 text-lg font-extrabold tracking-tight text-ink-900">{unread.filter((material) => material.kind === "공문").length}건</p>
          <p className="mt-1 text-[10px] text-ink-400">기한 내 확인이 필요합니다</p>
        </div>
        <div className="rounded-xl border border-ink-200/70 bg-white px-4 py-3 shadow-card">
          <p className="text-[10.5px] font-medium text-ink-500">최근 받은 자료</p>
          <p className="mt-1 truncate text-[12.5px] font-extrabold tracking-tight text-ink-900">{data.materials[0]?.title ?? "-"}</p>
          <p className="mt-1 text-[10px] text-ink-400">{data.materials[0] ? fmtDate(data.materials[0].date) : ""}</p>
        </div>
      </div>

      <Card>
        <CardHeader
          icon="folder"
          title="본사 배포 자료"
          subtitle={`최근 배포 ${data.materials.length}건 · 확인하지 않은 자료를 눌러 열람 확인해 주세요`}
          action={<Badge tone="gray">{visible.length}건</Badge>}
        />
        <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 no-scrollbar sm:px-5">
          {(
            [
              { value: "all", label: "전체" },
              { value: "unread", label: `미확인 ${unread.length}` },
              { value: "공문", label: "공문" },
              { value: "매뉴얼", label: "매뉴얼" },
              { value: "레시피", label: "레시피" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setKind(option.value)}
              className={cx(
                "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                kind === option.value
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-ink-200 bg-white text-ink-500 hover:border-ink-300",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-2.5 px-4 pb-5 sm:grid-cols-2 sm:px-5">
          {visible.length === 0 ? (
            <p className="sm:col-span-2 py-10 text-center text-[12px] text-ink-400">조건에 맞는 자료가 없습니다.</p>
          ) : (
            visible.map((material) => {
              const read = material.readBy.includes(store.id);
              return (
                <div
                  key={material.id}
                  className={cx(
                    "group flex flex-col rounded-xl border bg-white p-3.5 transition hover:-translate-y-0.5 hover:shadow-card",
                    read ? "border-ink-100" : "border-brand-200 ring-1 ring-brand-500/10",
                  )}
                >
                  <button type="button" onClick={() => setOpen(material)} className="text-left">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cx(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          material.kind === "공문"
                            ? "bg-ink-900 text-white"
                            : material.kind === "레시피"
                              ? "bg-brand-50 text-brand-600"
                              : "bg-ink-100 text-ink-600",
                        )}
                      >
                        <Icon name={KIND_ICON[material.kind]} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Badge tone={KIND_TONE[material.kind]}>{material.kind}</Badge>
                          <span className="text-[10px] text-ink-400">{fmtDate(material.date)}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] font-bold leading-snug text-ink-900">{material.title}</p>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-ink-500">{material.summary}</p>
                  </button>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    {read ? (
                      <Badge tone="green" dot>
                        확인 완료
                      </Badge>
                    ) : (
                      <Badge tone="brand" dot>
                        확인 필요
                      </Badge>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOpen(material)}
                        className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-brand-600 hover:text-brand-700"
                      >
                        상세 보기
                        <Icon name="chevronRight" className="h-3 w-3" />
                      </button>
                      {!read ? (
                        <button
                          type="button"
                          onClick={() => {
                            markRead(material.id);
                            pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
                          }}
                          className="rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-[10px] font-semibold text-brand-700 transition hover:bg-brand-100"
                        >
                          확인
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      <div className="rounded-xl bg-ink-100/60 px-4 py-3 text-[10.5px] leading-relaxed text-ink-500">
        <Icon name="lock" className="mr-1 inline h-3 w-3 text-ink-400" />
        본사 자료와 열람 이력은 데모용입니다. 실제 서비스에서는 점주 계정의 열람 기록이 본사에 전달됩니다.
      </div>

      <MaterialModal material={open} onClose={() => setOpen(null)} />
    </div>
  );
}
