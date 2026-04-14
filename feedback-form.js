function setFeedbackStatus(message, isError = false) {
  const el = document.getElementById('feedback-status');
  if (!el) return;
  el.textContent = message || '';
  el.style.color = isError ? '#fca5a5' : '#86efac';
}

async function uploadClientPhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await fetch(`${API_BASE_URL}/api/client-feedback/upload-photo`, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Photo upload failed.');
  }

  return result.imageUrl;
}

async function resolveClientPhotoUrl() {
  const urlInput = document.getElementById('client-photo-url');
  const fileInput = document.getElementById('client-photo-file');

  const directUrl = urlInput?.value?.trim() || '';
  if (directUrl) return directUrl;

  const file = fileInput?.files?.[0];
  if (!file) return '';

  setFeedbackStatus('Uploading client photo...');
  return uploadClientPhoto(file);
}

async function submitClientFeedback(event) {
  event.preventDefault();

  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
  }

  try {
    const clientName = document.getElementById('client-name')?.value?.trim() || '';
    const clientPhotoUrl = await resolveClientPhotoUrl();

    const payload = {
      client_name: clientName,
      client_email: document.getElementById('client-email')?.value?.trim(),
      company: document.getElementById('company')?.value?.trim(),
      project_name: document.getElementById('project-name')?.value?.trim(),
      client_photo_url: clientPhotoUrl,
      client_photo_alt: clientPhotoUrl ? `${clientName} profile photo` : '',
      rating: Number.parseInt(document.getElementById('rating')?.value || '0', 10),
      feedback_text: document.getElementById('feedback-text')?.value?.trim(),
      recommend: Boolean(document.getElementById('recommend')?.checked),
      allow_public: Boolean(document.getElementById('allow-public')?.checked),
    };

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
