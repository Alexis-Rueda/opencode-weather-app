const enabled = !("NO_COLOR" in process.env) && !!process.stdout.isTTY;

const wrap = (code: string) => (s: string) => enabled ? `\x1b[${code}m${s}\x1b[0m` : s;

export const c = {
  bold: wrap("1"),
  dim: wrap("2"),
  cyan: wrap("36"),
  yellow: wrap("33"),
  green: wrap("32"),
  red: wrap("31"),
};
