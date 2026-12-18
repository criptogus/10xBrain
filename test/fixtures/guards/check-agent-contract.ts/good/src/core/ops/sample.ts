declare function opError(...args: unknown[]): Error;
export function f() { throw opError('invalid_params', 'Bad input.', 'Pass a slug.', { fix: { argv: ['tenxbrain', 'doctor', '--json'], consent: [], actor: 'agent', why: 'w', requires_exclusive: false, verify: { argv: ['tenxbrain', 'doctor', '--json'] } } }); }
export const inputFix = { argv: ['tenxbrain', 'pricing', 'set', '<model>'], inputs: [{ name: 'model', how: 'h' }], consent: [], actor: 'agent', why: 'w', requires_exclusive: false };
export const op = { name: 'put_x', mutating: true, idempotent: true, handler: async () => { throw opError('invalid_params', 'Failed.', 'Retry with the same request_id; run `tenxbrain sync --no-pull` first.'); } };
export const cliOnlyOp = { name: 'inspect_x', cliOnly: { argv: ['tenxbrain', 'sources', 'inspect', '<path>'] }, handler: async () => null };
const invalid = (message: string, suggestion: string) => opError('invalid_params', message, suggestion);
export function g() { throw invalid('--limit must be a positive integer.', 'Pass --limit as a positive integer, e.g. tenxbrain repair --limit 50; see tenxbrain repair --help for the other flags.'); }
