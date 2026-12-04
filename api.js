import { supabase } from './supabaseClient'

// Calls one of our Netlify functions as the signed-in user.
export async function callFunction(name, body) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch(`/.netlify/functions/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` },
    body: JSON.stringify(body),
  })
  let out = {}
  try { out = await res.json() } catch { /* not JSON */ }
  if (!res.ok) throw new Error(out.error || 'Something went wrong (is the site running on Netlify?).')
  return out
}
