// Polyfill Node.js process methods used by Three.js r187+ and React Reconciler on Hermes / React Native
const g = globalThis as Record<string, unknown>;
if (typeof g.process !== 'object' || g.process === null) {
  g.process = { env: { NODE_ENV: 'production' } };
}
const proc = g.process as Record<string, unknown>;
if (typeof proc.env !== 'object' || proc.env === null) {
  proc.env = { NODE_ENV: 'production' };
}
if (typeof proc.emitWarning !== 'function') {
  proc.emitWarning = () => undefined;
}
if (typeof proc.emit !== 'function') {
  proc.emit = () => false;
}
