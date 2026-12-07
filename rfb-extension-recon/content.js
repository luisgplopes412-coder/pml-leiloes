// Roda no mundo isolado (tem acesso ao chrome.storage). Recebe as respostas
// capturadas pelo inject.js e guarda no armazenamento da extensão.
window.addEventListener("message", function (ev) {
  var d = ev.data;
  if (!d || d.__rfbRecon !== true) return;
  try {
    chrome.storage.local.get({ captures: [] }, function (store) {
      var caps = store.captures || [];
      // evita duplicar a mesma URL+tamanho repetidamente
      var key = d.url + "|" + (d.body ? d.body.length : 0);
      if (caps.length && caps[caps.length - 1].__key === key) return;
      caps.push({ url: d.url, status: d.status, ctype: d.ctype, body: d.body, __key: key });
      if (caps.length > 400) caps.shift();
      chrome.storage.local.set({ captures: caps });
    });
  } catch (e) {}
});
