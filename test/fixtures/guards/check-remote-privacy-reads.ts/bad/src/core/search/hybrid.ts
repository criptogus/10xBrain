export function relaxed(): boolean {
  return process.env.TENX_REMOTE_PRIVATE_PAGES === '1';
}
