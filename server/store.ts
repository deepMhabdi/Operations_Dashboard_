import { seedCalls } from "./seed";
import type { Call } from "../shared/types";

const calls: Call[] = seedCalls();

export function getAllCalls(): Call[] {
  return calls;
}

export function getCallById(id: string): Call | undefined {
  return calls.find((call) => call.id === id);
}

export function addCall(call: Call): void {
  calls.unshift(call);
  if (calls.length > 500) calls.length = 500;
}
