"use client";

import { useMemo, useRef, useState } from "react";
import { useOwner } from "@/components/owner-provider";
import { Badge, Button, Card, CardHeader, EmptyState, Icon, ProgressBar, cx, textareaClass } from "@/components/ui";
import { scoreTone } from "@/components/home";
import {
  ALL_ITEMS,
  INSPECTION_STATUS_META,
  QSC_GROUPS,
  RATING_LABEL,
  type Inspection,
  type Rating,
} from "@/lib/types";
import { fmtDate, scoreOf } from "@/lib/seed";

function ScoreRing({ value, size = 96 }: { value: number; size?: number }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 90 ? "#059669" : value >= 80 ? "#0284c7" : value >= 70 ? "#f59e0b" : "#e11d48";
  return (
    <div className="relative shrink-0" style={{ height: size, width: size }}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#eceef2" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[22px] font-extrabold leading-none tracking-tight text-ink-900">{value}</span>
        <span className="mt-0.5 text-[9px] font-semibold text-ink-400">QSC 점수</span>
      </div>
    </div>
  );
}

const RATING_TONE: Record<Rating, "green" | "amber" | "red"> = { 3: "green", 2: "amber", 1: "red" };

function ActionPanel({ inspection }: { inspection: Inspection }) {
  const { store, pushToast, submitActionReport, completeAction } = useOwner();
  const [memo, setMemo] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const badItems = ALL_ITEMS.filter((item) => inspection.scores[item.key] === 1);
  const improveItems = ALL_ITEMS.filter((item) => (inspection.scores[item.key] ?? 3) < 3);
  const report = inspection.actionReport;

  if (!badItems.length && inspection.status === "done") {
    return (
      <Card>
        <CardHeader icon="shield" title="시정조치" subtitle="이번 점검은 개선 요청이 없습니다" action={<Badge tone="green" dot>완료</Badge>} />
        <div className="px-5 pb-5">
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-3 text-[11.5px] leading-relaxed text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
            미흡 항목 없이 점검이 완료되었습니다. 현재 상태를 유지해 주세요.
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        icon="alert"
        title="시정조치 대응"
        subtitle={
          report
            ? "개선 보고 완료 · 시정 완료 보고를 눌러 주세요"
            : badItems.length > 0
              ? `미흡 ${badItems.length}건 · 개선 메모와 사진을 제출해 주세요`
              : "개선 진행 중"
        }
        action={<Badge tone={INSPECTION_STATUS_META[inspection.status].tone} dot>{INSPECTION_STATUS_META[inspection.status].label}</Badge>}
      />
      <div className="px-4 pb-5 sm:px-5">
        {badItems.length > 0 ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50/50 px-3 py-2.5">
            <p className="text-[10px] font-bold text-rose-700">시정조치 필요 항목</p>
            <ul className="mt-1.5 space-y-1">
              {badItems.map((item) => (
                <li key={item.key} className="flex items-start gap-1.5 text-[11px] leading-snug text-rose-900">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-amber-900">
            미흡 항목은 없지만 ‘보통’ 평가 {improveItems.length}건에 대한 개선 계획을 남겨 주세요.
          </div>
        )}

        {report ? (
          <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                <Icon name="check" className="h-3.5 w-3.5" />
                개선 보고 제출 완료
              </p>
              <span className="text-[9.5px] text-emerald-700">{fmtDate(report.submittedAt)}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-900">{report.memo}</p>
            {report.photoName ? (
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-inset ring-emerald-600/10">
                <Icon name="camera" className="h-3.5 w-3.5 text-emerald-600" />
                <span className="truncate text-[10px] font-medium text-ink-600">{report.photoName}</span>
              </div>
            ) : null}
            {inspection.status !== "done" ? (
              <Button
                variant="dark"
                size="sm"
                className="mt-2.5 w-full"
                onClick={() => {
                  completeAction(inspection.id);
                  pushToast("시정 완료로 보고했습니다.", {
                    detail: `${store.shortName} · 담당 SV가 확인 후 재점검 여부를 결정합니다(데모).`,
                    tone: "success",
                  });
                }}
              >
                <Icon name="check" className="h-3.5 w-3.5" />
                시정 완료 보고
              </Button>
            ) : (
              <Badge tone="green" dot className="mt-2.5">
                본사 확인 완료
              </Badge>
            )}
          </div>
        ) : (
          <div className="mt-3">
            <label className="mb-1 block text-[11px] font-semibold text-ink-600">개선 메모</label>
            <textarea
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              rows={3}
              placeholder="예) 포장재를 창고 선반으로 이동해 통로를 확보했습니다. 분리배출 구역은 소독 후 탈취제를 설치했습니다."
              className={textareaClass}
            />
            <div className="mt-2">
              {photoName ? (
                <div className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-ink-200 to-ink-300 text-white">
                    <Icon name="camera" className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-ink-800">{photoName}</p>
                    <p className="text-[9.5px] text-ink-400">개선 사진 1장</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhotoName(null)}
                    className="p-1.5 text-ink-400 transition hover:text-rose-600"
                    aria-label="사진 삭제"
                  >
                    <Icon name="x" className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-[52px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-300 bg-ink-50/50 text-[11px] font-semibold text-ink-500 transition hover:border-brand-400 hover:text-brand-600"
                  >
                    <Icon name="upload" className="h-4 w-4" />
                    사진 첨부
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoName("칠곡점_개선사진_샘플.jpg")}
                    className="flex h-[52px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50"
                  >
                    <Icon name="camera" className="h-4 w-4" />
                    샘플 사진 넣기
                  </button>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setPhotoName(file.name);
                    pushToast("개선 사진이 첨부되었습니다.", { detail: file.name, tone: "info" });
                  }
                  event.target.value = "";
                }}
              />
            </div>
            <Button
              variant="primary"
              size="md"
              className="mt-3 w-full"
              onClick={() => {
                if (!memo.trim()) {
                  pushToast("개선 메모를 입력해 주세요.", { detail: "어떻게 개선했는지 간단히 적어 주세요.", tone: "warn" });
                  return;
                }
                submitActionReport(inspection.id, memo.trim(), photoName ?? undefined);
                pushToast("시정조치 개선 보고를 제출했습니다.", {
                  detail: "담당 SV가 확인하면 상태가 업데이트됩니다(데모).",
                  tone: "success",
                });
                setMemo("");
                setPhotoName(null);
              }}
            >
              <Icon name="send" className="h-4 w-4" />
              개선 보고 제출
            </Button>
            <p className="mt-2 text-center text-[10px] text-ink-400">
              제출 즉시 ‘개선 진행’으로 바뀌고, 담당 SV에게 전달됩니다.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

export function QscSection() {
  const { myInspections } = useOwner();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Inspection["status"]>("all");

  const visible = useMemo(
    () => myInspections.filter((inspection) => (filter === "all" ? true : inspection.status === filter)),
    [myInspections, filter],
  );

  const selected = myInspections.find((inspection) => inspection.id === selectedId) ?? myInspections[0];

  if (!myInspections.length || !selected) {
    return <EmptyState icon="clipboard" title="아직 QSC 점검 이력이 없습니다" description="본사 SV가 점검을 등록하면 결과가 이곳에 표시됩니다." />;
  }

  const score = scoreOf(selected.scores);
  const badItems = ALL_ITEMS.filter((item) => selected.scores[item.key] === 1);
  const improveItems = ALL_ITEMS.filter((item) => (selected.scores[item.key] ?? 3) < 3);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">QSC 점검 · 시정조치</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">본사 SV가 등록한 점검 결과와 시정조치 진행 상태입니다.</p>
        </div>
        <Badge tone="gray" dot>
          점검 {myInspections.length}건
        </Badge>
      </div>

      {selected.status !== "done" ? (
        <button
          type="button"
          onClick={() => document.getElementById("action-panel")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="flex w-full items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left lg:hidden"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
            <Icon name="alert" className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-bold text-rose-900">
              {badItems.length > 0 ? `시정조치 필요 ${badItems.length}건` : "시정조치 진행 중"}
            </span>
            <span className="block text-[10.5px] text-rose-700">개선 메모·사진을 제출해 주세요</span>
          </span>
          <Icon name="arrowRight" className="h-4 w-4 shrink-0 text-rose-500" />
        </button>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            icon="clipboard"
            title="점검 결과 상세"
            subtitle={`${fmtDate(selected.date)} · ${selected.inspector}`}
            action={<Badge tone={scoreTone(score)} dot>{score}점</Badge>}
          />

          <div className="px-4 pb-5 sm:px-5">
            <div className="flex items-center gap-4 rounded-xl border border-ink-100 bg-ink-50/50 p-3.5">
              <ScoreRing value={score} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-ink-600">종합 평가</span>
                  <Badge tone={INSPECTION_STATUS_META[selected.status].tone} dot>
                    {INSPECTION_STATUS_META[selected.status].label}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone="green">양호 {ALL_ITEMS.filter((item) => selected.scores[item.key] === 3).length}</Badge>
                  <Badge tone="amber">보통 {ALL_ITEMS.filter((item) => selected.scores[item.key] === 2).length}</Badge>
                  <Badge tone="red">미흡 {badItems.length}</Badge>
                </div>
                <p className="mt-2 text-[10.5px] leading-relaxed text-ink-500">
                  전체 {ALL_ITEMS.length}개 항목 · {selected.inspector} 현장 점검
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1">
              {QSC_GROUPS.map((group) => {
                const groupScore = Math.round(
                  (group.items.reduce((sum, item) => sum + (selected.scores[item.key] ?? 0), 0) / (group.items.length * 3)) * 100,
                );
                return (
                  <div key={group.key}>
                    <div className="mb-1 flex items-center justify-between text-[10.5px]">
                      <span className="flex items-center gap-1.5 font-semibold text-ink-600">
                        <span
                          className={cx(
                            "flex h-4 w-4 items-center justify-center rounded text-[9px] font-extrabold",
                            group.key === "Q"
                              ? "bg-sky-100 text-sky-700"
                              : group.key === "S"
                                ? "bg-violet-100 text-violet-700"
                                : "bg-emerald-100 text-emerald-700",
                          )}
                        >
                          {group.key}
                        </span>
                        {group.title}
                      </span>
                      <span className="font-bold text-ink-800">{groupScore}점</span>
                    </div>
                    <ProgressBar value={groupScore} tone={groupScore >= 90 ? "green" : groupScore >= 70 ? "amber" : "red"} />
                  </div>
                );
              })}
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-bold text-ink-700">항목별 결과</p>
              <div className="overflow-hidden rounded-xl border border-ink-100">
                {QSC_GROUPS.map((group) => (
                  <div key={group.key}>
                    <div className="flex items-center justify-between bg-ink-50/80 px-3 py-1.5">
                      <span className="text-[10px] font-bold text-ink-600">{group.title}</span>
                      <span className="text-[9px] text-ink-400">{group.hint}</span>
                    </div>
                    {group.items.map((item, index) => {
                      const rating = selected.scores[item.key] ?? 3;
                      return (
                        <div
                          key={item.key}
                          className={cx(
                            "flex items-center justify-between gap-3 border-t border-ink-100 px-3 py-2",
                            index === 0 && "border-t-0",
                            rating === 1 && "bg-rose-50/40",
                          )}
                        >
                          <p className="min-w-0 text-[11.5px] leading-snug text-ink-700">{item.label}</p>
                          <Badge tone={RATING_TONE[rating]} dot>
                            {RATING_LABEL[rating]}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5">
              <p className="text-[10px] font-bold text-ink-500">SV 점검 메모</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-600">{selected.memo || "메모 없음"}</p>
              {selected.photoName ? (
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-inset ring-ink-100">
                  <span className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-ink-200 to-ink-300 text-white">
                    <Icon name="camera" className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-ink-700">{selected.photoName}</p>
                    <p className="text-[9px] text-ink-400">SV 현장 사진</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </Card>

        <div id="action-panel" className="scroll-mt-32 space-y-4 lg:col-span-5">
          <ActionPanel inspection={selected} />

          <Card>
            <CardHeader
              icon="clock"
              title="점검 이력"
              subtitle={`${visible.length}건`}
              action={<Badge tone="gray">{filter === "all" ? "전체" : INSPECTION_STATUS_META[filter].label}</Badge>}
            />
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 no-scrollbar">
              {(
                [
                  { value: "all", label: `전체 ${myInspections.length}` },
                  { value: "action", label: "시정 필요" },
                  { value: "progress", label: "개선 진행" },
                  { value: "done", label: "완료" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={cx(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    filter === option.value
                      ? "border-ink-900 bg-ink-900 text-white"
                      : "border-ink-200 bg-white text-ink-500 hover:border-ink-300",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="space-y-2 px-4 pb-4">
              {visible.length === 0 ? (
                <p className="py-8 text-center text-[11.5px] text-ink-400">조건에 맞는 점검 이력이 없습니다.</p>
              ) : (
                visible.map((inspection) => {
                  const itemScore = scoreOf(inspection.scores);
                  const active = inspection.id === selected.id;
                  return (
                    <button
                      key={inspection.id}
                      type="button"
                      onClick={() => setSelectedId(inspection.id)}
                      className={cx(
                        "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                        active ? "border-brand-300 bg-brand-50/50 ring-1 ring-inset ring-brand-500/10" : "border-ink-100 hover:bg-ink-50/50",
                      )}
                    >
                      <span
                        className={cx(
                          "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl text-[14px] font-extrabold",
                          itemScore >= 90
                            ? "bg-emerald-50 text-emerald-700"
                            : itemScore >= 80
                              ? "bg-sky-50 text-sky-700"
                              : itemScore >= 70
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700",
                        )}
                      >
                        {itemScore}
                        <span className="text-[7.5px] font-semibold opacity-60">점</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-[12px] font-bold text-ink-900">{fmtDate(inspection.date)}</p>
                          <Badge tone={INSPECTION_STATUS_META[inspection.status].tone} dot>
                            {INSPECTION_STATUS_META[inspection.status].label}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-ink-400">
                          {inspection.inspector}
                          {inspection.actionReport ? " · 개선 보고 제출" : ""}
                        </p>
                      </div>
                      <Icon name="chevronRight" className={cx("h-3.5 w-3.5 shrink-0", active ? "text-brand-500" : "text-ink-300")} />
                    </button>
                  );
                })
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-3 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon name="spark" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-ink-800">시정조치 진행 순서</p>
                <ol className="mt-1 space-y-1 text-[10.5px] leading-relaxed text-ink-500">
                  <li>1. 점검 결과에서 미흡 항목을 확인합니다.</li>
                  <li>2. 개선 메모와 사진을 제출합니다. (개선 진행)</li>
                  <li>3. 개선이 끝나면 ‘시정 완료 보고’를 누릅니다.</li>
                  <li>4. 담당 SV 확인 후 재점검이 결정됩니다.</li>
                </ol>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {improveItems.length > 0 ? (
        <div className="rounded-xl bg-ink-100/60 px-4 py-3 text-[10.5px] leading-relaxed text-ink-500">
          <Icon name="alert" className="mr-1 inline h-3 w-3 text-ink-400" />
          미흡·보통 항목은 다음 점검에서 다시 확인됩니다. 개선 후 사진을 남겨 두면 재점검 때 확인이 빠릅니다.
        </div>
      ) : null}
    </div>
  );
}
