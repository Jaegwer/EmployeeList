// Make Immer (and any lib that checks process.env) happy in browser tests
// Must run BEFORE any app imports.
window.process = window.process || { env: { NODE_ENV: 'test' } };
