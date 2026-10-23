export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);
  const { prompt, hospital_id } = body;

  if (!prompt || !hospital_id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing prompt or hospital_id' });
  }

  const supabase = useSupabaseClient();

  // 1. Check credits
  const { data: credit } = await supabase
    .from('ai_credits')
    .select('remaining, total_credits, used_credits')
    .eq('hospital_id', hospital_id)
    .single();

  if (!credit || credit.remaining <= 0) {
    throw createError({ statusCode: 402, statusMessage: 'No AI credits left. Please buy credits.' });
  }

  // 2. Call your FREE AI Worker
  const aiRes = await $fetch('https://dcoramed-ai.danlogicwebsolutions.workers.dev', {
    method: 'POST',
    body: { prompt }
  }) as any;

  // 3. Deduct 1 credit + log
  await supabase
    .from('ai_credits')
    .update({ used_credits: credit.used_credits + 1 })
    .eq('hospital_id', hospital_id);

  await supabase.from('ai_usage_log').insert({
    hospital_id,
    question: prompt,
    answer: aiRes.response,
    credits_used: 1
  });

  return { answer: aiRes.response, remaining: credit.remaining - 1 };
});
