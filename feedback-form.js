function setFeedbackStatus(message, isError = false) {
  const el = document.getElementById('feedback-status');
  if (!el) return;
  el.textContent = message || '';
  el.style.color = isError ? '#fca5a5' : '#86efac';
}

async function submitClientFeedback(event) {
  event.preventDefault();

  const payload = {
    client_name: document.getElementById('client-name')?.value?.trim(),
    client_email: document.getElementById('client-email')?.value?.trim(),
    company: document.getElementById('company')?.value?.trim(),
    project_name: document.getElementById('project-name')?.value?.trim(),
    rating: Number.parseInt(document.getElementById('rating')?.value || '0', 10),
    feedback_text: document.getElementById('feedback-text')?.value?.trim(),
    recommend: Boolean(document.getElementById('recommend')?.checked),
    allow_public: Boolean(document.getElementById('allow-public')?.checked),
  };

  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/client-feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.error || 'Submission failed.');
    }

    document.getElementById('client-feedback-form')?.reset();
    setFeedbackStatus('Thank you. Your feedback was submitted successfully.');
  } catch (error) {
    setFeedbackStatus(error.message || 'Could not submit feedback.', true);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Feedback';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('client-feedback-form')?.addEventListener('submit', submitClientFeedback);
});
