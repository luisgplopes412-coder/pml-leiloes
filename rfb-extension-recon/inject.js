// Roda no contexto da página (world: MAIN). Envolve fetch e XHR para registrar
// as respostas JSON que o portal carrega (lotes, valores, URLs de imagem).
// Não envia nada para fora — só repassa para o content.js via postMessage.
(function () {
  if (window.__rfbReconInstalled) return;
  window.__rfbReconInstalled = true;
  var MAXLEN = 300000;

  function looksJson(ctype, body) {
    if (ctype && ctype.indexOf("json") !== -1) return true;
    if (!body) return false;
    var t = body.replace(/^﻿/, "").trimStart()[0];
    return t === "{" || t === "[";
  }
  function report(url, status, ctype, body) {
    try {
      if (!body || !looksJson(ctype, body)) return;
      window.postMessage(
        { __rfbRecon: true, url: String(url), status: status, ctype: ctype || "", body: body.slice(0, MAXLEN) },
        "*"
      );
    } catch (e) {}
  }

  // ----- fetch -----
  var of = window.fetch;
  if (of) {
    window.fetch = function () {
      var args = arguments;
      return of.apply(this, args).then(function (res) {
        try {
          var ct = (res.headers && res.headers.get("content-type")) || "";
          if (ct.indexOf("json") !== -1) {
            res.clone().text().then(function (b) { report(res.url || args[0], res.status, ct, b); }).catch(function () {});
          }
        } catch (e) {}
        return res;
      });
    };
  }

  // ----- XMLHttpRequest -----
  var oOpen = XMLHttpRequest.prototype.open;
  var oSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) { this.__rfbUrl = url; return oOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function () {
    var xhr = this;
    xhr.addEventListener("load", function () {
      try {
        var ct = xhr.getResponseHeader("content-type") || "";
        var body = "";
        if (xhr.responseType === "" || xhr.responseType === "text") body = xhr.responseText;
        else if (xhr.responseType === "json") body = JSON.stringify(xhr.response);
        report(xhr.__rfbUrl, xhr.status, ct, body);
      } catch (e) {}
    });
    return oSend.apply(this, arguments);
  };

  console.log("[RFB Recon] interceptor instalado.");
})();
