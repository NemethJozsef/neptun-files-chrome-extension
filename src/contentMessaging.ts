export async function sendRuntimeMessageSafely(
  sendMessage: () => unknown,
  onUnavailable: () => void,
): Promise<boolean> {
  try {
    await sendMessage();
    return true;
  } catch {
    onUnavailable();
    return false;
  }
}
