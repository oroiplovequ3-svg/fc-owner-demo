"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, DocKey, Inspection, Store } from "@/lib/types";
import { addDays, buildSeed, todayISO, uid } from "@/lib/seed";

const STORAGE_KEY = "hankki-owner-demo-v1";

export type ToastTone = "success" | "info" | "warn";

export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  tone: ToastTone;
}

interface OwnerContextValue {
  ready: boolean;
  data: AppState;
  store: Store;
  storeId: string;
  setStoreId: (id: string) => void;
  toasts: ToastItem[];
  pushToast: (message: string, options?: { detail?: string; tone?: ToastTone }) => void;
  dismissToast: (id: string) => void;
  uploadDoc: (key: DocKey, fileName?: string) => void;
  submitActionReport: (inspectionId: string, memo: string, photoName?: string) => void;
  completeAction: (inspectionId: string) => void;
  markRead: (materialId: string) => void;
  confirmDisclosure: () => void;
  resetDemo: () => void;
  myInspections: Inspection[];
}

const OwnerContext = createContext<OwnerContextValue | null>(null);

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    typeof candidate.baseDate === "string" &&
    Array.isArray(candidate.stores) &&
    Array.isArray(candidate.inspections) &&
    Array.isArray(candidate.materials)
  );
}

export function OwnerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppState>(() => buildSeed());
  const [ready, setReady] = useState(false);
  const [storeId, setStoreIdState] = useState("chilgok");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    let next: AppState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isAppState(parsed)) next = parsed;
      }
    } catch {
      next = null;
    }
    if (next) {
      setData(next);
      const exists = next.stores.some((store) => store.id === storeId);
      if (!exists) setStoreIdState(next.stores[0]?.id ?? "chilgok");
    }
    setReady(true);
    // 최초 1회만 저장된 데모 데이터를 불러옵니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // 저장 실패가 화면을 막지 않게 합니다.
    }
  }, [data, ready]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      Object.values(map).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (message: string, options?: { detail?: string; tone?: ToastTone }) => {
      const id = uid("toast");
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, detail: options?.detail, tone: options?.tone ?? "success" },
      ]);
      timers.current[id] = setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
        delete timers.current[id];
      }, 4200);
    },
    [],
  );

  const store = useMemo(
    () => data.stores.find((item) => item.id === storeId) ?? data.stores[0],
    [data.stores, storeId],
  );

  const myInspections = useMemo(
    () =>
      [...data.inspections]
        .filter((inspection) => inspection.storeId === store.id)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [data.inspections, store.id],
  );

  const setStoreId = useCallback((id: string) => {
    setStoreIdState(id);
  }, []);

  const uploadDoc = useCallback(
    (key: DocKey, fileName?: string) => {
      setData((prev) => ({
        ...prev,
        stores: prev.stores.map((item) => {
          if (item.id !== store.id) return item;
          const cycleDays = key === "business" ? undefined : 365;
          return {
            ...item,
            docs: {
              ...item.docs,
              [key]: {
                status: "done",
                uploadedAt: prev.baseDate,
                expiresAt: cycleDays ? addDays(prev.baseDate, cycleDays) : undefined,
                fileName:
                  fileName ??
                  `${key === "health" ? "보건증" : key === "business" ? "영업신고증" : key === "fire" ? "소방안전필증" : "위생교육수료증"}_${prev.baseDate.replace(/-/g, "")}.pdf`,
              },
            },
          };
        }),
      }));
    },
    [store.id],
  );

  const submitActionReport = useCallback((inspectionId: string, memo: string, photoName?: string) => {
    setData((prev) => ({
      ...prev,
      inspections: prev.inspections.map((inspection) =>
        inspection.id === inspectionId
          ? {
              ...inspection,
              status: "progress",
              actionReport: { memo, photoName, submittedAt: prev.baseDate },
            }
          : inspection,
      ),
    }));
  }, []);

  const completeAction = useCallback((inspectionId: string) => {
    setData((prev) => ({
      ...prev,
      inspections: prev.inspections.map((inspection) =>
        inspection.id === inspectionId ? { ...inspection, status: "done" } : inspection,
      ),
    }));
  }, []);

  const markRead = useCallback(
    (materialId: string) => {
      setData((prev) => ({
        ...prev,
        materials: prev.materials.map((material) =>
          material.id === materialId && !material.readBy.includes(store.id)
            ? { ...material, readBy: [...material.readBy, store.id] }
            : material,
        ),
      }));
    },
    [store.id],
  );

  const confirmDisclosure = useCallback(() => {
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((item) =>
        item.id === store.id ? { ...item, contract: { ...item.contract, disclosure: true } } : item,
      ),
    }));
  }, [store.id]);

  const resetDemo = useCallback(() => {
    setData(buildSeed(todayISO()));
    setStoreIdState("chilgok");
    pushToast("데모 데이터를 처음 상태로 되돌렸습니다.", { tone: "info" });
  }, [pushToast]);

  const value: OwnerContextValue = {
    ready,
    data,
    store,
    storeId,
    setStoreId,
    toasts,
    pushToast,
    dismissToast,
    uploadDoc,
    submitActionReport,
    completeAction,
    markRead,
    confirmDisclosure,
    resetDemo,
    myInspections,
  };

  return <OwnerContext.Provider value={value}>{children}</OwnerContext.Provider>;
}

export function useOwner(): OwnerContextValue {
  const context = useContext(OwnerContext);
  if (!context) throw new Error("useOwner must be used inside OwnerProvider");
  return context;
}
