(function (exports) {
  "use strict";
  var ok = [];
  var errs = [];
  var unpatches = [];
  var timer = null;

  function step(name, fn) {
    try { fn(); ok.push(name); }
    catch (e) { errs.push(name + ": " + (e && e.message ? e.message : String(e))); }
  }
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
      var DI = vendetta.metro.common.ReactNative.NativeModules.RNDeviceInfo;
      if (DI && typeof DI.getUsedMemorySync === "function")
        return Promise.resolve(DI.getUsedMemorySync());
      if (DI && typeof DI.getUsedMemory === "function")
        return Promise.resolve(DI.getUsedMemory());
    } catch (e) {}
    return Promise.resolve(null);
  }
  function clean() {
    try { if (typeof gc === "function") gc(); } catch (e) {}
    try {
      var FI = v
