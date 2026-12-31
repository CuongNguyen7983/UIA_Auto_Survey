// One short-lived handoff per tab. The portal cannot read or clear this map.
const pending = new Map();
chrome.tabs.onRemoved.addListener(id => pending.delete(id));
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const id = sender.tab?.id;
  if (id == null || sender.frameId !== 0 || !sender.url.startsWith('https://portal.uit.edu.vn/')) return;
  const previous = pending.get(id);
  if (msg.op === 'save') pending.set(id, msg.state);
  else if (msg.op === 'take' || msg.op === 'clear') pending.delete(id);
  else return;
  reply(msg.op === 'take' && previous && Date.now()-previous.time < 120000 ? previous : null);
});
