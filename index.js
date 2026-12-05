(function (exports) {
  "use strict";
  const { findByProps } = vendetta.metro;
  const RN = vendetta.metro.common.ReactNative;
  const unpatches = [];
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
      if (DI && typeof DI.getUsedMemory === "function")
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
  function report() {
    const s = jsStats();
    return appMem().then(function (app) {
      return "RAM do Discord | JS: " + mb(s && s.js_allocatedBytes) +
        " | App total: " + mb(app);
    });
  }

  exports.onLoad = function () {
    toast("Call Lite ativo. Digite /ram no chat.");
    try {
      const MA = findByProps("sendBotMessage");
      unpatches.push(
        vendetta.commands.registerCommand({
          name: "ram",
          displayName: "ram",
          description: "M
