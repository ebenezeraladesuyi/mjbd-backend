const colors = {
  info: "\x1b[36m",   // cyan
  warn: "\x1b[33m",   // yellow
  error: "\x1b[31m",  // red
  reset: "\x1b[0m",
};

function stamp() {
  return new Date().toISOString();
}

export const logger = {
  info: (msg: string, ...rest: unknown[]) =>
    console.log(`${colors.info}[INFO]${colors.reset} ${stamp()} — ${msg}`, ...rest),
  warn: (msg: string, ...rest: unknown[]) =>
    console.warn(`${colors.warn}[WARN]${colors.reset} ${stamp()} — ${msg}`, ...rest),
  error: (msg: string, ...rest: unknown[]) =>
    console.error(`${colors.error}[ERROR]${colors.reset} ${stamp()} — ${msg}`, ...rest),
};