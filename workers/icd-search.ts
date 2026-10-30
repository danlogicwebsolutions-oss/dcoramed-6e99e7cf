export interface Env {
  WHO_CLIENT_ID?: string;
  WHO_CLIENT_SECRET?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // CORS headers - Cloudflare requires this
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const q = url.searchParams.get("q") || url.searchParams.get("terms") || "";
    
    if (!q || q.length < 2) {
      return new Response(JSON.stringify({ results: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    try {
      // OPTION 1: If you have WHO ICD API keys, use WHO ICD-11
      // Set them in Cloudflare dashboard > Workers > Settings > Variables
      if (env.WHO_CLIENT_ID && env.WHO_CLIENT_SECRET) {
        // Get WHO token
        const tokenRes = await fetch("https://icdaccessmanagement.who.int/connect/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: env.WHO_CLIENT_ID,
            client_secret: env.WHO_CLIENT_SECRET,
            scope: "icdapi_access",
            grant_type: "client_credentials",
          }),
        });
        const tokenData = await tokenRes.json() as any;
        
        const whoRes = await fetch(`https://id.who.int/icd/entity/search?q=${encodeURIComponent(q)}`, {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            Accept: "application/json",
            "API-Version": "v2",
            "Accept-Language": "en",
          },
        });
        const whoData = await whoRes.json() as any;
        
        const results = (whoData.destinationEntities || []).map((e: any) => ({
          code: e.theCode || e.code || "",
          title: e.title || "",
        }));
        
        if (results.length > 0) {
          return new Response(JSON.stringify({ results, source: "WHO ICD-11" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      // OPTION 2: FALLBACK - NLM ICD-10 - FREE, always works on Cloudflare
      const nlmRes = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(q)}&maxList=20`,
        { headers: { Accept: "application/json" } }
      );
      const nlmData = await nlmRes.json() as any;
      const results = (nlmData[3] || []).map((r: any) => ({
        code: r[0],
        title: r[1],
      }));

      return new Response(JSON.stringify({ results, source: "NLM ICD-10" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    } catch (err: any) {
      return new Response(JSON.stringify({ results: [], error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
} satisfies ExportedHandler<Env>;
