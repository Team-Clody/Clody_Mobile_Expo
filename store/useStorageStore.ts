import { create } from "zustand";

export type PendingToast = {
  message: string;
  variant: "success" | "warning";
};

interface UseStorage {
  shouldReopenReward: boolean;
  setShouldReopenReward: (value: boolean) => void;
  /** 화면을 떠나며 예약해두고, 도착한 화면이 포커스 시점에 소비하는 토스트 */
  pendingToast: PendingToast | null;
  setPendingToast: (value: PendingToast | null) => void;
  /** 일기 보내기 성공 후 홈 도착 시 알림 설정 유도 바텀시트 조건 검사를 예약 */
  pendingAlarmPrompt: boolean;
  setPendingAlarmPrompt: (value: boolean) => void;
}

export const useStorageStore = create<UseStorage>((set) => ({
  shouldReopenReward: false,
  setShouldReopenReward: (value) => set({ shouldReopenReward: value }),
  pendingToast: null,
  setPendingToast: (value) => set({ pendingToast: value }),
  pendingAlarmPrompt: false,
  setPendingAlarmPrompt: (value) => set({ pendingAlarmPrompt: value }),
}));
