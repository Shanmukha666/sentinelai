interface BatteryManager extends EventTarget {
  charging: boolean;
  level: number;
  onchargingchange: ((this: BatteryManager, event: Event) => void) | null;
  onlevelchange: ((this: BatteryManager, event: Event) => void) | null;
}

interface Navigator {
  getBattery?: () => Promise<BatteryManager>;
}
