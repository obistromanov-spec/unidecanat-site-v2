import { contracts } from "./contracts";
import { diplomas } from "./diplomas";
import { finalAttestation } from "./final-attestation";
import { militaryRecords } from "./military-records";
import { orders } from "./orders";
import { performance } from "./performance";
import { practice } from "./practice";
import type { Section } from "../content";

export const manualChapters: readonly Section[] = [
  orders,
  performance,
  contracts,
  practice,
  militaryRecords,
  finalAttestation,
  diplomas,
];

export function hasManualChapters(sections: readonly Section[]) {
  return manualChapters.some((chapter) => sections.some(({ id }) => id === chapter.id));
}
