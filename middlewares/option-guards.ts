export interface OptionGuard {
  key: string;
  level: "throw" | "warn";
  message: string;
}

const warnedMessages = new Set<string>();

export function guardOptions(
  options: Readonly<object>,
  guards: ReadonlyArray<Readonly<OptionGuard>>
): void {
  if (typeof options !== "object" || options === null) {
    return;
  }
  for (const guard of guards) {
    if (!(guard.key in options)) {
      continue;
    }
    if (guard.level === "throw") {
      throw new Error(guard.message);
    }
    if (!warnedMessages.has(guard.message)) {
      warnedMessages.add(guard.message);
      console.warn(guard.message);
    }
  }
}

export function resetWarnedMessagesForTesting(): void {
  warnedMessages.clear();
}
