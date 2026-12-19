let promptEvent = null;
const listeners = new Set();

function updatePrompt(next) {
  promptEvent = next;
  for (const listener of listeners) listener();
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  updatePrompt(event);
});

window.addEventListener('appinstalled', () => updatePrompt(null));

export function subscribeToInstallPrompt(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getInstallPrompt() {
  return promptEvent;
}

export async function requestInstall(event) {
  if (!event || promptEvent !== event) return false;
  updatePrompt(null);
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === 'accepted';
}
