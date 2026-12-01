export const KG_PER_LB = 0.45359237;
export const CM_PER_INCH = 2.54;
export const INCHES_PER_FOOT = 12;

export type UnitSystem = 'metric' | 'imperial';

export function kgToLbs(kg: number): number {
  return kg / KG_PER_LB;
}

export function lbsToKg(lbs: number): number {
  return lbs * KG_PER_LB;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.max(0, cm / CM_PER_INCH);
  let feet = Math.floor(totalInches / INCHES_PER_FOOT);
  let inches = Math.round(totalInches - feet * INCHES_PER_FOOT);
  if (inches === INCHES_PER_FOOT) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return (Math.max(0, feet) * INCHES_PER_FOOT + Math.max(0, inches)) * CM_PER_INCH;
}

export function formatWeight(kg: number, units: UnitSystem, decimals = 1): string {
  const val = units === 'imperial' ? kgToLbs(kg) : kg;
  const suffix = units === 'imperial' ? 'lb' : 'kg';
  return `${val.toFixed(decimals)} ${suffix}`;
}

export function formatHeight(cm: number, units: UnitSystem): string {
  if (units === 'imperial') {
    const { feet, inches } = cmToFeetInches(cm);
    return `${feet}'${inches}"`;
  }
  return `${Math.round(cm)} cm`;
}

export function displayWeightValue(kg: number, units: UnitSystem): number {
  const v = units === 'imperial' ? kgToLbs(kg) : kg;
  return Math.round(v * 10) / 10;
}

export function inputWeightToKg(value: number, units: UnitSystem): number {
  return units === 'imperial' ? lbsToKg(value) : value;
}

export function clamp(val: number, min: number, max: number): number {
  if (Number.isNaN(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function todayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
