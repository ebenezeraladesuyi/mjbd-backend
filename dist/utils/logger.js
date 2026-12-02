const colors = {
    info: "\x1b[36m", // cyan
    warn: "\x1b[33m", // yellow
    error: "\x1b[31m", // red
    reset: "\x1b[0m",
};
function stamp() {
    return new Date().toISOString();
}
export const logger = {
    info: (msg, ...rest) => console.log(`${colors.info}[INFO]${colors.reset} ${stamp()} — ${msg}`, ...rest),
    warn: (msg, ...rest) => console.warn(`${colors.warn}[WARN]${colors.reset} ${stamp()} — ${msg}`, ...rest),
    error: (msg, ...rest) => console.error(`${colors.error}[ERROR]${colors.reset} ${stamp()} — ${msg}`, ...rest),
};
//# sourceMappingURL=logger.js.map