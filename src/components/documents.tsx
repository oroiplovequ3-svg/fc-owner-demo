"use client";

import { useState } from "react";
import { useOwner } from "@/components/owner-provider";
import { Badge, Button, Card, CardHeader, Icon, Modal, ProgressBar, cx } from "@/components/ui";
import { DOC_META, DOC_STATUS_META, type DocKey } from "@/lib/types";
import { fmtDate } from "@/lib/seed";

function UploadModal({
  target,
  onClose,
}: {
  target: DocKey | null;
  onClose: () => void;
}) {
  const { store, data, uploadDoc, pushToast } = useOwner();
  const [fileName, setFileName] = useState("");
  const meta = DOC_META.find((item) => item.key === target);
  const current = target ? store.docs[target] : undefined;

  return (
    <Modal
      open={Boolean(target)}
      onClose={() => {
        setFileName("");
        onClose();
      }}
      title="서류 제출"
      subtitle={meta ? `${store.name} · ${meta.label}` : ""}
      maxWidth="max-w-lg"
      footer={
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] text-ink-400">제출 즉시 ‘완료’로 반영됩니다.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              취소
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!meta) return;
                uploadDoc(meta.key, fileName || undefined);
                pushToast(`${meta.label} 제출이 완료되었습니다.`, {
                  detail: "본사 가맹사업팀 검토 후 승인 상태가 반영됩니다.",
                  tone: "success",
                });
                setFileName("");
                onClose();
              }}
            >
              <Icon name="check" className="h-4 w-4" />
              제출하기
            </Button>
          </div>
        </div>
      }
    >
      {meta ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-ink-50 px-3.5 py-3">
            <div>
              <p className="text-[10px] text-ink-400">현재 상태</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{current ? DOC_STATUS_META[current.status].label : "-"}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-ink-400">갱신 주기</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{meta.cycle}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-ink-400">만료일</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{fmtDate(current?.expiresAt) === "-" ? "미등록" : fmtDate(current?.expiresAt)}</p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-200 bg-ink-50/50 px-4 py-8 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-500 shadow-sm">
              <Icon name="upload" className="h-5 w-5" />
            </span>
            <span className="text-[12px] font-semibold text-ink-700">{fileName || "파일을 끌어오거나 클릭해 선택"}</span>
            <span className="text-[10px] text-ink-400">PDF · JPG · PNG, 최대 10MB (데모)</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setFileName(file.name);
                event.target.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setFileName(`${meta.label}_샘플_${data.baseDate.replaceAll("-", "")}.pdf`)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/60 px-3 py-2.5 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <Icon name="spark" className="h-3.5 w-3.5" />
            데모용 샘플 파일 첨부
          </button>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-600/15">
            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            촬영본도 제출할 수 있습니다. 본사 검토 후 반려되면 사유와 함께 다시 제출할 수 있습니다(데모).
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export function DocumentsSection() {
  const { store, data, pushToast } = useOwner();
  const [target, setTarget] = useState<DocKey | null>(null);
  const done = DOC_META.filter((meta) => store.docs[meta.key].status === "done").length;
  const missing = DOC_META.filter((meta) => store.docs[meta.key].status === "missing").length;
  const expiring = DOC_META.filter((meta) => store.docs[meta.key].status === "expiring").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">서류 제출</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">{store.shortName}의 필수 서류 4종을 확인하고 제출합니다.</p>
        </div>
        <Badge tone={done === DOC_META.length ? "green" : "amber"} dot>
          {done}/{DOC_META.length} 완료
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "제출 완료", value: `${done}종`, tone: "text-emerald-600", icon: "check" },
          { label: "만료 임박", value: `${expiring}종`, tone: "text-amber-600", icon: "clock" },
          { label: "미제출", value: `${missing}종`, tone: "text-rose-600", icon: "alert" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-ink-200/70 bg-white px-3.5 py-3 shadow-card">
            <div className="flex items-center gap-1.5">
              <Icon name={item.icon} className={cx("h-3.5 w-3.5", item.tone)} />
              <p className="text-[10.5px] font-medium text-ink-500">{item.label}</p>
            </div>
            <p className="mt-1 text-lg font-extrabold tracking-tight text-ink-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader
            icon="shield"
            title="필수 서류 제출 현황"
            subtitle={`${done}/${DOC_META.length} 완료 · 갱신 주기 1년`}
            action={<Badge tone={done === DOC_META.length ? "green" : "amber"}>{Math.round((done / DOC_META.length) * 100)}%</Badge>}
          />
          <div className="space-y-2 px-4 pb-5 sm:px-5">
            {DOC_META.map((meta) => {
              const doc = store.docs[meta.key];
              return (
                <div key={meta.key} className="rounded-xl border border-ink-100 px-3 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cx(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        doc.status === "done"
                          ? "bg-emerald-50 text-emerald-600"
                          : doc.status === "expiring"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-rose-50 text-rose-600",
                      )}
                    >
                      <Icon name="doc" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[12.5px] font-bold text-ink-900">{meta.label}</p>
                        <span className="hidden rounded bg-ink-100 px-1.5 py-0.5 text-[9px] font-semibold text-ink-500 sm:inline">{meta.cycle}</span>
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-ink-400">
                        {doc.expiresAt
                          ? `만료 ${fmtDate(doc.expiresAt)}`
                          : doc.uploadedAt
                            ? `제출 ${fmtDate(doc.uploadedAt)}`
                            : "제출 이력 없음"}
                        {doc.fileName ? ` · ${doc.fileName}` : ""}
                      </p>
                    </div>
                    <Badge className="shrink-0" tone={DOC_STATUS_META[doc.status].tone} dot>
                      {DOC_STATUS_META[doc.status].label}
                    </Badge>
                    <Button
                      size="sm"
                      variant={doc.status === "done" ? "secondary" : "primary"}
                      onClick={() => setTarget(meta.key)}
                    >
                      {doc.status === "missing" ? "제출" : "갱신 제출"}
                    </Button>
                  </div>
                  {doc.status !== "done" ? (
                    <div className="mt-2 flex items-center gap-2 rounded-lg bg-ink-50 px-2.5 py-1.5 text-[10px] text-ink-500">
                      <Icon name="bell" className="h-3 w-3 shrink-0 text-ink-400" />
                      {doc.status === "missing"
                        ? "본사에서 제출을 요청했습니다. 서류 준비 후 업로드해 주세요."
                        : `${fmtDate(doc.expiresAt)} 만료 예정 · 만료 30일 전 갱신 알림이 발송됩니다.`}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <div className="flex items-start gap-2 rounded-xl bg-ink-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-ink-500">
              <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
              만료일이 지난 서류가 있으면 QSC 점검에서 감점됩니다. 사진 촬영본도 제출할 수 있습니다.
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader icon="spark" title="서류별 안내" subtitle="본사 서류 담당자 기준" />
            <div className="space-y-3 px-5 pb-5">
              {DOC_META.map((meta) => (
                <div key={meta.key} className="rounded-xl border border-ink-100 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11.5px] font-bold text-ink-800">{meta.label}</p>
                    <span className="text-[9.5px] text-ink-400">{meta.cycle}</span>
                  </div>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">{meta.note}</p>
                </div>
              ))}
              <div className="rounded-xl bg-brand-50/70 px-3 py-2.5 text-[10.5px] leading-relaxed text-brand-900 ring-1 ring-inset ring-brand-600/10">
                제출 서류는 본사 가맹사업팀 검토 후 승인됩니다. 반려 시 사유와 함께 다시 제출할 수 있습니다.
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader icon="clock" title="제출 이력" subtitle="최근 제출 서류" />
            <div className="divide-y divide-ink-100 px-5 pb-3">
              {DOC_META.filter((meta) => store.docs[meta.key].uploadedAt).length === 0 ? (
                <p className="py-6 text-center text-[11px] text-ink-400">제출 이력이 없습니다.</p>
              ) : (
                DOC_META.filter((meta) => store.docs[meta.key].uploadedAt).map((meta) => (
                  <div key={meta.key} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-ink-700">{meta.label}</p>
                      <p className="text-[9.5px] text-ink-400">{fmtDate(store.docs[meta.key].uploadedAt)}</p>
                    </div>
                    <Badge tone="green" dot>
                      승인
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <UploadModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
