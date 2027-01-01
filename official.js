// Keep URL selection in the main process. Renderer requests are identifiers only.
const destinations = new Map([
  ["home", "https://wicos.online/"],
  ["trailer", "https://wicos.online/#trailer"],
  ["download", "https://wicos.online/download"],
  ["news", "https://wicos.online/novidades"],
  ["help", "https://wicos.online/suporte"],
  ["status", "https://wicos.online/status"],
  ["support", "https://wicos.online/apoiar"],
  ["english", "https://wicos.online/en/"],
]);
module.exports = async function openOfficial(shell, key) {
  const url = destinations.get(key);
  if (!url) return false;
  try {
    await shell.openExternal(url);
    return true;
  } catch {
    return false;
  }
};
