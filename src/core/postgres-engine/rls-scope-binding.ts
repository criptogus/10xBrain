/** Whether opt-in Postgres RLS source-scope binding (`TENX_RLS_SCOPE_BINDING`) is enabled. */
export function rlsScopeBindingEnabled(): boolean {
  const v = process.env.TENX_RLS_SCOPE_BINDING;
  return v === '1' || v === 'true';
}
