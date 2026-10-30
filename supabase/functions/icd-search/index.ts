import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const WHO_CLIENT_ID = Deno.env.get("WHO_ICD_CLIENT_ID")! // from https://icd.who.int/icdapi
const WHO_CLIENT_SECRET = Deno.env.get("WHO_ICD_CLIENT_SECRET")!
let cachedToken = ""
let tokenExpiry = 0

async function getWhoToken() {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken
  
  const res = await fetch("https://icdaccessmanagement.who.int/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: WHO_CLIENT_ID,
      client_secret: WHO_CLIENT_SECRET,
      scope: "icdapi_access",
      grant_type: "client_credentials"
    })
  })
  const data = await res.json()
  cachedToken = data.access_token
  tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000 // renew 1 min early
  return cachedToken
}

serve(async (req) => {
  const { q } = await req.json()
  if (!q || q.length < 2) return new Response(JSON.stringify({ results: [] }), { headers: { "Content-Type": "application/json" } })

  const token = await getWhoToken()
  
  // ICD-11 MMS search - change to 10 if you want ICD-10
  const url = `https://id.who.int/icd/release/11/2024-01/mms/search?q=${encodeURIComponent(q)}&flatResults=true&useFlexisearch=true`

  const whoRes = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/json",
      "API-Version": "v2",
      "Accept-Language": "en"
    }
  })

  if (!whoRes.ok) {
    // Fallback to free NLM ICD-10 if WHO fails - this ALWAYS works
    const fallback = await fetch(`https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(q)}`)
    const fbData = await fallback.json()
    const results = fbData[3]?.map((r: any) => ({ code: r[0], title: r[1] })) || []
    return new Response(JSON.stringify({ results, source: "fallback" }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } })
  }

  const data = await whoRes.json()
  const results = data.destinationEntities?.map((e: any) => ({
    code: e.theCode || e.code,
    title: e.title?.replace(/<[^>]*>/g, "") || e.title,
    id: e.id
  })) || []

  return new Response(JSON.stringify({ results }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } })
})
