/** Which sign-in methods the Supabase project has switched on. Checked on the server, refreshed every minute. */
export async function signInMethods(): Promise<{ google: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { google: false };
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key }, next: { revalidate: 60 } });
    if (!res.ok) return { google: false };
    const s = await res.json();
    return { google: Boolean(s?.external?.google) };
  } catch {
    return { google: false };
  }
}
