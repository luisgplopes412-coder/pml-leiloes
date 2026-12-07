function refresh() {
  chrome.storage.local.get({ captures: [] }, function (s) {
    document.getElementById("n").textContent = (s.captures || []).length;
  });
}
document.getElementById("dl").onclick = function () {
  chrome.storage.local.get({ captures: [] }, function (s) {
    var caps = (s.captures || []).map(function (c) {
      return { url: c.url, status: c.status, ctype: c.ctype, body: c.body };
    });
    var blob = new Blob([JSON.stringify(caps, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rfb-captura.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
};
document.getElementById("clr").onclick = function () {
  chrome.storage.local.set({ captures: [] }, refresh);
};
refresh();
