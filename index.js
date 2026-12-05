(function (exports) {
  "use strict";
  const { findByProps } = vendetta.metro;
  const RN = vendetta.metro.common.ReactNative;
  let timer = null;
  const unpatches = [];
  const found = [];

  function clean() {
    try { if (typeof gc === "function") gc(); } catch (e) {}
    try {
      const FI = findByProps("clearMemoryCache");
      if (FI) FI.clearMemoryCache();
    } catch (e) {}
  }

  exports.onLoad = function () {
    try {
      unpatches.push(vendetta.patcher.instead("render", RN.Image, function () { return null; }));
      found.push("bloqueio de imagens");
    } catch (e) {}
    if (typeof gc === "function") found.push("coletor de lixo");
    try { if (findByProps("clearMemoryCache")) found.push("cache de imagens"); } catch (e) {}
    try {
      vendetta.ui.toasts.showToast("Ativo: " + (found.join(", ") || "nada funcionou"));
    } catch (e) {}
    clean();
    timer = setInterval(clean, 15000);
  };

  exports.onUnload = function () {
    clearInterval(timer);
    unpatches.forEach(function (u) { u(); });
  };
  return exports;
})({});
