import type { InvitationData } from "@/lib/types";
import type { MountOptions } from "../engine";
export type StdVariant = "nuit" | "domaine" | "cygnes" | "jardin" | "appel" | "origami" | "velours" | "dot";
export const STD_VARIANTS: Record<string, StdVariant>;
export function mountStd(root: HTMLElement, data: InvitationData, opts?: MountOptions, variant?: StdVariant | string): { replay(): void; destroy(): void };
