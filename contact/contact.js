const form = document.querySelector('form');
const statusLine = form.querySelector('[role=status]');
const button = form.querySelector('button');
const message = form.elements.message;
message.addEventListener('input', () => message.setCustomValidity(''));
form.addEventListener('input', () => { if (!button.disabled) statusLine.textContent = ''; });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled || form.elements._honey.value) return;
  if (!message.value.trim()) {
    message.setCustomValidity('Please enter a message.');
    message.reportValidity();
    return;
  }
  const data = new FormData(form);
  const fields = form.querySelectorAll('label input, textarea');
  fields.forEach(field => field.readOnly = true);
  button.disabled = true;
  statusLine.className = '';
  statusLine.textContent = 'Sending…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST', body: data, headers: {Accept: 'application/json'}, signal: controller.signal
    });
    if (!response.ok) throw new Error();
    const result = await response.json();
    if (String(result.success) !== 'true') throw new Error();
    form.reset();
    statusLine.textContent = 'Thanks! Your message was submitted.';
  } catch {
    statusLine.className = 'error';
    statusLine.textContent = 'We couldn’t confirm your submission. Your message is still here. Try again or email us below.';
  } finally {
    clearTimeout(timeout);
    fields.forEach(field => field.readOnly = false);
    button.disabled = false;
  }
});
