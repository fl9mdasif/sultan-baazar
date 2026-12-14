import type { WeightUnit } from "@/types/common";

/** Options for the admin unit dropdown (label is what the admin sees). */
export const WEIGHT_UNITS: { value: WeightUnit; label: string }[] = [
    { value: "kg", label: "KG" },
    { value: "gm", label: "GM" },
    { value: "l", label: "L" },
    { value: "ml", label: "ML" },
];

const DISPLAY: Record<WeightUnit, string> = { kg: "kg", gm: "gm", l: "L", ml: "ml" };

/** "100ml", "1L", "500gm". Legacy variants (no unit) were stored in grams → "gm". */
export function formatWeight(weight?: number | null, unit?: WeightUnit | null): string {
    if (!weight) return "";
    return `${weight}${DISPLAY[unit ?? "gm"]}`;
}
