import crypto from "crypto";

export function getHeredocKey(): string {
  return `PYCODE_${crypto.randomBytes(8).toString("hex")}`;
}

export function wrapHeredoc(code: string, heredocKey: string): string {
  return `python3 <<'${heredocKey}'
${code}
${heredocKey}`;
}
