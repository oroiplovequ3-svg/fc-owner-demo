"use client";

import { useOwner } from "@/components/owner-provider";
import { Badge, Button, Card, CardHeader, Icon, cx } from "@/components/ui";
import { compactWon, ddayLabel, diffDays, fmtDate } from "@/lib/seed";
import type { Store } from "@/lib/types";

function contractState(store: Store, base: string): { label: string; tone: "green" | "amber" | "red" } {
  const diff = diffDays(store.contractEnd, base);
  if (diff < 0) return { label: "계약 만료", tone: "red" };
  if (diff <= 30) return { label: "만료 임박", tone: "amber" };
  return { label: "정상 운영", tone: "green" };
}

function InfoRow({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="shrink-0 text-[11px] text-ink-500">{label}</dt>
      <dd className={cx("text-right text-[12px]", strong ? "font-bold text-ink-900" : "font-medium text-ink-700")}>{value}</dd>
    </div>
  );
}

export function ContractPaper({ store, className }: { store: Store; className?: string }) {
  return (
    <div className={cx("overflow-hidden rounded-xl border border-ink-200 bg-ink-100/70", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-ink-200 bg-white px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-rose-50 text-rose-600">
            <Icon name="doc" className="h-3.5 w-3.5" />
          </span>
          <p className="truncate text-[11px] font-semibold text-ink-700">가맹계약서_{store.shortName}_v3.pdf</p>
        </div>
        <span className="shrink-0 rounded bg-ink-100 px-1.5 py-0.5 text-[9px] font-bold text-ink-500">PDF · 12쪽</span>
      </div>
      <div className="max-h-[360px] overflow-y-auto p-3">
        <div className="paper mx-auto max-w-[420px] px-6 py-7 text-[10px] leading-[1.85] text-ink-700">
          <div className="flex items-center justify-between border-b border-ink-200 pb-2.5">
            <span className="text-[9px] font-extrabold tracking-tight text-ink-900">한끼분식</span>
            <span className="text-[8px] text-ink-400">표준 가맹계약서 v3.2</span>
          </div>
          <h3 className="mt-5 text-center text-[15px] font-extrabold tracking-[0.28em] text-ink-900">가 맹 계 약 서</h3>
          <p className="mt-3 text-center text-[8.5px] leading-relaxed text-ink-500">
            주식회사 한끼에프앤비(이하 “본사”)와 {store.owner}(이하 “가맹점주”)는
            <br />
            아래와 같이 가맹사업에 관한 계약을 체결한다.
          </p>

          <div className="mt-4 space-y-2.5">
            <p>
              <b className="text-ink-900">제1조 (목적)</b> 본 계약은 본사가 운영하는 외식 브랜드 “한끼분식”의 가맹점
              운영에 관하여 본사와 가맹점주의 권리·의무를 정함을 목적으로 한다.
            </p>
            <p>
              <b className="text-ink-900">제2조 (가맹점 운영)</b> 가맹점주는 본사가 제공하는 표준 운영 매뉴얼, 위생
              기준, QSC 점검 기준을 준수하여 {store.name}을(를) 운영한다.
            </p>
            <p>
              <b className="text-ink-900">제3조 (계약 기간)</b> 계약 기간은 {fmtDate(store.contractStart)}부터{" "}
              {fmtDate(store.contractEnd)}까지로 하며, 갱신은 만료 30일 전까지 상호 협의하여 결정한다.
            </p>
            <p>
              <b className="text-ink-900">제4조 (로열티 및 물류)</b> 가맹점주는 월 매출의 {store.royaltyRate.toFixed(1)}%를
              로열티로, 본사 공급 물류에 대하여 공급가의 {store.logisticsRate.toFixed(1)}%를 물류 마진으로 부담한다.
            </p>
            <p>
              <b className="text-ink-900">제5조 (영업지역)</b> 본사는 {store.area} 일대를 가맹점의 영업지역으로
              인정하며, 영업지역 내 신규 가맹점 출점 시 사전에 협의한다.
            </p>
            <p>
              <b className="text-ink-900">제6조 (정보공개서)</b> 본사는 가맹계약 체결 전 「가맹사업거래의 공정화에
              관한 법률」에 따른 정보공개서를 가맹점주에게 교부한다.
            </p>
          </div>

          <div className="mt-4 rounded border border-brand-300/60 bg-brand-50/60 px-3 py-2.5">
            <p className="text-[8.5px] font-extrabold tracking-wide text-brand-800">특약사항</p>
            {store.specialTerms.length > 0 ? (
              <ul className="mt-1 list-disc space-y-0.5 pl-3.5 text-[8.5px] text-brand-900">
                {store.specialTerms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-[8.5px] text-brand-900/70">해당 없음</p>
            )}
          </div>

          <div className="mt-5 border-t border-ink-200 pt-2.5 text-[8px] text-ink-400">
            <p>2026. 12. 02. · 주식회사 한끼에프앤비 / {store.owner} (인)</p>
            <div className="mt-2 flex justify-between">
              <span>본사 대표이사 김지혁</span>
              <span>가맹점주 {store.owner}</span>
            </div>
          </div>
          <p className="mt-3 text-center text-[7.5px] tracking-widest text-ink-300">- 1 / 12 -</p>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-ink-200 bg-white px-3 py-1.5">
        <span className="text-[9px] text-ink-400">모의 뷰어 · 실제 계약서가 아닙니다</span>
        <span className="text-[9px] font-semibold text-ink-500">1 / 12</span>
      </div>
    </div>
  );
}

export function ContractSection() {
  const { store, data, pushToast, confirmDisclosure } = useOwner();
  const state = contractState(store, data.baseDate);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">내 가맹계약</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">
            {store.name} · {store.owner} 점주 · {ddayLabel(store.contractEnd, data.baseDate)} 남음
          </p>
        </div>
        <Badge tone={state.tone} dot>
          {state.label}
        </Badge>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader icon="store" title="계약 조건" subtitle={`${fmtDate(store.contractStart)} ~ ${fmtDate(store.contractEnd)}`} />
          <div className="px-5 pb-5">
            <dl className="divide-y divide-ink-100">
              <InfoRow label="남은 기간" value={ddayLabel(store.contractEnd, data.baseDate)} strong />
              <InfoRow label="계약 기간" value={`${fmtDate(store.contractStart)} ~ ${fmtDate(store.contractEnd)}`} />
              <InfoRow label="로열티" value={`월 매출의 ${store.royaltyRate.toFixed(1)}%`} />
              <InfoRow label="물류 마진" value={`공급가의 ${store.logisticsRate.toFixed(1)}%`} />
              <InfoRow label="영업지역" value={store.area} />
              <InfoRow label="월 평균 매출" value={compactWon(store.monthlySales)} />
              <InfoRow label="개점일" value={fmtDate(store.openedAt)} />
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={store.contract.signed ? "green" : "red"} dot>
                계약서 원본 {store.contract.signed ? "보관" : "미보관"}
              </Badge>
              <Badge tone={store.contract.disclosure ? "green" : "amber"} dot>
                정보공개서 {store.contract.disclosure ? "교부 확인" : "미확인"}
              </Badge>
              <Badge tone={store.renewal ? "brand" : "gray"} dot>
                {store.renewal ? "갱신 계약" : "최초 계약"}
              </Badge>
            </div>

            <div className="mt-4 rounded-xl bg-ink-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-ink-500">
              <p className="flex items-start gap-1.5">
                <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
                계약 갱신은 만료 30일 전까지 본사 가맹사업팀과 상담해 주세요. 갱신 시 로열티·물류 조건이 조정될 수
                있습니다.
              </p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            icon="doc"
            title="가맹계약서"
            subtitle="표준 가맹계약서 v3.2 · 모의 PDF 뷰어"
            action={<Badge tone="gray">12쪽</Badge>}
          />
          <div className="px-4 pb-4 sm:px-5">
            <ContractPaper store={store} />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  pushToast("계약서 PDF 다운로드를 요청했습니다.", { detail: "데모에서는 파일이 제공되지 않습니다.", tone: "info" })
                }
              >
                <Icon name="download" className="h-3.5 w-3.5" />
                계약서 PDF
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  pushToast("가맹사업팀에 계약 갱신 상담을 요청했습니다.", {
                    detail: "담당자 확인 후 연락드립니다(데모).",
                    tone: "info",
                  })
                }
              >
                <Icon name="phone" className="h-3.5 w-3.5" />
                갱신 상담 요청
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon="building" title="매장 기본 정보" subtitle="본사 대장과 동일한 정보입니다" />
          <div className="px-5 pb-5">
            <dl className="divide-y divide-ink-100">
              <InfoRow label="상호" value={store.name} />
              <InfoRow label="대표자" value={`${store.owner} (가맹점주)`} />
              <InfoRow label="연락처" value={store.phone} />
              <InfoRow label="주소" value={store.address} />
              <InfoRow label="영업지역" value={store.area} />
              <InfoRow label="개점일" value={fmtDate(store.openedAt)} />
            </dl>
            <p className="mt-3 text-[10px] leading-relaxed text-ink-400">
              정보 변경(연락처·주소)은 본사 가맹사업팀에 요청해 주세요. 변경 전까지 계약 대장은 위 정보로 유지됩니다.
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader
            icon="shield"
            title="정보공개서 교부 확인"
            subtitle="가맹사업거래의 공정화에 관한 법률 제7조"
            action={
              <Badge tone={store.contract.disclosure ? "green" : "amber"} dot>
                {store.contract.disclosure ? "교부 확인" : "미확인"}
              </Badge>
            }
          />
          <div className="px-5 pb-5">
            <div className="rounded-xl border border-ink-100 bg-ink-50/50 px-3.5 py-3">
              <p className="text-[11.5px] leading-relaxed text-ink-600">
                정보공개서는 가맹계약 체결 전 본사가 가맹점주에게 교부해야 하는 법정 서류입니다. 교부받은 정보공개서는
                매장에 보관해 주세요.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[10.5px] text-ink-500">
                <span>교부일 {store.contract.disclosure ? fmtDate(store.contractStart) : "-"}</span>
                <span>최신 개정 2026. 11. 18.</span>
                <span>분량 68쪽</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => pushToast("정보공개서를 다시 요청했습니다.", { detail: "본사 가맹사업팀이 발송합니다(데모).", tone: "info" })}
              >
                <Icon name="doc" className="h-3.5 w-3.5" />
                정보공개서 다시 받기
              </Button>
              {!store.contract.disclosure ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    confirmDisclosure();
                    pushToast("정보공개서 수령을 확인했습니다.", { detail: "본사 교부 이력에 기록됩니다.", tone: "success" });
                  }}
                >
                  <Icon name="check" className="h-3.5 w-3.5" />
                  수령 확인
                </Button>
              ) : null}
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-ink-400">
              교부 확인 일시와 점주 계정이 본사에 기록됩니다. 이 화면은 시연용이며 실제 법적 효력은 없습니다.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
