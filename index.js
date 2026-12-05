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
  function report2() {
    var a = jsStats();
    clean();
    var b = jsStats();
    var hints = [];
    try {
      var NM = vendetta.metro.common.ReactNative.NativeModules;
      Object.keys(NM).forEach(function (m) {
        try {
          Object.keys(NM[m] || {}).forEach(function (k) {
            if (/memory/i.test(k)) hints.push(m + "." + k);
          });
        } catch (e) {}
      });
    } catch (e) {}
    return appMem().then(function (app) {
      return "JS antes: " + mb(a && a.js_allocatedBytes) +
        " | depois: " + mb(b && b.js_allocatedBytes) +
        " | App total: " + mb(app) +
        " | Modulos de memoria: " + (hints.slice(0, 8).join(", ") || "nenhum");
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
    step("comando /ram2", function () {
      var MA2 = vendetta.metro.findByProps("sendBotMessage");
      var un2 = vendetta.commands.registerCommand({
        name: "ram2",
        displayName: "ram2",
        description: "Memoria detalhada do Discord",
        displayDescription: "Memoria detalhada do Discord",
        applicationId: "-1",
        inputType: 1,
        type: 1,
        options: [],
        execute: function (args, ctx) {
          var p;
          try { p = report2(); }
          catch (e) { p = Promise.resolve("ram2 erro: " + String(e)); }
          p.then(function (txt) {
            if (MA2 && MA2.sendBotMessage) MA2.sendBotMessage(ctx.channel.id, txt);
            else toast(txt);
          });
        }
      });
      unpatches.push(un2);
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
