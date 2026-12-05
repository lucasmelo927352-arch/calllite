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
      var FI = vendetta.metro.findByProps("clearMemoryCache");
      if (FI) FI.clearMemoryCache();
    } catch (e) {}
  }
  function report() {
    var s = jsStats();
    return appMem().then(function (app) {
      return "RAM do Discord | JS: " + mb(s && s.js_allocatedBytes) +
        " | App total: " + mb(app);
    });
  }
  function tick() {
    clean();
    report().then(toast);
  }

  exports.onLoad = function () {
    step("limpeza de cache", clean);
    step("monitor de RAM", function () {
      timer = setInterval(tick, 60000);
    });
    step("comando /ram", function () {
      var MA = vendetta.metro.findByProps("sendBotMessage");
      var un = vendetta.commands.registerCommand({
        name: "ram",
        displayName: "ram",
        description: "Mostra a memoria do Discord",
        displayDescription: "Mostra a memoria do Discord",
        applicationId: "-1",
        inputType: 1,
        type: 1,
        options: [],
        execute: function (args, ctx) {
          report().then(function (txt) {
            if (MA && MA.sendBotMessage) MA.sendBotMessage(ctx.channel.id, txt);
            else toast(txt);
          });
        }
      });
      unpatches.push(un);
    });
    try {
      var RN = vendetta.metro.common.ReactNative;
      RN.Alert.alert(
        "Call Lite",
        "Funcionou: " + (ok.join(", ") || "nada") +
        "\nErros: " + (errs.join(" | ") || "nenhum")
      );
    } catch (e) {
      toast("Call Lite: " + ok.length + " ok, " + errs.length + " erros");
    }
  };

  exports.onUnload = function () {
    try { clearInterval(timer); } catch (e) {}
    unpatches.forEach(function (u) { try { u(); } catch (e) {} });
  };
  return exports;
})({});
