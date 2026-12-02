"use client";

import { useOwner } from "@/components/owner-provider";
import { Badge, Button, Card, CardHeader, Icon, ProgressBar, cx } from "@/components/ui";
import { ALL_ITEMS, DOC_META, DOC_STATUS_META, INSPECTION_STATUS_META, QSC_GROUPS, type SectionKey } from "@/lib/types";
import { compactWon, ddayLabel, diffDays, fmtDate, scoreOf } from "@/lib/seed";

export function scoreTone(score: number): "green" | "blue" | "amber" | "red" {
  if (score >= 90) return "green";
  if (score >= 80) return "blue";
  if (score >= 70) return "amber";
  return "red";
}

function Stat({
  icon,
  label,
  value,
  unit,
  foot,
  tone,
  onClick,
}: {
  icon: string;
  label: string;
  value: string;
  unit?: string;
  foot: React.ReactNode;
  tone: "brand" | "amber" | "green" | "red" | "blue" | "gray";
  onClick?: () => void;
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
    blue: "bg-sky-50 text-sky-600",
    gray: "bg-ink-100 text-ink-500",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-ink-300/70 hover:shadow-pop sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-semibold text-ink-500">{label}</p>
        <span className={cx("flex h-8 w-8 items-center justify-center rounded-xl", tones[tone])}>
          <Icon name={icon} className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="text-[26px] font-extrabold leading-none tracking-tight text-ink-900 sm:text-[30px]">{value}</span>
        {unit ? <span className="text-xs font-semibold text-ink-500">{unit}</span> : null}
      </p>
      <div className="mt-2.5 flex items-center gap-1 text-[11px] leading-tight text-ink-500">{foot}</div>
      <Icon
        name="arrowRight"
        className="absolute bottom-4 right-4 h-4 w-4 text-ink-200 transition group-hover:translate-x-0.5 group-hover:text-ink-400"
      />
    </button>
  );
}

export function HomeSection({ onSection }: { onSection: (section: SectionKey) => void }) {
  const { store, data, myInspections, markRead, pushToast } = useOwner();
  const { baseDate, materials } = data;
  const latest = myInspections[0];
  const score = latest ? scoreOf(latest.scores) : 0;
  const badItems = latest ? ALL_ITEMS.filter((item) => latest.scores[item.key] === 1) : [];
  const improveItems = latest ? ALL_ITEMS.filter((item) => (latest.scores[item.key] ?? 3) < 3) : [];
  const docIssues = DOC_META.filter((meta) => store.docs[meta.key].status !== "done");
  const doneDocs = DOC_META.length - docIssues.length;
  const unread = materials.filter((material) => !material.readBy.includes(store.id));
  const contractDays = diffDays(store.contractEnd, baseDate);

  const todos: {
    id: string;
    tag: string;
    tone: "red" | "amber" | "blue" | "gray";
    title: string;
    desc: string;
    cta: string;
    onClick: () => void;
  }[] = [];

  if (latest && latest.status !== "done") {
    todos.push({
      id: "qsc-action",
      tag: "QSC",
      tone: latest.status === "action" ? "red" : "amber",
      title:
        badItems.length > 0
          ? `시정조치 필요 ${badItems.length}건 · ${badItems[0].label}`
          : `시정조치 진행 중 · ${improveItems.length}개 항목 개선`,
      desc: `${fmtDate(latest.date)} ${latest.inspector} 점검 · ${INSPECTION_STATUS_META[latest.status].label} · 개선 메모·사진 제출`,
      cta: "시정 대응",
      onClick: () => onSection("qsc"),
    });
  }

  DOC_META.filter((meta) => store.docs[meta.key].status === "missing").forEach((meta) => {
    todos.push({
      id: `doc-${meta.key}`,
      tag: "서류",
      tone: "red",
      title: `${meta.label}이 제출되지 않았습니다`,
      desc: `${meta.cycle} 갱신 · 미제출 상태 · 본사 제출 요청`,
      cta: "서류 제출",
      onClick: () => onSection("docs"),
    });
  });

  DOC_META.filter((meta) => store.docs[meta.key].status === "expiring").forEach((meta) => {
    const days = diffDays(store.docs[meta.key].expiresAt ?? baseDate, baseDate);
    todos.push({
      id: `doc-${meta.key}`,
      tag: "서류",
      tone: "amber",
      title: `${meta.label} 만료 ${ddayLabel(store.docs[meta.key].expiresAt ?? baseDate, baseDate)}`,
      desc: `${fmtDate(store.docs[meta.key].expiresAt)} 만료 예정 · ${days <= 30 ? "30일 이내 갱신 필요" : "갱신 준비"}`,
      cta: "갱신 제출",
      onClick: () => onSection("docs"),
    });
  });

  if (unread.length > 0) {
    todos.push({
      id: "materials",
      tag: "공문",
      tone: "blue",
      title: `확인하지 않은 본사 자료 ${unread.length}건`,
      desc: `${unread[0].title}${unread.length > 1 ? ` 외 ${unread.length - 1}건` : ""}`,
      cta: "확인하기",
      onClick: () => onSection("materials"),
    });
  }

  if (contractDays <= 30) {
    todos.push({
      id: "contract",
      tag: "계약",
      tone: "amber",
      title: `가맹계약 만료 ${ddayLabel(store.contractEnd, baseDate)}`,
      desc: `${fmtDate(store.contractEnd)} 만료 · 갱신 상담이 필요합니다`,
      cta: "계약 확인",
      onClick: () => onSection("contract"),
    });
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl bg-ink-950 p-5 text-white shadow-pop sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Franchise Owner</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{store.owner} 점주님, 안녕하세요</h2>
            <p className="mt-1 text-[12.5px] text-white/55">
              {store.name} · {store.address}
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-xl bg-white/[0.06] px-4 py-3 ring-1 ring-inset ring-white/10">
            <div>
              <p className="text-[10px] text-white/45">계약 만료</p>
              <p className="mt-0.5 text-lg font-extrabold leading-none text-brand-300">{ddayLabel(store.contractEnd, baseDate)}</p>
              <p className="mt-1 text-[9.5px] text-white/40">{fmtDate(store.contractEnd)}</p>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <p className="text-[10px] text-white/45">월 평균 매출</p>
              <p className="mt-0.5 text-sm font-bold leading-none">{compactWon(store.monthlySales)}</p>
              <p className="mt-1 text-[9.5px] text-white/40">최근 3개월</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 sm:max-w-md">
          <button
            type="button"
            onClick={() => onSection("docs")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">제출 서류</p>
            <p className="mt-0.5 text-sm font-bold">
              {doneDocs}/{DOC_META.length}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onSection("materials")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">미확인 공문</p>
            <p className="mt-0.5 text-sm font-bold">{unread.length}건</p>
          </button>
          <button
            type="button"
            onClick={() => onSection("qsc")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">최근 QSC</p>
            <p className="mt-0.5 text-sm font-bold">{latest ? `${score}점` : "-"}</p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          icon="calendar"
          tone="brand"
          label="계약 만료"
          value={ddayLabel(store.contractEnd, baseDate)}
          foot={
            <>
              <span className="font-semibold text-ink-700">{fmtDate(store.contractEnd)}</span> 만료
            </>
          }
          onClick={() => onSection("contract")}
        />
        <Stat
          icon="shield"
          tone={doneDocs === DOC_META.length ? "green" : "amber"}
          label="필수 서류 제출"
          value={`${doneDocs}/${DOC_META.length}`}
          unit="종"
          foot={
            <>
              <span className={cx("font-semibold", docIssues.some((meta) => store.docs[meta.key].status === "missing") ? "text-rose-600" : "text-amber-600")}>
                미제출 {docIssues.filter((meta) => store.docs[meta.key].status === "missing").length}건
              </span>{" "}
              · 만료임박 {docIssues.filter((meta) => store.docs[meta.key].status === "expiring").length}건
            </>
          }
          onClick={() => onSection("docs")}
        />
        <Stat
          icon="folder"
          tone={unread.length > 0 ? "blue" : "green"}
          label="미확인 공문"
          value={String(unread.length)}
          unit="건"
          foot={
            <>
              <span className="font-semibold text-ink-700">최근 배포 {materials.length}건</span> · 미확인 {unread.length}건
            </>
          }
          onClick={() => onSection("materials")}
        />
        <Stat
          icon="clipboard"
          tone={latest ? scoreTone(score) : "gray"}
          label="최근 QSC 점수"
          value={latest ? String(score) : "-"}
          unit="점"
          foot={
            <>
              <span className="font-semibold text-ink-700">{latest ? fmtDate(latest.date) : "점검 없음"}</span>
              {latest ? ` · ${INSPECTION_STATUS_META[latest.status].label}` : ""}
            </>
          }
          onClick={() => onSection("qsc")}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            icon="spark"
            title="지금 처리할 일"
            subtitle={`${todos.length}건 · 서류·시정조치·공문을 먼저 확인하세요`}
            action={<Badge tone={todos.length > 0 ? "brand" : "green"} dot>{todos.length > 0 ? "확인 필요" : "모두 완료"}</Badge>}
          />
          <ul className="divide-y divide-ink-100 px-2 pb-2">
            {todos.length === 0 ? (
              <li className="px-4 py-10 text-center text-[12px] text-ink-400">지금 처리할 일이 없습니다.</li>
            ) : (
              todos.slice(0, 6).map((item, index) => (
                <li key={item.id}>
                  <div className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-ink-50/70">
                    <span className="w-4 text-center text-[11px] font-bold text-ink-300">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={item.tone}>{item.tag}</Badge>
                        <p className="truncate text-[13px] font-bold text-ink-900">{item.title}</p>
                      </div>
                      <p className="mt-1 truncate text-[11.5px] text-ink-500">{item.desc}</p>
                    </div>
                    <Button size="sm" variant="secondary" className="shrink-0" onClick={item.onClick}>
                      {item.cta}
                      <Icon name="chevronRight" className="h-3 w-3" />
                    </Button>
                  </div>
                </li>
              ))
            )}
          </ul>
          <div className="flex items-center justify-between border-t border-ink-100 px-5 py-3">
            <p className="text-[11px] text-ink-400">본사 확인 후 처리 상태가 바뀌면 앱 알림으로 안내됩니다.</p>
            <button
              type="button"
              onClick={() => onSection("qsc")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
            >
              점검 결과 보기
              <Icon name="chevronRight" className="h-3 w-3" />
            </button>
          </div>
        </Card>

        <div className="space-y-4 xl:col-span-5">
          {latest ? (
            <Card>
              <CardHeader
                icon="clipboard"
                title="최근 QSC 점검 결과"
                subtitle={`${fmtDate(latest.date)} · ${latest.inspector}`}
                action={<Badge tone={scoreTone(score)} dot>{score}점</Badge>}
              />
              <div className="px-5 pb-5">
                <div className="grid grid-cols-3 gap-2">
                  {QSC_GROUPS.map((group) => {
                    const groupScore = Math.round(
                      (group.items.reduce((sum, item) => sum + (latest.scores[item.key] ?? 0), 0) / (group.items.length * 3)) * 100,
                    );
                    return (
                      <div key={group.key} className="rounded-xl bg-ink-50 px-2.5 py-2">
                        <p className="text-[9.5px] font-semibold text-ink-400">
                          {group.key} · {group.title.split(" ")[0]}
                        </p>
                        <p className="mt-1 text-[15px] font-extrabold text-ink-900">{groupScore}점</p>
                        <ProgressBar value={groupScore} tone={groupScore >= 90 ? "green" : groupScore >= 70 ? "amber" : "red"} className="mt-1" />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <Badge tone={INSPECTION_STATUS_META[latest.status].tone} dot>
                    {INSPECTION_STATUS_META[latest.status].label}
                  </Badge>
                  <span className="text-[10px] text-ink-400">{latest.actionReport ? "개선 보고 제출됨" : "개선 보고 전"}</span>
                </div>

                <p className="mt-2.5 rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-600">{latest.memo}</p>

                {improveItems.length > 0 ? (
                  <div className="mt-3">
                    <p className="text-[10.5px] font-bold text-ink-500">개선이 필요한 항목 {improveItems.length}개</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {improveItems.slice(0, 3).map((item) => (
                        <li key={item.key} className="flex items-start gap-1.5 text-[11px] text-ink-600">
                          <span
                            className={cx(
                              "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                              latest.scores[item.key] === 1 ? "bg-rose-500" : "bg-amber-400",
                            )}
                          />
                          <span className="min-w-0 flex-1">{item.label}</span>
                          <span className={cx("shrink-0 font-semibold", latest.scores[item.key] === 1 ? "text-rose-600" : "text-amber-600")}>
                            {latest.scores[item.key] === 1 ? "미흡" : "보통"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => onSection("qsc")}>
                  <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  점검 상세 · 시정조치
                </Button>
              </div>
            </Card>
          ) : null}

          <Card>
            <CardHeader icon="doc" title="최근 본사 자료" subtitle={`미확인 ${unread.length}건`} action={<Badge tone="gray">{materials.length}건</Badge>} />
            <div className="divide-y divide-ink-100 px-2 pb-2">
              {materials.slice(0, 3).map((material) => {
                const read = material.readBy.includes(store.id);
                return (
                  <div key={material.id} className="flex items-center gap-2.5 px-3 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500">
                      <Icon name={material.kind === "공문" ? "send" : material.kind === "레시피" ? "spark" : "doc"} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-ink-800">{material.title}</p>
                      <p className="text-[10px] text-ink-400">
                        {material.kind} · {fmtDate(material.date)}
                      </p>
                    </div>
                    {read ? (
                      <Badge tone="green" dot>
                        확인
                      </Badge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          markRead(material.id);
                          pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
                        }}
                        className="shrink-0 rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-[10.5px] font-semibold text-brand-700 transition hover:bg-brand-100"
                      >
                        확인
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="border-t border-ink-100 px-5 py-3">
              <button
                type="button"
                onClick={() => onSection("materials")}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                자료실 전체 보기
                <Icon name="chevronRight" className="h-3 w-3" />
              </button>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader
          icon="shield"
          title="필수 서류 제출 현황"
          subtitle={`${doneDocs}/${DOC_META.length} 완료 · 만료 30일 전부터 알림`}
          action={
            <Button size="sm" variant="secondary" onClick={() => onSection("docs")}>
              <Icon name="upload" className="h-3.5 w-3.5" />
              서류 제출
            </Button>
          }
        />
        <div className="grid gap-2 px-4 pb-5 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
          {DOC_META.map((meta) => {
            const doc = store.docs[meta.key];
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => onSection("docs")}
                className="flex items-center justify-between gap-2 rounded-xl border border-ink-100 px-3 py-3 text-left transition hover:border-ink-200 hover:bg-ink-50/50"
              >
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-ink-800">{meta.label}</p>
                  <p className="mt-0.5 text-[10px] text-ink-400">
                    {doc.expiresAt ? `만료 ${fmtDate(doc.expiresAt)}` : doc.uploadedAt ? `제출 ${fmtDate(doc.uploadedAt)}` : "제출 이력 없음"}
                  </p>
                </div>
                <Badge tone={DOC_STATUS_META[doc.status].tone} dot>
                  {DOC_STATUS_META[doc.status].label}
                </Badge>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
