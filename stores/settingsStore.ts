import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  enableTransitionAlarm: boolean;
  enableBlockStartAlarm: boolean;
  alarmVolume: number;
  transitionAlarmMinutes: number;
  alarmType: string;
  customAlarmFile: string | null;
  ngnToUsdRate: number;
  availableCurrencies: {
    [key: string]: { symbol: string; rate: number; name: string };
  };
  selectedCurrency: string;
  setEnableTransitionAlarm: (value: boolean) => void;
  setEnableBlockStartAlarm: (value: boolean) => void;
  setAlarmVolume: (value: number) => void;
  setTransitionAlarmMinutes: (value: number) => void;
  setAlarmType: (value: string) => void;
  setCustomAlarmFile: (value: string | null) => void;
  setNgnToUsdRate: (value: number) => void;
  setAvailableCurrencies: (value: { [key: string]: { symbol: string; rate: number; name: string } }) => void;
  setSelectedCurrency: (value: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      enableTransitionAlarm: true,
      enableBlockStartAlarm: true,
      alarmVolume: -10,
      transitionAlarmMinutes: 5,
      alarmType: 'beep',
      customAlarmFile: null,
      ngnToUsdRate: 1500,
      availableCurrencies: {
        'NGN': { symbol: '₦', rate: 1, name: 'Nigerian Naira' },
        'USD': { symbol: '$', rate: 1500, name: 'US Dollar' },
        'EUR': { symbol: '€', rate: 1500 * 0.85, name: 'Euro' },
        'GBP': { symbol: '£', rate: 1500 * 0.75, name: 'British Pound' }
      },
      selectedCurrency: 'NGN',
      setEnableTransitionAlarm: (value) => set({ enableTransitionAlarm: value }),
      setEnableBlockStartAlarm: (value) => set({ enableBlockStartAlarm: value }),
      setAlarmVolume: (value) => set({ alarmVolume: value }),
      setTransitionAlarmMinutes: (value) => set({ transitionAlarmMinutes: value }),
      setAlarmType: (value) => set({ alarmType: value }),
      setCustomAlarmFile: (value) => set({ customAlarmFile: value }),
      setNgnToUsdRate: (value) => set({ ngnToUsdRate: value }),
      setAvailableCurrencies: (value) => set({ availableCurrencies: value }),
      setSelectedCurrency: (value) => set({ selectedCurrency: value }),
    }),
    {
      name: 'pwst-settings-storage', // name of the item in the storage (must be unique)
    }
  )
);
