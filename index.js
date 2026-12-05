(function (exports) {
  "use strict";
  const { findByProps } = vendetta.metro;
  const RN = vendetta.metro.common.ReactNative;
  let timer = null;

  function toast(m) {
    try { vendetta.ui.toasts.showToast(m); } catch (e) {}
  }
  function mb(n) {
    return typeof n === "number" ? Math.round(n / 1048576) + " MB" : "?";
  }
  function jsStats() {
    try {
      if (typeof HermesInternal !== "undefined")
        return HermesInternal.getInstrumentedStats();
    } catch (e) {}
    return null;
  }
  function appMem() {
    try {
      const DI = RN.NativeModules.RNDeviceInfo;
      if (!DI) return Promise.resolve(null);
      if (typeof DI.getUsedMemorySync === "function")
        return Promise.resolve(DI.getUsedMemorySync());
      if (typeof DI.getUsedMemory === "function")
        return Promise.resolve(DI.getUsedMemory());
    } catch (e) {}
    return Promise.resolve(null);
  }
  function clean() {
    try { if (typeof gc === "function") gc(); } catch (e) {}
    try {
      const FI = findByProps("clearMemoryCache");
      if (FI) FI.clearMemoryCache();
    } catch (e) {}
  }
  function hints() {
    const out = [];
    try {
      const NM = RN.NativeModules;
      Object.keys(NM).forEach(function (m) {
        try {
          Object.keys(NM[m] || {}).forEach(function (k) {
            if (/memory/i.test(k)) out.push(m + "." + k);
          });
        } catch (e) {}
      });
    } catch (e) {}
    return out.slice(0, 6);
  }
  function tick() {
    const a = jsStats();
    clean();
    const b = jsStats();
    appMem().then(function (app) {
      toast(
        "JS: " + mb(a && a.js_allocatedBytes) + " > " +
        mb(b && b.js_allocatedBytes) + " | App: " + mb(app)
      );
    });
  }

  exports.onLoad = function () {
    toast(
      "Hermes: " + (jsStats() ? "ok" : "nao") +
      " | gc: " + (typeof gc === "function" ? "ok" : "nao") +
      " | mem: " + (hints().join(", ") || "nenhum")
    );
    timer = setInterval(tick, 15000);
  };
  exports.onUnload = function () { clearInterval(timer); };
  return exports;
})({});
