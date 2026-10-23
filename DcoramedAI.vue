<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <div class="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
      <h1 class="text-2xl font-bold mb-1">Dcoramed AI Assistant 🤖</h1>
      <p class="text-sm text-gray-500 mb-6">FREE AI powered by dcoramed-ai.danlogicwebsolutions.workers.dev | Credits left: {{ remaining }}</p>

      <textarea v-model="question" placeholder="e.g. Patient has malaria, high fever 39C, vomiting. What is treatment plan?" class="w-full border-2 p-4 rounded-lg h-32 focus:border-blue-500 outline-none"></textarea>

      <button @click="askAI" :disabled="loading || !question" class="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg disabled:opacity-50">
        {{ loading ? 'AI Thinking...' : 'Ask AI (uses 1 credit)' }}
      </button>

      <div v-if="answer" class="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 class="font-bold mb-2">Answer:</h3>
        <p class="whitespace-pre-wrap leading-relaxed">{{ answer }}</p>
      </div>

      <div v-if="error" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup>
const question = ref('');
const answer = ref('');
const loading = ref(false);
const error = ref('');
const remaining = ref(399);

// TODO: Replace with your real hospital_id from Supabase hospitals table
const hospital_id = 'REPLACE_WITH_REAL_HOSPITAL_ID';

const askAI = async () => {
  if (!question.value) return;
  loading.value = true;
  answer.value = '';
  error.value = '';
  try {
    const res = await $fetch('/api/ai/ask', {
      method: 'POST',
      body: { prompt: question.value, hospital_id }
    });
    answer.value = res.answer;
    remaining.value = res.remaining;
  } catch (e) {
    error.value = e.statusMessage || e.message || 'Failed. Check hospital_id or credits.';
  }
  loading.value = false;
};
</script>
