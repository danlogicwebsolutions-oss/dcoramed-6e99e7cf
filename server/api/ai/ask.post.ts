export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { prompt, hospital_id } = body;

  if (!prompt || !hospital_id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing prompt or hospital_id' });
  }

  const supabase = await serverSupabaseClient(event);

  const { data: credit, error } = await supabase
    .from('ai_credits')
    .select('*')
    .eq('hospital_id', hospital_id)
    .single();

  if (error || !credit) {
    throw createError({ statusCode: 404, statusMessage: 'Hospital credits not found' });
  }

  const remaining = credit.total_credits - credit.used_credits;
  if (remaining <= 0) {
    throw createError({ statusCode: 402, statusMessage: 'No AI credits left' });
  }

  const aiRes = await $fetch('https://dcoramed-ai.danlogicwebsolutions.workers.dev', {
    method: 'POST',
    body: { prompt }
  }) as any;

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

  return { answer: aiRes.response, remaining: remaining - 1 };
});
