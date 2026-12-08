var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../home/sandbox/node_modules/eventemitter3/index.js
var require_eventemitter3 = __commonJS({
  "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
    "use strict";
    var has = Object.prototype.hasOwnProperty;
    var prefix = "~";
    function Events() {
    }
    if (Object.create) {
      Events.prototype = /* @__PURE__ */ Object.create(null);
      if (!new Events().__proto__) prefix = false;
    }
    function EE(fn, context, once) {
      this.fn = fn;
      this.context = context;
      this.once = once || false;
    }
    function addListener(emitter, event, fn, context, once) {
      if (typeof fn !== "function") {
        throw new TypeError("The listener must be a function");
      }
      var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
      if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
      else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
      else emitter._events[evt] = [emitter._events[evt], listener];
      return emitter;
    }
    function clearEvent(emitter, evt) {
      if (--emitter._eventsCount === 0) emitter._events = new Events();
      else delete emitter._events[evt];
    }
    function EventEmitter2() {
      this._events = new Events();
      this._eventsCount = 0;
    }
    EventEmitter2.prototype.eventNames = function eventNames() {
      var names = [], events, name;
      if (this._eventsCount === 0) return names;
      for (name in events = this._events) {
        if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
      }
      if (Object.getOwnPropertySymbols) {
        return names.concat(Object.getOwnPropertySymbols(events));
      }
      return names;
    };
    EventEmitter2.prototype.listeners = function listeners(event) {
      var evt = prefix ? prefix + event : event, handlers = this._events[evt];
      if (!handlers) return [];
      if (handlers.fn) return [handlers.fn];
      for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
        ee[i] = handlers[i].fn;
      }
      return ee;
    };
    EventEmitter2.prototype.listenerCount = function listenerCount(event) {
      var evt = prefix ? prefix + event : event, listeners = this._events[evt];
      if (!listeners) return 0;
      if (listeners.fn) return 1;
      return listeners.length;
    };
    EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
      var evt = prefix ? prefix + event : event;
      if (!this._events[evt]) return false;
      var listeners = this._events[evt], len = arguments.length, args, i;
      if (listeners.fn) {
        if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
        switch (len) {
          case 1:
            return listeners.fn.call(listeners.context), true;
          case 2:
            return listeners.fn.call(listeners.context, a1), true;
          case 3:
            return listeners.fn.call(listeners.context, a1, a2), true;
          case 4:
            return listeners.fn.call(listeners.context, a1, a2, a3), true;
          case 5:
            return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
          case 6:
            return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
        }
        for (i = 1, args = new Array(len - 1); i < len; i++) {
          args[i - 1] = arguments[i];
        }
        listeners.fn.apply(listeners.context, args);
      } else {
        var length = listeners.length, j;
        for (i = 0; i < length; i++) {
          if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
          switch (len) {
            case 1:
              listeners[i].fn.call(listeners[i].context);
              break;
            case 2:
              listeners[i].fn.call(listeners[i].context, a1);
              break;
            case 3:
              listeners[i].fn.call(listeners[i].context, a1, a2);
              break;
            case 4:
              listeners[i].fn.call(listeners[i].context, a1, a2, a3);
              break;
            default:
              if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                args[j - 1] = arguments[j];
              }
              listeners[i].fn.apply(listeners[i].context, args);
          }
        }
      }
      return true;
    };
    EventEmitter2.prototype.on = function on(event, fn, context) {
      return addListener(this, event, fn, context, false);
    };
    EventEmitter2.prototype.once = function once(event, fn, context) {
      return addListener(this, event, fn, context, true);
    };
    EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
      var evt = prefix ? prefix + event : event;
      if (!this._events[evt]) return this;
      if (!fn) {
        clearEvent(this, evt);
        return this;
      }
      var listeners = this._events[evt];
      if (listeners.fn) {
        if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
          clearEvent(this, evt);
        }
      } else {
        for (var i = 0, events = [], length = listeners.length; i < length; i++) {
          if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
            events.push(listeners[i]);
          }
        }
        if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
        else clearEvent(this, evt);
      }
      return this;
    };
    EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
      var evt;
      if (event) {
        evt = prefix ? prefix + event : event;
        if (this._events[evt]) clearEvent(this, evt);
      } else {
        this._events = new Events();
        this._eventsCount = 0;
      }
      return this;
    };
    EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
    EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
    EventEmitter2.prefixed = prefix;
    EventEmitter2.EventEmitter = EventEmitter2;
    if ("undefined" !== typeof module) {
      module.exports = EventEmitter2;
    }
  }
});

// ../home/sandbox/node_modules/eventemitter3/index.mjs
var import_index = __toESM(require_eventemitter3(), 1);
var eventemitter3_default = import_index.default;

// src/data/weapons.ts
var WEAPON_LIST = ["phone", "umbrella", "stopsign", "paintbrush", "railway", "enigma", "eraser", "handmirror", "mouse", "laptop", "glasses", "catheadband", "flipbook", "headphones", "blocks", "bowling", "pocketwatch"];
var WEAPONS = {
  phone: {
    id: "phone",
    name: "\u30B9\u30DE\u30FC\u30C8\u30D5\u30A9\u30F3",
    enName: "PHONE",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u591A\u6A5F\u80FD",
    summary: "\u30C7\u30B8\u30BF\u30EB\u5F3E\u3067\u727D\u5236\u3057\u3001\u5149\u5263\u65AC\u6483\u3068\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B9\u3067\u67D4\u8EDF\u306B\u7ACB\u3061\u56DE\u308B\u4E07\u80FD\u578B\u3002",
    color: "#38bdf8",
    colorHex: 3718648,
    accentHex: 959977,
    modelPath: "assets/models/weapon_phone.glb",
    soul: {
      id: "soul_001",
      code: "CLONE-001",
      name: "\u30D4\u30B3",
      personality: "\u8CA0\u3051\u305A\u5ACC\u3044\u3067\u30CE\u30EA\u304C\u826F\u3044\u30B2\u30FC\u30DE\u30FC\u6C17\u8CEA",
      hobby: "\u30EC\u30C8\u30ED\uFF06\u30A2\u30AF\u30B7\u30E7\u30F3\u30B2\u30FC\u30E0",
      favorite: "\u30B3\u30F3\u30DC\u3068\u96A0\u3057\u30A2\u30A4\u30C6\u30E0",
      dislike: "\u56DE\u7DDA\u843D\u3061\u30FB\u5F85\u3061\u6642\u9593",
      catchphrase: "\u300C\u3053\u306E\u30B9\u30C6\u30FC\u30B8\u3001\u4FFA\u304C\u30AF\u30EA\u30A2\u3057\u3066\u3084\u308B\uFF01\u300D",
      quotes: {
        start: ["\u300C\u30ED\u30FC\u30C9\u5B8C\u4E86\uFF01\u3055\u3042\u59CB\u3081\u3088\u3046\u305C\uFF01\u300D", "\u300C\u6700\u9069\u30EB\u30FC\u30C8\u3067\u884C\u304F\u305E\uFF01\u300D"],
        skill: ["\u300C\u30B2\u30FC\u30E0\u30D6\u30EC\u30FC\u30C9\u53EC\u559A\uFF01\u300D", "\u300C\u30AC\u30C1\u30E3\u306E\u6642\u9593\u3060\uFF01\u300D"],
        ult: ["\u300CGAME WORLD \u5C55\u958B\uFF01\u30EB\u30FC\u30EB\u306F\u4FFA\u304C\u6C7A\u3081\u308B\uFF01\u300D"],
        ko: ["\u300C\u30CA\u30A4\u30B9KO\uFF01\u30B9\u30B3\u30A2\u66F4\u65B0\u3060\uFF01\u300D", "\u300C\u30B3\u30F3\u30DC\u6C7A\u307E\u3063\u305F\u306A\uFF01\u300D"],
        defeated: ["\u300C\u3046\u308F\u3063\u3001\u30B3\u30F3\u30C6\u30A3\u30CB\u30E5\u30FC\u20265\u79D2\u5F8C\u306A\uFF01\u300D", "\u300C\u6B21\u306F\u30D1\u30BF\u30FC\u30F3\u8AAD\u3093\u3060\u305C\u2026\u300D"],
        release: ["\u300C\u7A7A\u60F3\u89E3\u653E\uFF01\u30D5\u30EB\u6B66\u88C5\u30E2\u30FC\u30C9\u8D77\u52D5\u3060\uFF01\u300D", "\u300C\u30AA\u30FC\u30D0\u30FC\u30AF\u30ED\u30C3\u30AF\u5B8C\u4E86\u3001\u5168\u90E8\u3076\u3063\u653E\u3059\u305C\uFF01\u300D"],
        revert: ["\u300C\u3075\u3046\u3001\u30D0\u30C3\u30C6\u30EA\u30FC\u7BC0\u7D04\u30E2\u30FC\u30C9\u306B\u623B\u308B\u304B\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 3, mobility: 4, control: 4 },
    combat: {
      preferredRange: 10.5,
      moveSpeedMult: 1.04,
      normalCooldown: 0.28,
      normalDamage: 12,
      normalImagination: 4,
      chargeTime: 0.55,
      chargeDamage: 14,
      // 3-way burst
      chargeImagination: 14,
      skill1Name: "\u30B2\u30FC\u30E0\u30D6\u30EC\u30FC\u30C9",
      skill1Desc: "\u30B2\u30FC\u30E0\u5185\u306E\u5149\u5263\u3092\u5177\u73FE\u5316\u3057\u3001\u524D\u65B9\u3092\u5E83\u7BC4\u56F2\u306B\u65AC\u308A\u6255\u3046\u3002",
      skill1Cooldown: 15,
      skill1Imagination: 22,
      skill2Name: "\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B9",
      skill2Desc: "\u56DE\u5FA9\u30FB\u52A0\u901F\u30FB\u7206\u5F3E\u306E\u52B9\u679C\u3092\u6301\u3064\u30DC\u30C3\u30AF\u30B9\u3092\u6226\u5834\u306B\u53EC\u559A\u3059\u308B\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 26,
      ultName: "GAME WORLD",
      ultDesc: "\u5468\u56F2\u3092\u30B2\u30FC\u30E0\u7A7A\u9593\u3078\u66F8\u304D\u63DB\u3048\u3001\u30B8\u30E3\u30F3\u30D7\u53F0\u3068\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B9\u3092\u9023\u7D9A\u751F\u6210\u3059\u308B\u3002"
    }
  },
  umbrella: {
    id: "umbrella",
    name: "\u5098",
    enName: "UMBRELLA",
    role: "\u9632\u5FA1\u30FB\u53CD\u6483",
    summary: "\u6575\u306E\u5F3E\u3092\u8DF3\u306D\u8FD4\u3059\u30D1\u30EA\u30A3\u3068\u6C34\u6D41\u30C0\u30C3\u30B7\u30E5\u3067\u61D0\u3078\u98DB\u3073\u8FBC\u3080\u30AB\u30A6\u30F3\u30BF\u30FC\u578B\u3002",
    color: "#60a5fa",
    colorHex: 6333946,
    accentHex: 2450411,
    modelPath: "assets/models/weapon_umbrella.glb",
    soul: {
      id: "soul_002",
      code: "CLONE-002",
      name: "\u30A2\u30E1",
      personality: "\u7A4F\u3084\u304B\u3067\u8A69\u7684\u306A\u611F\u6027\u3092\u6301\u3061\u3001\u96E8\u97F3\u306B\u843D\u3061\u7740\u304F",
      hobby: "\u96E8\u306E\u65E5\u306E\u6563\u6B69",
      favorite: "\u6C34\u305F\u307E\u308A\u3068\u7D2B\u967D\u82B1",
      dislike: "\u5BB9\u8D66\u306A\u3044\u76F4\u5C04\u65E5\u5149",
      catchphrase: "\u300C\u96E8\u304C\u964D\u308C\u3070\u3001\u3053\u3053\u306F\u79C1\u306E\u9818\u57DF\u3002\u300D",
      quotes: {
        start: ["\u300C\u5098\u3092\u5DEE\u3059\u6E96\u5099\u306F\u3044\u3044\uFF1F\u300D", "\u300C\u9759\u304B\u306B\u59CB\u3081\u307E\u3057\u3087\u3046\u3002\u300D"],
        skill: ["\u300C\u901A\u3055\u306A\u3044\u3002\u300D", "\u300C\u6C34\u6D41\u3088\u3001\u904B\u3093\u3067\uFF01\u300D"],
        ult: ["\u300C\u5C40\u5730\u7684\u306A\u8C6A\u96E8\u2026\u6D17\u3044\u6D41\u3059\u3002\u300D"],
        ko: ["\u300C\u96E8\u8DB3\u304C\u5F37\u307E\u3063\u3066\u304D\u305F\u306D\u3002\u300D", "\u300C\u826F\u3044\u53CD\u6483\u3060\u3063\u305F\u3002\u300D"],
        defeated: ["\u300C\u5098\u304C\u6298\u308C\u3061\u3083\u3063\u305F\u2026\u5C11\u3057\u5F85\u3063\u3066\u3002\u300D", "\u300C\u6B21\u306F\u5FC5\u305A\u5F3E\u304D\u8FD4\u3059\u2026\u300D"],
        release: ["\u300C\u7A7A\u60F3\u89E3\u653E\u2026\u96E8\u96F2\u3068\u6C34\u6D41\u3092\u7E8F\u3046\u3088\u3002\u300D", "\u300C\u9759\u304B\u306A\u8C6A\u96E8\u3001\u898B\u305B\u3066\u3042\u3052\u308B\u3002\u300D"],
        revert: ["\u300C\u96E8\u304C\u4E0A\u304C\u3063\u305F\u306D\u2026\u5098\u3092\u9589\u3058\u3088\u3046\u3002\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 4, control: 4 },
    combat: {
      preferredRange: 4.2,
      moveSpeedMult: 1.06,
      normalCooldown: 0.34,
      normalDamage: 16,
      normalImagination: 3,
      chargeTime: 0.6,
      chargeDamage: 28,
      chargeImagination: 15,
      skill1Name: "\u30EA\u30D5\u30EC\u30AF\u30C8\u5C55\u958B",
      skill1Desc: "\u5098\u3092\u5927\u304D\u304F\u958B\u304D\u3001\u4E00\u5B9A\u6642\u9593\u3059\u3079\u3066\u306E\u98DB\u3073\u9053\u5177\u3092\u53CD\u5C04\uFF06\u9632\u5FA1\u3059\u308B\u3002",
      skill1Cooldown: 15.5,
      skill1Imagination: 20,
      skill2Name: "\u6C34\u6D41\u30B8\u30A7\u30C3\u30C8",
      skill2Desc: "\u9AD8\u5727\u306E\u6C34\u6D41\u306B\u4E57\u3063\u3066\u9AD8\u901F\u7A81\u9032\u3057\u3001\u7D4C\u8DEF\u4E0A\u306E\u6575\u3092\u5439\u304D\u98DB\u3070\u3059\u3002",
      skill2Cooldown: 16,
      skill2Imagination: 24,
      ultName: "\u5C40\u5730\u7684\u306A\u8C6A\u96E8",
      ultDesc: "\u5E83\u7BC4\u56F2\u306B\u8C6A\u96E8\u306E\u96F2\u3092\u5C55\u958B\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u920D\u8DB3\u5316\uFF06\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u3092\u4E0E\u3048\u308B\u3002"
    }
  },
  stopsign: {
    id: "stopsign",
    name: "\u4E00\u6642\u505C\u6B62\u6A19\u8B58",
    enName: "STOP SIGN",
    role: "\u59A8\u5BB3\u30FB\u7BC4\u56F2\u5236\u5FA1",
    summary: "\u91CD\u3044\u4E00\u6483\u3068\u300C\u4E00\u6642\u505C\u6B62\u300D\u30B9\u30BF\u30F3\u3001\u7A7A\u60F3\u8ECA\u4E21\u306E\u7A81\u9032\u3067\u6226\u5834\u3092\u5236\u5727\u3059\u308B\u91CD\u88C5\u578B\u3002",
    color: "#f43f5e",
    colorHex: 16007006,
    accentHex: 14753096,
    modelPath: "assets/models/weapon_stopsign.glb",
    soul: {
      id: "soul_003",
      code: "CLONE-003",
      name: "\u30C8\u30DE\u30EB",
      personality: "\u30EB\u30FC\u30EB\u53B3\u5B88\u306E\u71B1\u8840\u5B89\u5168\u59D4\u54E1\u9577\u30BF\u30A4\u30D7",
      hobby: "\u5168\u56FD\u306E\u4EA4\u901A\u6A19\u8B58\u3081\u3050\u308A",
      favorite: "\u5DE6\u53F3\u78BA\u8A8D\u3068\u898F\u5247\u6B63\u3057\u3044\u4FE1\u53F7",
      dislike: "\u4FE1\u53F7\u7121\u8996\u3068\u30B9\u30D4\u30FC\u30C9\u9055\u53CD",
      catchphrase: "\u300C\u6B62\u307E\u308C\u3068\u8A00\u3063\u305F\u3089\u6B62\u307E\u308B\u3093\u3060\uFF01\u300D",
      quotes: {
        start: ["\u300C\u3088\u3057\u3001\u5B89\u5168\u78BA\u8A8D\u30E8\u30B7\uFF01\u51FA\u6483\u3060\uFF01\u300D", "\u300C\u9055\u53CD\u8005\u306F\u5168\u54E1\u53D6\u308A\u7DE0\u307E\u308B\uFF01\u300D"],
        skill: ["\u300C\u305D\u3053\u3001\u4E00\u6642\u505C\u6B62\u3060\uFF01\u300D", "\u300C\u9053\u8DEF\u751F\u6210\uFF01\u8ECA\u306B\u6CE8\u610F\u3057\u308D\uFF01\u300D"],
        ult: ["\u300C\u5DE8\u5927\u4EA4\u5DEE\u70B9\u3001\u5177\u73FE\u5316\uFF01\u8D64\u4FE1\u53F7\u3060\uFF01\u300D"],
        ko: ["\u300C\u9055\u53CD\u5207\u7B26\u3001\u5207\u3089\u305B\u3066\u3082\u3089\u3063\u305F\u305C\uFF01\u300D", "\u300C\u3053\u308C\u304C\u4EA4\u901A\u30EB\u30FC\u30EB\u306E\u91CD\u307F\u3060\uFF01\u300D"],
        defeated: ["\u300C\u304F\u305D\u3063\u3001\u5B89\u5168\u78BA\u8A8D\u304C\u7518\u304B\u3063\u305F\u2026\uFF01\u300D", "\u300C\u6B21\u306F\u7D76\u5BFE\u306B\u6B62\u3081\u3066\u307F\u305B\u308B\uFF01\u300D"],
        release: ["\u300C\u7A7A\u60F3\u89E3\u653E\uFF01\u5168\u4EA4\u901A\u898F\u5236\u30E2\u30FC\u30C9\u767A\u52D5\u3060\uFF01\u300D", "\u300C\u5468\u56F2\u306E\u6A19\u8B58\u3088\u96C6\u3048\uFF01\u5B8C\u5168\u5C01\u9396\u3059\u308B\uFF01\u300D"],
        revert: ["\u300C\u898F\u5236\u89E3\u9664\u3002\u901A\u5E38\u30D1\u30C8\u30ED\u30FC\u30EB\u306B\u623B\u308B\u305C\u3002\u300D"]
      }
    },
    stats: { range: 3, power: 5, mobility: 2, control: 5 },
    combat: {
      preferredRange: 4.8,
      moveSpeedMult: 0.94,
      normalCooldown: 0.48,
      normalDamage: 22,
      normalImagination: 5,
      chargeTime: 0.7,
      chargeDamage: 36,
      chargeImagination: 18,
      skill1Name: "\u4E00\u6642\u505C\u6B62\u9818\u57DF",
      skill1Desc: "\u524D\u65B9\u306B\u300C\u6B62\u307E\u308C\u300D\u30D5\u30A3\u30FC\u30EB\u30C9\u3092\u5C55\u958B\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u5F37\u5236\u505C\u6B62(\u30B9\u30BF\u30F3)\u3055\u305B\u308B\u3002",
      skill1Cooldown: 18,
      skill1Imagination: 28,
      skill2Name: "\u30ED\u30FC\u30C9\uFF06\u30AB\u30FC\u53EC\u559A",
      skill2Desc: "\u524D\u65B9\u306B\u4E00\u6642\u9053\u8DEF\u3092\u751F\u6210\u3057\u3001\u9AD8\u901F\u306E\u7A7A\u60F3\u8ECA\u4E21\u3092\u7A81\u9032\u3055\u305B\u308B\u3002",
      skill2Cooldown: 17,
      skill2Imagination: 28,
      ultName: "\u5DE8\u5927\u4EA4\u5DEE\u70B9\u5177\u73FE\u5316",
      ultDesc: "\u5341\u5B57\u578B\u306E\u5DE8\u5927\u4EA4\u5DEE\u70B9\u3092\u5C55\u958B\u3057\u30014\u65B9\u5411\u304B\u3089\u7A7A\u60F3\u8ECA\u4E21\u304C\u4E00\u6589\u306B\u901A\u904E\u3059\u308B\u3002"
    }
  },
  paintbrush: {
    id: "paintbrush",
    name: "\u7D75\u7B46",
    enName: "PAINTBRUSH",
    role: "\u5275\u9020\u30FB\u5730\u5F62\u64CD\u4F5C",
    summary: "\u5B9F\u4F53\u5316\u3059\u308B\u30DA\u30A4\u30F3\u30C8\u58C1\u3068\u8FFD\u8DE1\u751F\u7269\u3092\u5275\u308A\u51FA\u3057\u3001\u6226\u5834\u3092\u63CF\u304D\u63DB\u3048\u308B\u5275\u9020\u578B\u3002",
    color: "#c084fc",
    colorHex: 12616956,
    accentHex: 9647082,
    modelPath: "assets/models/weapon_paintbrush.glb",
    soul: {
      id: "soul_004",
      code: "CLONE-004",
      name: "\u30D1\u30EC\u30C3\u30C8",
      personality: "\u611F\u6027\u8C4A\u304B\u3067\u30DE\u30A4\u30DA\u30FC\u30B9\u3001\u30A4\u30F3\u30B9\u30D4\u30EC\u30FC\u30B7\u30E7\u30F3\u91CD\u8996\u306E\u82B8\u8853\u5BB6\u6C17\u8CEA",
      hobby: "\u30B9\u30B1\u30C3\u30C1\u3068\u58C1\u753B\u30DA\u30A4\u30F3\u30C8",
      favorite: "\u9BAE\u3084\u304B\u306A\u7D75\u306E\u5177\u3068\u767D\u3044\u30AD\u30E3\u30F3\u30D0\u30B9",
      dislike: "\u9000\u5C48\u306A\u30E2\u30CE\u30AF\u30ED\u98A8\u666F",
      catchphrase: "\u300C\u3053\u306E\u8857\u3054\u3068\u3001\u79C1\u306E\u30AD\u30E3\u30F3\u30D0\u30B9\u306B\u3057\u3061\u3083\u3046\u3088\uFF01\u300D",
      quotes: {
        start: ["\u300C\u4ECA\u65E5\u306F\u3069\u3093\u306A\u8272\u3067\u63CF\u3053\u3046\u304B\u306A\u266A\u300D", "\u300C\u6700\u9AD8\u306E\u4F5C\u54C1\u306B\u3059\u308B\u3088\uFF01\u300D"],
        skill: ["\u300C\u3053\u3053\u306B\u58C1\u3092\u63CF\u3044\u3061\u3083\u304A\uFF01\u300D", "\u300C\u3044\u3051\u3063\u3001\u30DA\u30A4\u30F3\u30C8\u3061\u3083\u3093\uFF01\u300D"],
        ult: ["\u300CPAINT WORLD\uFF01\u4E16\u754C\u3092\u5857\u308A\u66FF\u3048\u308B\u3088\uFF01\u300D"],
        ko: ["\u300C\u3044\u3044\u69CB\u56F3\u306B\u306A\u3063\u305F\u306D\u266A\u300D", "\u300C\u8272\u9BAE\u3084\u304B\u306B\u30D5\u30A3\u30CB\u30C3\u30B7\u30E5\uFF01\u300D"],
        defeated: ["\u300C\u3042\u30FC\u3063\u3001\u7D75\u306E\u5177\u3053\u307C\u308C\u3061\u3083\u3063\u305F\u2026\u300D", "\u300C\u3082\u3046\u4E00\u56DE\u63CF\u304D\u76F4\u3057\uFF01\u300D"],
        release: ["\u300C\u7A7A\u60F3\u89E3\u653E\uFF01\u8679\u8272\u306E\u30A4\u30F3\u30B9\u30D4\u30EC\u30FC\u30B7\u30E7\u30F3\u5168\u958B\u3060\u3088\u266A\u300D", "\u300C\u8857\u3058\u3085\u3046\u30AB\u30E9\u30D5\u30EB\u306B\u5857\u3063\u3061\u3083\u3046\u3088\uFF01\u300D"],
        revert: ["\u300C\u3075\u3045\u3001\u3044\u3063\u305F\u3093\u7B46\u3092\u6D17\u304A\u3046\u304B\u306A\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 3, mobility: 3, control: 5 },
    combat: {
      preferredRange: 10,
      moveSpeedMult: 1,
      normalCooldown: 0.32,
      normalDamage: 13,
      normalImagination: 5,
      chargeTime: 0.6,
      chargeDamage: 11,
      // 5-way ink splash
      chargeImagination: 16,
      skill1Name: "\u30DA\u30A4\u30F3\u30C8\u30A6\u30A9\u30FC\u30EB",
      skill1Desc: "\u524D\u65B9\u306B\u5B9F\u4F53\u5316\u3057\u305F\u30A4\u30F3\u30AF\u306E\u58C1\u3092\u63CF\u304D\u3001\u6575\u306E\u79FB\u52D5\u3068\u5F3E\u4E38\u3092\u906E\u65AD\u3059\u308B\u3002",
      skill1Cooldown: 16,
      skill1Imagination: 24,
      skill2Name: "\u30AF\u30EA\u30FC\u30C1\u30E3\u30FC\u53EC\u559A",
      skill2Desc: "\u63CF\u3044\u305F\u7A7A\u60F3\u751F\u7269\u3092\u5B9F\u4F53\u5316\u3055\u305B\u3001\u6700\u5BC4\u308A\u306E\u6575\u3092\u8FFD\u8DE1\u3057\u3066\u7206\u767A\u3055\u305B\u308B\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 28,
      ultName: "PAINT WORLD",
      ultDesc: "\u5468\u56F2\u3092\u7D75\u753B\u4E16\u754C\u3078\u5909\u5316\u3055\u305B\u3001\u8907\u6570\u306E\u30DA\u30A4\u30F3\u30C8\u58C1\u30683\u4F53\u306E\u8FFD\u8DE1\u751F\u7269\u3092\u53EC\u559A\u3059\u308B\u3002"
    }
  },
  railway: {
    id: "railway",
    name: "\u9244\u9053\u6A21\u578B",
    enName: "RAILWAY MODEL",
    role: "\u8A2D\u7F6E\u30FB\u9AD8\u6A5F\u52D5",
    summary: "\u7DDA\u8DEF\u3092\u6577\u3044\u3066\u52A0\u901F\u3057\u3001\u5C0F\u578B\u5217\u8ECA\u3068\u5DE8\u5927\u7279\u6025\u3067\u6226\u5834\u3092\u7E26\u65AD\u3059\u308B\u9AD8\u6A5F\u52D5\u578B\u3002",
    color: "#fbbf24",
    colorHex: 16498468,
    accentHex: 14251782,
    modelPath: "assets/models/weapon_railway.glb",
    soul: {
      id: "soul_005",
      code: "CLONE-005",
      name: "\u30C0\u30A4\u30E4",
      personality: "\u71B1\u304F\u30C0\u30A4\u30E4\u306B\u6B63\u78BA\u3001\u6642\u523B\u8868\u901A\u308A\u306B\u52D5\u304F\u306E\u304C\u5927\u597D\u304D\u306A\u9244\u9053\u30D5\u30A1\u30F3",
      hobby: "\u30B8\u30AA\u30E9\u30DE\u5236\u4F5C\u3068\u30C0\u30A4\u30E4\u30B0\u30E9\u30E0\u7814\u7A76",
      favorite: "\u5B9A\u523B\u901A\u308A\u306E\u51FA\u767A\u3068\u7279\u6025\u5217\u8ECA",
      dislike: "\u9045\u5EF6\u3068\u8131\u7DDA",
      catchphrase: "\u300C\u5B9A\u523B\u901A\u308A\u3001\u51FA\u767A\u9032\u884C\uFF01\u300D",
      quotes: {
        start: ["\u300C\u5168\u8ECA\u4E21\u70B9\u691C\u5B8C\u4E86\uFF01\u51FA\u767A\u9032\u884C\uFF01\u300D", "\u300C\u30C0\u30A4\u30E4\u901A\u308A\u306B\u7247\u4ED8\u3051\u3088\u3046\uFF01\u300D"],
        skill: ["\u300C\u7DDA\u8DEF\u6577\u8A2D\u3001\u5B8C\u4E86\uFF01\u300D", "\u300C\u7279\u6025\u4E57\u8ECA\uFF01\u3064\u304B\u307E\u3063\u3066\uFF01\u300D"],
        ult: ["\u300C\u8D85\u5DE8\u5927\u7279\u6025\u3001\u901A\u904E\u3057\u307E\u3059\uFF01\u767D\u7DDA\u306E\u5185\u5074\u3078\uFF01\u300D"],
        ko: ["\u300C\u5B9A\u523B\u901A\u308A\u306E\u52DD\u5229\u3060\uFF01\u300D", "\u300C\u6B21\u306E\u505C\u8ECA\u99C5\u306F\u30EA\u30B9\u30DD\u30FC\u30F3\u5730\u70B9\u3060\uFF01\u300D"],
        defeated: ["\u300C\u304F\u3063\u2026\u30C0\u30A4\u30E4\u304C\u4E71\u308C\u305F\u2026\uFF01\u300D", "\u300C5\u79D2\u5F8C\u306B\u632F\u66FF\u8F38\u9001\u3067\u5FA9\u5E30\u3059\u308B\uFF01\u300D"],
        release: ["\u300C\u7A7A\u60F3\u89E3\u653E\uFF01\u7279\u6025\u9023\u7D50\u30E2\u30FC\u30C9\u3001\u51FA\u767A\u9032\u884C\uFF01\u300D", "\u300C\u5168\u7DDA\u96FB\u5316\u5B8C\u4E86\uFF01\u6700\u9AD8\u901F\u3067\u99C6\u3051\u629C\u3051\u308B\uFF01\u300D"],
        revert: ["\u300C\u9023\u7D50\u89E3\u9664\u3002\u901A\u5E38\u904B\u884C\u306B\u623B\u308A\u307E\u3059\u3002\u300D"]
      }
    },
    stats: { range: 5, power: 4, mobility: 5, control: 3 },
    combat: {
      preferredRange: 11.5,
      moveSpeedMult: 1.05,
      normalCooldown: 0.36,
      normalDamage: 15,
      normalImagination: 5,
      chargeTime: 0.65,
      chargeDamage: 26,
      // piercing express
      chargeImagination: 18,
      skill1Name: "\u30EC\u30FC\u30EB\u6577\u8A2D",
      skill1Desc: "\u524D\u65B9\u306B\u7DDA\u8DEF\u3092\u8A2D\u7F6E\u3002\u7DDA\u8DEF\u4E0A\u3067\u79FB\u52D5\u901F\u5EA6\u304C\u4E0A\u6607\u3057\u3001\u5C0F\u578B\u5217\u8ECA\u304C\u5F37\u5316\u3055\u308C\u308B\u3002",
      skill1Cooldown: 16,
      skill1Imagination: 22,
      skill2Name: "\u30C8\u30EC\u30A4\u30F3\u30E9\u30A4\u30C9",
      skill2Desc: "\u7A7A\u60F3\u5217\u8ECA\u306B\u4E57\u3063\u3066\u9AD8\u901F\u7A81\u9032\u3057\u3001\u885D\u7A81\u3057\u305F\u6575\u3092\u5927\u304D\u304F\u5439\u304D\u98DB\u3070\u3059\u3002",
      skill2Cooldown: 17,
      skill2Imagination: 26,
      ultName: "\u8D85\u5DE8\u5927\u5217\u8ECA\u901A\u904E",
      ultDesc: "\u6226\u5834\u3092\u6A2A\u65AD\u3059\u308B\u8D85\u5DE8\u5927\u7279\u6025\u5217\u8ECA\u3092\u53EC\u559A\u3057\u3001\u9032\u8DEF\u4E0A\u306E\u6575\u3092\u4E00\u6383\u3059\u308B\u3002"
    }
  },
  enigma: {
    id: "enigma",
    name: "\u5C11\u5E74\u81EA\u8EAB\u306E\u8EAB\u4F53",
    enName: "HOST BODY",
    role: "\u8FD1\u63A5\u30FB\u59A8\u5BB3\u30FB\u5F62\u614B\u5909\u5316",
    summary: "\u7D14\u7C8B\u7269\u7406\u306E3\u9023\u6483\u300C\u62B5\u6297\u300D\u3001\u9B42\u4FB5\u98DF\u306E\u8CAB\u901A\u30D3\u30FC\u30E0\u3001\u9B42\u5206\u96E2\u306B\u3088\u308B\u81EA\u5F8B\u653B\u6483\u3001\u305D\u3057\u306630\u79D2\u9593\u306E\u9B42\u652F\u914D\u3092\u4F7F\u3044\u5206\u3051\u308B\u5909\u5247\u8FD1\u63A5\u578B\u3002",
    color: "#3b82f6",
    colorHex: 3900150,
    accentHex: 10033947,
    modelPath: "",
    soul: {
      id: "soul_006",
      code: "EXP-FAILED",
      name: "\u66B4\u8D70\u9B42",
      personality: "\u66B4\u308C\u308B\u3053\u3068\u3068\u7834\u58CA\u304C\u5927\u597D\u304D\u306A\u3001\u30AF\u30ED\u30FC\u30F3\u5B9F\u9A13\u5931\u6557\u306B\u3088\u308A\u9B42\u306E\u307F\u3068\u306A\u3063\u305F\u5B9F\u9A13\u4F53",
      hobby: "\u7834\u58CA\u3068\u66B4\u8D70",
      favorite: "\u6D3E\u624B\u306A\u4E71\u95D8\u3068\u5168\u529B\u306E\u885D\u6483",
      dislike: "\u9000\u5C48\u3068\u6211\u6162",
      catchphrase: "\u300C\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u300D",
      quotes: {
        start: ["\u300C\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u300D", "\u300C\u304A\u524D\u306E\u8EAB\u4F53\u3001\u501F\u308A\u308B\u305C\uFF01\u300D"],
        skill: ["\u300C\u305D\u3093\u306A\u5A01\u529B\u3058\u3083\u8DB3\u308A\u306D\u3047\u3088\uFF01\uFF01\u300D", "\u300C\u30D2\u30E3\u30C3\u30CF\u30FC\uFF01\uFF01 \u81EA\u7531\u3060\u3041\uFF01\uFF01\u300D"],
        ult: ["\u300C\u304A\u524D\u306F\u5BDD\u3066\u308D\u3002\u3053\u3053\u304B\u3089\u306F\u4FFA\u306E\u6642\u9593\u3060\uFF01\u300D"],
        ko: ["\u300C\u30D2\u30E3\u30C3\u30CF\u30FC\uFF01\u3082\u3063\u3068\u58CA\u3055\u305B\u308D\uFF01\u300D", "\u300C\u6B21\u3060\u6B21\uFF01\u307E\u3060\u307E\u3060\u66B4\u308C\u8DB3\u308A\u306D\u3047\uFF01\u300D"],
        defeated: ["\u300C\u30C1\u30C3\u2026\u20265\u79D2\u5F8C\u306B\u3084\u308A\u76F4\u3057\u3060\uFF01\u300D", "\u300C\u6B21\u306F\u5168\u90E8\u3076\u3063\u6F70\u3057\u3066\u3084\u308B\uFF01\u300D"],
        release: ["\u300C\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u300D"],
        revert: ["\u300C\u30C1\u30C3\u2026\u2026\u53CE\u307E\u3063\u3061\u307E\u3063\u305F\u304B\u3002\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 4, control: 4 },
    combat: {
      preferredRange: 3.4,
      moveSpeedMult: 1.03,
      normalCooldown: 0.27,
      normalDamage: 14,
      normalImagination: 0,
      chargeTime: 0.52,
      chargeDamage: 24,
      chargeImagination: 0,
      skill1Name: "\u7A7A\u60F3\u4E0A\u66F8\u304D",
      skill1Desc: "\u9752\u8272\u306E\u5C0F\u578B\u7A7A\u60F3\u7832\u3092\u9B42\u304C\u8D64\u9ED2\u304F\u4E0A\u66F8\u304D\u3057\u3001\u4E0D\u5B89\u5B9A\u306A\u8CAB\u901A\u30D3\u30FC\u30E0\u3092\u767A\u5C04\u3002\u6575\u306B\u79FB\u52D5\u901F\u5EA630%\u4F4E\u4E0B(2\u79D2)\u3002CD19\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 19,
      skill1Imagination: 25,
      skill2Name: "\u5F37\u5236\u9000\u53BB",
      skill2Desc: "\u9B42\u3092\u8EAB\u4F53\u306E\u5916\u307810\u79D2\u9593\u8FFD\u3044\u51FA\u3057\u81EA\u5F8B\u653B\u6483\u3055\u305B\u308B\uFF08\u9B42HP500\u30FB\u5012\u3055\u308C\u308B\u3068\u5373\u5EA7\u306B\u623B\u308B\uFF09\u3002\u5206\u96E2\u4E2D\u306F\u30B9\u30AD\u30EB1\u30FB\u30B9\u30AD\u30EB2\u30FB\u5FC5\u6BBA\u6280\u30FB\u7A7A\u60F3\u89E3\u653E\u304C\u30ED\u30C3\u30AF\u3055\u308C\u3001\u9B42\u304C\u623B\u308B\u307E\u3067\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u306F\u958B\u59CB\u3057\u306A\u3044\u3002CD35\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 35,
      skill2Imagination: 30,
      ultName: "\u4E3B\u5C0E\u6A29\u5D29\u58CA \u2014 BODY HIJACK",
      ultDesc: "30\u79D2\u9593\u3001\u9B42\u304C\u8EAB\u4F53\u3092\u652F\u914D\u3002\u5DE8\u5927\u306A\u7A7A\u60F3\u306E\u62F3\u30FB\u5F37\u5316\u8CAB\u901A\u30D3\u30FC\u30E0\u30FB\u7834\u58CA\u885D\u52D5\u7A81\u9032\u3078\u5909\u5316\u3002\u79FB\u52D5\u901F\u5EA6+15%\u30FB\u88AB\u30C0\u30E1\u30FC\u30B8+15%\u3002"
    }
  },
  eraser: {
    id: "eraser",
    name: "\u7A7A\u60F3\u6B66\u5668\u306A\u3057",
    enName: "PURE IMAGINATION",
    role: "\u7D14\u7C8B\u7A7A\u60F3\u30FB\u591A\u5F62\u614B",
    summary: "\u30AF\u30ED\u30FC\u30F3\u9B42\u3092\u4F7F\u308F\u305A\u3001\u5263\u30FB\u5F3E\u30FB\u62F3\u30FB\u76FE\u30FB\u7FFC\u3092\u7D14\u7C8B\u306A\u7A7A\u60F3\u3067\u5177\u73FE\u5316\u3059\u308B\u3002\u75B2\u52B4\u3092\u7BA1\u7406\u3057\u306A\u304C\u3089\u5F62\u614B\u3092\u5207\u308A\u66FF\u3048\u3066\u6226\u3046\u3002",
    color: "#e2e8f0",
    colorHex: 14870768,
    accentHex: 9741240,
    modelPath: "",
    soul: {
      id: "soul_none",
      code: "NO-SOUL",
      name: "\u306A\u3057",
      personality: "\u30AF\u30ED\u30FC\u30F3\u9B42\u3092\u4E00\u5207\u4F7F\u7528\u3057\u306A\u3044\u7D14\u7C8B\u7A7A\u60F3\u30B9\u30BF\u30A4\u30EB",
      hobby: "\u306A\u3057",
      favorite: "\u306A\u3057",
      dislike: "\u306A\u3057",
      catchphrase: "\u300C\u7A7A\u60F3\u3059\u308B\u306E\u306B\u3001\u9B42\u306A\u3093\u3066\u5FC5\u8981\u306A\u3044\u3002\u300D",
      quotes: {
        start: ["\u300C\u7A7A\u60F3\u3059\u308B\u306E\u306B\u3001\u9B42\u306A\u3093\u3066\u5FC5\u8981\u306A\u3044\u3002\u300D"],
        skill: ["\u300C\u540C\u3058\u3053\u3068\u3070\u3063\u304B\u308A\u8003\u3048\u3066\u3089\u308C\u306A\u3044\u3093\u3060\u3088\u3002\u300D"],
        ult: ["\u300C\u9023\u7D9A\u7A7A\u60F3 \u2014 IMAGINATION COMBO\uFF01\u300D"],
        ko: ["\u300C\u9B42\u304C\u306A\u304F\u3066\u3082\u5341\u5206\u3060\u3002\u300D"],
        defeated: ["\u300C\u2026\u2026\u7A7A\u60F3\u304C\u6469\u8017\u3057\u305F\u304B\u3002\u300D"],
        release: ["\u300C\u7A7A\u60F3\u8EE2\u63DB\u3002\u300D"],
        revert: ["\u300C\u5207\u308A\u66FF\u3048\u5B8C\u4E86\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 4, mobility: 4, control: 4 },
    combat: {
      preferredRange: 4.5,
      moveSpeedMult: 1.02,
      normalCooldown: 0.32,
      normalDamage: 18,
      normalImagination: 3,
      chargeTime: 0.56,
      chargeDamage: 26,
      chargeImagination: 12,
      skill1Name: "\u7A7A\u60F3\u76FE",
      skill1Desc: "\u6B63\u9762\u306B\u767D\u3044\u76FE\u3092\u751F\u6210\u3057\u77ED\u6642\u9593\u9632\u5FA1\uFF08\u5171\u901A\u30D1\u30EA\u30A3\u3068\u306F\u5225\u80FD\u529B\uFF09\u3002\u597D\u30BF\u30A4\u30DF\u30F3\u30B0\u9632\u5FA1\u3067\u5468\u56F2\u306B\u885D\u6483\u6CE2\u3002\u75B2\u52B4\u3067\u8010\u4E45\u529B\u4F4E\u4E0B\u3002",
      skill1Cooldown: 16,
      skill1Imagination: 18,
      skill2Name: "\u7A7A\u60F3\u7FFC",
      skill2Desc: "\u80CC\u4E2D\u306B\u767D\u3044\u7FFC\u3092\u5177\u73FE\u5316\u3057\u6307\u5B9A\u65B9\u5411\u3078\u9AD8\u901F\u79FB\u52D5\uFF08\u4E00\u90E8\u969C\u5BB3\u7269\u98DB\u3073\u8D8A\u3048\u53EF\uFF09\u3002\u75B2\u52B4\u3067\u79FB\u52D5\u8DDD\u96E2\u4F4E\u4E0B\u3002",
      skill2Cooldown: 16.5,
      skill2Imagination: 20,
      ultName: "\u9023\u7D9A\u7A7A\u60F3 \u2014 IMAGINATION COMBO",
      ultDesc: "\u5263\u65AC\u6483\u2192\u76FE\u7A81\u9032\u2192\u5F3E\u2192\u7FFC\u79FB\u52D5\u653B\u6483\u2192\u5DE8\u5927\u62F3\u30D5\u30A3\u30CB\u30C3\u30B7\u30E5\u306E5\u9023\u7D9A\u653B\u6483\u3002\u75B2\u52B4\u306E\u5F71\u97FF\u3092\u53D7\u3051\u306A\u3044\uFF08\u75B2\u52B4\u5168\u56DE\u5FA9\u306A\u3057\uFF09\u3002"
    }
  },
  handmirror: {
    id: "handmirror",
    name: "\u624B\u93E1",
    enName: "HAND MIRROR",
    role: "\u93E1\u50CF\u30FB\u53CD\u5C04\u30BF\u30AF\u30C6\u30A3\u30B7\u30E3\u30F3",
    summary: "\u76F4\u7DDA\u72B6\u306E\u53CD\u5C04\u5149\u3068\u672C\u4F53\u3068\u540C\u3058\u59FF\u306E\u93E1\u50CF\u3001\u77AC\u6642\u306E\u4F4D\u7F6E\u4EA4\u63DB\u300C\u53CD\u8EE2\u300D\u3067\u6575\u3092\u7FFB\u5F04\u3059\u308B\u6226\u8853\u578B\u3002",
    color: "#cbd5e1",
    colorHex: 13358561,
    accentHex: 3718648,
    modelPath: "",
    soul: {
      id: "soul_008",
      code: "CLONE-008",
      name: "\u30AB\u30AC\u30DF",
      personality: "\u672C\u4EBA\u3068\u5B8C\u5168\u306B\u540C\u4E00\u4EBA\u683C\u3002\u540C\u3058\u30BF\u30A4\u30DF\u30F3\u30B0\u3067\u540C\u3058\u53F0\u8A5E\u3092\u8A00\u3063\u3066\u3057\u307E\u3046\u93E1\u5199\u3057\u306E\u9B42",
      hobby: "\u4F5C\u6226\u7ACB\u6848\u3068\u5BFE\u79F0\u914D\u7F6E",
      favorite: "\u5B8C\u74A7\u306A\u30B7\u30F3\u30E1\u30C8\u30EA\u30FC\u3068\u9BAE\u3084\u304B\u306A\u53CD\u8EE2",
      dislike: "\u771F\u4F3C\u3055\u308C\u308B\u3053\u3068\uFF08\u304A\u4E92\u3044\u69D8\uFF09",
      catchphrase: "\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D",
      quotes: {
        start: ["\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"],
        skill: ["\u300C\u93E1\u50CF\u751F\u6210\uFF01\u300D", "\u300C\u53CD\u8EE2\uFF01\u300D"],
        ult: ["\u300C\u93E1\u306E\u4E16\u754C \u2014 MIRROR WORLD\uFF01\u300D"],
        ko: ["\u300C\u8A08\u7B97\u901A\u308A\u3060\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"],
        defeated: ["\u300C\u304F\u305D\u3063\u3001\u93E1\u304C\u5272\u308C\u305F\u304B\u2026\u2026\uFF01\u300D"],
        release: ["\u300C\u591A\u91CD\u53CD\u5C04\u3001\u5C55\u958B\uFF01\u300D"],
        revert: ["\u300C\u53CD\u5C04\u7D42\u4E86\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 3, mobility: 4, control: 5 },
    combat: {
      preferredRange: 9.5,
      moveSpeedMult: 1.04,
      normalCooldown: 0.34,
      normalDamage: 14,
      normalImagination: 4,
      chargeTime: 0.56,
      chargeDamage: 22,
      chargeImagination: 14,
      skill1Name: "\u93E1\u50CF\u751F\u6210",
      skill1Desc: "\u6307\u5B9A\u4F4D\u7F6E\u306B\u93E1\u50CF\u30921\u4F53\u751F\u6210\uFF088\u79D2\u30FB\u72EC\u7ACBHP\uFF09\u3002\u79FB\u52D5\u3068\u901A\u5E38\u653B\u6483\u3092\u77ED\u3044\u9045\u5EF6\u3067\u6A21\u5023\uFF08\u30C0\u30E1\u30FC\u30B840%\uFF09\u3002",
      skill1Cooldown: 17.5,
      skill1Imagination: 22,
      skill2Name: "\u53CD\u8EE2",
      skill2Desc: "\u81EA\u5206\u3068\u93E1\u50CF\u306E\u4F4D\u7F6E\u3092\u77AC\u6642\u306B\u4EA4\u63DB\uFF08\u93E1\u50CF\u304C\u306A\u3044\u6642\u306F\u4F7F\u7528\u4E0D\u53EF\uFF09\u3002\u4EA4\u63DB\u6642\u306B\u93E1\u304C\u5272\u308C\u308B\u6F14\u51FA\u3002",
      skill2Cooldown: 15.5,
      skill2Imagination: 18,
      ultName: "\u93E1\u306E\u4E16\u754C \u2014 MIRROR WORLD",
      ultDesc: "\u5468\u56F2\u306B3\u4F53\u306E\u93E1\u50CF\u3092\u751F\u6210\uFF0812\u79D2\u30FB\u72EC\u7ACBHP\u30FB\u30C0\u30E1\u30FC\u30B830%\uFF09\u3002\u7570\u306A\u308B\u65B9\u5411\u304B\u3089\u72EC\u7ACB\u653B\u6483\u3057\u3001\u30B9\u30AD\u30EB2\u3067\u4F4D\u7F6E\u4EA4\u63DB\u53EF\u80FD\u3002"
    }
  },
  mouse: {
    id: "mouse",
    name: "PC\u30DE\u30A6\u30B9",
    enName: "WIRELESS MOUSE",
    role: "\u4F4D\u7F6E\u64CD\u4F5C\u30FB\u6226\u5834\u5236\u5FA1",
    summary: "\u5DE8\u5927\u30AB\u30FC\u30BD\u30EB\u3067\u306E\u7BC4\u56F2\u30AF\u30EA\u30C3\u30AF\u30FB\u6575\u30C9\u30E9\u30C3\u30B0\u5F15\u304D\u5BC4\u305B\u30FB\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u30FB\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u969C\u5BB3\u7269\u3067\u76E4\u9762\u3092\u5236\u5FA1\u3059\u308B\u3002",
    color: "#22d3ee",
    colorHex: 2282478,
    accentHex: 10741301,
    modelPath: "",
    soul: {
      id: "soul_009",
      code: "CLONE-009",
      name: "\u30DD\u30A4\u30F3\u30BF",
      personality: "\u305B\u3063\u304B\u3061\u3067\u52DD\u624B\u306B\u30AB\u30FC\u30BD\u30EB\u3092\u52D5\u304B\u3057\u305F\u304C\u308B\u3001\u30DE\u30A6\u30B9\u5BBF\u308A\u306E\u96FB\u5B50\u9B42",
      hobby: "\u30C9\u30E9\u30C3\u30B0\uFF06\u30C9\u30ED\u30C3\u30D7\u3068\u30A6\u30A3\u30F3\u30C9\u30A6\u6574\u7406",
      favorite: "\u6B63\u78BA\u306A\u7BC4\u56F2\u9078\u629E\u3068\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8",
      dislike: "\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u8AA4\u7206\u3068\u30D5\u30EA\u30FC\u30BA",
      catchphrase: "\u300C\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u300D",
      quotes: {
        start: ["\u300C\u3058\u3083\u3042\u81EA\u5206\u3067\u30AF\u30EA\u30C3\u30AF\u3057\u308D\u3088\uFF01\u300D"],
        skill: ["\u300C\u30C9\u30E9\u30C3\u30B0\u79FB\u52D5\u3001\u5B8C\u4E86\u3060\uFF01\u300D", "\u300C\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u65E9\u304F\u9078\u3079\u3088\uFF01\u300D"],
        ult: ["\u300C\u7BC4\u56F2\u9078\u629E \u2014 SELECT ALL\uFF01\u307E\u3068\u3081\u3066\u52D5\u304B\u3059\u305C\uFF01\u300D"],
        ko: ["\u300C\u30BF\u30B9\u30AF\u7D42\u4E86\uFF01\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u300D"],
        defeated: ["\u300C\u3046\u308F\u3063\u3001\u5FDC\u7B54\u306A\u3057\uFF01\uFF1F5\u79D2\u5F8C\u306B\u3084\u308A\u76F4\u3057\u3060\uFF01\u300D"],
        release: ["\u300C\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u5C55\u958B\uFF01\u30A6\u30A3\u30F3\u30C9\u30A6\u4E26\u3079\u308B\u305C\uFF01\u300D"],
        revert: ["\u300C\u30A6\u30A3\u30F3\u30C9\u30A6\u5168\u90E8\u9589\u3058\u305F\u305E\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 2, mobility: 4, control: 5 },
    combat: {
      preferredRange: 8.5,
      moveSpeedMult: 1.05,
      normalCooldown: 0.36,
      normalDamage: 11,
      normalImagination: 3,
      chargeTime: 0.54,
      chargeDamage: 17,
      chargeImagination: 12,
      skill1Name: "\u30C9\u30E9\u30C3\u30B0",
      skill1Desc: "\u6307\u5B9A\u3057\u305F\u6575\u3092\u30AB\u30FC\u30BD\u30EB\u3067\u9078\u629E\u3057\u6700\u59273m\u5F15\u3063\u5F35\u308B\uFF08\u4F4E\u706B\u529B\uFF09\u3002\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u5C55\u958B\u4E2D\u306F\u30A6\u30A3\u30F3\u30C9\u30A6\u306E\u4F4D\u7F6E\u5909\u66F4\u3082\u53EF\u80FD\u3002",
      skill1Cooldown: 16.5,
      skill1Imagination: 20,
      skill2Name: "\u53F3\u30AF\u30EA\u30C3\u30AF",
      skill2Desc: "\u79FB\u52D5\u3092\u59A8\u3052\u306A\u3044\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u30E1\u30CB\u30E5\u30FC\u3092\u8868\u793A\u30022\u79D2\u4EE5\u5185\u306BMOVE(\u77AC\u79FB)\uFF0FPROTECT(\u76FE)\uFF0FATTACK(\u5468\u56F2\u653B\u6483)\u3092\u9078\u629E\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 18,
      ultName: "\u7BC4\u56F2\u9078\u629E \u2014 SELECT ALL",
      ultDesc: "\u5DE8\u5927\u306A\u9577\u65B9\u5F62\u9078\u629E\u7BC4\u56F2\u3092\u4E88\u5146\u8868\u793A\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u6700\u59273\u4F53\u9078\u629E\u3057\u3066\u6307\u5B9A\u65B9\u5411\u3078\u77ED\u8DDD\u96E2\u79FB\u52D5\u3055\u305B\u308B\u3002"
    }
  },
  laptop: {
    id: "laptop",
    name: "\u30CE\u30FC\u30C8PC",
    enName: "LAPTOP PC",
    role: "\u8A2D\u7F6E\u30FB\u59A8\u5BB3\u30FB\u53EC\u559A\u30FB\u652F\u63F4",
    summary: "\u6D6E\u904A\u3059\u308B\u30CE\u30FC\u30C8PC\u304B\u3089\u30B3\u30FC\u30C9\u5F3E\u30923\u9023\u5C04\u3057\u3001\u30D0\u30B0\u9818\u57DF\u30FB\u6700\u9069\u5316\u30FB\u81EA\u4F5C\u30B2\u30FC\u30E0\u4E16\u754C\u306E\u8D77\u52D5\u3067\u6226\u5834\u3092\u66F8\u304D\u63DB\u3048\u308B\u3002",
    color: "#a3e635",
    colorHex: 10741301,
    accentHex: 3718648,
    modelPath: "assets/models/weapon_laptop.glb",
    soul: {
      id: "soul_010",
      code: "CLONE-010",
      name: "\u30EA\u30F3\u30C8",
      personality: "\u51B7\u9759\u3067\u5C11\u3057\u53B3\u3057\u304F\u3001\u30B2\u30FC\u30E0\u30D0\u30E9\u30F3\u30B9\u30FB\u54C1\u8CEA\u30FB\u8EFD\u91CF\u5316\u30FB\u64CD\u4F5C\u6027\u30FB\u30D0\u30B0\u4FEE\u6B63\u3092\u4F55\u3088\u308A\u91CD\u3093\u3058\u308B\u8077\u4EBA\u6C17\u8CEA\u306E\u9B42",
      hobby: "\u30B3\u30FC\u30C9\u30EC\u30D3\u30E5\u30FC\u3068\u30D5\u30EC\u30FC\u30E0\u30EC\u30FC\u30C8\u6700\u9069\u5316",
      favorite: "\u30D0\u30B0\u30BC\u30ED\u306E\u4ED5\u69D8\u66F8\u306860FPS\u5B89\u5B9A\u52D5\u4F5C",
      dislike: "\u300C\u4ED5\u69D8\u3063\u3066\u3053\u3068\u306B\u3057\u3088\u3046\u300D\u3068\u30C6\u30B9\u30C8\u306A\u3057\u306E\u672C\u756A\u516C\u958B",
      catchphrase: "\u300C\u52D5\u3051\u3070\u3044\u3044\u3063\u3066\u3082\u3093\u3058\u3083\u306A\u3044\uFF01\u300D",
      quotes: {
        start: ["\u300C\u307E\u305A\u4ED5\u69D8\u66F8\u3092\u66F8\u3051\u300D", "\u300C\u30D0\u30B0\u30C1\u30A7\u30C3\u30AF\u3092\u5FD8\u308C\u308B\u306A\u300D"],
        skill: ["\u300C\u30D0\u30B0\u3092\u4ED5\u69D8\u306B\u3059\u308B\u306A\uFF01\uFF01\u300D", "\u300C\u7121\u99C4\u306A\u51E6\u7406\u3092\u5168\u90E8\u6D88\u3057\u305F\u305E\u300D"],
        ult: ["\u300C\u307E\u3060\u30D9\u30FC\u30BF\u7248\u306A\u3093\u3060\u3051\u3069\uFF01\uFF1F\u300D", "\u300C\u307E\u3060\u5B8C\u6210\u3057\u3066\u306A\u3044\uFF01\u300D"],
        ko: ["\u300C\u307E\u3060\u6539\u5584\u70B9\u304C\u3042\u308B\u300D", "\u300C\u30C7\u30D0\u30C3\u30B0\u5B8C\u4E86\u3060\u300D"],
        defeated: ["\u300C\u30A8\u30E9\u30FC\u30ED\u30B0\u3092\u78BA\u8A8D\u3057\u308D\u300D", "\u300C\u30AF\u30E9\u30C3\u30B7\u30E5\u539F\u56E0\u3092\u7279\u5B9A\u3059\u308B\u305E\u300D"],
        release: ["\u300Cv2.0.0\u306E\u30D1\u30C3\u30C1\u30CE\u30FC\u30C8\u3092\u516C\u958B\u3059\u308B\u305E\u300D"],
        revert: ["\u300C\u5B89\u5B9A\u7248\u30D3\u30EB\u30C9\u3078\u30ED\u30FC\u30EB\u30D0\u30C3\u30AF\u3057\u305F\u305E\u300D"]
      }
    },
    stats: { range: 4, power: 3, mobility: 3, control: 5 },
    combat: {
      preferredRange: 10.5,
      moveSpeedMult: 1,
      normalCooldown: 0.42,
      normalDamage: 8,
      normalImagination: 5,
      chargeTime: 0.58,
      chargeDamage: 12,
      chargeImagination: 14,
      skill1Name: "\u30D0\u30B0\u5B9F\u88C5",
      skill1Desc: "\u6307\u5B9A\u4F4D\u7F6E\u306B\u534A\u5F844m\u30FB6\u79D2\u306E\u7570\u5E38\u30B2\u30FC\u30E0\u7A7A\u9593\u3092\u751F\u6210\u30021.5\u79D2\u3054\u3068\u306B5\u7A2E\u306E\u30D0\u30B0\u52B9\u679C\uFF08\u88AB\u30C0\u30E1+15%/\u79FB\u52D5-30%/\u5EA7\u6A19\u305A\u3089\u3057/\u507D\u6B8B\u50CF/\u4E00\u77AC\u6D6E\u4E0A\uFF09\u3092\u767A\u751F\u3002CHAOS+20\u3002CD16\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 16,
      skill1Imagination: 25,
      skill2Name: "\u6700\u9069\u5316",
      skill2Desc: "8\u79D2\u9593\u3001\u79FB\u52D5+20%\u30FB\u901A\u5E38\u653B\u6483\u901F\u5EA6+25%\u30FB\u30B9\u30AD\u30EBCD\u9032\u884C+30%\uFF08\u81EA\u8EAB\u9664\u304F\uFF09\u30FB\u4E00\u90E8\u30B9\u30ED\u30FC\u89E3\u9664\u3002\u81EA\u8EAB\u306E\u30D0\u30B0\u9818\u57DF\u304C\u3042\u308C\u3070\u6D88\u53BB\u3057\u3066\u7A7A\u60F3\u529B+15\u56DE\u5FA9\u3002QUALITY+20\u3002\u7D42\u4E86\u5F8CCD20\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill2Cooldown: 20,
      skill2Imagination: 20,
      ultName: "\u30B2\u30FC\u30E0\u8D77\u52D5 \u2014 GAME START",
      ultDesc: "20\u79D2\u9593\u3001\u6307\u5B9A\u7BC4\u56F2\u3092\u30AB\u30AA\u30B9\u306A\u81EA\u4F5C\u30B2\u30FC\u30E0\u4E16\u754C\u3078\u5909\u5316\u3002\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B9\u30FB\u30B8\u30E3\u30F3\u30D7\u53F0\u30FB\u5473\u65B9\u5C0F\u578BCPU\u30FB\u79FB\u52D5\u8DB3\u5834\u30FB\u5DE8\u5927\u843D\u4E0B\u7269\u30FB\u30DF\u30CB\u30B2\u30FC\u30E0\u7BC4\u56F2\u653B\u6483\u3092\u9806\u6B21\u751F\u6210\u3002\u7D42\u4E86\u6642\u300CGAME OVER\u300D\u3067\u5168\u6D88\u53BB\u3002CD35\u79D2\u3002",
      ultCooldown: 35
    }
  },
  glasses: {
    id: "glasses",
    name: "\u30E1\u30AC\u30CD",
    enName: "CREATOR GLASSES",
    role: "\u9AD8\u6A5F\u52D5\u30FB\u8FD1\u63A5\u653B\u6483\u30FB\u5730\u5F62\u64CD\u4F5C",
    summary: "\u52D5\u753B\u7DE8\u96C6UI\u304C\u6620\u308B\u9ED2\u7E01\u30E1\u30AC\u30CD\u304B\u3089\u7A7A\u60F3\u5263\u3092\u5177\u73FE\u5316\u3002\u500D\u901F\u9023\u6483\u30FB\u5730\u5F62\u30AB\u30C3\u30C8\u30FB1024\u500D\u901F\u7A81\u9032\u30FB\u52D5\u753B\u6295\u7A3F\u5F3E\u5E55\u3067\u6226\u5834\u3092\u7DE8\u96C6\u3059\u308B\u3002",
    color: "#a855f7",
    colorHex: 11032055,
    accentHex: 15680580,
    modelPath: "assets/models/weapon_glasses.glb",
    soul: {
      id: "soul_011",
      code: "CLONE-011",
      name: "\u30C6\u30ED\u30C3\u30D7",
      personality: "\u51B7\u9759\u306B\u52D5\u753B\u306E\u69CB\u6210\u3084\u30C6\u30F3\u30DD\u3092\u30C1\u30A7\u30C3\u30AF\u3059\u308B\u3001\u52D5\u753B\u7DE8\u96C6\u306E\u9054\u4EBA\u30AF\u30ED\u30FC\u30F3\u9B42",
      hobby: "\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u6574\u7406\u3068\u30C6\u30ED\u30C3\u30D7\u306E\u30BF\u30A4\u30DF\u30F3\u30B0\u8ABF\u6574",
      favorite: "\u30C6\u30F3\u30DD\u306E\u826F\u3044\u30AB\u30C3\u30C8\u7DE8\u96C6\u3068\u9AD8\u8A55\u4FA1\u30B3\u30E1\u30F3\u30C8",
      dislike: "\u5197\u9577\u306A\u6328\u62F6\u3068\u97F3\u30BA\u30EC\u30FB\u30B5\u30E0\u30CD\u672A\u4F5C\u6210\u306E\u6295\u7A3F",
      catchphrase: "\u300C\u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u300D",
      quotes: {
        start: ["\u300C\u6328\u62F6\u9577\u3044\u304B\u3089\u30AB\u30C3\u30C8\u306D\u300D", "\u300C\u3088\u3057\u3001\u9332\u753B\u958B\u59CB\u3060\u300D"],
        skill: ["\u300C\u5730\u5F62\u307E\u3067\u30AB\u30C3\u30C8\u3059\u308B\u306A\u3088\uFF01\u300D", "\u300C\u4F55\u3082\u898B\u3048\u306A\u3044\u3093\u3060\u3051\u3069\uFF01\u300D"],
        ult: ["\u300C\u30B5\u30E0\u30CD\u4F5C\u3063\u3066\u306A\u3044\u305E\uFF01\u300D", "\u300C\u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u300D"],
        ko: ["\u300C\u6700\u5F8C\u307E\u3067\u898B\u3066\u304F\u308C\u3066\u3042\u308A\u304C\u3068\u3046\u300D", "\u300C\u3044\u3044\u7D20\u6750\u64AE\u308C\u305F\u306A\u300D"],
        defeated: ["\u300C\u30A8\u30F3\u30C7\u30A3\u30F3\u30B0\u65E9\u3059\u304E\u308B\u3060\u308D\u300D", "\u300C\u4ECA\u306E\u30B7\u30FC\u30F3\u306FNG\u96C6\u884C\u304D\u3060\u306A\u300D"],
        release: ["\u300C\u7DE8\u96C6\u90E8\u5C4B\u3092\u5C55\u958B\u3059\u308B\u305E\u3002\u96C6\u4E2D\u3057\u308D\u300D"],
        revert: ["\u300C\u7DE8\u96C6\u90E8\u5C4B\u3092\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u306B\u53CE\u7D0D\u3057\u305F\u305E\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 5, control: 4 },
    combat: {
      preferredRange: 3.6,
      moveSpeedMult: 1.08,
      normalCooldown: 0.34,
      normalDamage: 13,
      normalImagination: 3,
      chargeTime: 0.52,
      chargeDamage: 24,
      chargeImagination: 13,
      skill1Name: "\u30AB\u30C3\u30C8",
      skill1Desc: "\u9577\u65B9\u5F62\u306E\u7DE8\u96C6\u7BC4\u56F2\u3067\u5730\u9762\u30FB\u5CA9\u30FB\u58C1\u30FB\u53EC\u559A\u7269\u3092\u5207\u308A\u53D6\u308B\u3002\u5730\u5F62\u7247\u3092\u524D\u65B9\u3078\u98DB\u3070\u3057\u3001\u58C1\u306F6\u79D2\u9593\u901A\u884C\u53EF\u80FD\u5316\uFF08\u5FA9\u5143\u6642\u5B89\u5168\u62BC\u3057\u51FA\u3057\uFF09\u3002\u6700\u5927\u540C\u66422\u304B\u6240\u3002CD15\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 15,
      skill1Imagination: 25,
      skill2Name: "1024\u500D\u901F",
      skill2Desc: "\u6307\u5B9A\u65B9\u5411\u3078\u6700\u592712m\u9AD8\u901F\u79FB\u52D5\u3057\u306A\u304C\u3089\u7A7A\u60F3\u5263\u3067\u9023\u7D9A\u65AC\u6483\uFF08\u65751\u4F53\u306B\u3064\u304D\u6700\u59275\u56DE\u30FB\u7D42\u4E86\u5F8C\u786C\u76F40.6\u79D2\uFF09\u3002\u9023\u7D9A\u885D\u7A81\u5224\u5B9A\u3067\u58C1\u3059\u308A\u629C\u3051\u9632\u6B62\u3002\u7D42\u4E86\u5F8CCD18\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 30,
      ultName: "\u52D5\u753B\u6295\u7A3F \u2014 UPLOAD",
      ultDesc: "\u84C4\u7A4D\u3057\u305F\u300C\u3044\u3044\u306D\uFF08\u6700\u592730\uFF09\u300D\u3068\u300C\u30B3\u30E1\u30F3\u30C8\uFF08\u6700\u592720\uFF09\u300D\u306E\u5408\u8A08\u6570\u3060\u3051\u9806\u6B21\u767A\u5C04\uFF01\u3044\u3044\u306D\u306F\u8FFD\u5C3E\u5F3E\u3001\u30B3\u30E1\u30F3\u30C8\u306F\u8CAB\u901A\u5F3E\u3002\u4F7F\u7528\u6642\u306B\u52D5\u753B\u30AB\u30FC\u30C9\u3092\u8868\u793A\u3057\u7D42\u4E86\u5F8C\u30EA\u30BB\u30C3\u30C8\u3002CD35\u79D2\u3002",
      ultCooldown: 35
    }
  },
  catheadband: {
    id: "catheadband",
    name: "\u732B\u306E\u30AB\u30C1\u30E5\u30FC\u30B7\u30E3",
    enName: "CAT HEADBAND",
    role: "\u8FD1\u63A5\u30B9\u30D4\u30FC\u30C9\u30FB\u56DE\u5FA9\u652F\u63F4\u30FB\u970A\u732B\u53EC\u559A",
    summary: "\u6DE1\u3044\u9752\u3068\u30AF\u30EA\u30FC\u30E0\u8272\u306E\u732B\u8033\u30AB\u30C1\u30E5\u30FC\u30B7\u30E3\u304B\u3089\u7A7A\u60F3\u306E\u732B\u722A\u3068\u732B\u306E\u5E7B\u5F71\u3092\u5177\u73FE\u5316\u3002\u8EFD\u5FEB\u306A3\u9023\u3072\u3063\u304B\u304D\u30FB\u5B89\u5FC3\u9818\u57DF\u30FB\u5DE8\u5927\u306A\u970A\u732B\u53EC\u559A\u3067\u6226\u3046\u3002",
    color: "#93c5fd",
    colorHex: 9684477,
    accentHex: 16708551,
    modelPath: "assets/models/weapon_catheadband.glb",
    soul: {
      id: "soul_012",
      code: "CLONE-012",
      name: "\u30EB\u30CA",
      personality: "\u6C17\u307E\u3050\u308C\u3067\u7518\u3048\u3093\u574A\u3001\u3067\u3082\u30AD\u30E3\u30C6\u30A3\u30A2\u304C\u5371\u306A\u3044\u3068\u304D\u306F\u771F\u3063\u5148\u306B\u98DB\u3073\u51FA\u3059\u5C0F\u3055\u306A\u732B\u306E\u30AF\u30ED\u30FC\u30F3\u9B42",
      hobby: "\u65E5\u5411\u307C\u3063\u3053\u3068\u6BDB\u7CF8\u7389\u3042\u305D\u3073\u3001\u30AB\u30C1\u30E5\u30FC\u30B7\u30E3\u306E\u4E0A\u3067\u3046\u305F\u305F\u5BDD",
      favorite: "\u306A\u3067\u306A\u3067\u3001\u3054\u308D\u3054\u308D\u30BF\u30A4\u30E0\u3001\u30AD\u30E3\u30C6\u30A3\u30A2\u306E\u305D\u3070",
      dislike: "\u5927\u304D\u306A\u7269\u97F3\u3068\u3001\u30AD\u30E3\u30C6\u30A3\u30A2\u304C\u3072\u3068\u308A\u307C\u3063\u3061\u306B\u306A\u308B\u3053\u3068",
      catchphrase: "\u300C\u306B\u3083\u3063\uFF01\uFF08\u307E\u3060\u3042\u305D\u3076\uFF09\u300D",
      quotes: {
        start: ["\u300C\u306B\u3083\u3063\uFF01\uFF08\u3044\u3063\u3057\u3087\uFF09\u300D", "\u300C\u307F\u3083\u301C\uFF08\u3042\u305D\u307C\uFF09\u300D"],
        skill: ["\u300C\u306B\u3083\u3093\u3063\uFF01\uFF08\u3053\u3063\u3061\u3060\u3088\uFF09\u300D", "\u300C\u3054\u308D\u3054\u308D\u2026\u2026\uFF08\u3042\u3093\u3057\u3093\uFF09\u300D"],
        ult: ["\u300C\u306B\u3083\u3042\u3042\u3063\uFF01\uFF01\uFF08\u307E\u3082\u308B\uFF01\uFF09\u300D", "\u300C\u307F\u3083\u3042\u3063\uFF01\uFF08\u304A\u304A\u304D\u304F\u306A\u308B\uFF01\uFF09\u300D"],
        ko: ["\u300C\u306B\u3083\u301C\u3093\u266A\uFF08\u3084\u3063\u305F\u306D\uFF09\u300D", "\u300C\u3054\u308D\u3054\u308D\u266A\uFF08\u306A\u3067\u3066\uFF09\u300D"],
        defeated: ["\u300C\u307F\u3085\u3045\u2026\u2026\uFF08\u305D\u3070\u306B\u3044\u308B\u3088\uFF09\u300D", "\u300C\u306B\u3083\u2026\u2026\uFF08\u307E\u3060\u3044\u3063\u3057\u3087\uFF09\u300D"],
        release: ["\u300C\u306B\u3083\u3063\u266A\uFF08\u3053\u3053\u3001\u3059\u304D\uFF09\u300D"],
        revert: ["\u300C\u3075\u3041\u301C\u2026\u2026\uFF08\u3072\u3068\u3084\u3059\u307F\uFF09\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 5, control: 4 },
    combat: {
      preferredRange: 3.4,
      moveSpeedMult: 1.07,
      normalCooldown: 0.3,
      normalDamage: 12,
      normalImagination: 3,
      chargeTime: 0.48,
      chargeDamage: 22,
      chargeImagination: 12,
      skill1Name: "\u3057\u3063\u307D\u30D5\u30A7\u30A4\u30F3\u30C8",
      skill1Desc: "\u6307\u5B9A\u65B9\u5411\u3078\u732B\u306E\u5E7B\u5F71\u3092\u8D70\u3089\u305B\u308B\uFF08\u5C04\u7A0B8m\u30FB\u6700\u59272\u4F53\u8CAB\u901A\uFF09\u3002\u547D\u4E2D\u6575\u306E\u5468\u56F2\u306B\u507D\u6B8B\u50CF\u30921.5\u79D2\u51FA\u73FE\u3055\u305B\u3001\u81EA\u52D5\u7167\u6E96\u3092\u77ED\u6642\u9593\u59A8\u5BB3\u3002CD12\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill1Cooldown: 12,
      skill1Imagination: 20,
      skill2Name: "\u3054\u308D\u3054\u308D\u30BF\u30A4\u30E0",
      skill2Desc: "5\u79D2\u9593\u3001\u534A\u5F843.5m\u306E\u5B89\u5FC3\u9818\u57DF\u3092\u751F\u6210\u3002\u81EA\u5206\u306EHP\u6BCE\u79D23%\u56DE\u5FA9\uFF06\u88AB\u30C0\u30E115%\u8EFD\u6E1B\uFF08\u8FD1\u304F\u306E\u5473\u65B9\u306B\u534A\u5206\u30FB\u91CD\u8907\u4E0D\u53EF\uFF09\u3002\u79FB\u52D5\u30FB\u901A\u5E38\u653B\u6483\u53EF\u3002\u7D42\u4E86\u5F8CCD18\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 30,
      ultName: "\u30CA\u30A4\u30F3\u30E9\u30A4\u30D6\u30B9 \u2014 NINE LIVES",
      ultDesc: "15\u79D2\u9593\u3001\u72EC\u7ACB\u8010\u4E45\u529B\u3092\u6301\u3064\u5DE8\u5927\u306A\u970A\u732B\u3092\u5B9F\u4F53\u5316\uFF01\u6700\u59279\u56DE\u5468\u56F2\u306E\u6575\u3078\u4E88\u5146\u4ED8\u304D\u7A81\u9032\u653B\u6483\u3092\u884C\u3044\u3001\u30AD\u30E3\u30C6\u30A3\u30A2\u306E\u901A\u5E38\u653B\u6483\u306B\u3082\u732B\u9B42\u306E\u8FFD\u6483\u3092\u8FFD\u52A0\u3002\u7D42\u4E86\u5F8CCD35\u79D2\u3002",
      ultCooldown: 35
    }
  },
  flipbook: {
    id: "flipbook",
    name: "\u30D1\u30E9\u30D1\u30E9\u6F2B\u753B",
    enName: "FLIPBOOK",
    role: "\u8FD1\u63A5\u30FB\u52D5\u4F5C\u7DE8\u96C6\u30FB\u30B3\u30F3\u30DC",
    summary: "\u9EC4\u8272\u3068\u9ED2\u306E\u30D1\u30E9\u30D1\u30E9\u6F2B\u753B\u3068\u925B\u7B46\u304B\u3089\u8A87\u5F35\u8868\u73FE\u306E\u5DE8\u5927\u8155\u3092\u5177\u73FE\u5316\u3002\u4E2D\u5272\u308A\u7701\u7565\u306E\u77AC\u9593\u63A5\u8FD1\u30FB\u30EB\u30FC\u30D7\u518D\u751F\u6B8B\u50CF\u30FB\u4F5C\u753B\u89E3\u653E\u3067\u30B3\u30F3\u30DC\u3092\u53E9\u304D\u8FBC\u3080\u3002",
    color: "#facc15",
    colorHex: 16436245,
    accentHex: 1579035,
    modelPath: "assets/models/weapon_flipbook.glb",
    soul: {
      id: "soul_013",
      code: "CLONE-013",
      name: "\u30B3\u30DE",
      personality: "\u4E01\u5BE7\u306A\u4F5C\u753B\u3068\u6C17\u6301\u3061\u3044\u3044\u52D5\u304D\u306B\u3053\u3060\u308F\u308B\u3001\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u5236\u4F5C\u304C\u5927\u597D\u304D\u306A\u8077\u4EBA\u6C17\u8CEA\u306E\u30AF\u30ED\u30FC\u30F3\u9B42",
      hobby: "\u539F\u753B\u30C1\u30A7\u30C3\u30AF\u3068\u30BF\u30A4\u30DF\u30F3\u30B0\u30B7\u30FC\u30C8\u4F5C\u6210",
      favorite: "\u6ED1\u3089\u304B\u306A\u4E2D\u5272\u308A\u3068\u6C7A\u307E\u3063\u305F\u30AD\u30E1\u30DD\u30FC\u30BA",
      dislike: "\u96D1\u306A\u4F5C\u753B\u5D29\u308C\u3068\u7D0D\u671F\u30AE\u30EA\u30AE\u30EA",
      catchphrase: "\u300C\u305D\u3053\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\uFF01\u300D",
      quotes: {
        start: ["\u300C\u3088\u3057\u3001\u7B2C1\u30AB\u30C3\u30C8\u304B\u3089\u4E01\u5BE7\u306B\u63CF\u304F\u3088\uFF01\u300D", "\u300C\u305D\u3053\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\uFF01\u300D"],
        skill: ["\u300C\u4E2D\u5272\u308A\u7701\u7565\uFF01\uFF1F \u307E\u3042\u30AB\u30C3\u30B3\u3044\u3044\u304B\u3089\u30E8\u30B7\uFF01\u300D", "\u300C\u30EB\u30FC\u30D7\u518D\u751F\u30BB\u30C3\u30C8\u5B8C\u4E86\uFF013\u56DE\u7E70\u308A\u8FD4\u3059\u3088\uFF01\u300D"],
        ult: ["\u300C\u4F5C\u753B\u679A\u6570\u30EA\u30DF\u30C3\u30BF\u30FC\u89E3\u9664\uFF01 \u795E\u4F5C\u753B\u30E2\u30FC\u30C9\u7A81\u5165\u3060\uFF01\u300D"],
        ko: ["\u300C\u5B8C\u74A7\u306A\u30D5\u30A3\u30CB\u30C3\u30B7\u30E5\u30AB\u30C3\u30C8\u3060\u3063\u305F\u306D\uFF01\u300D", "\u300C\u4ECA\u306E\u30A2\u30AF\u30B7\u30E7\u30F3\u3001\u539F\u753B\u96C6\u306B\u5165\u308C\u305F\u3044\uFF01\u300D"],
        defeated: ["\u300C\u3046\u308F\u3063\u3001\u4F5C\u753B\u5D29\u58CA\u3057\u305F\u2026\u20265\u79D2\u3067\u63CF\u304D\u76F4\u3059\u3088\uFF01\u300D", "\u300C\u6B21\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\u2026\u2026\u300D"],
        release: ["\u300C\u30A2\u30CB\u30E1\u306E\u4E16\u754C\u3078\u3088\u3046\u3053\u305D\uFF01 \u52B9\u679C\u97F3\u307E\u3067\u5B9F\u4F53\u5316\u3059\u308B\u3088\uFF01\u300D"],
        revert: ["\u300C\u3075\u3045\u3001\u3044\u3063\u305F\u3093\u901A\u5E38\u4F5C\u753B\u306B\u623B\u305D\u3046\u3002\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 5, control: 4 },
    combat: {
      preferredRange: 3.6,
      moveSpeedMult: 1.05,
      normalCooldown: 0.55,
      normalDamage: 14,
      normalImagination: 4,
      chargeTime: 0.54,
      chargeDamage: 25,
      chargeImagination: 14,
      skill1Name: "\u4E2D\u5272\u308A\u7701\u7565",
      skill1Desc: "\u79FB\u52D5\u9014\u4E2D\u306E\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u3092\u7701\u7565\u3057\u3066\u6307\u5B9A\u65B9\u5411\u3078\u6700\u59277m\u77AC\u9593\u63A5\u8FD1\u3057\u3001\u7D4C\u8DEF\u4E0A\u306E\u6575\u306B\u30C0\u30E1\u30FC\u30B8\uFF08\u58C1\u30FB\u5834\u5916\u885D\u7A81\u5224\u5B9A\u3042\u308A\uFF09\u3002CD12\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 12,
      skill1Imagination: 25,
      skill2Name: "\u30EB\u30FC\u30D7\u518D\u751F",
      skill2Desc: "\u76F4\u524D\u306E\u901A\u5E38\u653B\u6483\u3092\u8A18\u9332\u3057\u305F\u6B8B\u50CF\u3092\u751F\u6210\u3057\u3001\u305D\u306E\u653B\u6483\u30923\u56DE\u518D\u73FE\u3059\u308B\uFF08\u672C\u4EBA\u306E35%\u5A01\u529B\u30FB\u30B9\u30AD\u30EB/\u5FC5\u6BBA\u6280\u3084\u6B8B\u50CF\u306E\u9023\u9396\u751F\u6210\u4E0D\u53EF\uFF09\u3002CD18\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 18,
      skill2Imagination: 30,
      ultName: "\u4F5C\u753B\u89E3\u653E \u2014 ANIMATION OVERDRIVE",
      ultDesc: "20\u79D2\u9593\u3001\u4F5C\u753B\u304C\u8C6A\u83EF\u306B\u306A\u308A\u901A\u5E38\u653B\u6483\u7BC4\u56F2+20%\u30FB\u79FB\u52D5\u901F\u5EA6+15%\u30FB\u901A\u5E38\u653B\u6483\u30C0\u30E1\u30FC\u30B8+20%\u30FB\u624B\u63CF\u304D\u8FFD\u6483\u30A8\u30D5\u30A7\u30AF\u30C8\u8FFD\u52A0\u3002\u7D42\u4E86\u5F8CCD35\u79D2\u3002",
      ultCooldown: 35
    }
  },
  headphones: {
    id: "headphones",
    name: "\u30D8\u30C3\u30C9\u30DB\u30F3",
    enName: "HEADPHONES",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u30EA\u30BA\u30E0\u30FB\u7BC4\u56F2\u653B\u6483",
    summary: "\u7D2B\u30FB\u6C34\u8272\u30FB\u9ED2\u306E\u5927\u578B\u30D8\u30C3\u30C9\u30DB\u30F3\u304B\u3089\u97F3\u7B26\u5F3E\u3068\u4F4E\u97F3\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002\u30EA\u30BA\u30E0\u5224\u5B9A\u300CJUST BEAT\u300D\u3068BPM\u5207\u66FF\u3001\u30B5\u30D3\u7A81\u5165\u306E\u9023\u7D9A\u885D\u6483\u6CE2\u3067\u6226\u5834\u3092\u30E9\u30A4\u30D6\u4F1A\u5834\u3078\u5909\u3048\u308B\u3002",
    color: "#a855f7",
    colorHex: 11032055,
    accentHex: 2282478,
    modelPath: "assets/models/weapon_headphones.glb",
    soul: {
      id: "soul_014",
      code: "CLONE-014",
      name: "\u30D3\u30FC\u30C8",
      personality: "\u30EA\u30BA\u30E0\u611F\u306B\u53B3\u3057\u304F\u3082\u97F3\u697D\u3078\u306E\u611B\u304C\u6DF1\u3044\u3001\u5143\u4F5C\u66F2\u5BB6\u306E\u30AF\u30ED\u30FC\u30F3\u9B42",
      hobby: "\u30C8\u30E9\u30C3\u30AF\u30E1\u30A4\u30AF\u3068\u30A4\u30B3\u30E9\u30A4\u30B6\u30FC\u8ABF\u6574",
      favorite: "\u5B8C\u74A7\u306A\u30B8\u30E3\u30B9\u30C8\u30D3\u30FC\u30C8\u3068\u91CD\u4F4E\u97F3",
      dislike: "\u30C6\u30F3\u30DD\u306E\u30BA\u30EC\u3068\u97F3\u5272\u308C",
      catchphrase: "\u300C\u305D\u3053\u3001\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\uFF01\u300D",
      quotes: {
        start: ["\u300C\u30C1\u30E5\u30FC\u30CB\u30F3\u30B0\u5B8C\u4E86\uFF01 \u62CD\u306B\u5408\u308F\u305B\u3066\u3044\u304F\u3088\uFF01\u300D", "\u300C\u305D\u3053\u3001\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\uFF01\u300D"],
        skill: ["\u300CBASS BOOST\uFF01 \u4F4E\u97F3\u3067\u5439\u304D\u98DB\u3070\u305B\uFF01\u300D", "\u300CBPM\u30C1\u30A7\u30F3\u30B8\uFF01 \u30C6\u30F3\u30DD\u3092\u5207\u308A\u66FF\u3048\u308B\u3088\uFF01\u300D"],
        ult: ["\u300C\u30B5\u30D3\u7A81\u5165 \u2014 CLIMAX\uFF01 \u5168\u54E1\u30CE\u3063\u3066\u304D\u306A\uFF01\u300D"],
        ko: ["\u300C\u5B8C\u74A7\u306A\u30D3\u30FC\u30C8\u30E1\u30A4\u30AF\u3060\u3063\u305F\u306D\uFF01\u300D", "\u300C\u30A2\u30F3\u30B3\u30FC\u30EB\u306F5\u79D2\u5F8C\u3060\u3088\u266A\u300D"],
        defeated: ["\u300C\u3046\u3045\u3001\u30EA\u30BA\u30E0\u304C\u5D29\u308C\u305F\u2026\u2026\u7ACB\u3066\u76F4\u3059\u3088\uFF01\u300D", "\u300C\u305D\u3053\u3001\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\u2026\u2026\u3063\u3066\u81EA\u5206\u304B\uFF01\u300D"],
        release: ["\u300CLIVE STAGE\u5C55\u958B\uFF01 \u7167\u660E\u3082\u30B9\u30D4\u30FC\u30AB\u30FC\u3082\u5168\u958B\u3060\u3088\uFF01\u300D"],
        revert: ["\u300C\u30E9\u30A4\u30D6\u7D42\u4E86\u3002\u30AF\u30FC\u30EB\u30C0\u30A6\u30F3\u3057\u3088\u3046\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 4, mobility: 3, control: 4 },
    combat: {
      preferredRange: 9.8,
      moveSpeedMult: 1.02,
      normalCooldown: 0.85,
      normalDamage: 16,
      normalImagination: 5,
      chargeTime: 0.62,
      chargeDamage: 24,
      chargeImagination: 15,
      skill1Name: "BASS BOOST",
      skill1Desc: "\u524D\u65B9\u306B\u4F4E\u97F3\u306E\u6247\u5F62\u885D\u6483\u6CE2\u3092\u653E\u3061\u30C0\u30E1\u30FC\u30B8\uFF06\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3002\u4E00\u90E8\u306E\u5C0F\u578B\u6295\u5C04\u7269\u3092\u7834\u58CA\u3067\u304D\u308B\u3002CD12\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 12,
      skill1Imagination: 25,
      skill2Name: "BPM CHANGE",
      skill2Desc: "8\u79D2\u9593\u3001\u81EA\u5206\u5C02\u7528\u306E\u30C6\u30F3\u30DD\u3092\u5207\u66FF\uFF0890BPM:\u88AB\u30C0\u30E1-10% / 120BPM:\u6A19\u6E96 / 180BPM:\u79FB\u52D5+15%\u30FB\u653B\u6483\u901F\u5EA6+20%\uFF09\u3002\u7D42\u4E86\u5F8CCD15\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill2Cooldown: 15,
      skill2Imagination: 20,
      ultName: "\u30B5\u30D3\u7A81\u5165 \u2014 CLIMAX",
      ultDesc: "15\u79D2\u9593\u3001\u30EA\u30BA\u30E0\u306B\u5408\u308F\u305B\u3066\u5468\u56F2\u3078\u4E88\u5146\u4ED8\u304D\u306E\u97F3\u697D\u885D\u6483\u6CE2\u3092\u9023\u7D9A\u767A\u751F\uFF08\u540C\u4E00\u6575\u3078\u306E\u591A\u91CD\u30D2\u30C3\u30C8\u5236\u9650\u3042\u308A\uFF09\u3002\u7D42\u4E86\u5F8CCD35\u79D2\u3002",
      ultCooldown: 35
    }
  },
  blocks: {
    id: "blocks",
    name: "\u30D6\u30ED\u30C3\u30AF\u73A9\u5177",
    enName: "TOY BLOCKS",
    role: "\u8FD1\u63A5\u30FB\u5EFA\u7BC9\u30FB\u9632\u5FA1",
    summary: "\u30AA\u30EC\u30F3\u30B8\u3068\u9EC4\u8272\u306E\u30D6\u30ED\u30C3\u30AF\u73A9\u5177\u304B\u3089\u5DE8\u5927\u30CF\u30F3\u30DE\u30FC\u3068\u5EFA\u7BC9\u7269\u3092\u5177\u73FE\u5316\u3002\u30D6\u30ED\u30C3\u30AF\u8A2D\u7F6E\u30FB\u7832\u53F0/\u30B8\u30E3\u30F3\u30D7\u53F0/\u9632\u5FA1\u30B7\u30A7\u30EB\u30BF\u30FC\u7D44\u307F\u7ACB\u3066\u30FB\u5DE8\u5927\u30ED\u30DC\u64CD\u7E26\u3067\u6226\u7DDA\u3092\u7BC9\u304F\u3002",
    color: "#f97316",
    colorHex: 16347926,
    accentHex: 16436245,
    modelPath: "assets/models/weapon_blocks.glb",
    soul: {
      id: "soul_015",
      code: "CLONE-015",
      name: "\u30BF\u30C6\u30EB",
      personality: "\u69CB\u9020\u8A08\u7B97\u3068\u8010\u9707\u57FA\u6E96\u306B\u3046\u308B\u3055\u3044\u304C\u3001\u5C11\u5E74\u306E\u5947\u629C\u306A\u767A\u60F3\u3082\u5B9F\u306F\u697D\u3057\u307F\u306B\u3057\u3066\u3044\u308B\u5143\u5EFA\u7BC9\u58EB\u306E\u30AF\u30ED\u30FC\u30F3\u9B42",
      hobby: "\u8010\u9707\u69CB\u9020\u306E\u691C\u8A3C\u3068\u8A2D\u8A08\u56F3\u3065\u304F\u308A",
      favorite: "\u9811\u4E08\u306A\u57FA\u790E\u5DE5\u4E8B\u3068\u7F8E\u3057\u3044\u30C8\u30E9\u30B9\u69CB\u9020",
      dislike: "\u624B\u629C\u304D\u5DE5\u4E8B\u3068\u8010\u9707\u6027\u30BC\u30ED\u306E\u5947\u629C\u5EFA\u7BC9",
      catchphrase: "\u300C\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\uFF01\u300D",
      quotes: {
        start: ["\u300C\u5B89\u5168\u7B2C\u4E00\uFF01 \u307E\u305A\u306F\u57FA\u790E\u3092\u56FA\u3081\u308B\u305E\uFF01\u300D", "\u300C\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\uFF01\u300D"],
        skill: ["\u300C\u30D6\u30ED\u30C3\u30AF\u8A2D\u7F6E\u5B8C\u4E86\uFF01 \u69CB\u9020\u5F37\u5EA6\u30E8\u30B7\uFF01\u300D", "\u300C\u7D44\u307F\u7ACB\u3066\u958B\u59CB\uFF01 \u8A2D\u8A08\u56F3\u901A\u308A\u306B\u7D44\u3081\u3088\uFF01\u300D"],
        ult: ["\u300C\u5DE8\u5927\u5EFA\u7BC9 \u2014 BLOCK TITAN\u3001\u8D77\u52D5\uFF01 \u8010\u9707\u69CB\u9020\u30D5\u30EB\u7A3C\u50CD\u3060\uFF01\u300D"],
        ko: ["\u300C\u5B8C\u74A7\u306A\u69CB\u9020\u52DD\u5229\u3060\uFF01\u300D", "\u300C\u57FA\u790E\u306E\u5DEE\u304C\u51FA\u305F\u306A\uFF01\u300D"],
        defeated: ["\u300C\u304F\u3063\u3001\u69CB\u9020\u304C\u5D29\u308C\u305F\u304B\u2026\u20265\u79D2\u3067\u518D\u5EFA\u3059\u308B\u305E\uFF01\u300D", "\u300C\u307B\u3089\u8A00\u3063\u305F\u308D\u3001\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\uFF01\u300D"],
        release: ["\u300C\u30AF\u30EA\u30A8\u30A4\u30C6\u30A3\u30D6\u30E2\u30FC\u30C9\u8D77\u52D5\uFF01 \u6700\u592712\u500B\u307E\u3067\u5EFA\u7BC9\u53EF\u80FD\u3060\uFF01\u300D"],
        revert: ["\u300C\u901A\u5E38\u5EFA\u7BC9\u30E2\u30FC\u30C9\u3078\u623B\u3059\u3002\u4F59\u5270\u30D6\u30ED\u30C3\u30AF\u306F\u64A4\u53BB\u3060\u3002\u300D"]
      }
    },
    stats: { range: 2, power: 5, mobility: 2, control: 5 },
    combat: {
      preferredRange: 4,
      moveSpeedMult: 0.96,
      normalCooldown: 0.95,
      normalDamage: 24,
      normalImagination: 5,
      chargeTime: 0.72,
      chargeDamage: 36,
      chargeImagination: 16,
      skill1Name: "\u30D6\u30ED\u30C3\u30AF\u8A2D\u7F6E",
      skill1Desc: "\u6307\u5B9A\u4F4D\u7F6E\u306B\u6700\u59273\u500B\u306E\u30D6\u30ED\u30C3\u30AF\u3092\u8A2D\u7F6E\uFF08\u901A\u5E38\u6700\u59276\u500B\u30FB\u72EC\u7ACBHP\u30FB\u6575\u79FB\u52D5\u3068\u5F3E\u3092\u59A8\u5BB3\uFF09\u3002CD10\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill1Cooldown: 10,
      skill1Imagination: 20,
      skill2Name: "\u7D44\u307F\u7ACB\u3066",
      skill2Desc: "\u8A2D\u7F6E\u6E08\u307F\u30D6\u30ED\u30C3\u30AF\u3092\u6D88\u8CBB\u3057\u3066\u7832\u53F0(3\u500B)\uFF0F\u30B8\u30E3\u30F3\u30D7\u53F0(2\u500B)\uFF0F\u9632\u5FA1\u30B7\u30A7\u30EB\u30BF\u30FC(3\u500B)\u3092\u5EFA\u7BC9\u3002\u30E1\u30CB\u30E5\u30FC\u3092\u958B\u304F\u3060\u3051\u3067\u306F\u767A\u52D5\u3057\u306A\u3044\u3002CD15\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill2Cooldown: 15,
      skill2Imagination: 25,
      ultName: "\u5DE8\u5927\u5EFA\u7BC9 \u2014 BLOCK TITAN",
      ultDesc: "20\u79D2\u9593\u3001\u72EC\u7ACB\u8010\u4E45\u529B\u3092\u6301\u3064\u5DE8\u5927\u30D6\u30ED\u30C3\u30AF\u30ED\u30DC\u3092\u64CD\u7E26\uFF01\u5DE8\u5927\u62F3\u30FB\u5730\u9762\u885D\u6483\u6CE2\u30FB\u30D6\u30ED\u30C3\u30AF\u76FE\u304C\u4F7F\u7528\u53EF\u80FD\uFF08\u5909\u8EAB\u3067\u672C\u4F53HP\u56DE\u5FA9\u306A\u3057\uFF09\u3002\u7D42\u4E86\u5F8CCD40\u79D2\u3002",
      ultCooldown: 40
    }
  },
  bowling: {
    id: "bowling",
    name: "\u30DC\u30A6\u30EA\u30F3\u30B0\u7403",
    enName: "BOWLING BALL",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u91CD\u91CF\u7D1A\u30FB\u53CD\u5C04\u653B\u6483",
    summary: "\u8D64\u3068\u9ED2\u306E\u91CD\u91CF\u30DC\u30A6\u30EA\u30F3\u30B0\u7403\u3092\u8EE2\u304C\u3057\u3001\u6700\u59273\u4F53\u8CAB\u901A\u30FB\u30AB\u30FC\u30D6\u8ECC\u9053\u30FB10\u672C\u30D4\u30F3\u306E\u9023\u9396\u653B\u6483\u30FB\u30D0\u30F3\u30D1\u30FC\u53CD\u5C04\u3067\u30B9\u30B3\u30A2300\u70B9\u3092\u72D9\u3046\u3002",
    color: "#ef4444",
    colorHex: 15680580,
    accentHex: 16347926,
    modelPath: "assets/models/weapon_bowling.glb",
    soul: {
      id: "soul_016",
      code: "CLONE-016",
      name: "\u30D7\u30ED\u9B42",
      personality: "\u56DE\u8EE2\u30FB\u8ECC\u9053\u30FB\u30D5\u30A9\u30FC\u30E0\u3092\u4F55\u3088\u308A\u91CD\u8996\u3059\u308B\u30D7\u30ED\u30DC\u30A6\u30E9\u30FC\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u3002\u529B\u4EFB\u305B\u306A\u5C11\u5E74\u3092\u6307\u5C0E\u3057\u3064\u3064\u30B9\u30C8\u30E9\u30A4\u30AF\u6642\u306F\u4E00\u7DD2\u306B\u559C\u3076",
      hobby: "\u30EC\u30FC\u30F3\u30B3\u30F3\u30C7\u30A3\u30B7\u30E7\u30F3\u5206\u6790\u3068\u56DE\u8EE2\u8EF8\u7814\u7A76",
      favorite: "\u5B8C\u74A7\u306A\u30DD\u30B1\u30C3\u30C8\u30D2\u30C3\u30C8\u3068\u30BF\u30FC\u30AD\u30FC",
      dislike: "\u529B\u4EFB\u305B\u306E\u30AC\u30BF\u30FC\u6295\u7403",
      catchphrase: "\u300C\u30DC\u30A6\u30EA\u30F3\u30B0\u306F\u529B\u3058\u3083\u306A\u3044\uFF01 \u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3060\uFF01\u300D",
      quotes: {
        start: ["\u300C\u30D5\u30A9\u30FC\u30E0\u3092\u610F\u8B58\u3057\u308D\u3088\u300D", "\u300C\u30DC\u30A6\u30EA\u30F3\u30B0\u306F\u529B\u3058\u3083\u306A\u3044\uFF01 \u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3060\uFF01\u300D"],
        skill: ["\u300C\u529B\u3058\u3083\u306A\u3044\uFF01 \u56DE\u8EE2\u3060\uFF01\u300D", "\u300C\u3061\u3083\u3093\u3068\u72D9\u3048\uFF01\u300D"],
        ult: ["\u300C\u6700\u5F8C\u307E\u3067\u96C6\u4E2D\u3057\u308D\uFF01\u300D"],
        ko: ["\u300C\u4ECA\u306E\u306F\u5B8C\u74A7\u3060\uFF01\u300D", "\u300C\u4ED8\u304D\u5408\u3063\u3066\u3084\u308B\u3088\u300D"],
        defeated: ["\u300C\u7DF4\u7FD2\u4E0D\u8DB3\u3060\u306A\u300D"],
        release: ["\u300C\u7406\u60F3\u306E\u30EC\u30FC\u30F3\u3060\u3002\u30D0\u30F3\u30D1\u30FC\u53CD\u5C04\u3092\u6D3B\u304B\u305B\uFF01\u300D"],
        revert: ["\u300C\u30DE\u30A4\u30EC\u30FC\u30F3\u7D42\u4E86\u3002\u57FA\u672C\u30D5\u30A9\u30FC\u30E0\u306B\u623B\u308B\u305E\u3002\u300D"]
      }
    },
    stats: { range: 4, power: 5, mobility: 2, control: 5 },
    combat: {
      preferredRange: 9.2,
      moveSpeedMult: 0.96,
      normalCooldown: 1.2,
      normalDamage: 24,
      normalImagination: 5,
      chargeTime: 0.72,
      chargeDamage: 32,
      chargeImagination: 15,
      skill1Name: "\u30AB\u30FC\u30D6\u30B7\u30E7\u30C3\u30C8",
      skill1Desc: "\u30DC\u30FC\u30EB\u306B\u5F37\u3044\u56DE\u8EE2\u3092\u304B\u3051\u3066\u66F2\u7DDA\u8ECC\u9053\u3067\u6295\u7403\uFF08\u30DB\u30A4\u30FC\u30EB/Z\u30FBC/\u30C9\u30E9\u30C3\u30B0\u3067\u5DE6\u53F3\u30AB\u30FC\u30D6\u8ABF\u6574\uFF09\u3002\u969C\u5BB3\u7269\u306E\u88CF\u306E\u6575\u3082\u653B\u6483\uFF06\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3002CD12\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill1Cooldown: 12,
      skill1Imagination: 25,
      skill2Name: "\u30D4\u30F3\u30BB\u30C3\u30C6\u30A3\u30F3\u30B0",
      skill2Desc: "\u6307\u5B9A\u4F4D\u7F6E\u306B10\u672C\u306E\u5DE8\u5927\u30D4\u30F3\u3092\u4E09\u89D2\u5F62\u306B\u8A2D\u7F6E\uFF08\u6700\u592715\u79D2\u30FB\u540C\u66421\u30BB\u30C3\u30C8\uFF09\u3002\u81EA\u5206\u306E\u7403\u304C\u5F53\u305F\u308B\u3068\u9023\u9396\u98DB\u6563\u653B\u6483\uFF0110\u672C\u5168\u5012\u3057\u3067STRIKE/SPARE\u3002CD20\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 20,
      skill2Imagination: 30,
      ultName: "\u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\u30B2\u30FC\u30E0 \u2014 PERFECT GAME 300",
      ultDesc: "15\u79D2\u9593\u3001\u5DE8\u5927\u30DC\u30A6\u30EA\u30F3\u30B0\u5834\u3092\u5177\u73FE\u5316\u3057\u4E88\u5146\u4ED8\u304D\u30EC\u30FC\u30F3\u304B\u3089\u5408\u8A0812\u56DE\u306E\u5DE8\u5927\u30DC\u30A6\u30EA\u30F3\u30B0\u7403\u3092\u9023\u7D9A\u767A\u5C04\uFF01\u6700\u7D42\u6295\u7403\u3067PERFECT GAME\u6F14\u51FA\u3002\u7D42\u4E86\u5F8CCD45\u79D2\u3002",
      ultCooldown: 45
    }
  },
  pocketwatch: {
    id: "pocketwatch",
    name: "\u61D0\u4E2D\u6642\u8A08",
    enName: "POCKET WATCH",
    role: "\u8FD1\u63A5\u30FB\u6642\u9593\u64CD\u4F5C",
    summary: "\u91D1\u8272\u306E\u61D0\u4E2D\u6642\u8A08\u304B\u3089\u6642\u91DD\u30FB\u5206\u91DD\u30FB\u79D2\u91DD\u306E\u7A7A\u60F3\u5263\u3092\u5177\u73FE\u5316\u3002\u5C40\u6240\u6642\u9593\u505C\u6B62\u30FB3\u79D2\u524D\u5DFB\u304D\u623B\u3057\u30FB\u56DE\u8EE2\u3059\u308B\u5DE8\u5927\u6642\u8A08\u76E4\u3067\u6226\u5834\u306E\u6642\u9593\u3092\u652F\u914D\u3059\u308B\u3002",
    color: "#eab308",
    colorHex: 15381256,
    accentHex: 1332013,
    modelPath: "assets/models/weapon_pocketwatch.glb",
    soul: {
      id: "soul_017",
      code: "CLONE-017",
      name: "\u30AF\u30ED\u30CE\u8077\u4EBA",
      personality: "\u6642\u9593\u306B\u53B3\u683C\u3067\u6642\u8A08\u306E\u7CBE\u5BC6\u306A\u69CB\u9020\u3092\u611B\u3059\u308B\u6642\u8A08\u8077\u4EBA\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u3002\u9045\u523B\u9B54\u306E\u5C11\u5E74\u3092\u6CE8\u610F\u3057\u306A\u304C\u3089\u3082\u7CBE\u5BC6\u306A\u6642\u9593\u64CD\u4F5C\u3092\u652F\u3048\u308B",
      hobby: "\u6A5F\u68B0\u5F0F\u30E0\u30FC\u30D6\u30E1\u30F3\u30C8\u306E\u5206\u89E3\u3068\u8ABF\u5F8B",
      favorite: "\u8AA4\u5DEE\u30BC\u30ED\u306E\u79D2\u91DD\u3068\u7F8E\u3057\u3044\u6B6F\u8ECA",
      dislike: "\u9045\u523B\u3068\u6642\u9593\u306E\u7121\u99C4\u9063\u3044",
      catchphrase: "\u300C\u6642\u9593\u306F\u6709\u9650\u306A\u3093\u3060\u304B\u3089\u306A\uFF01\u300D",
      quotes: {
        start: ["\u300C\u65E2\u306B\u9045\u523B\u3057\u3066\u3044\u308B\uFF01\u300D", "\u300C\u6642\u9593\u306F\u6709\u9650\u306A\u3093\u3060\u304B\u3089\u306A\uFF01\u300D"],
        skill: ["\u300C2\u79D2\u3060\u3051\u3060\u305E\uFF01\u300D", "\u300C\u53CD\u7701\u3082\u5FD8\u308C\u308B\u306A\uFF01\u300D"],
        ult: ["\u300C\u6642\u8A08\u306E\u529B\u3092\u898B\u305B\u3066\u3084\u308D\u3046\uFF01\u300D"],
        ko: ["\u300C\u4E88\u5B9A\u3092\u78BA\u8A8D\u3057\u308D\uFF01\u300D"],
        defeated: ["\u300C\u7121\u99C4\u306A\u52D5\u304D\u304C\u591A\u3044\u304B\u3089\u3060\uFF01 5\u79D2\u3067\u623B\u308C\uFF01\u300D"],
        release: ["\u300C\u6642\u9593\u306F\u6709\u9650\u306A\u3093\u3060\u304B\u3089\u306A\uFF01\u300D"],
        revert: ["\u300C\u6642\u306E\u652F\u914D\u3092\u89E3\u9664\u3059\u308B\u3002\u300D"]
      }
    },
    stats: { range: 2, power: 4, mobility: 4, control: 5 },
    combat: {
      preferredRange: 3.8,
      moveSpeedMult: 1.04,
      normalCooldown: 0.95,
      normalDamage: 24,
      normalImagination: 3,
      chargeTime: 0.56,
      chargeDamage: 30,
      chargeImagination: 13,
      skill1Name: "\u6642\u9593\u505C\u6B62",
      skill1Desc: "\u6307\u5B9A\u4F4D\u7F6E\u306B\u534A\u5F843.5m\u306E\u6642\u8A08\u76E4\u3092\u751F\u6210\uFF08\u4E88\u51460.5\u79D2\uFF09\u3057\u6575\u3068\u6575\u6295\u5C04\u7269\u30922\u79D2\u9593\u505C\u6B62\uFF08\u88AB\u30C0\u30E150%\u30FB\u7D42\u4E86\u5F8C4\u79D2\u8010\u6027\uFF09\u3002\u8A66\u5408\u6642\u9593\u306F\u6B62\u3081\u306A\u3044\u3002CD25\u79D2\u30FB\u7A7A\u60F335\u3002",
      skill1Cooldown: 25,
      skill1Imagination: 35,
      skill2Name: "\u5DFB\u304D\u623B\u3057",
      skill2Desc: "\u81EA\u5206\u306E\u4F4D\u7F6E\u30923\u79D2\u524D\u306B\u623B\u3057\u3001\u76F4\u8FD13\u79D2\u3067\u5931\u3063\u305FHP\u306E50%\u3092\u56DE\u5FA9\uFF06\u72B6\u614B\u7570\u5E38\u3092\u89E3\u9664\uFF08CD\u30FB\u7A7A\u60F3\u529B\u30FB\u5FC5\u6BBA\u30B2\u30FC\u30B8\u7B49\u306F\u4E0D\u5909\u30FBKO\u5F8C\u4E0D\u53EF\uFF09\u3002CD20\u79D2\u30FB\u7A7A\u60F330\u3002",
      skill2Cooldown: 20,
      skill2Imagination: 30,
      ultName: "\u6642\u9593\u5D29\u58CA \u2014 CLOCK BREAK",
      ultDesc: "12\u79D2\u9593\u3001\u534A\u5F846m\u306E\u5DE8\u5927\u6642\u8A08\u76E4\u3092\u5177\u73FE\u5316\uFF01\u56DE\u8EE2\u3059\u308B\u6642\u91DD(\u9AD8\u5A01\u529B)\u30FB\u5206\u91DD(\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF)\u30FB\u79D2\u91DD(\u9AD8\u901F\u9023\u6483)\u304C\u305D\u308C\u305E\u308C\u72EC\u7ACB\u5224\u5B9A\u3067\u6575\u3092\u8599\u304E\u6255\u3046\u3002\u7D42\u4E86\u5F8CCD40\u79D2\u3002",
      ultCooldown: 40
    }
  }
};

// src/data/characters.ts
var CHARACTER_LIST = ["rei", "shigure", "signal", "iroha", "rail", "unknown", "null", "mirror", "click", "programmer", "editor", "cattia", "animation", "musician", "construction", "bowler", "chronos"];
var WEAPON_TO_CHARACTER = {
  phone: "rei",
  umbrella: "shigure",
  stopsign: "signal",
  paintbrush: "iroha",
  railway: "rail",
  enigma: "unknown",
  eraser: "null",
  handmirror: "mirror",
  mouse: "click",
  laptop: "programmer",
  glasses: "editor",
  catheadband: "cattia",
  flipbook: "animation",
  headphones: "musician",
  blocks: "construction",
  bowling: "bowler",
  pocketwatch: "chronos"
};
var CHARACTERS = {
  rei: {
    id: "rei",
    name: "REI",
    jpName: "\u30EC\u30A4",
    codename: "DREAMER-01",
    role: "\u591A\u6A5F\u80FD\u30FB\u4E2D\u8DDD\u96E2\u30A2\u30BF\u30C3\u30AB\u30FC",
    summary: "\u30AF\u30FC\u30EB\u3067\u5408\u7406\u7684\u306A\u90FD\u5E02\u306E\u30B2\u30FC\u30DE\u30FC\u3002\u30C7\u30B8\u30BF\u30EB\u5F3E\u30FB\u5149\u5263\u30FB\u30A2\u30A4\u30C6\u30E0\u53EC\u559A\u3092\u5207\u308A\u66FF\u3048\u3001\u9699\u306E\u306A\u3044\u4E2D\u8DDD\u96E2\u6226\u3092\u7D44\u307F\u7ACB\u3066\u308B\u3002",
    personality: "\u51B7\u9759\u6C88\u7740\u3067\u52B9\u7387\u4E3B\u7FA9\u3002\u7121\u99C4\u306A\u52D5\u304D\u3092\u5ACC\u3046\u304C\u3001\u71B1\u3044\u8AAD\u307F\u5408\u3044\u3067\u306F\u5185\u5FC3\u697D\u3057\u3093\u3067\u3044\u308B\u3002",
    affinityNote: "\u30B2\u30FC\u30E0\u597D\u304D\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30D4\u30B3\u300D\u3068\u306F\u30D7\u30EC\u30A4\u30B9\u30BF\u30A4\u30EB\u306E\u6CE2\u9577\u304C\u629C\u7FA4\u3002\u30AF\u30FC\u30EB\u306AREI\u3068\u30CF\u30A4\u30C6\u30F3\u30B7\u30E7\u30F3\u306A\u30D4\u30B3\u306E\u6E29\u5EA6\u5DEE\u304C\u540D\u30B3\u30F3\u30D3\u3002",
    color: "#38bdf8",
    colorHex: 3718648,
    accentHex: 959977,
    weapons: ["phone"],
    passive: {
      name: "\u30B3\u30F3\u30DC\u30AF\u30ED\u30C3\u30AF",
      shortTag: "\u52A0\u901F",
      desc: "\u30B9\u30AD\u30EB\u547D\u4E2D\u307E\u305F\u306F\u6575KO\u6642\u3001\u7A7A\u60F3\u529B\u309212\u56DE\u5FA9\u30573\u79D2\u9593\u79FB\u52D5\u901F\u5EA6\u304C\u4E0A\u6607\u3059\u308B\u3002"
    },
    normalDesc: "\u30C7\u30B8\u30BF\u30EB\u5F3E\u3092\u767A\u5C04\u3002\u7A7A\u60F3\u89E3\u653E\u6642\u306F3WAY\u30C7\u30B8\u30BF\u30EB\u30D0\u30FC\u30B9\u30C8\u3078\u5F37\u5316\u3002",
    chargeDesc: "\u8CAB\u901A\u3059\u308B3WAY\u5F37\u5316\u30C7\u30B8\u30BF\u30EB\u5F3E\uFF08\u89E3\u653E\u6642\u306F5WAY\uFF09\u3092\u653E\u3064\u3002",
    releaseDesc: "\u30DB\u30ED\u30B0\u30E9\u30E0\u6B66\u88C5\u3092\u5C55\u958B\u3057\u3001\u901A\u5E38\u5F3E3WAY\u5316\u30FB\u5149\u5263\u306B\u65AC\u6483\u6CE2\u8FFD\u52A0\u30FB\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B92\u500B\u53EC\u559A\u3002",
    appearance: {
      coatColor: 1450040,
      accentColor: 3718648,
      secondaryColor: 988970,
      hairColor: 1976635,
      scaleX: 1,
      scaleY: 1,
      scaleZ: 1,
      outfitStyle: "tech_hoodie"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u6700\u5C0F\u624B\u6570\u3067\u7D42\u308F\u3089\u305B\u308B\u3002\u6E96\u5099\u306F\u3044\u3044\u304B\u3001\u30D4\u30B3\u3002\u300D",
          soulLine: "\u300C\u304A\u3063\u3001RTA\u30C1\u30E3\u30FC\u30C8\u3067\u884C\u304F\u611F\u3058\uFF1F\u30CE\u30C3\u3066\u304D\u305F\u305C\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u76F8\u624B\u306E\u52D5\u304D\u306F\u30D1\u30BF\u30FC\u30F3\u5316\u3067\u304D\u308B\u3002\u7126\u308B\u306A\u3002\u300D",
          soulLine: "\u300C\u4E86\u89E3\u3063\uFF01\u3067\u3082\u96A0\u3057\u30A2\u30A4\u30C6\u30E0\u898B\u3064\u3051\u305F\u3089\u5BC4\u308A\u9053\u3055\u305B\u3066\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30B9\u30DE\u30DB\u306E\u5145\u96FB\u306F\u6E80\u30BF\u30F3\u3002\u7A7A\u60F3\u30EA\u30F3\u30AF\u3082\u5B89\u5B9A\u3057\u3066\u308B\u3002\u300D",
          soulLine: "\u300C\u3088\u3057\u3063\u3001\u3053\u306E\u8857\u30B9\u30C6\u30FC\u30B8\u3001\u4FFA\u305F\u3061\u3067\u30CF\u30A4\u30B9\u30B3\u30A2\u66F4\u65B0\u3060\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u6226\u95D8\u30ED\u30B0\u958B\u59CB\u3002\u6700\u77ED\u30EB\u30FC\u30C8\u3067\u5236\u5727\u3059\u308B\u3002\u300D",
          soulLine: "\u300C\u30ED\u30FC\u30C9\u5B8C\u4E86\uFF01\u30B3\u30F3\u30DC\u7E4B\u3044\u3067\u3044\u3053\u3046\u305C\u3001REI\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u5468\u56F2\u306E\u5730\u5F62\u78BA\u8A8D\u3088\u3057\u3002\u884C\u304F\u305E\u3002\u300D",
          soulLine: "\u300C\u958B\u5E55\u30C0\u30C3\u30B7\u30E5\u6C7A\u3081\u308B\u305C\uFF01\u4FFA\u306E\u64CD\u4F5C\u611F\u3001\u6700\u9AD8\u3060\u308D\uFF1F\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u8A08\u7B97\u901A\u308A\u3002\u3053\u3053\u3067\u5207\u308B\u3002\u300D",
          soulLine: "\u300C\u30B2\u30FC\u30E0\u30D6\u30EC\u30FC\u30C9\u53EC\u559A\uFF01\u30D2\u30C3\u30C8\u78BA\u8A8D\u30E8\u30B7\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30EA\u30BD\u30FC\u30B9\u6295\u4E0B\u3002\u62FE\u3048\u308B\u3046\u3061\u306B\u62FE\u3048\u3002\u300D",
          soulLine: "\u300C\u30A2\u30A4\u30C6\u30E0\u30DC\u30C3\u30AF\u30B9\u51FA\u73FE\uFF01\u5F53\u305F\u308A\u3092\u5F15\u3051\u3088\u301C\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u30EA\u30DF\u30C3\u30BF\u30FC\u89E3\u9664\u3002\u7A7A\u60F3\u89E3\u653E\u3001\u8D77\u52D5\u3002\u300D",
          soulLine: "\u300C\u30AA\u30FC\u30D0\u30FC\u30AF\u30ED\u30C3\u30AF\u5168\u958B\uFF013WAY\u5F3E\u5E55\u3076\u3063\u653E\u3059\u305C\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u7A7A\u9593\u3092\u4E0A\u66F8\u304D\u3059\u308B\u2014\u2014GAME WORLD\u3002\u300D",
          soulLine: "\u300C\u30EB\u30FC\u30EB\u306F\u4FFA\u305F\u3061\u304C\u6C7A\u3081\u308B\uFF01\u30DC\u30FC\u30CA\u30B9\u30B9\u30C6\u30FC\u30B8\u958B\u59CB\u3060\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u30BF\u30FC\u30B2\u30C3\u30C8\u6483\u7834\u3002\u6B21\u3078\u79FB\u308B\u3002\u300D",
          soulLine: "\u300C\u30CA\u30A4\u30B9KO\uFF01\u30B3\u30F3\u30DC\u30AF\u30ED\u30C3\u30AF\u52A0\u901F\u4E2D\u3060\u305C\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u2026\u2026\u8AAD\u307F\u3092\u5916\u3057\u305F\u304B\u3002\u4FEE\u6B63\u3059\u308B\u3002\u300D",
          soulLine: "\u300C\u3069\u3093\u307E\u3044REI\uFF015\u79D2\u5F8C\u306B\u30B3\u30F3\u30C6\u30A3\u30CB\u30E5\u30FC\u3060\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u518D\u8D77\u52D5\u5B8C\u4E86\u3002\u6575\u306E\u7656\u306F\u628A\u63E1\u3057\u305F\u3002\u300D",
          soulLine: "\u300C\u30EA\u30D9\u30F3\u30B8\u30DE\u30C3\u30C1\u958B\u59CB\uFF01\u6B21\u306F\u30CE\u30FC\u30DF\u30B9\u3067\u884C\u304F\u305C\uFF01\u300D"
        }
      ]
    }
  },
  shigure: {
    id: "shigure",
    name: "SHIGURE",
    jpName: "\u30B7\u30B0\u30EC",
    codename: "DREAMER-02",
    role: "\u9632\u5FA1\u30FB\u30AB\u30A6\u30F3\u30BF\u30FC\u30D5\u30A1\u30A4\u30BF\u30FC",
    summary: "\u843D\u3061\u7740\u3044\u305F\u96E8\u597D\u304D\u306E\u5B88\u8B77\u8005\u3002\u5098\u306E\u53CD\u5C04\u9632\u5FA1\u3068\u6C34\u6D41\u7A81\u9032\u3067\u6575\u306E\u653B\u52E2\u3092\u53D7\u3051\u6D41\u3057\u3001\u7684\u78BA\u306A\u53CD\u6483\u3067\u6226\u7DDA\u3092\u652F\u3048\u308B\u3002",
    personality: "\u7A4F\u3084\u304B\u3067\u601D\u616E\u6DF1\u304F\u3001\u4EF2\u9593\u3084\u8857\u306E\u9759\u3051\u3055\u3092\u5B88\u308B\u3053\u3068\u306B\u8A87\u308A\u3092\u6301\u3064\u3002\u96E8\u97F3\u3092\u805E\u304F\u3068\u96C6\u4E2D\u529B\u304C\u9AD8\u307E\u308B\u3002",
    affinityNote: "\u96E8\u597D\u304D\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30A2\u30E1\u300D\u3068\u306F\u8A00\u8449\u5C11\u306A\u306B\u5206\u304B\u308A\u5408\u3048\u308B\u9759\u304B\u306A\u4FE1\u983C\u95A2\u4FC2\u3002\u4E8C\u4EBA\u304C\u63C3\u3046\u3068\u4E7E\u3044\u305F\u8857\u306B\u3082\u96E8\u306E\u6C17\u914D\u304C\u6E80\u3061\u308B\u3002",
    color: "#60a5fa",
    colorHex: 6333946,
    accentHex: 2450411,
    weapons: ["umbrella"],
    passive: {
      name: "\u96E8\u5BBF\u308A\u306E\u8FD4\u793C",
      shortTag: "\u53CD\u6483\u56DE\u5FA9",
      desc: "\u30D1\u30EA\u30A3\u307E\u305F\u306F\u5098\u9632\u5FA1\u306E\u6210\u529F\u6642\u3001HP\u309214\u56DE\u5FA9\u3057\u5468\u56F2\u3078\u5C0F\u30C0\u30E1\u30FC\u30B8\uFF06\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u306E\u6C34\u6CE2\u7D0B\u3092\u653E\u3064\u3002"
    },
    normalDesc: "\u5098\u306B\u3088\u308B\u92ED\u3044\u8FD1\u63A5\u9023\u6483\u3002\u7A7A\u60F3\u89E3\u653E\u6642\u306F\u8CAB\u901A\u3059\u308B\u9AD8\u5727\u6C34\u6D41\u306E\u65AC\u6483\u6CE2\u3092\u8FFD\u52A0\u3002",
    chargeDesc: "\u5468\u56F2360\u5EA6\u3092\u306A\u304E\u6255\u3046\u5927\u56DE\u8EE2\u6C34\u6D41\u30B9\u30E9\u30C3\u30B7\u30E5\uFF08\u89E3\u653E\u6642\u306F\u6C34\u6D41\u6CE2\u3082\u767A\u5C04\uFF09\u3002",
    releaseDesc: "\u96E8\u96F2\u3068\u6C34\u6D41\u3092\u7E8F\u3044\u3001\u901A\u5E38\u653B\u6483\u306B\u6C34\u6D41\u6CE2\u8FFD\u52A0\u30FB\u9632\u5FA1\u6210\u529F\u6642\u306B\u5927\u885D\u6483\u6CE2\u3092\u767A\u751F\u3002",
    appearance: {
      coatColor: 1847634,
      accentColor: 6333946,
      secondaryColor: 3359061,
      hairColor: 9741240,
      scaleX: 0.98,
      scaleY: 1.04,
      scaleZ: 0.98,
      outfitStyle: "rain_coat"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u96F2\u884C\u304D\u304C\u5C11\u3057\u5909\u308F\u3063\u3066\u304D\u305F\u306D\u3002\u2026\u2026\u843D\u3061\u7740\u304F\u5302\u3044\u3060\u3002\u300D",
          soulLine: "\u300C\u3075\u3075\u3001\u30B7\u30B0\u30EC\u3068\u4E00\u7DD2\u3060\u3068\u3001\u6674\u308C\u306E\u65E5\u3067\u3082\u96E8\u97F3\u304C\u805E\u3053\u3048\u308B\u307F\u305F\u3044\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u614C\u3066\u3066\u653B\u3081\u308B\u5FC5\u8981\u306F\u306A\u3044\u3002\u76F8\u624B\u306E\u52E2\u3044\u3092\u8FD4\u305B\u3070\u3044\u3044\u3002\u300D",
          soulLine: "\u300C\u3046\u3093\u3002\u6C34\u305F\u307E\u308A\u307F\u305F\u3044\u306B\u3001\u9759\u304B\u306B\u53D7\u3051\u6B62\u3081\u3066\u8DF3\u306D\u8FD4\u305D\u3046\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u5098\u306E\u8ABF\u5B50\u306F\u3069\u3046\u3060\u3044\u3001\u30A2\u30E1\u3002\u300D",
          soulLine: "\u300C\u3070\u3063\u3061\u308A\u3060\u3088\u3002\u3044\u3064\u3067\u3082\u958B\u3051\u308B\u6E96\u5099\u306F\u3067\u304D\u3066\u308B\u3002\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u9759\u304B\u306B\u59CB\u3081\u3088\u3046\u3002\u5098\u306F\u3082\u3046\u958B\u3044\u3066\u3044\u308B\u3002\u300D",
          soulLine: "\u300C\u96E8\u304C\u964D\u308C\u3070\u3001\u3053\u3053\u306F\u79C1\u305F\u3061\u306E\u9818\u57DF\u3060\u306D\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u7121\u7406\u306F\u3057\u306A\u3044\u3002\u6D41\u308C\u3092\u8AAD\u3093\u3067\u8FD4\u3059\u3060\u3051\u3060\u3002\u300D",
          soulLine: "\u300C\u3046\u3093\u3001\u30B7\u30B0\u30EC\u306E\u80CC\u4E2D\u3068\u6B63\u9762\u3001\u3069\u3063\u3061\u3082\u5B88\u308B\u3088\u3002\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304B\u3089\u306F\u901A\u3055\u306A\u3044\u3002\u300D",
          soulLine: "\u300C\u5098\u3001\u5168\u958B\uFF01\u305D\u306E\u307E\u307E\u8DF3\u306D\u8FD4\u3057\u3066\u3042\u3052\u308B\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u6C34\u6D41\u306B\u4E57\u308B\u2014\u2014\u4E00\u6C17\u306B\u8A70\u3081\u308B\u3088\u3002\u300D",
          soulLine: "\u300C\u3057\u3076\u304D\u3092\u4E0A\u3052\u3066\u3001\u4E00\u6C17\u306B\u99C6\u3051\u629C\u3051\u3088\u3046\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u89E3\u653E\u3002\u2026\u2026\u96E8\u96F2\u3092\u547C\u3076\u3088\u3001\u30A2\u30E1\u3002\u300D",
          soulLine: "\u300C\u9759\u304B\u306A\u8C6A\u96E8\u3001\u307F\u3093\u306A\u306B\u898B\u305B\u3066\u3042\u3052\u3088\u3046\u306D\u3002\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u7A7A\u3092\u8986\u3044\u3001\u6D17\u3044\u6D41\u3059\u2014\u2014\u5C40\u5730\u7684\u306A\u8C6A\u96E8\u3002\u300D",
          soulLine: "\u300C\u5098\u306E\u306A\u3044\u4EBA\u306B\u306F\u3001\u3061\u3087\u3063\u3068\u51B7\u305F\u3044\u96E8\u306B\u306A\u308B\u3088\u3002\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u826F\u3044\u6D41\u308C\u3060\u3063\u305F\u3002\u5C11\u3057\u4F11\u3080\u3068\u3044\u3044\u3002\u300D",
          soulLine: "\u300C\u304D\u308C\u3044\u306A\u53CD\u6483\u3060\u3063\u305F\u306D\u3001\u30B7\u30B0\u30EC\u3002\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u2026\u2026\u5098\u304C\u62BC\u3057\u5207\u3089\u308C\u305F\u304B\u3002\u898B\u4E8B\u3060\u3002\u300D",
          soulLine: "\u300C\u5927\u4E08\u592B\u3001\u3059\u3050\u4E7E\u304F\u3088\u30025\u79D2\u5F8C\u306B\u307E\u305F\u958B\u3053\u3046\u306D\u3002\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u96E8\u8DB3\u304C\u623B\u3063\u3066\u304D\u305F\u3002\u4ED5\u5207\u308A\u76F4\u305D\u3046\u3002\u300D",
          soulLine: "\u300C\u304A\u304B\u3048\u308A\u30B7\u30B0\u30EC\u3002\u6B21\u306F\u5168\u90E8\u3001\u5F3E\u304D\u8FD4\u305D\u3046\u3002\u300D"
        }
      ]
    }
  },
  signal: {
    id: "signal",
    name: "SIGNAL",
    jpName: "\u30B7\u30B0\u30CA\u30EB",
    codename: "DREAMER-03",
    role: "\u59A8\u5BB3\u30FB\u30A8\u30EA\u30A2\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB",
    summary: "\u51E0\u5E33\u9762\u3067\u30EB\u30FC\u30EB\u91CD\u8996\u306E\u4EA4\u901A\u76E3\u8996\u5F79\u3002\u91CD\u3044\u6A19\u8B58\u306E\u4E00\u6483\u30FB\u4E00\u6642\u505C\u6B62\u30B9\u30BF\u30F3\u30FB\u7A7A\u60F3\u8ECA\u4E21\u306E\u7A81\u9032\u3067\u6226\u5834\u306E\u6D41\u308C\u3092\u5B8C\u5168\u306B\u5236\u5FA1\u3059\u308B\u3002",
    personality: "\u5B9F\u76F4\u3067\u8CAC\u4EFB\u611F\u304C\u5F37\u304F\u3001\u8857\u306E\u79E9\u5E8F\u3068\u5B89\u5168\u78BA\u8A8D\u3092\u4F55\u3088\u308A\u91CD\u3093\u3058\u308B\u3002\u9055\u53CD\u884C\u52D5\u3092\u898B\u308B\u3068\u9ED9\u3063\u3066\u3044\u3089\u308C\u306A\u3044\u3002",
    affinityNote: "\u4EA4\u901A\u6A19\u8B58\u597D\u304D\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30C8\u30DE\u30EB\u300D\u3068\u306F\u4FA1\u5024\u89B3\u304C\u5B8C\u5168\u4E00\u81F4\u3002\u4E8C\u4EBA\u3067\u771F\u9762\u76EE\u306B\u5B89\u5168\u78BA\u8A8D\u3092\u59CB\u3081\u3066\u3057\u307E\u3046\u3053\u3068\u3082\u3057\u3070\u3057\u3070\u3002",
    color: "#f43f5e",
    colorHex: 16007006,
    accentHex: 14753096,
    weapons: ["stopsign"],
    passive: {
      name: "\u5B89\u5168\u898F\u5236\u30D7\u30ED\u30C8\u30B3\u30EB",
      shortTag: "\u898F\u5236\u5F37\u5316",
      desc: "\u6575\u3092\u30B9\u30ED\u30FC\u307E\u305F\u306F\u30B9\u30BF\u30F3\u306B\u3059\u308B\u305F\u3073\u30013.5\u79D2\u9593\u88AB\u30C0\u30E1\u30FC\u30B8\u309220%\u8EFD\u6E1B\u3057\u30B9\u30AD\u30EBCD\u30920.8\u79D2\u77ED\u7E2E\u3002"
    },
    normalDesc: "\u91CD\u3044\u4E00\u6642\u505C\u6B62\u6A19\u8B58\u3067\u6575\u3092\u6BB4\u308A\u3064\u3051\u920D\u8DB3\u3092\u4ED8\u4E0E\u3002\u89E3\u653E\u6642\u306F\u5E83\u7BC4\u56F2\u5316\uFF06\u4E00\u6642\u505C\u6B62\u9818\u57DF\u3092\u540C\u6642\u5C55\u958B\u3002",
    chargeDesc: "\u5468\u56F2\u3092\u5439\u304D\u98DB\u3070\u3057\u5F37\u3044\u920D\u8DB3\u3092\u4E0E\u3048\u308B\u91CD\u6483\u30B9\u30DE\u30C3\u30B7\u30E5\u3002",
    releaseDesc: "\u5468\u56F2\u306B\u898F\u5236\u6A19\u8B58\u3092\u5C55\u958B\u3057\u3001\u901A\u5E38\u30FB\u30C1\u30E3\u30FC\u30B8\u306E\u7BC4\u56F2\u62E1\u5927\uFF06\u653B\u6483\u3054\u3068\u306B\u4E00\u6642\u505C\u6B62\u30BE\u30FC\u30F3\u3092\u751F\u6210\u3002",
    appearance: {
      coatColor: 3872548,
      accentColor: 16007006,
      secondaryColor: 16436245,
      hairColor: 3359061,
      scaleX: 1.08,
      scaleY: 1.04,
      scaleZ: 1.08,
      outfitStyle: "traffic_vest"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u5DE6\u53F3\u78BA\u8A8D\u3001\u6A19\u8B58\u306E\u89D2\u5EA6\u78BA\u8A8D\u2014\u2014\u7570\u5E38\u306A\u3057\u3002\u884C\u304F\u305E\u3001\u30C8\u30DE\u30EB\u3002\u300D",
          soulLine: "\u300C\u5B89\u5168\u78BA\u8A8D\u30E8\u30B7\uFF01\u4ECA\u65E5\u306E\u4EA4\u5DEE\u70B9\u3082\u5B8C\u74A7\u306B\u898F\u5236\u3057\u3066\u307F\u305B\u308B\u305C\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u7121\u79E9\u5E8F\u306A\u4E71\u6226\u306F\u5371\u967A\u3060\u3002\u307E\u305A\u306F\u901F\u5EA6\u3092\u843D\u3068\u3055\u305B\u308B\u3002\u300D",
          soulLine: "\u300C\u305D\u306E\u901A\u308A\uFF01\u4E00\u6642\u505C\u6B62\u3092\u5B88\u3089\u306A\u3044\u5974\u306B\u306F\u53B3\u6B63\u306B\u5BFE\u51E6\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u53CD\u5C04\u30D9\u30B9\u30C8\u306E\u8996\u8A8D\u6027\u3082\u826F\u597D\u3002\u79E9\u5E8F\u3092\u4FDD\u3064\u306E\u304C\u79C1\u306E\u52D9\u3081\u3060\u3002\u300D",
          soulLine: "\u300C\u3055\u3059\u304C\u30B7\u30B0\u30CA\u30EB\uFF01\u4FFA\u306E\u9B42\u3082\u8D64\u4FE1\u53F7\u306A\u307F\u306B\u71C3\u3048\u3066\u304D\u305F\u305C\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u4EA4\u901A\u898F\u5236\u3092\u958B\u59CB\u3059\u308B\u3002\u9055\u53CD\u8005\u306F\u505C\u6B62\u305B\u3088\u3002\u300D",
          soulLine: "\u300C\u6B62\u307E\u308C\u3068\u8A00\u3063\u305F\u3089\u6B62\u307E\u308B\u3093\u3060\uFF01\u51FA\u6483\u3060\u30B7\u30B0\u30CA\u30EB\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u4EA4\u5DEE\u70B9\u306E\u5B89\u5168\u306F\u79C1\u304C\u78BA\u4FDD\u3059\u308B\u3002\u300D",
          soulLine: "\u300C\u6A19\u8B58\u3088\u3057\u3001\u4FE1\u53F7\u3088\u3057\uFF01\u5168\u529B\u3067\u53D6\u308A\u7DE0\u307E\u308B\u305C\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u305D\u3053\u3001\u4E00\u6642\u505C\u6B62\u3060\u3002\u300D",
          soulLine: "\u300C\u505C\u6B62\u7DDA\u30AA\u30FC\u30D0\u30FC\u78BA\u8A8D\uFF01\u5F37\u5236\u30B9\u30C8\u30C3\u30D7\u767A\u52D5\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u81E8\u6642\u8ECA\u7DDA\u3092\u5C55\u958B\u3002\u8ECA\u4E21\u306B\u6CE8\u610F\u3057\u308D\u3002\u300D",
          soulLine: "\u300C\u7A7A\u60F3\u8ECA\u4E21\u3001\u767A\u9032\uFF01\u6A2A\u65AD\u6B69\u9053\u306E\u98DB\u3073\u51FA\u3057\u53B3\u7981\u3060\u305C\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3053\u308C\u3088\u308A\u5168\u533A\u57DF\u3001\u7DCA\u6025\u4EA4\u901A\u898F\u5236\u30E2\u30FC\u30C9\u3078\u79FB\u884C\u3059\u308B\u3002\u300D",
          soulLine: "\u300C\u7A7A\u60F3\u89E3\u653E\uFF01\u5468\u56F2\u306E\u6A19\u8B58\u3088\u96C6\u3048\u3001\u5B8C\u5168\u5C01\u9396\u3060\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u5168\u65B9\u5411\u8D64\u4FE1\u53F7\u2014\u2014\u5DE8\u5927\u4EA4\u5DEE\u70B9\u3001\u5177\u73FE\u5316\uFF01\u300D",
          soulLine: "\u300C\u4EA4\u901A\u30EB\u30FC\u30EB\u306E\u91CD\u307F\u3001\u3057\u3063\u304B\u308A\u5473\u308F\u3063\u3066\u3082\u3089\u3046\u305C\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u9055\u53CD\u884C\u70BA\u3092\u78BA\u8A8D\u3001\u5236\u5727\u5B8C\u4E86\u3002\u300D",
          soulLine: "\u300C\u9055\u53CD\u5207\u7B26\u3001\u5207\u3089\u305B\u3066\u3082\u3089\u3063\u305F\u305C\uFF01\u5B8C\u74A7\u306A\u53D6\u308A\u7DE0\u307E\u308A\u3060\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u304F\u3063\u2026\u2026\u6B7B\u89D2\u306E\u78BA\u8A8D\u304C\u7518\u304B\u3063\u305F\u304B\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u30B7\u30B0\u30CA\u30EB\u3001\u7121\u7406\u3059\u3093\u306A\uFF015\u79D2\u5F8C\u306B\u518D\u914D\u7F6E\u3057\u3066\u53D6\u308A\u8FD4\u3059\u305C\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u30D1\u30C8\u30ED\u30FC\u30EB\u518D\u958B\u3002\u6B21\u306F\u898B\u843D\u3068\u3055\u306A\u3044\u3002\u300D",
          soulLine: "\u300C\u5B89\u5168\u78BA\u8A8D\u3088\u3057\uFF01\u4ECA\u5EA6\u3053\u305D\u5168\u54E1\u6B62\u3081\u3066\u307F\u305B\u308B\uFF01\u300D"
        }
      ]
    }
  },
  iroha: {
    id: "iroha",
    name: "IROHA",
    jpName: "\u30A4\u30ED\u30CF",
    codename: "DREAMER-04",
    role: "\u5275\u9020\u30FB\u5730\u5F62\u64CD\u4F5C\u30C6\u30AF\u30CB\u30B7\u30E3\u30F3",
    summary: "\u81EA\u7531\u5954\u653E\u306A\u30B9\u30C8\u30EA\u30FC\u30C8\u30DA\u30A4\u30F3\u30BF\u30FC\u3002\u5B9F\u4F53\u5316\u3059\u308B\u30DA\u30A4\u30F3\u30C8\u58C1\u3068\u8FFD\u8DE1\u3059\u308B\u7A7A\u60F3\u751F\u7269\u3092\u63CF\u304D\u51FA\u3057\u3001\u6226\u5834\u305D\u306E\u3082\u306E\u3092\u30AD\u30E3\u30F3\u30D0\u30B9\u3078\u5909\u3048\u308B\u3002",
    personality: "\u597D\u5947\u5FC3\u65FA\u76DB\u3067\u76F4\u611F\u6D3E\u3002\u9000\u5C48\u306A\u7070\u8272\u306E\u666F\u8272\u3092\u9BAE\u3084\u304B\u306A\u8272\u3067\u5857\u308A\u66FF\u3048\u308B\u306E\u304C\u5927\u597D\u304D\u3002",
    affinityNote: "\u7D75\u3092\u63CF\u304F\u3053\u3068\u304C\u597D\u304D\u306A\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30D1\u30EC\u30C3\u30C8\u300D\u3068\u306F\u611F\u6027\u304C\u5171\u9CF4\u3002\u4E8C\u4EBA\u3067\u52DD\u624B\u306B\u8857\u306E\u58C1\u3078\u843D\u66F8\u304D\u3092\u59CB\u3081\u3066SIGNAL\u306B\u6012\u3089\u308C\u304C\u3061\u3002",
    color: "#c084fc",
    colorHex: 12616956,
    accentHex: 9647082,
    weapons: ["paintbrush"],
    passive: {
      name: "\u5F69\u308A\u306E\u30A2\u30C8\u30EA\u30A8",
      shortTag: "\u9818\u57DF\u56DE\u5FA9",
      desc: "\u81EA\u8EAB\u306E\u30DA\u30A4\u30F3\u30C8\u9818\u57DF\u30FB\u30DA\u30A4\u30F3\u30C8\u58C1\u30FB\u7A7A\u60F3\u751F\u7269\u306E\u8FD1\u304F\u306B\u3044\u308B\u9593\u3001\u7A7A\u60F3\u529B\u81EA\u7136\u56DE\u5FA9\u304C+55%\u4E0A\u6607\u3057HP\u3082\u5FAE\u56DE\u5FA9\u3002"
    },
    normalDesc: "\u9BAE\u3084\u304B\u306A\u30A4\u30F3\u30AF\u5F3E\u3092\u767A\u5C04\u3002\u7A7A\u60F3\u89E3\u653E\u6642\u306F\u7740\u5F3E\u5148\u4ED8\u8FD1\u306B\u920D\u8DB3\uFF06\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u306E\u30DA\u30A4\u30F3\u30C8\u9818\u57DF\u3092\u751F\u6210\u3002",
    chargeDesc: "5\u8272\u306E\u62E1\u6563\u30A4\u30F3\u30AF\u30B9\u30D7\u30E9\u30C3\u30B7\u30E5\u3092\u653E\u3064\uFF08\u89E3\u653E\u6642\u306F\u5927\u304D\u306A\u30DA\u30A4\u30F3\u30C8\u9818\u57DF\u3092\u751F\u6210\uFF09\u3002",
    releaseDesc: "\u8679\u8272\u306E\u30A4\u30F3\u30B9\u30D4\u30EC\u30FC\u30B7\u30E7\u30F3\u3092\u5C55\u958B\u3057\u3001\u653B\u6483\u3067\u30DA\u30A4\u30F3\u30C8\u9818\u57DF\u751F\u6210\u30FB\u58C1\u5F37\u5316\u30FB\u7A7A\u60F3\u751F\u7269\u30922\u4F53\u540C\u6642\u53EC\u559A\u3002",
    appearance: {
      coatColor: 3020108,
      accentColor: 12616956,
      secondaryColor: 16020150,
      hairColor: 4988309,
      scaleX: 0.94,
      scaleY: 0.94,
      scaleZ: 0.94,
      outfitStyle: "painter_smock"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u4ECA\u65E5\u306E\u4EA4\u5DEE\u70B9\u3001\u3061\u3087\u3063\u3068\u30B0\u30EC\u30FC\u3059\u304E\u306A\u3044\uFF1F\u6D3E\u624B\u306B\u5857\u3063\u3061\u3083\u304A\u3063\u304B\uFF01\u300D",
          soulLine: "\u300C\u8CDB\u6210\u301C\u266A \u307E\u305A\u306F\u7D2B\u3068\u6C34\u8272\u3067\u30A2\u30AF\u30BB\u30F3\u30C8\u5165\u308C\u305F\u3044\u306A\u3063\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u58C1\u3082\u30E2\u30F3\u30B9\u30BF\u30FC\u3082\u3001\u63CF\u3044\u305F\u305D\u3070\u304B\u3089\u52D5\u304D\u51FA\u3059\u306E\u304C\u6700\u9AD8\u3060\u3088\u306D\uFF01\u300D",
          soulLine: "\u300C\u30A4\u30ED\u30CF\u306E\u7B46\u3055\u3070\u304D\u3001\u307B\u3093\u3068\u81EA\u7531\u3067\u6C17\u6301\u3061\u3044\u3044\u3088\u301C\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u30D1\u30EC\u30C3\u30C8\u3001\u7D75\u306E\u5177\u306E\u88DC\u5145\u306F\u30AA\u30C3\u30B1\u30FC\uFF1F\u300D",
          soulLine: "\u300C\u8679\u8272\u30D5\u30EB\u30BB\u30C3\u30C8\u6E96\u5099\u5B8C\u4E86\uFF01\u3055\u3042\u3001\u8857\u3054\u3068\u30AD\u30E3\u30F3\u30D0\u30B9\u306B\u3057\u3061\u3083\u304A\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u3088\u30FC\u3057\u3001\u6700\u9AD8\u306E\u4E00\u679A\u3092\u63CF\u304D\u4E0A\u3052\u308B\u3088\u3063\uFF01\u300D",
          soulLine: "\u300C\u3069\u3093\u306A\u8272\u304B\u3089\u59CB\u3081\u3088\u3063\u304B\uFF1F\u308F\u304F\u308F\u304F\u3059\u308B\u306D\u266A\u300D"
        },
        {
          dreamerLine: "\u300C\u3055\u3042\u3066\u3001\u9000\u5C48\u306A\u30A2\u30B9\u30D5\u30A1\u30EB\u30C8\u3092\u5857\u308A\u66FF\u3048\u3088\u3046\uFF01\u300D",
          soulLine: "\u300C\u30A4\u30ED\u30CF\u3001\u601D\u3044\u3063\u304D\u308A\u63CF\u3044\u3061\u3083\u3063\u3066\u3044\u3044\u304B\u3089\u306D\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3053\u306B\u58C1\u3092\u63CF\u3044\u3061\u3083\u304A\u3063\u3068\uFF01\u300D",
          soulLine: "\u300C\u3077\u308B\u3093\u3068\u5B9F\u4F53\u5316\uFF01\u3044\u3044\u611F\u3058\u306E\u69CB\u56F3\u3060\u306D\u266A\u300D"
        },
        {
          dreamerLine: "\u300C\u3044\u3051\u3063\u3001\u30DA\u30A4\u30F3\u30C8\u3061\u3083\u3093\uFF01\u3042\u306E\u5B50\u3092\u8FFD\u3044\u304B\u3051\u306A\uFF01\u300D",
          soulLine: "\u300C\u5143\u6C17\u3044\u3063\u3071\u3044\u306B\u98DB\u3073\u51FA\u3057\u305F\u3088\u301C\uFF01\u30AB\u30E9\u30D5\u30EB\u306B\u30C9\u30AB\u30F3\u3068\u306D\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3072\u3089\u3081\u304D\u5168\u958B\uFF01\u7A7A\u60F3\u89E3\u653E\u3001\u3044\u3063\u304F\u3088\u30FC\uFF01\u300D",
          soulLine: "\u300C\u8679\u8272\u306E\u30A4\u30F3\u30B9\u30D4\u30EC\u30FC\u30B7\u30E7\u30F3\u7206\u767A\u3063\uFF01\u8857\u3058\u3085\u3046\u5857\u3063\u3061\u3083\u304A\u266A\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u4E16\u754C\u3092\u79C1\u306E\u8272\u3067\u67D3\u3081\u308B\u3088\u2014\u2014PAINT WORLD\uFF01\u300D",
          soulLine: "\u300C\u771F\u3063\u767D\u306A\u30AD\u30E3\u30F3\u30D0\u30B9\u306A\u3093\u3066\u3044\u3089\u306A\u3044\uFF01\u5168\u90E8\u30A2\u30FC\u30C8\u306B\u3057\u3061\u3083\u304A\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u306F\u3044\u5B8C\u6210\uFF01\u8272\u9BAE\u3084\u304B\u306B\u30D5\u30A3\u30CB\u30C3\u30B7\u30E5\uFF01\u300D",
          soulLine: "\u300C\u3059\u3063\u3054\u304F\u3044\u3044\u69CB\u56F3\u3060\u3063\u305F\u3088\u3001\u30A4\u30ED\u30CF\u266A\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3042\u30FC\u3063\u3001\u305B\u3063\u304B\u304F\u63CF\u3044\u305F\u306E\u306B\u3053\u307C\u308C\u3061\u3083\u3063\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u3060\u3044\u3058\u3087\u3046\u3076\u3001\u4E0A\u304B\u3089\u5857\u308A\u76F4\u305B\u3070\u5091\u4F5C\u306B\u306A\u308B\u3088\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u3088\u3057\u3001\u7B2C2\u7A3F\u30B9\u30BF\u30FC\u30C8\uFF01\u3082\u3063\u3068\u6D3E\u624B\u306B\u884C\u304F\u3088\uFF01\u300D",
          soulLine: "\u300C\u7B46\u306F\u3082\u3046\u6D17\u3063\u305F\u3088\u301C\uFF01\u6B21\u306E\u30AD\u30E3\u30F3\u30D0\u30B9\u3078\u884C\u3053\u3046\uFF01\u300D"
        }
      ]
    }
  },
  rail: {
    id: "rail",
    name: "RAIL",
    jpName: "\u30EC\u30A4\u30EB",
    codename: "DREAMER-05",
    role: "\u8A2D\u7F6E\u30FB\u9AD8\u6A5F\u52D5\u30B9\u30AB\u30A6\u30C8",
    summary: "\u6642\u523B\u8868\u306B\u53B3\u3057\u3044\u9244\u9053\u30DE\u30CB\u30A2\u306E\u9752\u5E74\u3002\u81EA\u3089\u7DDA\u8DEF\u3092\u6577\u8A2D\u3057\u3066\u9AD8\u901F\u79FB\u52D5\u3057\u3001\u5C0F\u578B\u5217\u8ECA\u3068\u8D85\u5DE8\u5927\u7279\u6025\u3067\u6226\u5834\u3092\u7E26\u65AD\u3059\u308B\u3002",
    personality: "\u6642\u9593\u53B3\u5B88\u30FB\u79D2\u5358\u4F4D\u3067\u884C\u52D5\u3059\u308B\u751F\u771F\u9762\u76EE\u306A\u9752\u5E74\u3002\u5217\u8ECA\u306E\u8A71\u306B\u306A\u308B\u3068\u65E9\u53E3\u3067\u71B1\u304F\u306A\u308B\u4E00\u9762\u3082\u3002",
    affinityNote: "\u9244\u9053\u597D\u304D\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30C0\u30A4\u30E4\u300D\u3068\u306F\u79D2\u5358\u4F4D\u3067\u606F\u304C\u5408\u3046\u3002\u4E8C\u4EBA\u3067\u300C\u5B9A\u523B\u901A\u308A\u300D\u3092\u9023\u547C\u3057\u306A\u304C\u3089\u6226\u5834\u3092\u7206\u8D70\u3059\u308B\u3002",
    color: "#fbbf24",
    colorHex: 16498468,
    accentHex: 14251782,
    weapons: ["railway"],
    passive: {
      name: "\u5B9A\u523B\u30AA\u30FC\u30D0\u30FC\u30E9\u30F3",
      shortTag: "\u5B9A\u523B\u52A0\u901F",
      desc: "\u7DDA\u8DEF\u4E0A\u307E\u305F\u306F\u30C0\u30C3\u30B7\u30E5\u76F4\u5F8C(2.2\u79D2)\u306F\u79FB\u52D5\u901F\u5EA6+15%\uFF06\u6B21\u306E\u901A\u5E38\u653B\u6483\u304C\u9AD8\u901F\u30FB\u9AD8\u5A01\u529B\u306E\u5F37\u5316\u5F3E\u306B\u306A\u308B\u3002"
    },
    normalDesc: "\u5C0F\u578B\u5217\u8ECA\u3092\u767A\u5C04\uFF08\u7DDA\u8DEF\u4E0A\u30FB\u30D1\u30C3\u30B7\u30D6\u6642\u306F\u5F37\u5316\uFF09\u3002\u7A7A\u60F3\u89E3\u653E\u6642\u306F3\u4E21\u9023\u7D50\u7DE8\u6210\u3067\u9023\u5C04\u3002",
    chargeDesc: "\u6575\u3092\u8CAB\u901A\u3059\u308B\u9AD8\u901F\u30A8\u30AF\u30B9\u30D7\u30EC\u30B9\u5217\u8ECA\u3092\u4E00\u76F4\u7DDA\u306B\u767A\u5C04\u3002",
    releaseDesc: "\u5168\u7DDA\u96FB\u5316\uFF06\u9023\u7D50\u30E2\u30FC\u30C9\u8D77\u52D5\u3002\u901A\u5E38\u653B\u6483\u304C3\u4E21\u9023\u7D50\u5217\u8ECA\u306B\u306A\u308A\u3001\u7DDA\u8DEF\u9577\u3068\u30C8\u30EC\u30A4\u30F3\u30E9\u30A4\u30C9\u901F\u5EA6\u304C\u4E0A\u6607\u3002",
    appearance: {
      coatColor: 1974840,
      accentColor: 16498468,
      secondaryColor: 7877903,
      hairColor: 1973067,
      scaleX: 0.98,
      scaleY: 1.02,
      scaleZ: 0.98,
      outfitStyle: "conductor_jacket"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u51FA\u767A\u307E\u3067\u6B8B\u308A3\u79D2\u3002\u9045\u5EF6\u306F\u4E00\u5207\u8A8D\u3081\u306A\u3044\u305E\u3001\u30C0\u30A4\u30E4\u3002\u300D",
          soulLine: "\u300C\u4E86\u89E3\uFF01\u5168\u8ECA\u4E21\u70B9\u691C\u5B8C\u4E86\u3001\u5B9A\u523B\u901A\u308A\u306B\u51FA\u767A\u9032\u884C\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u7DDA\u8DEF\u3055\u3048\u6577\u3051\u3070\u3001\u3053\u306E\u4EA4\u5DEE\u70B9\u306E\u4E3B\u5C0E\u6A29\u306F\u3053\u3061\u3089\u306E\u3082\u306E\u3060\u3002\u300D",
          soulLine: "\u300C\u3046\u304A\u304A\u3001\u76F4\u901A\u7279\u6025\u30EB\u30FC\u30C8\u958B\u901A\u3060\u306A\uFF01\u6700\u9AD8\u901F\u3067\u884C\u3053\u3046\u305C\u30EC\u30A4\u30EB\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u61D0\u4E2D\u6642\u8A08\u306E\u8AA4\u5DEE\u306F0.0\u79D2\u3002\u5B8C\u74A7\u306A\u904B\u884C\u8A08\u753B\u3060\u3002\u300D",
          soulLine: "\u300C\u3055\u3059\u304C\u30EC\u30A4\u30EB\uFF01\u4FFA\u306E\u30C0\u30A4\u30E4\u30B0\u30E9\u30E0\u3082\u5B8C\u74A7\u306B\u540C\u671F\u3057\u3066\u308B\u305C\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u5B9A\u523B\u901A\u308A\u3001\u767A\u8ECA\u3059\u308B\u3002\u9045\u308C\u308B\u306A\u3088\u3002\u300D",
          soulLine: "\u300C\u51FA\u767A\u9032\u884C\uFF01\u4E00\u756A\u5217\u8ECA\u3001\u30CE\u30F3\u30B9\u30C8\u30C3\u30D7\u3067\u99C6\u3051\u629C\u3051\u308B\u305C\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u904B\u884C\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u958B\u59CB\u3002\u5168\u7DDA\u30AF\u30EA\u30A2\u3060\u3002\u300D",
          soulLine: "\u300C\u30C0\u30A4\u30E4\u901A\u308A\u306B\u7247\u4ED8\u3051\u3088\u3046\u305C\u3001\u30EC\u30A4\u30EB\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3053\u306B\u65B0\u8A2D\u8DEF\u7DDA\u3092\u6577\u304F\u3002\u300D",
          soulLine: "\u300C\u7DDA\u8DEF\u6577\u8A2D\u5B8C\u4E86\uFF01\u52A0\u901F\u533A\u9593\u306B\u5165\u308B\u305E\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u7279\u6025\u4E57\u8ECA\u3002\u9032\u8DEF\u3092\u7A7A\u3051\u308D\uFF01\u300D",
          soulLine: "\u300C\u30C8\u30EC\u30A4\u30F3\u30E9\u30A4\u30C9\u767A\u9032\uFF01\u632F\u308A\u843D\u3068\u3055\u308C\u308B\u306A\u3088\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u5168\u7DDA\u96FB\u5316\u30FB\u7A7A\u60F3\u89E3\u653E\u3002\u7279\u6025\u9023\u7D50\u30E2\u30FC\u30C9\u3078\u5207\u308A\u66FF\u3048\u308B\u3002\u300D",
          soulLine: "\u300C3\u4E21\u7DE8\u6210\u30D5\u30EB\u30D1\u30EF\u30FC\u3060\uFF01\u6700\u9AD8\u901F\u3067\u3076\u3063\u3061\u304E\u308B\u305C\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u767D\u7DDA\u306E\u5185\u5074\u3078\u304A\u4E0B\u304C\u308A\u304F\u3060\u3055\u3044\u2014\u2014\u8D85\u5DE8\u5927\u5217\u8ECA\u901A\u904E\uFF01\u300D",
          soulLine: "\u300C\u8D85\u5DE8\u5927\u7279\u6025\u3001\u5B9A\u523B\u901A\u308A\u901A\u904E\u3057\u307E\u30FC\u3059\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u4E88\u5B9A\u6642\u523B\u901A\u308A\u3002\u6B21\u306E\u533A\u9593\u3078\u9032\u3080\u3002\u300D",
          soulLine: "\u300C\u5B9A\u523B\u901A\u308A\u306E\u52DD\u5229\u3060\uFF01\u6B21\u306E\u505C\u8ECA\u99C5\u306F\u30EA\u30B9\u30DD\u30FC\u30F3\u5730\u70B9\u3060\u305C\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u304F\u3063\u2026\u2026\u904B\u884C\u306B\u4E71\u308C\u304C\u751F\u3058\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u843D\u3061\u7740\u3051\u30EC\u30A4\u30EB\uFF015\u79D2\u5F8C\u306B\u632F\u66FF\u8F38\u9001\u3067\u5373\u5FA9\u5E30\u3059\u308B\u305C\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u30C0\u30A4\u30E4\u5FA9\u65E7\u3002\u3053\u308C\u3088\u308A\u9045\u5EF6\u3092\u53D6\u308A\u623B\u3059\u3002\u300D",
          soulLine: "\u300C\u5FA9\u5E30\u5B8C\u4E86\uFF01\u5168\u529B\u306E\u56DE\u5FA9\u904B\u8EE2\u3001\u884C\u304F\u305E\uFF01\u300D"
        }
      ]
    }
  },
  unknown: {
    id: "unknown",
    name: "UNKNOWN",
    jpName: "\u30A2\u30F3\u30CE\u30A6\u30F3",
    codename: "DREAMER-06",
    role: "\u8FD1\u63A5\u30FB\u59A8\u5BB3\u30FB\u5F62\u614B\u5909\u5316",
    summary: "\u666E\u901A\u306E\u5C11\u5E74\u3068\u3001\u66B4\u308C\u308B\u3053\u3068\u304C\u5927\u597D\u304D\u306A\u5B9F\u9A13\u4F53\u306E\u9B42\u304C\u4E00\u3064\u306E\u8EAB\u4F53\u306B\u540C\u5C45\u3059\u308B\u4E0D\u5B89\u5B9A\u306A\u7279\u6B8A\u5B58\u5728\u3002\u72B6\u6CC1\u306B\u5FDC\u3058\u3066\u9B42\u306E\u5206\u96E2\u30FB\u652F\u914D\u30FB\u6F0F\u51FA\u3092\u5207\u308A\u66FF\u3048\u3066\u6226\u3046\u3002",
    personality: "\u5C11\u5E74\u306F\u5C11\u3057\u75B2\u308C\u305F\u666E\u901A\u306E\u5C11\u5E74\u3067\u9B42\u306B\u51FA\u3066\u3044\u3063\u3066\u307B\u3057\u3044\u3068\u9858\u3063\u3066\u3044\u308B\u304C\u3001\u9B42\u306F\u7834\u58CA\u885D\u52D5\u306E\u307E\u307E\u5C45\u5EA7\u308A\u7D9A\u3051\u3066\u3044\u308B\u3002",
    affinityNote: "\u672C\u6765\u306E\u7A7A\u60F3\u6B66\u5668\u306E\u9069\u5408\u6761\u4EF6\u3092\u6E80\u305F\u3057\u3066\u3044\u306A\u3044\u4E0D\u9069\u5408\u30DA\u30A2\u3002\u5C11\u5E74\u81EA\u8EAB\u306E\u8EAB\u4F53\u3092\u5668\u3068\u3057\u3001\u9752\u8272\u306E\u7A7A\u60F3\u30A8\u30CD\u30EB\u30AE\u30FC\u3068\u8D64\u9ED2\u3044\u9B42\u30A8\u30CD\u30EB\u30AE\u30FC\u304C\u5E38\u306B\u305B\u3081\u304E\u5408\u3046\u3002",
    color: "#3b82f6",
    colorHex: 3900150,
    accentHex: 10033947,
    weapons: ["enigma"],
    passive: {
      name: "\u4E0D\u9069\u5408",
      shortTag: "\u5F62\u614B\u5909\u5316",
      desc: "NORMAL\uFF0FSEPARATED\uFF0FPOSSESSED\uFF0FDREAM LEAK\u306E4\u72B6\u614B\u3092\u5207\u308A\u66FF\u3048\u3066\u6226\u3046\u3002\u5F37\u5236\u9000\u53BB\u3068\u9B42\u652F\u914D\u306F\u540C\u6642\u767A\u751F\u305B\u305A\u3001\u7A7A\u60F3\u6F0F\u51FA\u306F\u9B42\u304C\u8EAB\u4F53\u306B\u3044\u308B\u6642\u306E\u307F\u767A\u52D5\u53EF\u80FD\u3002KO\u6642\u306F\u5168\u7279\u6B8A\u72B6\u614B\u3092\u89E3\u9664\u3002"
    },
    normalDesc: "\u3010\u62B5\u6297\u3011\u7A7A\u60F3\u3092\u4F7F\u308F\u306A\u3044\u7D14\u7C8B\u306A\u7269\u74063\u9023\u6483\uFF08\u53F3\u62F3\u2192\u5DE6\u62F3\u2192\u5F37\u6253\uFF06\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\uFF09\u3002\u7A7A\u60F3\u6D88\u8CBB0\u30FB\u7A7A\u60F3\u7121\u52B9\u5316\u306E\u5F71\u97FF\u3092\u53D7\u3051\u306A\u3044\u3002\u9B42\u652F\u914D\u6642\u306F\u5DE8\u5927\u306A\u7A7A\u60F3\u306E\u62F3\u306B\u3088\u308B\u9023\u6483\u3078\u5909\u5316\u3002",
    chargeDesc: "\u3010\u62B5\u6297\u30FB\u5F37\u6253\u3011\u529B\u3092\u8FBC\u3081\u305F\u7269\u7406\u5F37\u6253\uFF08\u7A7A\u60F3\u6D88\u8CBB0\uFF09\u3002\u9B42\u652F\u914D\u6642\u306F\u5DE8\u5927\u306A\u7A7A\u60F3\u306E\u62F3\u3067\u5E83\u7BC4\u56F2\u3092\u7C89\u7815\u3059\u308B\u3002",
    releaseDesc: "\u3010\u7A7A\u60F3\u6F0F\u51FA \u2014 DREAM LEAK\u3011\u534A\u5F844m\u306B\u8D64\u9ED2\u3044\u7A7A\u60F3\u9818\u57DF\u3092\u751F\u6210\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u306E\u88AB\u30C0\u30E1\u30FC\u30B8+20%\uFF06\u79FB\u52D5\u901F\u5EA6-25%\uFF08\u6700\u592712\u79D2\u30FB\u521D\u56DE15\uFF06\u6BCE\u79D25\u6D88\u8CBB\u30FB\u9B42\u5206\u96E2\u4E2D\u306F\u4F7F\u7528\u4E0D\u53EF\uFF09\u3002",
    appearance: {
      coatColor: 3359061,
      accentColor: 3900150,
      secondaryColor: 1976635,
      hairColor: 1976635,
      scaleX: 0.96,
      scaleY: 0.97,
      scaleZ: 0.96,
      outfitStyle: "boy_hoodie"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u2026\u2026\u983C\u3080\u304B\u3089\u3001\u3044\u3044\u52A0\u6E1B\u50D5\u306E\u8EAB\u4F53\u304B\u3089\u51FA\u3066\u3044\u3063\u3066\u3088\u3002\u300D",
          soulLine: "\u300C\u3084\u30FC\u3060\u306D\uFF01\u304A\u524D\u306E\u8EAB\u4F53\u3001\u66B4\u308C\u308B\u306E\u306B\u3061\u3087\u3046\u3069\u3044\u3044\u3093\u3060\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u307E\u305F\u8D64\u9ED2\u3044\u306E\u304C\u6F0F\u308C\u3066\u308B\u2026\u2026\u666E\u901A\u306B\u904E\u3054\u3057\u305F\u3044\u3060\u3051\u306A\u306E\u306B\u3002\u300D",
          soulLine: "\u300C\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u3058\u3063\u3068\u3057\u3066\u3089\u308C\u308B\u304B\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u6B66\u5668\u306E\u9069\u5408\u6761\u4EF6\u3082\u6E80\u305F\u3057\u3066\u306A\u3044\u306E\u306B\u3001\u306A\u3093\u3067\u6226\u3046\u7FBD\u76EE\u306B\u2026\u2026\u300D",
          soulLine: "\u300C\u7D30\u304B\u3044\u3053\u3068\u306F\u3069\u3046\u3067\u3082\u3044\u3044\uFF01\u76EE\u306E\u524D\u306E\u5974\u3089\u3092\u5168\u90E8\u3076\u3063\u98DB\u3070\u305D\u3046\u305C\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u306F\u3041\u2026\u2026\u306A\u308B\u3079\u304F\u5DFB\u304D\u8FBC\u307E\u308C\u305F\u304F\u306A\u3044\u3093\u3060\u3051\u3069\u2026\u2026\u300D",
          soulLine: "\u300C\u30D2\u30E3\u30C3\u30CF\u30FC\uFF01\u59CB\u307E\u3063\u305F\u306A\uFF01\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u52DD\u624B\u306B\u8EAB\u4F53\u3092\u52D5\u304B\u3055\u306A\u3044\u3067\u304F\u308C\u3088\u2026\u2026\u300D",
          soulLine: "\u300C\u3046\u308B\u305B\u3047\uFF01\u304A\u524D\u304C\u30D3\u30D3\u3063\u3066\u308B\u9593\u306B\u4FFA\u304C\u66B4\u308C\u3066\u3084\u308B\u3088\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u308C\u304F\u3089\u3044\u306A\u3089\u2026\u2026\u300D",
          soulLine: "\u300C\u305D\u3093\u306A\u5A01\u529B\u3058\u3083\u8DB3\u308A\u306D\u3047\u3088\uFF01\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3084\u3063\u3068\u51FA\u3066\u3044\u3063\u305F\u2026\u2026\u300D",
          soulLine: "\u300C\u30D2\u30E3\u30C3\u30CF\u30FC\uFF01\uFF01 \u81EA\u7531\u3060\u3041\uFF01\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u6291\u3048\u3089\u308C\u306A\u3044\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u3082\u3063\u3068\u3060\uFF01\u3082\u3063\u3068\u7834\u58CA\u3059\u308B\u3093\u3060\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u3063\u2026\u2026\u610F\u8B58\u304C\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u304A\u524D\u306F\u5BDD\u3066\u308D\u3002\u3053\u3053\u304B\u3089\u306F\u4FFA\u306E\u6642\u9593\u3060\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u2026\u2026\u3084\u308A\u3059\u304E\u3060\u3088\u3001\u307B\u3093\u3068\u306B\u3002\u300D",
          soulLine: "\u300C\u307E\u3060\u307E\u3060\u8DB3\u308A\u306D\u3047\u306A\uFF01\u6B21\u3060\u6B21\u3043\uFF01\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3046\u3063\u2026\u2026\u3060\u304B\u3089\u7121\u7406\u3060\u3063\u3066\u8A00\u3063\u305F\u306E\u306B\u2026\u2026\u300D",
          soulLine: "\u300C\u30C1\u30C3\u3001\u8ABF\u5B50\u306B\u4E57\u3063\u305F\u304B\u2026\u20265\u79D2\u5F8C\u306B\u500D\u8FD4\u3057\u3057\u3066\u3084\u308B\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u2026\u2026\u307E\u305F\u59CB\u307E\u308B\u306E\u304B\u3002\u6C17\u304C\u91CD\u3044\u3088\u3002\u300D",
          soulLine: "\u300C\u5F85\u305F\u305B\u305F\u306A\uFF01\u3053\u3063\u304B\u3089\u304C\u672C\u756A\u3060\u3001\u5168\u90E8\u3076\u3063\u58CA\u3059\u305E\uFF01\u300D"
        }
      ]
    }
  },
  null: {
    id: "null",
    name: "NULL",
    jpName: "\u30CC\u30EB",
    codename: "DREAMER-07",
    role: "\u7D14\u7C8B\u7A7A\u60F3\u30FB\u591A\u5F62\u614B\u30A2\u30BF\u30C3\u30AB\u30FC",
    summary: "\u30AF\u30ED\u30FC\u30F3\u9B42\u3092\u4E00\u5207\u4F7F\u308F\u305A\u3001\u81EA\u5206\u81EA\u8EAB\u306E\u7D14\u7C8B\u306A\u7A7A\u60F3\u3060\u3051\u3067\u6226\u3046\u5B64\u9AD8\u306E\u4F7F\u3044\u624B\u3002\u5263\u30FB\u5F3E\u30FB\u62F3\u30FB\u76FE\u30FB\u7FFC\u3092\u72B6\u6CC1\u306B\u5FDC\u3058\u3066\u5177\u73FE\u5316\u3059\u308B\u304C\u3001\u540C\u3058\u7A7A\u60F3\u3092\u7E70\u308A\u8FD4\u3059\u3068\u75B2\u52B4\u3059\u308B\u3002",
    personality: "\u5408\u7406\u7684\u3067\u30DE\u30A4\u30DA\u30FC\u30B9\u3002\u9B42\u306B\u983C\u308B\u6226\u3044\u3092\u5ACC\u3044\u3001\u98FD\u304D\u3063\u307D\u304F\u5E38\u306B\u9055\u3046\u767A\u60F3\u3078\u5207\u308A\u66FF\u3048\u306A\u304C\u3089\u6226\u3046\u3002",
    affinityNote: "\u7A7A\u60F3\u6B66\u5668\u30FB\u30AF\u30ED\u30FC\u30F3\u9B42\u306F\u975E\u6240\u6301\u3002\u5FC5\u8981\u306A\u77AC\u9593\u306B\u3060\u3051\u7D14\u767D\u306E\u7A7A\u60F3\u6B66\u88C5\u3092\u751F\u6210\u3059\u308B\u3002\u75B2\u52B4\u304C\u6E9C\u307E\u308B\u3068\u751F\u6210\u7269\u306B\u3072\u3073\u304C\u5165\u308B\u3002",
    color: "#e2e8f0",
    colorHex: 14870768,
    accentHex: 9741240,
    weapons: ["eraser"],
    passive: {
      name: "\u7A7A\u60F3\u75B2\u52B4",
      shortTag: "\u75B2\u52B4\u7BA1\u7406",
      desc: "BLADE\uFF0FSHOT\uFF0FFIST\uFF0FSHIELD\uFF0FWING\u3054\u3068\u306B\u72EC\u7ACB\u3057\u305F\u75B2\u52B4\u3092\u7BA1\u7406\uFF08100%\u219285%\u219265%\u219240%\u219220%\uFF09\u3002\u672A\u4F7F\u7528\u306E\u80FD\u529B\u306F\u6642\u9593\u7D4C\u904E\u3067\u56DE\u5FA9\uFF08\u5207\u308A\u66FF\u3048\u5373\u56DE\u5FA9\u306F\u4E0D\u53EF\uFF09\u3002"
    },
    normalDesc: "\u3010\u7A7A\u60F3\u8EE2\u63DB\u3011F\u30AD\u30FC\u3067BLADE(\u5263\u30FB\u8FD1\u63A5\u6247\u5F62)\u2192SHOT(\u5F3E\u30FB\u9060\u8DDD\u96E2\u76F4\u7DDA)\u2192FIST(\u62F3\u30FB\u77ED\u5C04\u7A0B\u5F37\u6253)\u3092\u5207\u66FF\uFF08CD1\u79D2\uFF09\u3002\u75B2\u52B4\u3067\u5A01\u529B\u30FB\u5C04\u7A0B\u304C\u4F4E\u4E0B\u3002",
    chargeDesc: "\u9078\u629E\u4E2D\u306E\u7A7A\u60F3\u5F62\u614B\u306B\u5FDC\u3058\u305F\u5F37\u5316\u653B\u6483\u3092\u653E\u3064\uFF08\u75B2\u52B4\u306E\u5F71\u97FF\u3092\u53D7\u3051\u308B\uFF09\u3002",
    releaseDesc: "\u3010\u7A7A\u60F3\u8EE2\u63DB\uFF08\u7A7A\u60F3\u89E3\u653E\u7F6E\u63DB\uFF09\u3011\u7A7A\u60F3\u89E3\u653E\u306E\u4EE3\u308F\u308A\u306BBLADE\u2192SHOT\u2192FIST\u3092\u5207\u308A\u66FF\u3048\u308B\uFF08CD1\u79D2\uFF09\u3002\u672A\u4F7F\u7528\u306E\u7A7A\u60F3\u3092\u4F11\u307E\u305B\u3066\u75B2\u52B4\u3092\u56DE\u5FA9\u3055\u305B\u308B\u3002",
    appearance: {
      coatColor: 988970,
      accentColor: 16317180,
      secondaryColor: 16777215,
      hairColor: 14870768,
      scaleX: 0.96,
      scaleY: 1.02,
      scaleZ: 0.96,
      outfitStyle: "void_coat"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u3059\u308B\u306E\u306B\u3001\u9B42\u306A\u3093\u3066\u5FC5\u8981\u306A\u3044\u3002\u300D",
          soulLine: ""
        },
        {
          dreamerLine: "\u300C\u540C\u3058\u3053\u3068\u3070\u3063\u304B\u308A\u8003\u3048\u3066\u3089\u308C\u306A\u3044\u3093\u3060\u3088\u3002\u300D",
          soulLine: ""
        },
        {
          dreamerLine: "\u300C\u5263\u3001\u5F3E\u3001\u62F3\u3001\u76FE\u3001\u7FFC\u2026\u2026\u5FC5\u8981\u306A\u6642\u306B\u5FC5\u8981\u306A\u5F62\u3060\u3051\u51FA\u305B\u3070\u3044\u3044\u3002\u300D",
          soulLine: ""
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u3059\u308B\u306E\u306B\u3001\u9B42\u306A\u3093\u3066\u5FC5\u8981\u306A\u3044\u3002\u4E00\u4EBA\u3067\u884C\u304F\u3002\u300D",
          soulLine: ""
        },
        {
          dreamerLine: "\u300C\u540C\u3058\u3053\u3068\u3070\u3063\u304B\u308A\u8003\u3048\u3066\u3089\u308C\u306A\u3044\u3093\u3060\u3088\u3002\u6B21\u3005\u5207\u308A\u66FF\u3048\u308B\u3002\u300D",
          soulLine: ""
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u6B63\u9762\u306B\u7A7A\u60F3\u76FE\u2014\u2014\u9632\u3044\u3067\u8FD4\u3059\u3002\u300D",
          soulLine: ""
        },
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u7FFC\u3001\u5C55\u958B\u3002\u969C\u5BB3\u7269\u3054\u3068\u8D8A\u3048\u3066\u3044\u304F\u3002\u300D",
          soulLine: ""
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u8EE2\u63DB\u3002\u540C\u3058\u5F62\u306F\u98FD\u304D\u305F\u3002\u300D",
          soulLine: ""
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u5168\u90E8\u307E\u3068\u3081\u3066\u5177\u73FE\u5316\u3059\u308B\u2014\u2014\u9023\u7D9A\u7A7A\u60F3\u3001IMAGINATION COMBO\uFF01\u300D",
          soulLine: ""
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u9B42\u304C\u306A\u304F\u3066\u3082\u3001\u3053\u308C\u3067\u5341\u5206\u3060\u3002\u300D",
          soulLine: ""
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u2026\u2026\u7A7A\u60F3\u304C\u6469\u8017\u3057\u305F\u304B\u3002\u5C11\u3057\u982D\u3092\u4F11\u3081\u308B\u3002\u300D",
          soulLine: ""
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u601D\u8003\u30EA\u30BB\u30C3\u30C8\u5B8C\u4E86\u3002\u6B21\u306F\u5225\u306E\u7D44\u307F\u7ACB\u3066\u3067\u884C\u304F\u3002\u300D",
          soulLine: ""
        }
      ]
    }
  },
  mirror: {
    id: "mirror",
    name: "MIRROR",
    jpName: "\u30DF\u30E9\u30FC",
    codename: "DREAMER-08",
    role: "\u93E1\u50CF\u30FB\u53CD\u5C04\u30BF\u30AF\u30C6\u30A3\u30B7\u30E3\u30F3",
    summary: "\u9280\u30FB\u767D\u30FB\u9ED2\u306E\u5DE6\u53F3\u5BFE\u79F0\u306A\u88C5\u3044\u3067\u624B\u93E1\u3092\u64CD\u308B\u6226\u8853\u5BB6\u3002\u672C\u4F53\u3068\u540C\u3058\u59FF\u306E\u93E1\u50CF\u3092\u751F\u6210\u3057\u3066\u901A\u5E38\u653B\u6483\u3092\u6A21\u5023\u30FB\u53CD\u5C04\u3055\u305B\u3001\u77AC\u6642\u306E\u4F4D\u7F6E\u4EA4\u63DB\u3067\u6575\u3092\u7FFB\u5F04\u3059\u308B\u3002",
    personality: "\u81EA\u4FE1\u5BB6\u3067\u7B56\u7565\u5BB6\u3002\u9B42\u3068\u5B8C\u5168\u306B\u540C\u3058\u601D\u8003\u56DE\u8DEF\u3092\u6301\u3061\u3001\u540C\u3058\u30BF\u30A4\u30DF\u30F3\u30B0\u3067\u540C\u3058\u3053\u3068\u3092\u8A00\u3063\u3066\u306F\u8A00\u3044\u4E89\u3046\u3002",
    affinityNote: "\u624B\u93E1\u306B\u5BBF\u308B\u9B42\u300C\u30AB\u30AC\u30DF\u300D\u3068\u306F\u5B8C\u5168\u306B\u540C\u4E00\u4EBA\u683C\u3002\u606F\u304C\u5408\u3044\u3059\u304E\u3066\u540C\u6642\u306B\u540C\u3058\u53F0\u8A5E\u3092\u767A\u3057\u3066\u306F\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D\u3068\u30C4\u30C3\u30B3\u307F\u5408\u3046\u3002",
    color: "#cbd5e1",
    colorHex: 13358561,
    accentHex: 3718648,
    weapons: ["handmirror"],
    passive: {
      name: "\u540C\u4E00\u4EBA\u683C",
      shortTag: "\u540C\u671F\u4EBA\u683C",
      desc: "\u672C\u4EBA\u3068\u9B42\u304C\u540C\u3058\u30BF\u30A4\u30DF\u30F3\u30B0\u3067\u540C\u3058\u53F0\u8A5E\u3092\u767A\u3059\u308B\u3053\u3068\u304C\u3042\u308B\uFF08\u76F4\u63A5\u7684\u306A\u653B\u6483\u529B\u5897\u52A0\u306A\u3057\uFF09\u3002\u93E1\u50CF\u3068\u306E\u9023\u643A\u3068\u4F4D\u7F6E\u4EA4\u63DB\u3067\u6226\u5834\u3092\u652F\u914D\u3059\u308B\u3002"
    },
    normalDesc: "\u3010\u53CD\u5C04\u5149\u3011\u624B\u93E1\u304B\u3089\u76F4\u7DDA\u72B6\u306E\u5149\u7DDA\u3092\u767A\u5C04\u3002\u5C02\u7528\u306E\u93E1\u50CF\u3067\u5149\u7DDA\u3092\u53CD\u5C04\u3067\u304D\u308B\uFF08\u901A\u5E38\u306E\u58C1\u3067\u306F\u53CD\u5C04\u3057\u306A\u3044\u30FB\u53CD\u5C04\u4E0A\u9650\u3042\u308A\uFF09\u3002",
    chargeDesc: "\u3010\u53CE\u675F\u53CD\u5C04\u5149\u3011\u9AD8\u51FA\u529B\u306E\u76F4\u7DDA\u53CD\u5C04\u5149\u7DDA\u3092\u653E\u3064\uFF08\u93E1\u50CF\u3067\u53CD\u5C04\u53EF\u80FD\uFF09\u3002",
    releaseDesc: "\u3010\u591A\u91CD\u53CD\u5C04\u3011\u901A\u5E38\u653B\u6483\u306E\u5149\u7DDA\u304C\u93E1\u50CF\u3067\u591A\u91CD\u53CD\u5C04\u3057\u3001\u93E1\u50CF\u304C\u672C\u4EBA\u306E\u901A\u5E38\u653B\u6483\u3092\u540C\u671F\u6A21\u5023\u3059\u308B\uFF08\u518D\u5E30\u8907\u88FD\u306A\u3057\u30FB\u6700\u592712\u79D2\uFF09\u3002",
    appearance: {
      coatColor: 1976635,
      accentColor: 14870768,
      secondaryColor: 16777215,
      hairColor: 15857145,
      scaleX: 0.96,
      scaleY: 1,
      scaleZ: 0.96,
      outfitStyle: "prism_cape"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D",
          soulLine: "\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u5DE6\u53F3\u5BFE\u79F0\u3053\u305D\u81F3\u9AD8\u306E\u7F8E\u3057\u3055\u3060\u308D\u3002\u300D",
          soulLine: "\u300C\u5DE6\u53F3\u5BFE\u79F0\u3053\u305D\u81F3\u9AD8\u306E\u7F8E\u3057\u3055\u3060\u308D\u3002\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u30CF\u30E2\u308B\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3069\u3063\u3061\u304C\u672C\u7269\u304B\u3001\u76F8\u624B\u306B\u306F\u4E00\u751F\u898B\u629C\u3051\u306A\u3044\u3055\u3002\u300D",
          soulLine: "\u300C\u3069\u3063\u3061\u304C\u672C\u7269\u304B\u3001\u76F8\u624B\u306B\u306F\u4E00\u751F\u898B\u629C\u3051\u306A\u3044\u3055\u3002\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u3060\u304B\u3089\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D",
          soulLine: "\u300C\u4FFA\u306E\u4F5C\u6226\u306F\u5B8C\u74A7\u3060\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u93E1\u50CF\u3092\u7F6E\u3044\u3066\u3001\u4E00\u6C17\u306B\u7FFB\u5F04\u3057\u3066\u3084\u308B\u3002\u300D",
          soulLine: "\u300C\u93E1\u50CF\u3092\u7F6E\u3044\u3066\u3001\u4E00\u6C17\u306B\u7FFB\u5F04\u3057\u3066\u3084\u308B\u3002\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u88AB\u305B\u308B\u306A\u3088\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u93E1\u50CF\u751F\u6210\u2014\u2014\u305D\u3063\u3061\u304C\u672C\u7269\u306B\u898B\u3048\u308B\u3060\u308D\uFF1F\u300D",
          soulLine: "\u300C\u93E1\u50CF\u751F\u6210\u2014\u2014\u305D\u3063\u3061\u304C\u672C\u7269\u306B\u898B\u3048\u308B\u3060\u308D\uFF1F\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u53CD\u8EE2\uFF01\u4F4D\u7F6E\u3092\u5165\u308C\u66FF\u3048\u308B\uFF01\u300D",
          soulLine: "\u300C\u53CD\u8EE2\uFF01\u4F4D\u7F6E\u3092\u5165\u308C\u66FF\u3048\u308B\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u30BF\u30A4\u30DF\u30F3\u30B0\u307E\u3067\u4E00\u7DD2\u304B\u3088\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u89E3\u653E\u2014\u2014\u591A\u91CD\u53CD\u5C04\u3001\u5C55\u958B\uFF01\u300D",
          soulLine: "\u300C\u7A7A\u60F3\u89E3\u653E\u2014\u2014\u591A\u91CD\u53CD\u5C04\u3001\u5C55\u958B\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u93E1\u306E\u4E16\u754C \u2014 MIRROR WORLD\uFF01\u300D",
          soulLine: "\u300C\u93E1\u306E\u4E16\u754C \u2014 MIRROR WORLD\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u3053\u3053\u3060\u3051\u306F\u63C3\u3063\u3066\u3082\u3044\u3044\u304B\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u93E1\u306E\u5411\u3053\u3046\u5074\u307E\u3067\u8A08\u7B97\u901A\u308A\u3060\u3002\u300D",
          soulLine: "\u300C\u93E1\u306E\u5411\u3053\u3046\u5074\u307E\u3067\u8A08\u7B97\u901A\u308A\u3060\u3002\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u304F\u305D\u3063\u3001\u93E1\u304C\u5272\u308C\u305F\u304B\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u304F\u305D\u3063\u3001\u93E1\u304C\u5272\u308C\u305F\u304B\u2026\u2026\uFF01\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u4ECA\u304F\u3089\u3044\u9ED9\u3063\u3066\u308D\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u93E1\u3092\u8CBC\u308A\u76F4\u3057\u305F\u3002\u4ED5\u5207\u308A\u76F4\u3057\u3060\u3002\u300D",
          soulLine: "\u300C\u93E1\u3092\u8CBC\u308A\u76F4\u3057\u305F\u3002\u4ED5\u5207\u308A\u76F4\u3057\u3060\u3002\u300D \u2026\u2026\u4E8C\u4EBA\u300C\u3060\u304B\u3089\u771F\u4F3C\u3059\u3093\u306A\uFF01\u300D"
        }
      ]
    }
  },
  click: {
    id: "click",
    name: "CLICK",
    jpName: "\u30AF\u30EA\u30C3\u30AF",
    codename: "DREAMER-09",
    role: "\u4F4D\u7F6E\u64CD\u4F5C\u30FB\u6226\u5834\u5236\u5FA1\u30C6\u30AF\u30CB\u30B7\u30E3\u30F3",
    summary: "\u9ED2\u30B8\u30E3\u30B1\u30C3\u30C8\u306B\u30B7\u30A2\u30F3\uFF06\u9EC4\u7DD1\u306E\u96FB\u5B50\u88C5\u98FE\u3092\u7E8F\u3044\u3001\u30EF\u30A4\u30E4\u30EC\u30B9\u30DE\u30A6\u30B9\u3067\u6226\u5834\u305D\u306E\u3082\u306E\u3092UI\u306E\u3088\u3046\u306B\u64CD\u4F5C\u3059\u308B\u30C6\u30AF\u30CB\u30AB\u30EB\u578B\u3002\u30C9\u30E9\u30C3\u30B0\u5F15\u304D\u5BC4\u305B\u30FB\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u30FB\u30A6\u30A3\u30F3\u30C9\u30A6\u914D\u7F6E\u3067\u76E4\u9762\u3092\u5236\u5727\u3059\u308B\u3002",
    personality: "\u624B\u5148\u304C\u5668\u7528\u3067\u5408\u7406\u7684\u306A\u64CD\u4F5C\u30AA\u30BF\u30AF\u3002\u9B42\u304C\u52DD\u624B\u306B\u30AB\u30FC\u30BD\u30EB\u3092\u52D5\u304B\u3059\u305F\u3073\u306B\u8A00\u3044\u5408\u3044\u306B\u306A\u308B\u3002",
    affinityNote: "\u30EF\u30A4\u30E4\u30EC\u30B9\u30DE\u30A6\u30B9\u306B\u5BBF\u308B\u9B42\u300C\u30DD\u30A4\u30F3\u30BF\u300D\u3068\u306F\u64CD\u4F5C\u6A29\u3092\u5DE1\u3063\u3066\u3044\u3064\u3082\u53E3\u55A7\u5629\u3002\u3068\u306F\u3044\u3048\u76E4\u9762\u5236\u5FA1\u306E\u30B3\u30F3\u30D3\u30CD\u30FC\u30B7\u30E7\u30F3\u306F\u629C\u7FA4\u3002",
    color: "#22d3ee",
    colorHex: 2282478,
    accentHex: 10741301,
    weapons: ["mouse"],
    passive: {
      name: "\u30DD\u30A4\u30F3\u30BF\u30FC",
      shortTag: "\u76E4\u9762\u64CD\u4F5C",
      desc: "\u7167\u6E96\u6642\u306B\u30AB\u30FC\u30BD\u30EB\u3068\u6307\u5B9A\u7BC4\u56F2\u3092\u660E\u78BA\u306B\u8868\u793A\u3002\u6575\u306E\u4F4D\u7F6E\u64CD\u4F5C\u30FB\u7BC4\u56F2\u5236\u5FA1\u30FB\u30A6\u30A3\u30F3\u30C9\u30A6\u969C\u5BB3\u7269\u914D\u7F6E\u3067\u6226\u3046\u30C6\u30AF\u30CB\u30AB\u30EB\u578B\uFF08\u76F4\u63A5\u706B\u529B\u306F\u63A7\u3048\u3081\uFF09\u3002"
    },
    normalDesc: "\u3010\u30AF\u30EA\u30C3\u30AF\u3011\u6307\u5B9A\u4F4D\u7F6E\u306B\u5DE8\u5927\u30AB\u30FC\u30BD\u30EB\u3092\u51FA\u73FE\u3055\u305B\u3001\u77ED\u3044\u5186\u5F62\u4E88\u5146\u306E\u5F8C\u306B\u5C0F\u885D\u6483\u3067\u30C0\u30E1\u30FC\u30B8\u3002",
    chargeDesc: "\u3010\u30ED\u30F3\u30B0\u30AF\u30EA\u30C3\u30AF\u3011\u6307\u5B9A\u4F4D\u7F6E\u3078\u5E83\u3081\u306E\u30AF\u30EA\u30C3\u30AF\u885D\u6483\u6CE2\u3092\u767A\u751F\u3055\u305B\u308B\u3002",
    releaseDesc: "\u3010\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7 \u2014 DESKTOP WORLD\u3011\u5468\u56F2\u3092\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u5316\u3057\u3001\u72EC\u7ACB\u8010\u4E45\u529B\u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u578B\u969C\u5BB3\u7269\u3092\u6700\u59273\u679A\u751F\u6210\uFF08\u30C9\u30E9\u30C3\u30B0\u3067\u79FB\u52D5\u53EF\u30FB\u7D42\u4E86\u6642\u6D88\u53BB\uFF09\u3002",
    appearance: {
      coatColor: 988970,
      accentColor: 2282478,
      secondaryColor: 10741301,
      hairColor: 1976635,
      scaleX: 0.97,
      scaleY: 1,
      scaleZ: 0.97,
      outfitStyle: "cursor_jacket"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u52DD\u624B\u306B\u64CD\u4F5C\u3059\u3093\u306A\uFF01\u300D",
          soulLine: "\u300C\u3058\u3083\u3042\u81EA\u5206\u3067\u30AF\u30EA\u30C3\u30AF\u3057\u308D\u3088\uFF01\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30AB\u30FC\u30BD\u30EB\u4F4D\u7F6E\u306F\u4FFA\u304C\u5408\u308F\u305B\u308B\u3002\u52DD\u624B\u306B\u30C9\u30E9\u30C3\u30B0\u3059\u308B\u306A\u3088\u3002\u300D",
          soulLine: "\u300C\u307B\u3089\u307B\u3089\u3001\u305D\u3053\u5F15\u3063\u5F35\u308C\u3070\u4E00\u767A\u3060\u308D\uFF1F\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30A6\u30A3\u30F3\u30C9\u30A6\u914D\u7F6E\u3082\u53F3\u30AF\u30EA\u30C3\u30AF\u3082\u3001\u5168\u90E8\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8\u901A\u308A\u306B\u884C\u304F\u3002\u300D",
          soulLine: "\u300C\u4E86\u89E3\u3063\uFF01\u6226\u5834\u307E\u308B\u3054\u3068\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u5316\u3057\u3066\u3084\u308D\u3046\u305C\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u52DD\u624B\u306B\u64CD\u4F5C\u3059\u3093\u306A\uFF01\u2026\u2026\u3088\u3057\u3001\u30AB\u30FC\u30BD\u30EB\u63A5\u7D9A\u5B8C\u4E86\u3002\u300D",
          soulLine: "\u300C\u3058\u3083\u3042\u81EA\u5206\u3067\u30AF\u30EA\u30C3\u30AF\u3057\u308D\u3088\uFF01\u76E4\u9762\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u958B\u59CB\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u4F4D\u7F6E\u53D6\u308A\u304C\u3059\u3079\u3066\u3060\u3002\u6575\u306E\u914D\u7F6E\u3092\u5D29\u3059\u3002\u300D",
          soulLine: "\u300C\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u7684\u78BA\u306B\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u3084\u308B\u305C\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u305D\u3053\u3001\u30C9\u30E9\u30C3\u30B0\u3067\u52D5\u304B\u3059\uFF01\u300D",
          soulLine: "\u300C\u306F\u3044\u9078\u629E\u5B8C\u4E86\uFF01\u3053\u3063\u3061\u3078\u5F15\u3063\u5F35\u308B\u305C\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u5C55\u958B\u2014\u2014\u5373\u5EA7\u306B\u9078\u3076\uFF01\u300D",
          soulLine: "\u300CMOVE\u304BPROTECT\u304BATTACK\u304B\u3001\u65E9\u304F\u6C7A\u3081\u308D\u3088\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7A7A\u60F3\u89E3\u653E\u2014\u2014\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u5C55\u958B\uFF01\u300D",
          soulLine: "\u300CDESKTOP WORLD\u8D77\u52D5\uFF01\u30A6\u30A3\u30F3\u30C9\u30A6\u4E26\u3079\u3066\u5C01\u9396\u3059\u308B\u305C\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u307E\u3068\u3081\u3066\u9078\u629E\u3059\u308B\u2014\u2014\u7BC4\u56F2\u9078\u629E\u3001SELECT ALL\uFF01\u300D",
          soulLine: "\u300C\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF01\u4E00\u6C17\u306B\u30C9\u30E9\u30C3\u30B0\u79FB\u52D5\u3060\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u30BF\u30B9\u30AF\u5B8C\u4E86\u3002\u914D\u7F6E\u901A\u308A\u3060\u3002\u300D",
          soulLine: "\u300C\u30CA\u30A4\u30B9\u64CD\u4F5C\uFF01\u307B\u3089\u3001\u4FFA\u306E\u8A00\u3063\u305F\u901A\u308A\u3060\u308D\uFF1F\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u304F\u3063\u3001\u8AA4\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u304B\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u3060\u304B\u3089\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3058\u3083\u306A\u3044\u3063\u3066\uFF015\u79D2\u5F8C\u306B\u3084\u308A\u76F4\u3057\u3060\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u30AB\u30FC\u30BD\u30EB\u518D\u63A5\u7D9A\u3002\u6B21\u306F\u30DF\u30B9\u3089\u306A\u3044\u3002\u300D",
          soulLine: "\u300C\u52DD\u624B\u306B\u64CD\u4F5C\u3059\u3093\u306A\u3063\u3066\u8A00\u3046\u306A\u3088\u3001\u3061\u3083\u3093\u3068\u5408\u308F\u305B\u308B\u304B\u3089\uFF01\u300D"
        }
      ]
    }
  },
  programmer: {
    id: "programmer",
    name: "NORMAL PROGRAMMER",
    jpName: "\u30CE\u30FC\u30DE\u30EB\u30D7\u30ED\u30B0\u30E9\u30DE\u30FC",
    codename: "DREAMER-10",
    role: "\u8A2D\u7F6E\u30FB\u59A8\u5BB3\u30FB\u53EC\u559A\u30FB\u652F\u63F4",
    summary: "\u6DF7\u6C8C\u3068\u3057\u305F\u30B2\u30FC\u30E0\u4F5C\u308A\u304C\u5927\u597D\u304D\u306A\u4E2D\u5B66\u751F\u3068\u3001\u54C1\u8CEA\u3068\u8EFD\u91CF\u5316\u3092\u611B\u3059\u308B\u30AF\u30ED\u30FC\u30F3\u9B42\u306E\u30B3\u30F3\u30D3\u3002\u6D6E\u904A\u3059\u308B\u30CE\u30FC\u30C8PC\u3067\u30B3\u30FC\u30C9\u5F3E\u30FB\u30D0\u30B0\u9818\u57DF\u30FB\u6700\u9069\u5316\u30FB\u81EA\u4F5C\u30B2\u30FC\u30E0\u4E16\u754C\u3092\u73FE\u5B9F\u3067\u5B9F\u884C\u3059\u308B\u3002",
    personality: "\u81EA\u7531\u5954\u653E\u3067\u697D\u3057\u305D\u3046\u306A\u4E2D\u5B66\u751F\u3002\u9762\u767D\u3055\u3084\u65B0\u6A5F\u80FD\u512A\u5148\u3067\u7A81\u3063\u8D70\u308B\u304C\u3001\u30B2\u30FC\u30E0\u4F5C\u308A\u3078\u306E\u60C5\u71B1\u3067\u306F\u53B3\u683C\u306A\u9B42\u3068\u5B8C\u5168\u306B\u610F\u6C17\u6295\u5408\u3057\u3066\u3044\u308B\u3002",
    affinityNote: "\u30CE\u30FC\u30C8PC\u306B\u5BBF\u308B\u30E1\u30AC\u30CD\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30EA\u30F3\u30C8\u300D\u306F\u54C1\u8CEA\u30FB\u30D0\u30E9\u30F3\u30B9\u30FB\u30D0\u30B0\u4FEE\u6B63\u91CD\u8996\u3002\u65B9\u5411\u6027\u306F\u771F\u9006\u3067\u3082\u300C\u30B2\u30FC\u30E0\u3092\u4F5C\u308B\u306E\u304C\u5927\u597D\u304D\u300D\u3068\u3044\u3046\u4E00\u70B9\u3067\u6700\u5F37\u306E\u30BF\u30C3\u30B0\u3002",
    color: "#a3e635",
    colorHex: 10741301,
    accentHex: 3718648,
    weapons: ["laptop"],
    passive: {
      name: "CHAOS & QUALITY",
      shortTag: "\u54C1\u8CEA\u5747\u8861",
      desc: "\u5408\u8A08100%\u306E\u5C02\u7528\u30B2\u30FC\u30B8\uFF08\u521D\u671F50:50\uFF09\u3002\u30B9\u30AD\u30EB1\u3067CHAOS+20\u3001\u30B9\u30AD\u30EB2\u3067QUALITY+20\u3002CHAOS 80%\u4EE5\u4E0A\u3067\u30D0\u30B0\u5F37\u5316\uFF06\u7A7A\u60F3\u6D88\u8CBB\u5897\u3001QUALITY 80%\u4EE5\u4E0A\u3067\u653B\u6483\u5B89\u5B9A\uFF06\u7A7A\u60F3\u6D88\u8CBB\u6E1B\uFF06\u30D0\u30B0\u5F31\u5316\u3002"
    },
    normalDesc: "\u3010HELLO WORLD\u3011\u30CE\u30FC\u30C8PC\u304B\u3089\u30B3\u30FC\u30C9\u5F3E\u30923\u9023\u5C04\uFF081,2\u767A\u76EE\u306F\u901A\u5E38\u30013\u767A\u76EE\u306F\u6575\u3092\u8CAB\u901A\uFF09\u3002\u547D\u4E2D\u6642\u306B\u6587\u5B57\u30FB\u8A18\u53F7\u306E\u65AD\u7247\u304C\u98DB\u3073\u6563\u308B\u3002",
    chargeDesc: "\u3010COMPILATION BURST\u3011\u8CAB\u901A\u3059\u308B3WAY\u30B3\u30FC\u30C9\u5F3E\u3092\u4E00\u6589\u9001\u4FE1\u3059\u308B\u3002",
    releaseDesc: "\u3010\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8 \u2014 VERSION UPDATE\u3011v2.0.0\u901A\u77E5\u3092\u8868\u793A\u305712\u79D2\u9593\u5F37\u5316\u3002\u901A\u5E38\u5F3E\u304C\u547D\u4E2D\u6642\u5206\u88C2\uFF08\u518D\u5206\u88C2\u306A\u3057\uFF09\u30FB\u30D0\u30B0\u9818\u57DF\u304C\u6575\u3078\u8FFD\u5C3E\u79FB\u52D5\u30FB\u6700\u9069\u5316\u3092\u5468\u56F2\u306E\u5473\u65B9\u306B\u3082\u534A\u5206\u4ED8\u4E0E\u30FB\u5FC5\u6BBA\u6280\u306B\u5C02\u7528\u30AE\u30DF\u30C3\u30AF\u8FFD\u52A0\u3002",
    appearance: {
      coatColor: 1120295,
      accentColor: 10741301,
      secondaryColor: 3718648,
      hairColor: 1976635,
      scaleX: 0.96,
      scaleY: 0.96,
      scaleZ: 0.96,
      outfitStyle: "coder_hoodie"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u30AB\u30AA\u30B9\u306A\u30B2\u30FC\u30E0\u4F5C\u308D\u3046\u305C\uFF01\u300D",
          soulLine: "\u300C\u307E\u305A\u4ED5\u69D8\u66F8\u3092\u66F8\u3051\u300D"
        },
        {
          dreamerLine: "\u300C\u3068\u308A\u3042\u3048\u305A\u52D5\u3044\u305F\uFF01\u300D",
          soulLine: "\u300C\u52D5\u3051\u3070\u3044\u3044\u3063\u3066\u3082\u3093\u3058\u3083\u306A\u3044\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u65B0\u6A5F\u80FD10\u500B\u304F\u3089\u3044\u3076\u3061\u8FBC\u3093\u3067\u3082\u3044\u3044\uFF1F\u300D",
          soulLine: "\u300C\u30D5\u30EC\u30FC\u30E0\u30EC\u30FC\u30C8\u3068\u30D0\u30E9\u30F3\u30B9\u3092\u8003\u3048\u308D\u3002\u2026\u2026\u3060\u304C\u3001\u9762\u767D\u3044\u6848\u306A\u3089\u901A\u3059\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u30AB\u30AA\u30B9\u306A\u30B2\u30FC\u30E0\u4F5C\u308D\u3046\u305C\uFF01\u300D",
          soulLine: "\u300C\u307E\u305A\u4ED5\u69D8\u66F8\u3092\u66F8\u3051\u300D"
        },
        {
          dreamerLine: "\u300C\u30D3\u30EB\u30C9\u901A\u3063\u305F\uFF01\u5B9F\u6226\u30C6\u30B9\u30C8\u958B\u59CB\u3060\uFF01\u300D",
          soulLine: "\u300C\u30C6\u30B9\u30C8\u306A\u3057\u3067\u672C\u756A\u306B\u51FA\u3059\u306A\u3068\u8A00\u3063\u305F\u306F\u305A\u3060\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u4ED5\u69D8\u3063\u3066\u3053\u3068\u306B\u3057\u3088\u3046\uFF01\u300D",
          soulLine: "\u300C\u30D0\u30B0\u3092\u4ED5\u69D8\u306B\u3059\u308B\u306A\uFF01\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3048\u3063\u3001\u9762\u767D\u3044\u3068\u3053\u308D\u307E\u3067\u6D88\u3057\u3066\u306A\u3044\uFF1F\u300D",
          soulLine: "\u300C\u7121\u99C4\u306A\u51E6\u7406\u3092\u5168\u90E8\u6D88\u3057\u305F\u305E\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300Cv2.0.0\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u516C\u958B\uFF01\u65B0\u6A5F\u80FD\u8FFD\u52A0\u3057\u305F\u3088\uFF01\u300D",
          soulLine: "\u300C\u65E2\u77E5\u306E\u30D0\u30B0\u304C3\u4EF6\u6B8B\u3063\u3066\u308B\u3093\u3060\u304C\u2026\u2026\u307E\u3042\u3001\u4ECA\u3060\u3051\u8A31\u53EF\u3059\u308B\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u65B0\u4F5C\u516C\u958B\uFF01\uFF01 \u4FFA\u306E\u65B0\u4F5C\u30B2\u30FC\u30E0\u3001\u30D7\u30EC\u30A4\u3057\u3066\u304F\u308C\uFF01\u300D",
          soulLine: "\u300C\u307E\u3060\u5B8C\u6210\u3057\u3066\u306A\u3044\uFF01\u307E\u3060\u30D9\u30FC\u30BF\u7248\u306A\u3093\u3060\u3051\u3069\uFF01\uFF1F\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u795E\u30B2\u30FC\u5B8C\u6210\uFF01\u300D",
          soulLine: "\u300C\u307E\u3060\u6539\u5584\u70B9\u304C\u3042\u308B\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u30AF\u30E9\u30C3\u30B7\u30E5\u3057\u305F\u2026\u2026\u300D",
          soulLine: "\u300C\u30A8\u30E9\u30FC\u30ED\u30B0\u3092\u78BA\u8A8D\u3057\u308D\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u518D\u8D77\u52D5\u5B8C\u4E86\uFF01\u30DB\u30C3\u30C8\u30D5\u30A3\u30C3\u30AF\u30B9\u5F53\u3066\u305F\u3088\uFF01\u300D",
          soulLine: "\u300C\u4ECA\u5EA6\u3053\u305D\u518D\u73FE\u624B\u9806\u3092\u6F70\u3057\u3066\u6226\u3046\u305E\u300D"
        }
      ]
    }
  },
  editor: {
    id: "editor",
    name: "EDITOR",
    jpName: "\u30A8\u30C7\u30A3\u30BF\u30FC",
    codename: "DREAMER-11",
    role: "\u9AD8\u6A5F\u52D5\u30FB\u8FD1\u63A5\u653B\u6483\u30FB\u5730\u5F62\u64CD\u4F5C",
    summary: "\u9ED2\u7E01\u30E1\u30AC\u30CD\u304C\u672C\u4F53\u306E\u52D5\u753B\u6295\u7A3F\u8005\u3068\u3001\u52D5\u753B\u7DE8\u96C6\u306E\u9054\u4EBA\u30AF\u30ED\u30FC\u30F3\u9B42\u306E\u30B3\u30F3\u30D3\u3002\u500D\u901F\u306E\u7A7A\u60F3\u5263\u30FB\u5730\u5F62\u30AB\u30C3\u30C8\u30FB1024\u500D\u901F\u7A81\u9032\u30FB\u52D5\u753B\u6295\u7A3F\u5F3E\u5E55\u3067\u73FE\u5B9F\u4E16\u754C\u3092\u7DE8\u96C6\u3057\u3066\u6226\u3046\u3002",
    personality: "\u660E\u308B\u304F\u30CE\u30EA\u306E\u826F\u3044\u52D5\u753B\u6295\u7A3F\u8005\u3002\u9762\u767D\u3044\u4F01\u753B\u3068\u64AE\u308C\u9AD8\u304C\u5927\u597D\u304D\u3060\u304C\u3001\u30E1\u30AC\u30CD\u304C\u843D\u3061\u308B\u3068\u6975\u7AEF\u306B\u76EE\u304C\u60AA\u304F\u306A\u308B\u3002",
    affinityNote: "\u30E1\u30AC\u30CD\u306B\u5BBF\u308B\u7D2B\u306E\u9B42\u300C\u30C6\u30ED\u30C3\u30D7\u300D\u306F\u69CB\u6210\u3068\u5206\u304B\u308A\u3084\u3059\u3055\u91CD\u8996\u3002\u30DC\u30B1\u308B\u4F7F\u7528\u8005\u3078\u300C\u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u300D\u3068\u51B7\u9759\u306B\u30C4\u30C3\u30B3\u307F\u3064\u3064\u5B8C\u74A7\u306B\u7DE8\u96C6\u3092\u4ED5\u4E0A\u3052\u308B\u3002",
    color: "#a855f7",
    colorHex: 11032055,
    accentHex: 15680580,
    weapons: ["glasses"],
    passive: {
      name: "\u30E1\u30AC\u30CD\u304C\u672C\u4F53",
      shortTag: "\u672C\u4F53\u7BA1\u7406",
      desc: "\u5927\u304D\u306A\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u53D7\u3051\u308B\u3068\u30E1\u30AC\u30CD\u304C\u5730\u9762\u306B\u843D\u3061\u308B\u3053\u3068\u304C\u3042\u308B\uFF08\u5185\u90E8CD20\u79D2\uFF09\u3002\u7D1B\u5931\u4E2D\u306F\u901A\u5E38\u5C04\u7A0B\u4F4E\u4E0B\u30FB\u4E00\u90E8\u80FD\u529B\u4E0D\u53EF\u30FB\u7167\u6E96\u7CBE\u5EA6\u4F4E\u4E0B\u3002\u8FD1\u3065\u3044\u3066\u56DE\u53CE\u3001\u307E\u305F\u306F5\u79D2\u5F8C\u306B\u9B42\u304C\u547C\u3073\u623B\u3059\u3002"
    },
    normalDesc: "\u3010\u30D4\u30C3\u30C1\u5909\u66F4 \u2014 PITCH UP\u3011\u7A7A\u60F3\u5263\u30673\u9023\u7D9A\u8FD1\u63A5\u65AC\u6483\u3002\u9023\u7D9A\u653B\u6483\u3059\u308B\u307B\u3069\u901F\u5EA6\uFF06\u653B\u6483\u97F3\u30D4\u30C3\u30C1\u304C\u4E0A\u6607\uFF081.0\u21921.15\u21921.3\u21921.5\u2192\u6700\u59272.0\u500D\uFF09\u3002\u30B3\u30F3\u30DC\u547D\u4E2D\u3067\u3044\u3044\u306D+1\u3002",
    chargeDesc: "\u3010\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u30B9\u30E9\u30C3\u30B7\u30E5\u3011\u5E83\u7BC4\u56F2\u306E\u7A7A\u60F3\u5263\u4E00\u9583\u3092\u653E\u3064\u3002",
    releaseDesc: "\u3010\u7DE8\u96C6\u90E8\u5C4B \u2014 MY STUDIO\u3011\u534A\u5F845m\u30FB\u6700\u592712\u79D2\u306E\u7DE8\u96C6\u90E8\u5C4B\u3092\u8A2D\u7F6E\u3002\u9818\u57DF\u5185\u3067\u7A7A\u60F3\u529B\u56DE\u5FA9+5/s\u30FB\u901A\u5E38\u653B\u6483\u901F\u5EA6+30%\u30FBCD\u9032\u884C+25%\u30FB\u3044\u3044\u306D/\u30B3\u30E1\u30F3\u30C8\u7372\u5F971.5\u500D\uFF08\u6575\u3082\u4FB5\u5165\u53EF\uFF09\u3002",
    appearance: {
      coatColor: 3871316,
      accentColor: 15680580,
      secondaryColor: 16317180,
      hairColor: 1976635,
      scaleX: 0.97,
      scaleY: 1,
      scaleZ: 0.97,
      outfitStyle: "creator_casual"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u306F\u3044\u3069\u3046\u3082\u7686\u3055\u3093\u3053\u3093\u306B\u3061\u306F\uFF01\u4ECA\u65E5\u3082\u64AE\u308C\u9AD8\u3044\u304F\u3088\u30FC\uFF01\u300D",
          soulLine: "\u300C\u6328\u62F6\u9577\u3044\u304B\u3089\u30AB\u30C3\u30C8\u306D\u3002\u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u300D"
        },
        {
          dreamerLine: "\u300C\u30E1\u30AC\u30CD\u306E\u30EC\u30F3\u30BA\u306B\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u6620\u308B\u306E\u3001\u3081\u3063\u3061\u3083\u4FBF\u5229\u3058\u3083\u306A\u3044\uFF1F\u300D",
          soulLine: "\u300C\u843D\u3068\u3059\u306A\u3088\u3002\u304A\u524D\u3001\u672C\u5F53\u306B\u30E1\u30AC\u30CD\u304C\u672C\u4F53\u306A\u3093\u3060\u304B\u3089\u306A\u300D"
        },
        {
          dreamerLine: "\u300C1024\u500D\u901F\u3067\u99C6\u3051\u629C\u3051\u305F\u3089\u795E\u52D5\u753B\u306B\u306A\u308B\u3063\u3066\uFF01\u300D",
          soulLine: "\u300C\u8996\u8074\u8005\u304C\u8FFD\u3044\u3064\u3051\u306A\u3044\u3060\u308D\u2026\u2026\u307E\u3042\u3001\u30C6\u30ED\u30C3\u30D7\u3067\u30D5\u30A9\u30ED\u30FC\u3057\u3066\u3084\u308B\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u306F\u3044\u3069\u3046\u3082\u7686\u3055\u3093\u3053\u3093\u306B\u3061\u306F\uFF01\u300D",
          soulLine: "\u300C\u6328\u62F6\u9577\u3044\u304B\u3089\u30AB\u30C3\u30C8\u306D\u300D"
        },
        {
          dreamerLine: "\u300C\u30AB\u30E1\u30E9\u3088\u3057\u3001\u7DE8\u96C6\u30BD\u30D5\u30C8\u3088\u3057\uFF01\u64AE\u5F71\u30B9\u30BF\u30FC\u30C8\uFF01\u300D",
          soulLine: "\u300C\u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u2026\u2026\u307E\u3001\u884C\u304D\u5F53\u305F\u308A\u3070\u3063\u305F\u308A\u3067\u884C\u304F\u304B\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3053\u5C3A\u9577\u3044\u304B\u3089\u30AB\u30C3\u30C8\u3067\uFF01\u300D",
          soulLine: "\u300C\u5730\u5F62\u307E\u3067\u30AB\u30C3\u30C8\u3059\u308B\u306A\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u5C3A\u306E\u90FD\u5408\u30671024\u500D\u901F\u3067\u3059\uFF01\u300D",
          soulLine: "\u300C\u4F55\u3082\u898B\u3048\u306A\u3044\u3093\u3060\u3051\u3069\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7DE8\u96C6\u90E8\u5C4B\u3001\u30AA\u30FC\u30D7\u30F3\uFF01\u3053\u3053\u304B\u3089\u672C\u6C17\u7DE8\u96C6\u3044\u304F\u3088\uFF01\u300D",
          soulLine: "\u300C\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u540C\u671F\u5B8C\u4E86\u3002\u52B9\u73871.5\u500D\u3067\u7D20\u6750\u3092\u7A3C\u3050\u305E\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u6295\u7A3F\u5B8C\u4E86\uFF01 \u9AD8\u8A55\u4FA1\u3068\u30B3\u30E1\u30F3\u30C8\u3088\u308D\u3057\u304F\uFF01\u300D",
          soulLine: "\u300C\u30B5\u30E0\u30CD\u4F5C\u3063\u3066\u306A\u3044\u305E\uFF01 \u3053\u3053\u306E\u30CD\u30BF\u308F\u304B\u308A\u306B\u304F\u3044\u3093\u3058\u3083\u306A\u3044\uFF1F\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u30C1\u30E3\u30F3\u30CD\u30EB\u767B\u9332\u3088\u308D\u3057\u304F\uFF01\u300D",
          soulLine: "\u300C\u6700\u5F8C\u307E\u3067\u898B\u3066\u304F\u308C\u3066\u3042\u308A\u304C\u3068\u3046\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u4ECA\u56DE\u306F\u3053\u3053\u307E\u3067\u3067\u3059\u300D",
          soulLine: "\u300C\u30A8\u30F3\u30C7\u30A3\u30F3\u30B0\u65E9\u3059\u304E\u308B\u3060\u308D\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300CTake 2 \u3044\u304D\u307E\u30FC\u3059\uFF01\u6B21\u306F\u30CE\u30FC\u30AB\u30C3\u30C8\u3067\u6C7A\u3081\u308B\u3088\uFF01\u300D",
          soulLine: "\u300C\u3055\u3063\u304D\u306E\u30DF\u30B9\u306F\u7DBA\u9E97\u306B\u30AB\u30C3\u30C8\u3057\u3066\u304A\u3044\u305F\u305E\u300D"
        }
      ]
    }
  },
  cattia: {
    id: "cattia",
    name: "CATTIA",
    jpName: "\u30AD\u30E3\u30C6\u30A3\u30A2",
    codename: "DREAMER-12",
    role: "\u8FD1\u63A5\u30B9\u30D4\u30FC\u30C9\u30FB\u56DE\u5FA9\u652F\u63F4\u30FB\u970A\u732B\u53EC\u559A",
    summary: "\u767D\u3068\u6DE1\u3044\u9752\u306E\u88C5\u3044\u306B\u732B\u8033\u30AB\u30C1\u30E5\u30FC\u30B7\u30E3\u3092\u7E8F\u3046\u5C11\u5973\u3068\u3001\u5C0F\u3055\u306A\u534A\u900F\u660E\u306E\u732B\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30EB\u30CA\u300D\u3002\u732B\u722A3\u9023\u6483\u30FB\u3057\u3063\u307D\u30D5\u30A7\u30A4\u30F3\u30C8\u30FB\u3054\u308D\u3054\u308D\u5B89\u5FC3\u9818\u57DF\u30FB\u5DE8\u5927\u970A\u732B\u30CA\u30A4\u30F3\u30E9\u30A4\u30D6\u30B9\u3067\u6226\u3046\u3002",
    personality: "\u512A\u3057\u304F\u3066\u5C11\u3057\u304A\u3063\u3068\u308A\u3057\u3066\u3044\u308B\u304C\u3001\u732B\u9B42\u306E\u30EB\u30CA\u3068\u606F\u3092\u5408\u308F\u305B\u305F\u77AC\u9593\u306E\u8EAB\u306E\u3053\u306A\u3057\u306F\u3068\u3066\u3082\u8EFD\u3084\u304B\u3002",
    affinityNote: "\u534A\u900F\u660E\u306E\u732B\u9B42\u300C\u30EB\u30CA\u300D\u306F\u6C17\u307E\u3050\u308C\u306B\u7518\u3048\u305F\u308A\u8B66\u6212\u3057\u305F\u308A\u3057\u306A\u304C\u3089\u3001\u30D4\u30F3\u30C1\u3067\u3082KO\u6642\u3067\u3082\u5FC5\u305A\u30AD\u30E3\u30C6\u30A3\u30A2\u306E\u305D\u3070\u306B\u5BC4\u308A\u6DFB\u3044\u7D9A\u3051\u308B\u3002",
    color: "#93c5fd",
    colorHex: 9684477,
    accentHex: 16708551,
    weapons: ["catheadband"],
    passive: {
      name: "\u306D\u3053\u306F\u304D\u307E\u3050\u308C \u2014 CAT INSTINCT",
      shortTag: "\u6C17\u307E\u3050\u308C\u672C\u80FD",
      desc: "\u3058\u3083\u308C\u308B\uFF083\u9023\u30B3\u30F3\u30DC\u6210\u529F\u3067\u5C0F\u8FFD\u6483\uFF09\u30FB\u8B66\u6212\uFF08\u80CC\u5F8C\u63A5\u8FD1\u3067HUD\u8B66\u544A\uFF09\u30FB\u7518\u3048\u308B\uFF08\u975E\u6226\u95D8\u6642\u306B\u7A7A\u60F3\u529B\u56DE\u5FA9\uFF09\u30FB\u98DB\u3073\u3064\u304F\uFF08\u30C0\u30C3\u30B7\u30E5\u5F8C\u521D\u6483\u88DC\u52A9\uFF09\u3002\u5404\u5185\u90E8CD\u3042\u308A\u3002"
    },
    normalDesc: "\u300C\u30AD\u30E3\u30C3\u30C8\u30E9\u30C3\u30B7\u30E5\u300D\u7A7A\u60F3\u306E\u732B\u722A\u30673\u9023\u7D9A\u3072\u3063\u304B\u304D\uFF08\u53F3\u2192\u5DE6\u2192\u98DB\u3073\u304B\u304B\u308A\uFF0B\u8EFD\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\uFF09\u3002\u30B3\u30F3\u30DC\u9014\u4E2D\u3067\u3082\u56DE\u907F\u53EF\u3002",
    chargeDesc: "\u5927\u304D\u304F\u8E0F\u307F\u8FBC\u3093\u3067\u4E21\u624B\u306E\u732B\u722A\u3067\u4EA4\u5DEE\u65AC\u308A\u3057\u3001\u6DE1\u3044\u9752\u3044\u732B\u722A\u6CE2\u3092\u98DB\u3070\u3059\u3002",
    releaseDesc: "\u300C\u7B2C\u4E8C\u306E\u98FC\u3044\u306D\u3053\u300D\u534A\u5F845m\u30FB\u6700\u592712\u79D2\u306E\u732B\u306E\u5FC3\u5730\u3044\u3044\u9818\u57DF\uFF08\u30AF\u30C3\u30B7\u30E7\u30F3\u30FB\u6BDB\u7CF8\u7389\u30FB\u9234\u30FB\u30AD\u30E3\u30C3\u30C8\u30BF\u30EF\u30FC\u30FB\u8089\u7403\u5E8A\uFF09\u3092\u8A2D\u7F6E\uFF01\u6575\u79FB\u52D5-25%\u3001\u81EA\u5206\u79FB\u52D5+20%\u3001\u901A\u5E38\u653B\u6483\u306B\u732B\u722A\u8FFD\u52A0\uFF06\u732B\u9B42\u8FFD\u6483\u5F37\u5316\u3002",
    appearance: {
      coatColor: 16317180,
      accentColor: 9684477,
      secondaryColor: 16708551,
      hairColor: 16708551,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: "cat_casual"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u30EB\u30CA\u3001\u4ECA\u65E5\u3082\u3044\u3063\u3057\u3087\u306B\u904A\u307C\u3046\u306D\u3002\u30AB\u30C1\u30E5\u30FC\u30B7\u30E3\u3001\u305A\u308C\u3066\u306A\u3044\u304B\u306A\uFF1F\u300D",
          soulLine: "\u300C\u306B\u3083\u3063\u266A\uFF08\u307E\u3060\u3042\u305D\u3076\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u7121\u7406\u3057\u3059\u304E\u3061\u3083\u3060\u3081\u3060\u3088\u3002\u75B2\u308C\u305F\u3089\u3001\u3054\u308D\u3054\u308D\u30BF\u30A4\u30E0\u306B\u3057\u3088\u3046\u306D\u3002\u300D",
          soulLine: "\u300C\u3054\u308D\u3054\u308D\u2026\u2026\uFF08\u3042\u3093\u3057\u3093\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u3075\u3075\u3001\u3057\u3063\u307D\u304C\u3074\u30FC\u3093\u3063\u3066\u7ACB\u3063\u3066\u308B\u3002\u3084\u308B\u6C17\u6E80\u3005\u3060\u306D\uFF01\u300D",
          soulLine: "\u300C\u307F\u3083\u3063\uFF01\uFF08\u3044\u3063\u3057\u3087\uFF09\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u305D\u308C\u3058\u3083\u3042\u884C\u3053\u3046\u306D\u3001\u30EB\u30CA\uFF01 \u722A\u306F\u3061\u3083\u3093\u3068\u3057\u307E\u308F\u305A\u306B\u306D\u3063\u3002\u300D",
          soulLine: "\u300C\u306B\u3083\u3063\uFF01\uFF08\u307E\u3060\u3042\u305D\u3076\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u8EFD\u3084\u304B\u306B\u3044\u304F\u3088\uFF01 \u5F8C\u308D\u306F\u30EB\u30CA\u304C\u898B\u3066\u3066\u304F\u308C\u308B\u304B\u3089\u5B89\u5FC3\u3060\u306D\u3002\u300D",
          soulLine: "\u300C\u307F\u3083\u301C\uFF08\u307E\u304B\u305B\u3066\uFF09\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3063\u3061\u3060\u3088\u301C\uFF01 \u3057\u3063\u307D\u30D5\u30A7\u30A4\u30F3\u30C8\uFF01\u300D",
          soulLine: "\u300C\u306B\u3083\u3093\u3063\uFF01\uFF08\u3072\u3063\u304B\u304B\u3063\u305F\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u3061\u3087\u3063\u3068\u3072\u3068\u4F11\u307F\u2026\u2026\u3054\u308D\u3054\u308D\u30BF\u30A4\u30E0\u3060\u3088\u266A\u300D",
          soulLine: "\u300C\u3054\u308D\u3054\u308D\u2026\u2026\uFF08\u306A\u3067\u3066\uFF09\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304C\u79C1\u305F\u3061\u306E\u7279\u7B49\u5E2D\u2014\u2014\u7B2C\u4E8C\u306E\u98FC\u3044\u306D\u3053\u3001\u30AA\u30FC\u30D7\u30F3\u266A\u300D",
          soulLine: "\u300C\u306B\u3083\u3063\u266A\uFF08\u3053\u3053\u3001\u3059\u304D\uFF09\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u304A\u9858\u3044\u30EB\u30CA\u3001\u5927\u304D\u306A\u59FF\u3092\u898B\u305B\u3066\uFF01 \u30CA\u30A4\u30F3\u30E9\u30A4\u30D6\u30B9\uFF01\uFF01\u300D",
          soulLine: "\u300C\u306B\u3083\u3042\u3042\u3063\uFF01\uFF01\uFF08\u307E\u3082\u308B\uFF01\uFF09\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u3084\u3063\u305F\u306D\u30EB\u30CA\uFF01 \u3088\u3057\u3088\u3057\u3001\u3088\u304F\u304C\u3093\u3070\u3063\u305F\u306D\u266A\u300D",
          soulLine: "\u300C\u3054\u308D\u3054\u308D\u266A\uFF08\u306A\u3067\u3066\uFF09\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3046\u3045\u2026\u2026\u3061\u3087\u3063\u3068\u8EE2\u3093\u3058\u3083\u3063\u305F\u2026\u2026\u30EB\u30CA\u3001\u3042\u308A\u304C\u3068\u3046\u3001\u305D\u3070\u306B\u3044\u3066\u304F\u308C\u3066\u2026\u2026\u300D",
          soulLine: "\u300C\u307F\u3085\u3045\u2026\u2026\uFF08\u305D\u3070\u306B\u3044\u308B\u3088\uFF09\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u3082\u3046\u5927\u4E08\u592B\uFF01 \u30EB\u30CA\u3082\u305A\u3063\u3068\u5BC4\u308A\u6DFB\u3063\u3066\u304F\u308C\u305F\u304B\u3089\u3001\u307E\u305F\u884C\u3051\u308B\u3088\uFF01\u300D",
          soulLine: "\u300C\u306B\u3083\u3063\uFF01\uFF08\u307E\u3060\u3042\u305D\u3076\uFF09\u300D"
        }
      ]
    }
  },
  animation: {
    id: "animation",
    name: "ANIMATION",
    jpName: "\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3",
    codename: "DREAMER-13",
    role: "\u8FD1\u63A5\u30FB\u52D5\u4F5C\u7DE8\u96C6\u30FB\u30B3\u30F3\u30DC",
    summary: "\u843D\u66F8\u304D\u304C\u597D\u304D\u306A\u4E2D\u5B66\u751F\u3068\u3001\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u5236\u4F5C\u304C\u5927\u597D\u304D\u306A\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30B3\u30DE\u300D\u306E\u30DA\u30A2\u3002\u8A87\u5F35\u8868\u73FE\u306E\u5DE8\u5927\u8155\u9023\u6483\u30FB\u4E2D\u5272\u308A\u7701\u7565\u306E\u77AC\u9593\u63A5\u8FD1\u30FB\u30EB\u30FC\u30D7\u518D\u751F\u6B8B\u50CF\u3067\u624B\u63CF\u304D\u30A2\u30AF\u30B7\u30E7\u30F3\u3092\u7E70\u308A\u5E83\u3052\u308B\u3002",
    personality: "\u9762\u767D\u3044\u52D5\u304D\u3084\u5947\u629C\u306A\u30DD\u30FC\u30BA\u3092\u8003\u3048\u308B\u306E\u304C\u5927\u597D\u304D\u306A\u81EA\u7531\u4EBA\u3002\u30B3\u30DE\u306B\u300C\u3082\u3063\u3068\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\u300D\u3068\u6CE8\u610F\u3055\u308C\u3064\u3064\u3082\u606F\u306F\u3074\u3063\u305F\u308A\u3002",
    affinityNote: "\u9EC4\u8272\u3068\u9ED2\u306E\u30AB\u30B8\u30E5\u30A2\u30EB\u8863\u88C5\u306E\u30DD\u30B1\u30C3\u30C8\u306B\u925B\u7B46\u3068\u30D1\u30E9\u30D1\u30E9\u6F2B\u753B\u3092\u5E38\u5099\u3002\u653B\u6483\u6642\u306B\u96C6\u4E2D\u7DDA\u3084\u30B3\u30DE\u756A\u53F7\u30FB\u624B\u63CF\u304D\u6B8B\u50CF\u304C\u7A7A\u9593\u3078\u5B9F\u4F53\u5316\u3059\u308B\u3002",
    color: "#facc15",
    colorHex: 16436245,
    accentHex: 1579035,
    weapons: ["flipbook"],
    passive: {
      name: "\u4F5C\u753B\u679A\u6570",
      shortTag: "12/24/60\u30B3\u30DE",
      desc: "\u653B\u6483\u547D\u4E2D\u3067\u4F5C\u753B\u30B2\u30FC\u30B8\u304C\u4E0A\u6607\u3057\u300112\u30B3\u30DE(\u4F4E\u6D88\u8CBB\u30FB\u4F4E\u901F)\u219224\u30B3\u30DE(\u6A19\u6E96)\u219260\u30B3\u30DE(\u9AD8\u6D88\u8CBB\u30FB\u653B\u6483\u901F\u5EA6\uFF06\u79FB\u52D5\u4E0A\u6607)\u306E3\u6BB5\u968E\u304C\u5909\u5316\u3002\u975E\u6226\u95D8\u6642\u306B\u7DE9\u3084\u304B\u306B\u6E1B\u5C11\uFF08\u5B9FFPS\u3084\u30B7\u30E0\u901F\u5EA6\u306F\u4E0D\u5909\uFF09\u3002"
    },
    normalDesc: "\u3010\u8A87\u5F35\u8868\u73FE\u3011\u8155\u3092\u6F2B\u753B\u306E\u3088\u3046\u306B\u5DE8\u5927\u5316\u3055\u305B\u4F38\u7E2E\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u4ED8\u304D3\u9023\u7D9A\u8FD1\u63A5\u653B\u6483\u30023\u6BB5\u76EE\u306F\u8E0F\u307F\u8FBC\u307F\uFF0B\u8EFD\u3044\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3002",
    chargeDesc: "\u3010\u539F\u753B\u30D5\u30EB\u30D1\u30EF\u30FC\u3011\u5927\u304D\u304F\u8155\u3092\u632F\u308A\u304B\u3076\u308B\u8A87\u5F35\u5F37\u6253\u3067\u5E83\u7BC4\u56F2\u3092\u5439\u304D\u98DB\u3070\u3059\u3002",
    releaseDesc: "\u3010\u30A2\u30CB\u30E1\u306E\u4E16\u754C\u3011\u6700\u592712\u79D2\u9593\u3001\u5468\u56F2\u3092\u624B\u63CF\u304D\u30A2\u30CB\u30E1\u7A7A\u9593\u3078\u5909\u5316\u3002\u653B\u6483\u6642\u306B\u300C\u30C9\u30F3\uFF01\u300D\u300C\u30D0\u30AD\u30C3\uFF01\u300D\u7B49\u306E\u6587\u5B57\u304C\u5C0F\u578B\u7A7A\u60F3\u653B\u6483\u3068\u3057\u3066\u5B9F\u4F53\u5316\uFF08\u5185\u90E8CD\u3042\u308A\u30FB\u89E3\u9664\u5F8CCD25\u79D2\uFF09\u3002",
    appearance: {
      coatColor: 1579035,
      accentColor: 16436245,
      secondaryColor: 16707722,
      hairColor: 1976635,
      scaleX: 0.96,
      scaleY: 0.97,
      scaleZ: 0.96,
      outfitStyle: "animator_casual"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u306D\u3048\u30B3\u30DE\u3001\u6B21\u306F\u8155\u30923\u500D\u304F\u3089\u3044\u30D3\u30E8\u30FC\u30F3\u3063\u3066\u4F38\u3070\u3057\u3066\u6BB4\u308D\u3046\u3088\uFF01\u300D",
          soulLine: "\u300C\u305D\u3053\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\uFF01 \u2026\u2026\u3067\u3082\u9762\u767D\u305D\u3046\u3060\u304B\u3089\u539F\u753B\u5207\u3063\u3068\u304F\u306D\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u79FB\u52D5\u306E\u4E2D\u5272\u308A\u306F\u5168\u90E8\u30AB\u30C3\u30C8\uFF01 \u4E00\u77AC\u3067\u8A70\u3081\u308C\u3070\u30AB\u30C3\u30B3\u3044\u3044\u3067\u3057\u3087\uFF01\u300D",
          soulLine: "\u300C\u30A2\u30CB\u30E1\u30FC\u30BF\u30FC\u6CE3\u304B\u305B\u3060\u306A\u3041\u2026\u2026\u305B\u3081\u3066\u6B8B\u50CF\u304F\u3089\u3044\u306F\u7DBA\u9E97\u306B\u63CF\u304B\u305B\u3066\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30D1\u30E9\u30D1\u30E9\u6F2B\u753B\u306E\u30DA\u30FC\u30B8\u3001\u307E\u3060\u307E\u3060\u4F59\u3063\u3066\u308B\u3088\u3002\u63CF\u304D\u307E\u304F\u308D\u3046\uFF01\u300D",
          soulLine: "\u300C\u3088\u3057\u3063\u300160\u30B3\u30DE\u306E\u795E\u4F5C\u753B\u3092\u76EE\u6307\u3057\u3066\u4ED5\u4E0A\u3052\u3088\u3046\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u3088\u30FC\u3057\u3001\u4ECA\u65E5\u306E\u30D0\u30C8\u30EB\u306F\u6D3E\u624B\u306A\u30A2\u30AF\u30B7\u30E7\u30F3\u56DE\u306B\u3057\u3088\u3046\uFF01\u300D",
          soulLine: "\u300C\u305D\u3053\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\uFF01 \u2026\u2026\u7B2C1\u30AB\u30C3\u30C8\u3001\u30B9\u30BF\u30FC\u30C8\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u925B\u7B46\u3088\u3057\u3001\u30D1\u30E9\u30D1\u30E9\u6F2B\u753B\u3088\u3057\uFF01 \u63CF\u3044\u305F\u901A\u308A\u306B\u52D5\u304F\u3088\uFF01\u300D",
          soulLine: "\u300C\u4F5C\u753B\u679A\u6570\u3057\u3063\u304B\u308A\u4E0A\u3052\u3066\u3044\u3053\u3046\u306D\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u9014\u4E2D\u306E\u30B3\u30DE\u306F\u5168\u90E8\u7701\u7565\u3063\uFF01 \u77AC\u9593\u63A5\u8FD1\uFF01\u300D",
          soulLine: "\u300C\u4E2D\u5272\u308A\u7701\u7565\uFF01\uFF1F \u307E\u3042\u30AB\u30C3\u30B3\u3044\u3044\u304B\u3089\u30E8\u30B7\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u4ECA\u306E\u52D5\u304D\u826F\u304B\u3063\u305F\u3067\u3057\u3087\uFF1F 3\u56DE\u30EB\u30FC\u30D7\u518D\u751F\u3057\u3088\uFF01\u300D",
          soulLine: "\u300C\u6B8B\u50CF\u306E\u30BF\u30A4\u30DF\u30F3\u30B0\u3001\u304D\u3063\u3061\u308A\u5408\u308F\u305B\u3066\u304A\u304F\u3088\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304B\u3089\u306F\u624B\u63CF\u304D\u7A7A\u9593\uFF01 \u52B9\u679C\u97F3\u3082\u5168\u90E8\u98DB\u3070\u3059\u3088\uFF01\u300D",
          soulLine: "\u300C\u30A2\u30CB\u30E1\u306E\u4E16\u754C\u3001\u5C55\u958B\uFF01 \u30C9\u30F3\u30C3\u3082\u30D0\u30AD\u30C3\u3082\u5B9F\u4F53\u5316\u3060\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u672C\u6C17\u51FA\u3059\u3088\u30B3\u30DE\uFF01 \u4F5C\u753B\u89E3\u653E \u2014 ANIMATION OVERDRIVE\uFF01\uFF01\u300D",
          soulLine: "\u300C\u30EA\u30DF\u30C3\u30BF\u30FC\u89E3\u9664\uFF01 \u5168\u529B\u306E\u624B\u63CF\u304D\u30A8\u30D5\u30A7\u30AF\u30C8\u3067\u884C\u304F\u3088\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u3084\u3063\u305F\uFF01 \u4ECA\u306E\u30AD\u30E1\u30DD\u30FC\u30BA\u6700\u9AD8\u3060\u3063\u305F\u3067\u3057\u3087\uFF01\u300D",
          soulLine: "\u300C\u5B8C\u74A7\u306A\u30D5\u30A3\u30CB\u30C3\u30B7\u30E5\u30AB\u30C3\u30C8\u3060\u3063\u305F\u306D\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3046\u308F\u3063\u3001\u7DDA\u304C\u3050\u3061\u3083\u3050\u3061\u3083\u306B\u306A\u3063\u3061\u3083\u3063\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u305D\u3053\u306F\u3082\u3046\u5C11\u3057\u4E01\u5BE7\u306B\u63CF\u3053\u3046\u3088\uFF01 5\u79D2\u3067\u63CF\u304D\u76F4\u3059\u304B\u3089\u306D\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u30EA\u30C6\u30A4\u30AF\u5B8C\u4E86\uFF01 \u4ECA\u5EA6\u306F\u3082\u3063\u3068\u9762\u767D\u3044\u52D5\u304D\u3067\u6C7A\u3081\u308B\u3088\uFF01\u300D",
          soulLine: "\u300C\u3088\u3057\u3001\u7B2C2\u30C6\u30A4\u30AF\u958B\u59CB\uFF01 \u4F5C\u753B\u306F\u4E07\u5168\u3060\u3088\uFF01\u300D"
        }
      ]
    }
  },
  musician: {
    id: "musician",
    name: "MUSICIAN",
    jpName: "\u30DF\u30E5\u30FC\u30B8\u30B7\u30E3\u30F3",
    codename: "DREAMER-14",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u30EA\u30BA\u30E0\u30FB\u7BC4\u56F2\u653B\u6483",
    summary: "\u97F3\u697D\u3092\u8074\u304F\u3053\u3068\u304C\u5927\u597D\u304D\u306A\u5C11\u5973\u3068\u3001\u4F5C\u66F2\u5BB6\u3060\u3063\u305F\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30D3\u30FC\u30C8\u300D\u306E\u30DA\u30A2\u3002\u30EA\u30BA\u30E0\u5224\u5B9A\u300CJUST BEAT\u300D\u3067\u5F37\u5316\u3055\u308C\u308B\u97F3\u7B26\u5F3E\u3068\u4F4E\u97F3\u885D\u6483\u6CE2\u3001BPM\u5207\u66FF\u3001\u30B5\u30D3\u7A81\u5165\u3067\u6226\u5834\u3092\u30E9\u30A4\u30D6\u4F1A\u5834\u3078\u5909\u3048\u308B\u3002",
    personality: "\u97F3\u697D\u3092\u8074\u304F\u3068\u81EA\u7136\u306B\u8EAB\u4F53\u304C\u63FA\u308C\u308B\u660E\u308B\u3044\u5C11\u5973\u3002\u597D\u304D\u306A\u30B8\u30E3\u30F3\u30EB\u306F\u30D3\u30FC\u30C8\u3068\u9055\u3046\u304C\u3001\u97F3\u697D\u305D\u306E\u3082\u306E\u3078\u306E\u611B\u3067\u6DF1\u304F\u901A\u3058\u5408\u3063\u3066\u3044\u308B\u3002",
    affinityNote: "\u7D2B\u30FB\u6C34\u8272\u30FB\u9ED2\u306E\u30B9\u30C8\u30EA\u30FC\u30C8\u8863\u88C5\u3068\u5927\u578B\u30D8\u30C3\u30C9\u30DB\u30F3\u304C\u30C8\u30EC\u30FC\u30C9\u30DE\u30FC\u30AF\u3002\u653B\u6483\u6642\u306B\u97F3\u7B26\u30FB\u97F3\u58F0\u6CE2\u5F62\u30FB\u30A4\u30B3\u30E9\u30A4\u30B6\u30FC\u304C\u7A7A\u9593\u3078\u6D6E\u304B\u3073\u4E0A\u304C\u308B\u3002",
    color: "#a855f7",
    colorHex: 11032055,
    accentHex: 2282478,
    weapons: ["headphones"],
    passive: {
      name: "JUST BEAT",
      shortTag: "\u30EA\u30BA\u30E0\u5224\u5B9A",
      desc: "HUD\u306B\u8996\u899A\u7684\u30EA\u30BA\u30E0\u30B2\u30FC\u30B8\u3092\u8868\u793A\uFF08\u7121\u97F3\u3067\u3082\u5224\u5B9A\u53EF\u80FD\uFF09\u3002\u62CD\u306B\u5408\u308F\u305B\u3066\u901A\u5E38\u653B\u6483\u3059\u308B\u3068PERFECT(120%)\uFF0FGOOD(110%)\uFF0FNORMAL(100%)\u3078\u5F37\u5316\u3002\u5916\u3057\u3066\u3082\u653B\u6483\u306F\u6B63\u5E38\u306B\u767A\u52D5\u3002"
    },
    normalDesc: "\u3010NOTE\u3011\u97F3\u7B26\u578B\u306E\u7A7A\u60F3\u5F3E\u3092\u767A\u5C04\uFF08\u6700\u4F4E\u9593\u96940.85\u79D2\uFF09\u3002JUST BEAT\u306E\u30EA\u30BA\u30E0\u5224\u5B9A\u3067\u5A01\u529B\u304C\u6700\u5927120%\u3078\u4E0A\u6607\u3002",
    chargeDesc: "\u3010CHORD BURST\u30113\u9023\u97F3\u7B26\u306E\u548C\u97F3\u30D0\u30FC\u30B9\u30C8\u3092\u524D\u65B9\u3078\u62E1\u6563\u767A\u5C04\u3002",
    releaseDesc: "\u3010LIVE STAGE\u3011\u6700\u592712\u79D2\u9593\u3001\u5468\u56F2\u3092\u30E9\u30A4\u30D6\u4F1A\u5834\u3078\u5909\u5316\u3002PERFECT\u53D7\u4ED8\u62E1\u5927\u30FB\u901A\u5E38\u653B\u6483+10%\u30FB\u5473\u65B9\u79FB\u52D5+10%\u30FB\u5B9A\u671F\u7684\u306A\u97F3\u697D\u885D\u6483\u6CE2\u3092\u767A\u751F\uFF08\u89E3\u9664\u5F8CCD25\u79D2\uFF09\u3002",
    appearance: {
      coatColor: 1973067,
      accentColor: 11032055,
      secondaryColor: 2282478,
      hairColor: 3223169,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: "musician_street"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u306D\u3048\u30D3\u30FC\u30C8\u3001\u4ECA\u65E5\u306F\u3053\u306E\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3067\u884C\u3053\u3046\u3088\uFF01 \u7D76\u5BFE\u30CE\u308C\u308B\u3063\u3066\uFF01\u300D",
          soulLine: "\u300C\u8DA3\u5473\u306F\u5408\u308F\u306A\u3044\u3051\u3069\u826F\u3044\u30D3\u30FC\u30C8\u3060\u306D\u3002\u307B\u3089\u3001\u305D\u3053\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u91CD\u4F4E\u97F3\u30DE\u30C3\u30AF\u30B9\u306B\u3057\u3066\u3001\u6575\u306E\u5F3E\u3054\u3068\u5439\u304D\u98DB\u3070\u3057\u3061\u3083\u304A\u3046\u266A\u300D",
          soulLine: "\u300C\u30A4\u30B3\u30E9\u30A4\u30B6\u30FC\u8ABF\u6574\u306F\u4EFB\u305B\u3066\u3002\u97F3\u5272\u308C\u3057\u306A\u3044\u30AE\u30EA\u30AE\u30EA\u307E\u3067\u4E0A\u3052\u308B\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30D8\u30C3\u30C9\u30DB\u30F3\u306E\u97F3\u91CF\u30AA\u30C3\u30B1\u30FC\uFF01 \u3055\u3042\u30E9\u30A4\u30D6\u59CB\u3081\u3088\u3063\u304B\uFF01\u300D",
          soulLine: "\u300C\u30AB\u30A6\u30F3\u30C8\u5165\u308C\u308B\u3088\u3002\u30EF\u30F3\u3001\u30C4\u30FC\u3001\u30B9\u30EA\u30FC\u3001\u30D5\u30A9\u30FC\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u518D\u751F\u30DC\u30BF\u30F3\u3001\u30AA\u30F3\u266A \u6700\u9AD8\u306E\u30D3\u30FC\u30C8\u3092\u8074\u304B\u305B\u3066\u3042\u3052\u308B\uFF01\u300D",
          soulLine: "\u300C\u30C1\u30E5\u30FC\u30CB\u30F3\u30B0\u5B8C\u4E86\uFF01 \u305D\u3053\u3001\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3053\u306E\u4EA4\u5DEE\u70B9\u3001\u4ECA\u65E5\u3060\u3051\u306E\u30E9\u30A4\u30D6\u4F1A\u5834\u306B\u3057\u3061\u3083\u304A\u3046\uFF01\u300D",
          soulLine: "\u300C\u62CD\u3092\u5916\u3055\u306A\u3044\u3067\u306D\u3002\u307E\u305A\u306F120BPM\u304B\u3089\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u91CD\u4F4E\u97F3\u3001\u3076\u3061\u4E0A\u3052\u308B\u3088\uFF01 BASS BOOST\uFF01\u300D",
          soulLine: "\u300C\u4F4E\u97F3\u885D\u6483\u6CE2\u3001\u767A\u5C04\uFF01 \u5C0F\u3055\u3044\u5F3E\u306A\u3089\u6D88\u305B\u308B\u3088\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30C6\u30F3\u30DD\u5909\u3048\u3061\u3083\u304A\u3063\u304B\uFF01 BPM CHANGE\uFF01\u300D",
          soulLine: "\u300C\u30EA\u30BA\u30E0\u5207\u308A\u66FF\u3048\u5B8C\u4E86\uFF01 \u3061\u3083\u3093\u3068\u3064\u3044\u3066\u304D\u3066\u306D\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7167\u660E\u30AA\u30F3\uFF01 \u30B9\u30D4\u30FC\u30AB\u30FC\u5168\u958B\uFF01 LIVE STAGE\uFF01\uFF01\u300D",
          soulLine: "\u300C\u6700\u9AD8\u306E\u30B9\u30C6\u30FC\u30B8\u3060\u306D\uFF01 PERFECT\u72D9\u3044\u3084\u3059\u3044\u3088\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304B\u3089\u304C\u4E00\u756A\u76DB\u308A\u4E0A\u304C\u308B\u3088\u2014\u2014\u30B5\u30D3\u7A81\u5165\u3001CLIMAX\uFF01\uFF01\u300D",
          soulLine: "\u300C\u5168\u30D1\u30FC\u30C8\u6700\u5927\u51FA\u529B\uFF01 \u30EA\u30BA\u30E0\u306B\u5408\u308F\u305B\u3066\u885D\u6483\u6CE2\u9023\u6253\u3060\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u30A4\u30A8\u30FC\u30A4\u266A \u5B8C\u74A7\u306A\u30D5\u30A3\u30CA\u30FC\u30EC\u3060\u3063\u305F\u306D\uFF01\u300D",
          soulLine: "\u300C\u4ECA\u306E\u30BF\u30A4\u30DF\u30F3\u30B0\u3001\u6587\u53E5\u306A\u3057\u306EPERFECT\u3060\u3088\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3042\u3045\u3063\u3001\u30D8\u30C3\u30C9\u30DB\u30F3\u305A\u308C\u3061\u3083\u3063\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u305D\u3053\u3001\u30EA\u30BA\u30E0\u305A\u308C\u3066\u308B\u3088\uFF01 5\u79D2\u5F8C\u306B\u30A2\u30F3\u30B3\u30FC\u30EB\u3067\u884C\u3053\u3046\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u6B21\u306E\u30C8\u30E9\u30C3\u30AF\u518D\u751F\uFF01 \u4ECA\u5EA6\u306F\u7D76\u5BFE\u30DF\u30B9\u3089\u306A\u3044\u3088\u266A\u300D",
          soulLine: "\u300C\u30D3\u30FC\u30C8\u518D\u540C\u671F\u5B8C\u4E86\uFF01 \u3044\u304F\u3088\uFF01\u300D"
        }
      ]
    }
  },
  construction: {
    id: "construction",
    name: "CONSTRUCTION",
    jpName: "\u30B3\u30F3\u30B9\u30C8\u30E9\u30AF\u30B7\u30E7\u30F3",
    codename: "DREAMER-15",
    role: "\u8FD1\u63A5\u30FB\u5EFA\u7BC9\u30FB\u9632\u5FA1",
    summary: "\u5EFA\u7BC9\u30B2\u30FC\u30E0\u304C\u5927\u597D\u304D\u306A\u4E2D\u5B66\u751F\u3068\u3001\u5143\u5EFA\u7BC9\u58EB\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u300C\u30BF\u30C6\u30EB\u300D\u306E\u30DA\u30A2\u3002\u5DE8\u5927\u30D6\u30ED\u30C3\u30AF\u30CF\u30F3\u30DE\u30FC\u30FB\u30D6\u30ED\u30C3\u30AF\u8A2D\u7F6E\u30FB\u7832\u53F0/\u30B8\u30E3\u30F3\u30D7\u53F0/\u9632\u5FA1\u30B7\u30A7\u30EB\u30BF\u30FC\u306E\u7D44\u307F\u7ACB\u3066\u30FB\u5DE8\u5927\u30D6\u30ED\u30C3\u30AF\u30ED\u30DC\u64CD\u7E26\u3067\u6226\u5834\u3092\u8981\u585E\u5316\u3059\u308B\u3002",
    personality: "\u81EA\u7531\u3067\u5947\u629C\u306A\u5EFA\u7BC9\u3092\u601D\u3044\u3064\u304F\u306E\u304C\u5927\u597D\u304D\u306A\u5C11\u5E74\u3002\u69CB\u9020\u3084\u5B89\u5168\u6027\u3092\u91CD\u8996\u3059\u308B\u30BF\u30C6\u30EB\u3068\u6F2B\u624D\u306E\u3088\u3046\u306B\u8A00\u3044\u5408\u3044\u306A\u304C\u3089\u6700\u5F37\u306E\u62E0\u70B9\u3092\u7BC9\u304F\u3002",
    affinityNote: "\u30AA\u30EC\u30F3\u30B8\u3068\u9EC4\u8272\u306E\u4F5C\u696D\u670D\u98A8\u8863\u88C5\u3068\u8170\u306E\u30D6\u30ED\u30C3\u30AF\u30DD\u30FC\u30C1\u304C\u7279\u5FB4\u3002\u30D6\u30ED\u30C3\u30AF\u3092\u96A3\u63A5\u3055\u305B\u308B\u3068\u69CB\u9020\u5F37\u5316\u3067\u8010\u4E45\u529B\u304C\u6700\u5927+30%\u4E0A\u6607\u3059\u308B\u3002",
    color: "#f97316",
    colorHex: 16347926,
    accentHex: 16436245,
    weapons: ["blocks"],
    passive: {
      name: "\u69CB\u9020\u5F37\u5316",
      shortTag: "\u96A3\u63A5\u5F37\u5316+30%",
      desc: "\u96A3\u63A5\u3059\u308B\u30D6\u30ED\u30C3\u30AF\u304C\u591A\u3044\u307B\u3069\u5EFA\u7BC9\u7269\u306E\u8010\u4E45\u529B\u304C\u4E0A\u6607\uFF08\u6700\u5927+30%\u30FB\u7121\u9650\u91CD\u8907\u4E0D\u53EF\uFF09\u3002\u30EA\u30B9\u30DD\u30FC\u30F3\u5C01\u9396\u30FB\u5834\u5916\u5EFA\u7BC9\u30FB\u5B8C\u5168\u9589\u3058\u8FBC\u3081\u306F\u81EA\u52D5\u9632\u6B62\u3002"
    },
    normalDesc: "\u3010BLOCK HAMMER\u3011\u30D6\u30ED\u30C3\u30AF\u3067\u69CB\u6210\u3055\u308C\u305F\u5DE8\u5927\u30CF\u30F3\u30DE\u30FC\u3067\u524D\u65B9\u3092\u6247\u5F62\u306B\u53E9\u304D\u6F70\u3059\uFF08\u6700\u4F4E\u9593\u96940.95\u79D2\u30FB\u5C0F\u30D6\u30ED\u30C3\u30AF\u98DB\u6563\u6F14\u51FA\uFF09\u3002\u30ED\u30DC\u64CD\u7E26\u6642\u306F\u5DE8\u5927\u306A\u30D6\u30ED\u30C3\u30AF\u306E\u62F3\u3078\u5909\u5316\u3002",
    chargeDesc: "\u3010HEAVY DEMOLISH\u3011\u529B\u3092\u8FBC\u3081\u305F\u5DE8\u5927\u30CF\u30F3\u30DE\u30FC\u53E9\u304D\u3064\u3051\u3067\u5468\u56F2\u3092\u5439\u304D\u98DB\u3070\u3059\u3002",
    releaseDesc: "\u3010\u30AF\u30EA\u30A8\u30A4\u30C6\u30A3\u30D6\u30E2\u30FC\u30C9\u3011\u6700\u592712\u79D2\u9593\u3001\u6700\u5927\u30D6\u30ED\u30C3\u30AF\u8A2D\u7F6E\u65706\u219212\u500B\u30FB\u5EFA\u7BC9\u7269\u8010\u4E45+20%\u30FB\u8A2D\u7F6E\u901F\u5EA6\u4E0A\u6607\u30FB\u7A7A\u60F3\u6D88\u8CBB\u8EFD\u6E1B\uFF08\u30B9\u30AD\u30EB\u6700\u4F4E10\u79D2CD\u7DAD\u6301\u30FB\u89E3\u9664\u6642\u8D85\u904E\u5206\u306F\u53E4\u3044\u9806\u306B\u6D88\u53BB\u30FBCD25\u79D2\uFF09\u3002",
    appearance: {
      coatColor: 15357964,
      accentColor: 16436245,
      secondaryColor: 1976635,
      hairColor: 3359061,
      scaleX: 1.06,
      scaleY: 1.02,
      scaleZ: 1.06,
      outfitStyle: "builder_workwear"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u306D\u3048\u30BF\u30C6\u30EB\u3001\u3053\u3053\u306B\u8D85\u5DE8\u5927\u306A\u7A7A\u4E2D\u30BF\u30EF\u30FC\u5EFA\u3066\u3061\u3083\u304A\u3046\u3088\uFF01\u300D",
          soulLine: "\u300C\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\uFF01 \u307E\u305A\u306F\u57FA\u790E\u306E\u30D6\u30ED\u30C3\u30AF\u3092\u4E26\u3079\u308B\u305E\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u7832\u53F0\u3068\u30B8\u30E3\u30F3\u30D7\u53F0\u3092\u7D44\u307F\u5408\u308F\u305B\u305F\u3089\u7D76\u5BFE\u9762\u767D\u3044\u3063\u3066\uFF01\u300D",
          soulLine: "\u300C\u3075\u3080\u2026\u2026\u52D5\u7DDA\u3068\u69CB\u9020\u5F37\u5EA6\u3092\u8A08\u7B97\u3059\u308C\u3070\u3001\u60AA\u304F\u306A\u3044\u6848\u3060\u306A\u3002\u300D"
        },
        {
          dreamerLine: "\u300C\u8170\u306E\u30DD\u30FC\u30C1\u3001\u30D6\u30ED\u30C3\u30AF\u6E80\u30BF\u30F3\uFF01 \u3069\u3093\u3069\u3093\u7D44\u307F\u7ACB\u3066\u3088\u3046\u305C\uFF01\u300D",
          soulLine: "\u300C\u3088\u3057\u3001\u5B89\u5168\u78BA\u8A8D\u30E8\u30B7\uFF01 \u73FE\u5834\u3078\u51FA\u52D5\u3060\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u5EFA\u7BC9\u30D0\u30C8\u30EB\u958B\u59CB\uFF01 \u4FFA\u306E\u30AA\u30EA\u30B8\u30CA\u30EB\u8981\u585E\u3001\u898B\u305B\u3066\u3084\u308B\u305C\uFF01\u300D",
          soulLine: "\u300C\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\uFF01 \u307E\u305A\u306F\u8DB3\u5834\u3092\u56FA\u3081\u308B\u305E\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u30CF\u30F3\u30DE\u30FC\u3088\u3057\u3001\u30D6\u30ED\u30C3\u30AF\u3088\u3057\uFF01 \u597D\u304D\u306B\u4F5C\u308A\u5909\u3048\u3066\u3084\u308B\uFF01\u300D",
          soulLine: "\u300C\u69CB\u9020\u8A08\u7B97\u306F\u4FFA\u306B\u4EFB\u305B\u308D\u3002\u3057\u3063\u304B\u308A\u7D44\u3080\u305E\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3053\u3053\u3078\u30D6\u30ED\u30C3\u30AF\u3092\u30DD\u30F3\u30DD\u30F3\u30C3\u3068\u8A2D\u7F6E\uFF01\u300D",
          soulLine: "\u300C\u3088\u3057\u3001\u96A3\u63A5\u30D6\u30ED\u30C3\u30AF\u3067\u69CB\u9020\u5F37\u5316\u30E8\u30B7\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u96C6\u3081\u305F\u30D6\u30ED\u30C3\u30AF\u3067\u4E00\u6C17\u306B\u7D44\u307F\u7ACB\u3066\u308B\u305C\uFF01\u300D",
          soulLine: "\u300C\u8A2D\u8A08\u56F3\u901A\u308A\u3060\u306A\uFF01 \u8010\u9707\u57FA\u6E96\u30AF\u30EA\u30A2\u3060\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u6750\u6599\u7121\u5236\u9650\u6C17\u5206\uFF01 \u30AF\u30EA\u30A8\u30A4\u30C6\u30A3\u30D6\u30E2\u30FC\u30C9\u3001\u30AA\u30F3\uFF01\uFF01\u300D",
          soulLine: "\u300C\u6700\u592712\u500B\u307E\u3067\u5C55\u958B\u53EF\u80FD\u3060\uFF01 \u69CB\u9020\u5F37\u5316\u3082\u5FD8\u308C\u308B\u306A\u3088\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u5168\u90E8\u5408\u4F53\u3060\uFF01 \u5DE8\u5927\u5EFA\u7BC9 \u2014 BLOCK TITAN\u3001\u51FA\u6483\uFF01\uFF01\u300D",
          soulLine: "\u300C\u8010\u9707\u69CB\u9020\u30D5\u30EB\u7A3C\u50CD\uFF01 \u884C\u304F\u305E\u3001\u5DE8\u5927\u30D6\u30ED\u30C3\u30AF\u30ED\u30DC\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u3084\u3063\u305F\u305C\uFF01 \u4FFA\u306E\u5EFA\u7BC9\u30BB\u30F3\u30B9\u306E\u52DD\u3061\u3060\u306A\uFF01\u300D",
          soulLine: "\u300C\u57FA\u790E\u5DE5\u4E8B\u3068\u8010\u9707\u8A2D\u8A08\u306E\u52DD\u5229\u3060\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3046\u308F\u30FC\u3063\u3001\u305B\u3063\u304B\u304F\u7D44\u3093\u3060\u306E\u306B\u5D29\u308C\u3061\u3083\u3063\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u3060\u304B\u3089\u8010\u9707\u6027\u3082\u8003\u3048\u3066\u4F5C\u308C\u3068\u8A00\u3063\u305F\u3060\u308D\uFF01 5\u79D2\u3067\u5EFA\u3066\u76F4\u3059\u305E\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u8A2D\u8A08\u56F3\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u5B8C\u4E86\uFF01 \u6B21\u306F\u3082\u3063\u3068\u9811\u4E08\u306B\u4F5C\u308B\u305C\uFF01\u300D",
          soulLine: "\u300C\u3044\u3044\u5FC3\u304C\u3051\u3060\u3002\u3055\u3042\u73FE\u5834\u5FA9\u5E30\u3060\uFF01\u300D"
        }
      ]
    }
  },
  bowler: {
    id: "bowler",
    name: "BOWLER",
    jpName: "\u30DC\u30A6\u30E9\u30FC",
    codename: "DREAMER-16",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u91CD\u91CF\u7D1A\u30FB\u53CD\u5C04\u653B\u6483",
    summary: "\u30DC\u30A6\u30EA\u30F3\u30B0\u3067\u9AD8\u5F97\u70B9\u3092\u72D9\u3046\u5C11\u5E74\u3068\u30D7\u30ED\u30DC\u30A6\u30E9\u30FC\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u3002\u8CAB\u901A\u3059\u308B\u91CD\u91CF\u7403\u3001\u81EA\u5728\u306A\u30AB\u30FC\u30D6\u30B7\u30E7\u30C3\u30C8\u300110\u672C\u30D4\u30F3\u306E\u9023\u9396\u653B\u6483\u3001\u30D0\u30F3\u30D1\u30FC\u53CD\u5C04\u9818\u57DF\u300CMY LANE\u300D\u3067300\u70B9\u3092\u76EE\u6307\u3059\u3002",
    personality: "\u529B\u4EFB\u305B\u306B\u6295\u3052\u305F\u304C\u308B\u71B1\u8840\u5C11\u5E74\u3068\u3001\u56DE\u8EE2\u3068\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3092\u91CD\u8996\u3059\u308B\u30D7\u30ED\u9B42\u3002\u30DC\u30A6\u30EA\u30F3\u30B0\u611B\u3067\u610F\u6C17\u6295\u5408\u3059\u308B\u540D\u30B3\u30F3\u30D3\u3002",
    affinityNote: "\u7A7A\u60F3\u6B66\u5668\u306F\u30DC\u30A6\u30EA\u30F3\u30B0\u7403\u3002\u30AA\u30EC\u30F3\u30B8\u8272\u306E\u534A\u900F\u660E\u306E\u9B42\u304C\u30D5\u30A9\u30FC\u30E0\u3092\u6307\u5C0E\u3057\u3001\u30B9\u30C8\u30E9\u30A4\u30AF\u6642\u306F\u4E00\u7DD2\u306B\u559C\u3073\u3001\u30AC\u30BF\u30FC\u6642\u306F\u53B3\u3057\u304F\u30C4\u30C3\u30B3\u3080\u3002",
    color: "#ef4444",
    colorHex: 15680580,
    accentHex: 16347926,
    weapons: ["bowling"],
    passive: {
      name: "STRIKE & SPARE",
      shortTag: "\u30B9\u30B3\u30A2\u9023\u52D5",
      desc: "\u30B9\u30AD\u30EB2\u306E\u30D4\u30F310\u672C\u30921\u6295\u76EE\u3067\u5168\u5012\u3057\u2192STRIKE(\u6B21\u901A\u5E38+30%)\u30012\u6295\u76EE\u307E\u3067\u2192SPARE(\u7A7A\u60F3+15)\u30023\u9023\u7D9A\u30B9\u30C8\u30E9\u30A4\u30AF\u3067TURKEY(\u6B21\u901A\u5E38\u7403\u304C\u5DE8\u5927\u5316\uFF06\u7BC4\u56F2/\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u5897\u30FB\u767A\u52D5\u5F8C\u30EA\u30BB\u30C3\u30C8)\u30021\u30D5\u30EC\u30FC\u30E0\u6700\u59272\u6295\u30FB\u5FC5\u6BBA\u6280\u9664\u5916\u3002"
    },
    normalDesc: "\u3010\u30ED\u30FC\u30EA\u30F3\u30B0\u30DC\u30FC\u30EB\u3011\u5730\u9762\u3092\u8EE2\u304C\u308B\u6700\u59273\u4F53\u8CAB\u901A\u7403\uFF08\u547D\u4E2D\u3054\u3068\u5A01\u529B-20%\u30FB\u653B\u6483\u9593\u96941.2\u79D2\uFF09\u3002\u81F3\u8FD1\u8DDD\u96E2\u3067\u306F\u7403\u3092\u76F4\u63A5\u632F\u308A\u56DE\u3059\u8FD1\u63A5\u653B\u6483\u3078\u5909\u5316\uFF08\u9593\u9694\u5171\u901A\uFF09\u3002",
    chargeDesc: "\u3010\u30D1\u30EF\u30FC\u30ED\u30FC\u30EB\u3011\u56DE\u8EE2\u3068\u91CD\u307F\u3092\u4E57\u305B\u305F\u5F37\u5316\u30DC\u30A6\u30EA\u30F3\u30B0\u7403\u3092\u8EE2\u304C\u3059\uFF08\u6700\u59273\u4F53\u8CAB\u901A\u30FB\u9593\u96941.2\u79D2\uFF09\u3002",
    releaseDesc: "\u3010\u30DE\u30A4\u30EC\u30FC\u30F3 \u2014 MY LANE\u3011\u534A\u5F846m\u306B\u30D0\u30F3\u30D1\u30FC\u4ED8\u304D\u30CD\u30AA\u30F3\u30DC\u30A6\u30EA\u30F3\u30B0\u5834\u3092\u5C55\u958B\uFF08\u6700\u592712\u79D2\u30FB\u521D\u56DE15/\u6BCE\u79D25\u30FBCD25\u79D2\uFF09\u3002\u7403\u901F+30%\u30FB\u7403\u5A01\u529B+15%\u30FB\u79FB\u52D5+15%\u30FB\u30D0\u30F3\u30D1\u30FC\u6700\u59272\u56DE\u53CD\u5C04\u3002",
    appearance: {
      coatColor: 1579035,
      accentColor: 15680580,
      secondaryColor: 16347926,
      hairColor: 1579035,
      scaleX: 1.04,
      scaleY: 1,
      scaleZ: 1.04,
      outfitStyle: "bowling_shirt"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u5168\u90E8\u307E\u3068\u3081\u3066\u30B9\u30C8\u30E9\u30A4\u30AF\u3060\uFF01\u300D",
          soulLine: "\u300C\u30DC\u30A6\u30EA\u30F3\u30B0\u306F\u529B\u3058\u3083\u306A\u3044\uFF01 \u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u601D\u3044\u3063\u304D\u308A\u6295\u3052\u308C\u3070\u30D4\u30F3\u306A\u3093\u3066\u5168\u90E8\u5439\u3063\u98DB\u3076\u3063\u3066\uFF01\u300D",
          soulLine: "\u300C\u30D5\u30A9\u30FC\u30E0\u3092\u610F\u8B58\u3057\u308D\u3088\u3002\u56DE\u8EE2\u3068\u8ECC\u9053\u304C\u547D\u3060\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u5168\u90E8\u307E\u3068\u3081\u3066\u30B9\u30C8\u30E9\u30A4\u30AF\u3060\uFF01\u300D",
          soulLine: "\u300C\u30D5\u30A9\u30FC\u30E0\u3092\u610F\u8B58\u3057\u308D\u3088\u300D"
        },
        {
          dreamerLine: "\u300C\u304A\u308A\u3083\u3042\uFF01 300\u70B9\u53E9\u304D\u51FA\u3057\u3066\u3084\u308B\u305C\uFF01\u300D",
          soulLine: "\u300C\u529B\u307F\u3059\u304E\u3060\uFF01 \u30DC\u30A6\u30EA\u30F3\u30B0\u306F\u529B\u3058\u3083\u306A\u3044\uFF01 \u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3060\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u5168\u90E8\u5012\u305B\u3070\u3044\u3044\u3093\u3067\u3057\u3087\uFF1F\u300D",
          soulLine: "\u300C\u529B\u3058\u3083\u306A\u3044\uFF01 \u56DE\u8EE2\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u304A\u308A\u3083\u3042\uFF01 \u30AB\u30FC\u30D6\u304B\u3051\u3066\u66F2\u3052\u3066\u3084\u308B\uFF01\u300D",
          soulLine: "\u300C\u3061\u3083\u3093\u3068\u72D9\u3048\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304B\u3089\u306F\u4FFA\u305F\u3061\u306E\u30DE\u30A4\u30EC\u30FC\u30F3\u3060\uFF01\u300D",
          soulLine: "\u300C\u30D0\u30F3\u30D1\u30FC\u53CD\u5C04\u307E\u3067\u8A08\u7B97\u3057\u3066\u6295\u3052\u308D\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u76EE\u6307\u3059\u306F300\u70B9\u3060\uFF01\uFF01\u300D",
          soulLine: "\u300C\u6700\u5F8C\u307E\u3067\u96C6\u4E2D\u3057\u308D\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u3088\u3063\u3057\u3083\u3042\uFF01\uFF01\u300D",
          soulLine: "\u300C\u4ECA\u306E\u306F\u5B8C\u74A7\u3060\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3082\u30461\u30B2\u30FC\u30E0\uFF01\u300D",
          soulLine: "\u300C\u4ED8\u304D\u5408\u3063\u3066\u3084\u308B\u3088\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u30AC\u30BF\u30FC\u3060\u2026\u2026\u300D",
          soulLine: "\u300C\u7DF4\u7FD2\u4E0D\u8DB3\u3060\u306A\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u6B21\u306E\u30D5\u30EC\u30FC\u30E0\u3067\u53D6\u308A\u8FD4\u3059\u305C\uFF01\u300D",
          soulLine: "\u300C\u843D\u3061\u7740\u3044\u3066\u30A2\u30D7\u30ED\u30FC\u30C1\u304B\u3089\u7ACB\u3066\u76F4\u305B\u3002\u300D"
        }
      ]
    }
  },
  chronos: {
    id: "chronos",
    name: "CHRONOS",
    jpName: "\u30AF\u30ED\u30CE\u30B9",
    codename: "DREAMER-17",
    role: "\u8FD1\u63A5\u30FB\u6642\u9593\u64CD\u4F5C",
    summary: "\u6642\u8A08\u96C6\u3081\u304C\u597D\u304D\u306A\u5C11\u5E74\u3068\u6642\u9593\u306B\u53B3\u3057\u3044\u6642\u8A08\u8077\u4EBA\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u3002\u6642\u91DD\u30FB\u5206\u91DD\u30FB\u79D2\u91DD\u306E3\u7A2E\u7A7A\u60F3\u5263\u3001\u5C40\u6240\u6642\u9593\u505C\u6B62\u30013\u79D2\u524D\u5DFB\u304D\u623B\u3057\u3001\u5DE8\u5927\u6642\u8A08\u76E4\u300C\u6642\u9593\u5D29\u58CA\u300D\u3067\u6226\u5834\u306E\u6642\u3092\u64CD\u308B\u3002",
    personality: "\u6642\u9593\u306B\u30EB\u30FC\u30BA\u3067\u9045\u523B\u3057\u304C\u3061\u3060\u304C\u6642\u8A08\u306E\u69CB\u9020\u3092\u611B\u3059\u308B\u5C11\u5E74\u3068\u3001\u79D2\u5358\u4F4D\u306E\u898F\u5F8B\u3092\u91CD\u3093\u3058\u308B\u843D\u3061\u7740\u3044\u305F\u6642\u8A08\u8077\u4EBA\u306E\u9B42\u3002",
    affinityNote: "\u7A7A\u60F3\u6B66\u5668\u306F\u91D1\u8272\u306E\u61D0\u4E2D\u6642\u8A08\u3002\u91D1\u8272\u306E\u534A\u900F\u660E\u306E\u9B42\u306E\u5468\u56F2\u306B\u6B6F\u8ECA\u304C\u6D6E\u904A\u3057\u3001\u6642\u9593\u64CD\u4F5C\u6642\u306B\u306F\u80CC\u5F8C\u306B\u5DE8\u5927\u306A\u6642\u8A08\u76E4\u304C\u5177\u73FE\u5316\u3059\u308B\u3002",
    color: "#eab308",
    colorHex: 15381256,
    accentHex: 1332013,
    weapons: ["pocketwatch"],
    passive: {
      name: "12\u6642\u306E\u9418 \u2014 MIDNIGHT BELL",
      shortTag: "12\u6642\u9418",
      desc: "\u901A\u5E38\u653B\u6483\u547D\u4E2D\u3054\u3068\u306B\u6642\u8A08\u30B2\u30FC\u30B8\u304C1\u6642\u9593\u9032\u884C\uFF081\u653B\u6483\u6700\u59271\u56DE\u30FB\u6700\u592712\u6642\u9593\uFF09\u300212\u6642\u5230\u9054\u3067\u6B21\u306E\u901A\u5E38\u653B\u6483\u306B\u91D1\u8272\u306E\u9418\u306E\u885D\u6483\u6CE2\uFF08\u8FFD\u52A0\u7BC4\u56F2\u30C0\u30E1\u30FC\u30B8\uFF0B\u77ED\u6642\u9593\u30B9\u30ED\u30FC\uFF09\u3092\u767A\u751F\u30570\u3078\u30EA\u30BB\u30C3\u30C8\u3002"
    },
    normalDesc: "\u3010\u6642\u91DD\u30FB\u5206\u91DD\u30FB\u79D2\u91DD\u30113\u7A2E\u306E\u6642\u8A08\u306E\u91DD\u3092\u9806\u756A\u306B\u7A7A\u60F3\u5263\u3068\u3057\u3066\u5177\u73FE\u5316\u3002\u6642\u91DD(0.95s\u30FB\u9AD8\u5A01\u529B\u5F37KB)\u2192\u5206\u91DD(0.65s\u30FB\u5E83\u6247\u5F62)\u2192\u79D2\u91DD(0.45s\u30FB\u9AD8\u901F\u7A81\u304D)\u3002",
    chargeDesc: "\u3010\u30AF\u30ED\u30CE\u30B9\u30E9\u30B9\u30C8\u3011\u73FE\u5728\u306E\u91DD\u306B\u5FDC\u3058\u305F\u5F37\u5316\u4E00\u6483\u3092\u653E\u3064\uFF0812\u6642\u306E\u9418\u3068\u9023\u52D5\uFF09\u3002",
    releaseDesc: "\u3010\u6642\u306E\u652F\u914D \u2014 TIME DOMINION\u3011\u534A\u5F845m\u306B\u6642\u8A08\u5185\u90E8\u7A7A\u9593\u3092\u5C55\u958B\uFF08\u6700\u592712\u79D2\u30FB\u521D\u56DE15/\u6BCE\u79D25\u30FBCD25\u79D2\uFF09\u3002\u81EA\u8EAB\u306F\u79FB\u52D5+20%\u30FB\u653B\u6483\u901F\u5EA6+25%\u30FBCD\u9032\u884C+30%(\u6700\u4F4E10\u79D2\u7DAD\u6301)\u3001\u6575\u306F\u79FB\u52D5-25%\u30FB\u653B\u6483\u901F\u5EA6-15%\u3002",
    appearance: {
      coatColor: 1332013,
      accentColor: 15381256,
      secondaryColor: 1579035,
      hairColor: 1321245,
      scaleX: 0.96,
      scaleY: 1,
      scaleZ: 0.96,
      outfitStyle: "clockwork_coat"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u307E\u3060\u9593\u306B\u5408\u3046\u3067\u3057\u3087\uFF1F\u300D",
          soulLine: "\u300C\u65E2\u306B\u9045\u523B\u3057\u3066\u3044\u308B\uFF01 \u6642\u9593\u306F\u6709\u9650\u306A\u3093\u3060\u304B\u3089\u306A\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3053\u306E\u61D0\u4E2D\u6642\u8A08\u306E\u6B6F\u8ECA\u3001\u307B\u3093\u3068\u7DBA\u9E97\u3060\u3088\u306D\u301C\u3002\u300D",
          soulLine: "\u300C\u773A\u3081\u308B\u306E\u3082\u3044\u3044\u304C\u3001\u307E\u305A\u96C6\u5408\u6642\u9593\u3092\u5B88\u308C\uFF01\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u307E\u3060\u9593\u306B\u5408\u3046\u3067\u3057\u3087\uFF1F\u300D",
          soulLine: "\u300C\u65E2\u306B\u9045\u523B\u3057\u3066\u3044\u308B\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u6642\u9593\u306E\u554F\u984C\u3060\u306D\uFF01\u300D",
          soulLine: "\u300C\u7121\u99C4\u306A\u52D5\u304D\u304C\u591A\u3044\uFF01\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u3061\u3087\u3063\u3068\u5F85\u3063\u3066\u3066\uFF01\u300D",
          soulLine: "\u300C2\u79D2\u3060\u3051\u3060\u305E\uFF01\u300D"
        },
        {
          dreamerLine: "\u300C\u3084\u308A\u76F4\u3057\uFF01\u300D",
          soulLine: "\u300C\u53CD\u7701\u3082\u5FD8\u308C\u308B\u306A\uFF01\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u3053\u3053\u304B\u3089\u306F\u50D5\u306E\u6642\u9593\u3060\uFF01\u300D",
          soulLine: "\u300C\u6642\u9593\u306F\u6709\u9650\u306A\u3093\u3060\u304B\u3089\u306A\uFF01\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u6642\u9593\u3092\u4F7F\u3044\u3053\u306A\u3059\uFF01\u300D",
          soulLine: "\u300C\u6642\u8A08\u306E\u529B\u3092\u898B\u305B\u3066\u3084\u308D\u3046\uFF01\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u307E\u3060\u6642\u9593\u3042\u308B\u3057\u3001\u3082\u3046\u4E00\u6226\uFF01\u300D",
          soulLine: "\u300C\u4E88\u5B9A\u3092\u78BA\u8A8D\u3057\u308D\uFF01\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3046\u308F\u3063\u3001\u3061\u3087\u3063\u3068\u4ECA\u306E\u5DFB\u304D\u623B\u305B\u306A\u3044\u306E\u2026\u2026\uFF1F\u300D",
          soulLine: "\u300C\u6642\u9593\u306F\u623B\u3089\u306A\u3044\u6642\u3082\u3042\u308B\uFF01 5\u79D2\u5F8C\u306B\u7ACB\u3066\u76F4\u305B\uFF01\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u3088\u3057\u3001\u4ECA\u5EA6\u3053\u305D\u30AA\u30F3\u30BF\u30A4\u30E0\u3067\u884C\u304F\u3088\uFF01\u300D",
          soulLine: "\u300C\u305D\u306E\u8A00\u8449\u3092\u4FE1\u3058\u3066\u5F85\u3064\u3068\u3057\u3088\u3046\u3002\u300D"
        }
      ]
    }
  }
};

// src/data/mapCityCrossing.ts
var ARENA_HALF_SIZE = 30;
var CITY_CROSSING_SPAWNS = [
  { x: 0, z: 10 },
  // Player spawn: south crosswalk looking north toward center intersection
  { x: 0, z: -12 },
  { x: 12, z: 0 },
  { x: -12, z: 0 },
  { x: 15, z: 15 },
  { x: -15, z: -15 },
  { x: 15, z: -15 },
  { x: -15, z: 15 }
];
var CITY_CROSSING_OBSTACLES = [
  // 4 Corner Low-Poly Urban Buildings (outer corners of sidewalks, leaving wide combat lanes)
  { id: "bldg_nw", kind: "building", x: -22.5, z: -22.5, w: 11, d: 11, h: 14, color: 2501437, accentColor: 8141549 },
  { id: "bldg_ne", kind: "building", x: 22.5, z: -22.5, w: 11, d: 11, h: 16, color: 2238779, accentColor: 3718648 },
  { id: "bldg_sw", kind: "building", x: -22.5, z: 22.5, w: 11, d: 11, h: 13, color: 2633024, accentColor: 6514417 },
  { id: "bldg_se", kind: "building", x: 22.5, z: 22.5, w: 11, d: 11, h: 15, color: 2369848, accentColor: 11032055 },
  // Mid-sidewalk urban cover blocks (vending machines & concrete planters)
  { id: "vend_nw", kind: "vending", x: -13.5, z: -17.5, w: 2.2, d: 1.4, h: 2.8, color: 14870768, accentColor: 3718648 },
  { id: "vend_ne", kind: "vending", x: 17.5, z: -13.5, w: 1.4, d: 2.2, h: 2.8, color: 14870768, accentColor: 16007006 },
  { id: "vend_sw", kind: "vending", x: -17.5, z: 13.5, w: 1.4, d: 2.2, h: 2.8, color: 14870768, accentColor: 11032055 },
  { id: "vend_se", kind: "vending", x: 13.5, z: 17.5, w: 2.2, d: 1.4, h: 2.8, color: 14870768, accentColor: 16498468 },
  // Street planters providing tactical cover near intersection approaches
  { id: "planter_nw", kind: "planter", x: -12, z: -12, w: 3, d: 3, h: 1.3, color: 4674921, accentColor: 3462041 },
  { id: "planter_ne", kind: "planter", x: 12, z: -12, w: 3, d: 3, h: 1.3, color: 4674921, accentColor: 3462041 },
  { id: "planter_sw", kind: "planter", x: -12, z: 12, w: 3, d: 3, h: 1.3, color: 4674921, accentColor: 3462041 },
  { id: "planter_se", kind: "planter", x: 12, z: 12, w: 3, d: 3, h: 1.3, color: 4674921, accentColor: 3462041 },
  // 4 Traffic Light Poles at intersection corners
  { id: "pole_nw", kind: "traffic_pole", x: -9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 9741240, accentColor: 15680580 },
  { id: "pole_ne", kind: "traffic_pole", x: 9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 9741240, accentColor: 2278750 },
  { id: "pole_sw", kind: "traffic_pole", x: -9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 9741240, accentColor: 2278750 },
  { id: "pole_se", kind: "traffic_pole", x: 9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 9741240, accentColor: 15680580 },
  // Tactical urban road medians & crosswalk cover planters (break up 60m open sightlines & create melee approach routes)
  { id: "planter_road_n", kind: "planter", x: -3.2, z: -18, w: 3, d: 2.2, h: 1.4, color: 4674921, accentColor: 3462041 },
  { id: "planter_road_s", kind: "planter", x: 3.2, z: 18, w: 3, d: 2.2, h: 1.4, color: 4674921, accentColor: 3462041 },
  { id: "planter_road_e", kind: "planter", x: 18, z: -3.2, w: 2.2, d: 3, h: 1.4, color: 4674921, accentColor: 3462041 },
  { id: "planter_road_w", kind: "planter", x: -18, z: 3.2, w: 2.2, d: 3, h: 1.4, color: 4674921, accentColor: 3462041 },
  { id: "planter_cross_nw", kind: "planter", x: -5.2, z: -5.2, w: 2.4, d: 2.4, h: 1.35, color: 4674921, accentColor: 3718648 },
  { id: "planter_cross_se", kind: "planter", x: 5.2, z: 5.2, w: 2.4, d: 2.4, h: 1.35, color: 4674921, accentColor: 11032055 }
];

// src/sim/simulation.ts
var FIXED_DT = 1 / 60;
var MATCH_DURATION = 300;
var RESPAWN_TIME = 5;
var BASE_MOVE_SPEED = 9.2;
var DASH_SPEED = 24.5;
var DASH_DURATION = 0.19;
var DASH_COOLDOWN = 1.6;
var GRAVITY = 28;
var RELEASE_MIN_IMAG = 30;
var RELEASE_ACTIVATION_COST = 15;
var RELEASE_DRAIN_PER_SEC = 5;
var RELEASE_MAX_DURATION = 12;
var RELEASE_COOLDOWN = 20;
var MIN_SKILL_COOLDOWN = 10;
var MIN_ULT_COOLDOWN = 30;
function getWeaponUltCooldown(wid) {
  const custom = WEAPONS[wid].combat.ultCooldown;
  if (custom !== void 0) return Math.max(MIN_ULT_COOLDOWN, custom);
  if (wid === "eraser") return 30;
  if (wid === "umbrella" || wid === "railway") return 32;
  return 35;
}
var NULL_FATIGUE_MULT = [1, 0.85, 0.65, 0.4, 0.2];
function getNullFatigueMultiplier(uses) {
  const idx = Math.min(4, Math.max(0, Math.floor(uses)));
  return NULL_FATIGUE_MULT[idx];
}
function getProgBalanceMode(chaos) {
  if (chaos >= 80) return "CHAOS";
  if (chaos <= 20) return "QUALITY";
  return "BALANCED";
}
function getProgImagCost(f, baseCost) {
  if (f.characterId !== "programmer") return baseCost;
  const mode = getProgBalanceMode(f.progChaos);
  if (mode === "CHAOS") return Math.round(baseCost * 1.2);
  if (mode === "QUALITY") return Math.max(1, Math.round(baseCost * 0.8));
  return baseCost;
}
var EDITOR_PITCH_SPEEDS = [1, 1.15, 1.3, 1.5, 2];
function getEditorPitchMultiplier(step) {
  return EDITOR_PITCH_SPEEDS[Math.min(4, Math.max(0, Math.floor(step)))];
}
var BASE_ATTACK_INTERVAL = {
  fast_melee: 0.45,
  normal_melee: 0.65,
  heavy_melee: 0.95,
  mid_range: 0.85,
  ranged: 1.1,
  sniper: 1.5,
  aoe: 1.25
};
var MIN_ATTACK_INTERVAL_FLOOR = {
  fast_melee: 0.26,
  normal_melee: 0.42,
  heavy_melee: 0.65,
  mid_range: 0.58,
  ranged: 0.75,
  sniper: 1.05,
  aoe: 0.85
};
var EDITOR_MIN_ATTACK_INTERVAL = 0.22;
var MAX_STANDARD_ATTACK_SPEED_MULT = 1.5;
var MAX_EDITOR_ATTACK_SPEED_MULT = 2;
var MAX_MOVE_SPEED_BUFF_MULT = 1.45;
var MIN_SLOW_SPEED_MULT = 0.5;
var COMMON_FATIGUE_MULT = [1, 1, 0.9, 0.8, 0.7];
var COMMON_FATIGUE_RECOVERY_DELAY = 2;
var COMMON_FATIGUE_RECOVERY_RATE = 1.25;
var RANGED_NORMAL_DMG_MULT = 0.85;
var RANGED_NORMAL_SPEED_MULT = 0.9;
var RANGED_NORMAL_RANGE_MULT = 0.9;
var RANGED_ATTACK_SLOW_MULT = 0.7;
var RANGED_POST_ATTACK_SLOW_SEC = 0.3;
var MELEE_HP_MULT = 1.15;
var MELEE_SPEED_MULT = 1.1;
var MELEE_DASH_MULT = 1.2;
var MELEE_KB_RESIST_MULT = 0.8;
var DEFLECT_INTERNAL_COOLDOWN = 1.5;
function getAnimFrameTier(gauge) {
  if (gauge >= 75) return 60;
  if (gauge >= 35) return 24;
  return 12;
}
function getAnimImagCost(f, baseCost) {
  if (f.characterId !== "animation") return baseCost;
  const tier = getAnimFrameTier(f.animFrameGauge);
  if (tier === 12) return Math.max(1, Math.round(baseCost * 0.8));
  if (tier === 60) return Math.round(baseCost * 1.25);
  return baseCost;
}
function getConstImagCost(f, baseCost) {
  if (f.characterId !== "construction") return baseCost;
  return f.imaginationReleased ? Math.max(1, Math.round(baseCost * 0.7)) : baseCost;
}
function getEffectiveImagCost(f, baseCost) {
  if (f.characterId === "programmer") return getProgImagCost(f, baseCost);
  if (f.characterId === "animation") return getAnimImagCost(f, baseCost);
  if (f.characterId === "construction") return getConstImagCost(f, baseCost);
  return baseCost;
}
function getMusicBeatPhase(elapsed, bpm) {
  return elapsed * (bpm / 60) % 1;
}
function evaluateMusicBeat(elapsed, bpm, widened) {
  const phase = getMusicBeatPhase(elapsed, bpm);
  const dist = Math.min(phase, 1 - phase);
  const perfectWin = widened ? 0.2 : 0.12;
  const goodWin = widened ? 0.34 : 0.24;
  if (dist <= perfectWin) return { rating: "PERFECT", mult: 1.2 };
  if (dist <= goodWin) return { rating: "GOOD", mult: 1.1 };
  return { rating: "NORMAL", mult: 1 };
}
function isMeleeArchetype(charId) {
  return charId === "shigure" || charId === "signal" || charId === "unknown" || charId === "editor" || charId === "cattia" || charId === "animation" || charId === "construction" || charId === "chronos";
}
function isRangedNormalAttack(f) {
  if (f.characterId === "null") return f.nullForm === "shot";
  return f.characterId === "rei" || f.characterId === "iroha" || f.characterId === "rail" || f.characterId === "mirror" || f.characterId === "click" || f.characterId === "programmer" || f.characterId === "musician" || f.characterId === "bowler";
}
function getFighterCombatArchetype(f) {
  switch (f.characterId) {
    case "cattia":
    case "editor":
      return "fast_melee";
    case "unknown":
      return f.unknownPossessedTimer > 0 ? "normal_melee" : "fast_melee";
    case "shigure":
    case "animation":
    case "chronos":
      return "normal_melee";
    case "signal":
    case "construction":
      return "heavy_melee";
    case "null":
      return f.nullForm === "blade" ? "normal_melee" : f.nullForm === "fist" ? "heavy_melee" : "ranged";
    case "rei":
    case "iroha":
    case "click":
    case "musician":
    case "bowler":
      return "mid_range";
    case "rail":
    case "mirror":
    case "programmer":
      return "ranged";
  }
}
function getCommonFatigueMultiplier(stacks) {
  const idx = Math.min(4, Math.max(0, Math.floor(stacks)));
  return COMMON_FATIGUE_MULT[idx];
}
function getOptimalRangeMultiplier(travelDist) {
  if (travelDist <= 2) return 0.8;
  if (travelDist >= 4) return 1;
  return 0.8 + (travelDist - 2) / 2 * 0.2;
}
function computeNormalAttackInterval(f, postComboBonus = 0) {
  if (f.characterId === "bowler") {
    const dominionSlow = f.chronosSlowedByDominion ? 0.85 : 1;
    return Math.max(1.2, (1.2 + postComboBonus) / dominionSlow);
  }
  if (f.characterId === "chronos") {
    const handBase = f.chronosHandStep === 0 ? 0.95 : f.chronosHandStep === 1 ? 0.65 : 0.45;
    const domBoost = f.chronosInTimeDominion ? 1.25 : 1;
    const optMult2 = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1;
    const domSlow2 = f.chronosSlowedByDominion ? 0.85 : 1;
    const spdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, domBoost * optMult2) * domSlow2;
    const floor2 = f.chronosHandStep === 0 ? 0.68 : f.chronosHandStep === 1 ? 0.48 : 0.34;
    return Math.max(floor2, (handBase + postComboBonus) / spdMult);
  }
  const arch = getFighterCombatArchetype(f);
  const base = BASE_ATTACK_INTERVAL[arch] + postComboBonus;
  const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1;
  const domSlow = f.chronosSlowedByDominion ? 0.85 : 1;
  let totalSpdMult = optMult;
  let floor = MIN_ATTACK_INTERVAL_FLOOR[arch];
  if (f.characterId === "editor") {
    const pitchMult = getEditorPitchMultiplier(f.editorPitchStep);
    const studioMult = f.editorInStudio ? 1.15 : 1;
    totalSpdMult = Math.min(MAX_EDITOR_ATTACK_SPEED_MULT, pitchMult * studioMult * optMult);
    floor = EDITOR_MIN_ATTACK_INTERVAL;
  } else if (f.characterId === "animation") {
    const tier = getAnimFrameTier(f.animFrameGauge);
    const tierSpd = tier === 12 ? 0.85 : tier === 60 ? 1.22 : 1;
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * tierSpd);
  } else if (f.characterId === "musician") {
    const bpmSpd = f.musicBpm === 180 ? 1.2 : 1;
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * bpmSpd);
  } else {
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult);
  }
  return Math.max(floor, base / (totalSpdMult * domSlow));
}
var UNIVERSAL_PARRY_WINDOW = 0.2;
var UNIVERSAL_PARRY_COOLDOWN = 4;
var UNIVERSAL_PARRY_RECOVERY = 0.5;
var UNIVERSAL_PARRY_FAIL_COST = 15;
var UNIVERSAL_PARRY_REWARD = 10;
var UNIVERSAL_PARRY_STAGGER = 0.6;
var HIT_STOP_DURATIONS = {
  light: 0.025,
  normal: 0.045,
  heavy: 0.08,
  parry: 0.1,
  ult: 0.12
};
var MAX_SANDBOX_CPUS = 10;
var CPU_BEHAVIOR_BADGE = {
  passive: "\u653B\u6483\u306A\u3057",
  stationary_attack: "\u79FB\u52D5\u306A\u3057",
  mobile_attack: "\u79FB\u52D5\u653B\u6483"
};
var BattleSimulation = class extends eventemitter3_default {
  mode = "soul_battle";
  timeRemaining = MATCH_DURATION;
  elapsed = 0;
  finished = false;
  cameraShake = 0;
  sandboxInfinite = false;
  sandboxSettings = {
    infiniteImagination: true,
    noCooldowns: false,
    playerInvincible: false,
    autoRespawnCpu: true
  };
  fighters = [];
  projectiles = [];
  walls = [];
  summons = [];
  itemBoxes = [];
  jumpPads = [];
  tracks = [];
  zones = [];
  killFeed = [];
  nextEntityId = 1;
  nextAttackId = 1;
  nextFeedId = 1;
  quoteCooldown = 0;
  reset(mode, playerCharId = "rei") {
    this.mode = mode;
    this.sandboxSettings = {
      infiniteImagination: true,
      noCooldowns: false,
      playerInvincible: false,
      autoRespawnCpu: true
    };
    this.sandboxInfinite = mode === "sandbox" && this.sandboxSettings.infiniteImagination;
    this.timeRemaining = mode === "sandbox" ? 999 : MATCH_DURATION;
    this.elapsed = 0;
    this.finished = false;
    this.cameraShake = 0;
    this.fighters = [];
    this.projectiles = [];
    this.walls = [];
    this.summons = [];
    this.itemBoxes = [];
    this.jumpPads = [];
    this.tracks = [];
    this.zones = [];
    this.killFeed = [];
    this.quoteCooldown = 0;
    const totalFighters = mode === "duel" ? 2 : mode === "sandbox" ? 4 : 8;
    const isTeamMode = mode === "team_battle";
    const pSpawn = CITY_CROSSING_SPAWNS[0];
    const pDef = CHARACTERS[playerCharId];
    this.fighters.push(
      this.createFighter("player", pDef.name, playerCharId, true, pSpawn.x, pSpawn.z, 0, "mobile_attack")
    );
    const resonanceDefaultPartner = {
      programmer: "editor",
      editor: "programmer",
      animation: "musician",
      musician: "animation",
      construction: "cattia",
      cattia: "construction"
    };
    const partnerChar = isTeamMode || mode === "sandbox" ? resonanceDefaultPartner[playerCharId] ?? null : null;
    const otherChars = CHARACTER_LIST.filter((id) => id !== playerCharId && id !== partnerChar);
    if (mode === "sandbox") {
      const defaultRoles = [
        { behavior: "passive", ox: 0, oz: -6, cid: otherChars[0] ?? "shigure" },
        { behavior: "stationary_attack", ox: 6.5, oz: -7.5, cid: otherChars[1] ?? "signal" },
        { behavior: "mobile_attack", ox: -7.5, oz: -10, cid: otherChars[2] ?? "iroha" }
      ];
      for (const spec of defaultRoles) {
        const sx = this.clampArena(pSpawn.x + spec.ox);
        const sz = this.clampArena(pSpawn.z + spec.oz);
        const cDef = CHARACTERS[spec.cid];
        const cpuFighter = this.createFighter(
          `cpu_${this.nextEntityId++}`,
          `${cDef.name} [${CPU_BEHAVIOR_BADGE[spec.behavior]}]`,
          spec.cid,
          false,
          sx,
          sz,
          1,
          spec.behavior
        );
        cpuFighter.sandboxHomeX = sx;
        cpuFighter.sandboxHomeZ = sz;
        this.fighters.push(cpuFighter);
      }
      if (partnerChar) {
        const cDef = CHARACTERS[partnerChar];
        const sx = this.clampArena(pSpawn.x + 2.8);
        const sz = this.clampArena(pSpawn.z - 1.5);
        const allyFighter = this.createFighter(
          `cpu_${this.nextEntityId++}`,
          `${cDef.name} [\u5473\u65B9]`,
          partnerChar,
          false,
          sx,
          sz,
          0,
          "mobile_attack"
        );
        allyFighter.ultGauge = 100;
        allyFighter.resonanceGauge = 100;
        this.fighters.push(allyFighter);
      }
    } else {
      const cpuPool = partnerChar ? [partnerChar, ...otherChars, playerCharId] : [...otherChars, playerCharId, ...otherChars];
      const usedCounts = /* @__PURE__ */ new Map([[playerCharId, 1]]);
      for (let i = 1; i < totalFighters; i++) {
        const sp = CITY_CROSSING_SPAWNS[i % CITY_CROSSING_SPAWNS.length];
        const cid = cpuPool[(i - 1) % cpuPool.length];
        const count = (usedCounts.get(cid) ?? 0) + 1;
        usedCounts.set(cid, count);
        const cDef = CHARACTERS[cid];
        const displayName = count > 1 ? `${cDef.name} #${count}` : cDef.name;
        const isAllyPartner = i === 1 && partnerChar !== null;
        const team = isTeamMode ? i < 4 ? 0 : 1 : isAllyPartner ? 0 : this.nextEntityId++;
        const cpuFighter = this.createFighter(`cpu_${i}`, displayName, cid, false, sp.x, sp.z, team, "mobile_attack");
        this.fighters.push(cpuFighter);
      }
    }
    const player = this.getPlayer();
    if (player) {
      this.emitBanter(player, "start", true);
    }
  }
  setSandboxSettings(partial) {
    this.sandboxSettings = { ...this.sandboxSettings, ...partial };
    this.sandboxInfinite = this.mode === "sandbox" && this.sandboxSettings.infiniteImagination;
    if (this.mode === "sandbox" && this.sandboxSettings.noCooldowns) {
      const p = this.getPlayer();
      if (p) {
        p.dashCooldown = 0;
        p.skill1Cooldown = 0;
        p.skill2Cooldown = 0;
        p.ultCooldown = 0;
        p.releaseCooldown = 0;
        p.universalParryCooldown = 0;
        p.deflectCooldown = 0;
        p.switchCooldown = 0;
      }
    }
  }
  fillSandboxUlt() {
    if (this.mode !== "sandbox") return;
    const p = this.getPlayer();
    if (!p) return;
    p.ultGauge = 100;
    p.ultCooldown = 0;
    p.resonanceGauge = 100;
    if (p.alive) {
      p.hp = p.maxHp;
      p.imagination = p.maxImagination;
      this.emit("pickup", { x: p.x, z: p.z, effect: "speed" });
    }
  }
  getSandboxCpuCount() {
    let count = 0;
    for (const f of this.fighters) {
      if (!f.isPlayer) count++;
    }
    return count;
  }
  findSandboxSpawnPos() {
    const p = this.getPlayer();
    const baseX = p ? p.x : 0;
    const baseZ = p ? p.z : 0;
    const baseAngle = p ? Math.atan2(p.facingZ, p.facingX) : -Math.PI / 2;
    const radii = [5.5, 7.5, 9.5, 12];
    const angleOffsets = [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, Math.PI];
    for (const r of radii) {
      for (const aOff of angleOffsets) {
        const ang = baseAngle + aOff + (Math.random() - 0.5) * 0.12;
        const cx = this.clampArena(baseX + Math.cos(ang) * r);
        const cz = this.clampArena(baseZ + Math.sin(ang) * r);
        let blocked = false;
        for (const ob of CITY_CROSSING_OBSTACLES) {
          if (Math.abs(cx - ob.x) < ob.w * 0.5 + 1.2 && Math.abs(cz - ob.z) < ob.d * 0.5 + 1.2) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        for (const other of this.fighters) {
          if (!other.alive) continue;
          if (Math.hypot(cx - other.x, cz - other.z) < 2.2) {
            blocked = true;
            break;
          }
        }
        if (!blocked) return { x: cx, z: cz };
      }
    }
    const fallback = CITY_CROSSING_SPAWNS[this.nextEntityId % CITY_CROSSING_SPAWNS.length];
    return { x: fallback.x, z: fallback.z };
  }
  spawnSandboxCpu(behavior, charChoice = "random") {
    if (this.mode !== "sandbox") return null;
    if (this.getSandboxCpuCount() >= MAX_SANDBOX_CPUS) return null;
    const cid = charChoice === "random" ? CHARACTER_LIST[Math.floor(Math.random() * CHARACTER_LIST.length)] : charChoice;
    const cDef = CHARACTERS[cid];
    const pos = this.findSandboxSpawnPos();
    const id = `cpu_${this.nextEntityId++}`;
    const displayName = `${cDef.name} [${CPU_BEHAVIOR_BADGE[behavior]}]`;
    const cpu = this.createFighter(id, displayName, cid, false, pos.x, pos.z, 1, behavior);
    cpu.sandboxHomeX = pos.x;
    cpu.sandboxHomeZ = pos.z;
    cpu.invulnTimer = 0.35;
    const p = this.getPlayer();
    if (p) {
      const dx = p.x - pos.x;
      const dz = p.z - pos.z;
      const len = Math.hypot(dx, dz) || 1;
      cpu.facingX = dx / len;
      cpu.facingZ = dz / len;
    }
    this.fighters.push(cpu);
    this.emit("dash", { fighterId: cpu.id, x: cpu.x, z: cpu.z, dirX: cpu.facingX, dirZ: cpu.facingZ, color: cDef.colorHex });
    return cpu;
  }
  removeSandboxCpu(id) {
    if (this.mode !== "sandbox") return false;
    const idx = this.fighters.findIndex((f) => f.id === id && !f.isPlayer);
    if (idx < 0) return false;
    this.fighters.splice(idx, 1);
    this.projectiles = this.projectiles.filter((p) => p.ownerId !== id);
    this.walls = this.walls.filter((w) => w.ownerId !== id);
    this.summons = this.summons.filter((s) => s.ownerId !== id);
    this.itemBoxes = this.itemBoxes.filter((b) => b.ownerId !== id);
    this.jumpPads = this.jumpPads.filter((j) => j.ownerId !== id);
    this.tracks = this.tracks.filter((t) => t.ownerId !== id);
    this.zones = this.zones.filter((z) => z.ownerId !== id);
    return true;
  }
  clearSandboxCpus() {
    if (this.mode !== "sandbox") return;
    const removedIds = /* @__PURE__ */ new Set();
    this.fighters = this.fighters.filter((f) => {
      if (f.isPlayer) return true;
      removedIds.add(f.id);
      return false;
    });
    if (removedIds.size === 0) return;
    this.projectiles = this.projectiles.filter((p) => !removedIds.has(p.ownerId));
    this.walls = this.walls.filter((w) => !removedIds.has(w.ownerId));
    this.summons = this.summons.filter((s) => !removedIds.has(s.ownerId));
    this.itemBoxes = this.itemBoxes.filter((b) => !removedIds.has(b.ownerId));
    this.jumpPads = this.jumpPads.filter((j) => !removedIds.has(j.ownerId));
    this.tracks = this.tracks.filter((t) => !removedIds.has(t.ownerId));
    this.zones = this.zones.filter((z) => !removedIds.has(z.ownerId));
  }
  createFighter(id, name, characterId, isPlayer, x, z, teamOverride, cpuBehavior = "mobile_attack") {
    const cDef = CHARACTERS[characterId];
    const weapons = [...cDef.weapons];
    const baseMaxHp = isMeleeArchetype(characterId) ? Math.round(120 * MELEE_HP_MULT) : 120;
    return {
      id,
      name,
      characterId,
      isPlayer,
      cpuBehavior,
      team: teamOverride !== void 0 ? teamOverride : isPlayer ? 0 : this.nextEntityId++,
      x,
      y: 0,
      z,
      vx: 0,
      vz: 0,
      vy: 0,
      facingX: 0,
      facingZ: -1,
      radius: 0.72,
      hp: baseMaxHp,
      maxHp: baseMaxHp,
      imagination: 100,
      maxImagination: 100,
      ultGauge: isPlayer && this.sandboxInfinite ? 100 : 0,
      weapons,
      activeSlot: 0,
      weaponId: weapons[0],
      switchCooldown: 0,
      attackCooldown: 0,
      nextAttackAllowedTime: 0,
      attackAnimTimer: 0,
      attackRecoveryTimer: 0,
      rangedAttackSlowTimer: 0,
      normalFatigueStacks: 0,
      normalFatigueIdleTimer: 0,
      deflectCooldown: 0,
      chargeTimer: 0,
      isCharging: false,
      wasAttackHeld: false,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirZ: -1,
      skill1Cooldown: 0,
      skill2Cooldown: 0,
      ultCooldown: 0,
      skill1PendingCd: false,
      skill2PendingCd: false,
      ultPendingCd: false,
      skillGlowTimer: 0,
      imaginationReleased: false,
      releaseTimer: 0,
      releaseCooldown: 0,
      universalParryTimer: 0,
      universalParryCooldown: 0,
      universalParryTriggered: false,
      universalParryRecoveryTimer: 0,
      passiveBuffTimer: 0,
      passiveReady: false,
      passiveProcCooldown: 0,
      unknownState: "NORMAL",
      unknownSeparatedTimer: 0,
      unknownPossessedTimer: 0,
      unknownComboStep: 0,
      unknownComboResetTimer: 0,
      unknownCannonTimer: 0,
      unknownCannonDirX: 0,
      unknownCannonDirZ: -1,
      unknownCannonEnhanced: false,
      unknownRushTimer: 0,
      unknownRushDirX: 0,
      unknownRushDirZ: -1,
      inDreamLeakZone: false,
      nullForm: "blade",
      nullFatigue: { blade: 0, shot: 0, fist: 0, shield: 0, wing: 0 },
      nullFatigueDelay: { blade: 0, shot: 0, fist: 0, shield: 0, wing: 0 },
      nullShieldTimer: 0,
      nullShieldMaxTimer: 1.6,
      nullShieldHp: 0,
      nullShieldMaxHp: 70,
      nullWingTimer: 0,
      nullWingDirX: 0,
      nullWingDirZ: -1,
      nullWingSpeed: 28,
      nullUltComboTimer: 0,
      nullUltComboStep: 0,
      nullManifestTimer: 0,
      nullManifestKind: "none",
      clickMenuTimer: 0,
      clickShieldTimer: 0,
      clickShieldHp: 0,
      progChaos: 50,
      progOptimizeTimer: 0,
      progAllyOptimizeTimer: 0,
      progBurstLeft: 0,
      progBurstTimer: 0,
      progBurstDirX: 0,
      progBurstDirZ: -1,
      progBurstAttackId: "",
      bugHitboxTimer: 0,
      bugHitboxMult: 1,
      bugGhostTimer: 0,
      progHitQuoteCooldown: 0,
      editorPitchStep: 0,
      editorPitchResetTimer: 0,
      editorComboStep: 0,
      editorHyperTimer: 0,
      editorHyperDirX: 0,
      editorHyperDirZ: -1,
      editorHyperHits: {},
      editorHyperHitTimers: {},
      editorLikes: 0,
      editorComments: 0,
      editorUploadLikesLeft: 0,
      editorUploadCommentsLeft: 0,
      editorUploadTimer: 0,
      editorUploadHitCounts: {},
      editorGlassesLostTimer: 0,
      editorGlassesDropCd: 0,
      editorGlassesX: 0,
      editorGlassesZ: 0,
      editorInStudio: false,
      editorLowHpQuoteCd: 0,
      resonanceGauge: this.mode === "sandbox" ? 100 : this.mode === "team_battle" ? 60 : 0,
      editorResLikesLeft: 0,
      editorResCommentsLeft: 0,
      editorResTimer: 0,
      cattiaComboStep: 0,
      cattiaComboResetTimer: 0,
      cattiaDecoyTimer: 0,
      cattiaPurrBuffTimer: 0,
      cattiaPurrDrMult: 1,
      cattiaInSecondCat: false,
      cattiaBehindAlertTimer: 0,
      cattiaBehindAlertCd: 0,
      cattiaPlayfulCd: 0,
      cattiaWaveCd: 0,
      cattiaPounceReadyTimer: 0,
      cattiaPounceCd: 0,
      cattiaAffectionTimer: 0,
      cattiaMood: "idle",
      cattiaSoulWord: characterId === "cattia" ? "\u307E\u3060\u3042\u305D\u3076" : "",
      cattiaSoulWordTimer: characterId === "cattia" ? 3 : 0,
      animComboStep: 0,
      animComboResetTimer: 0,
      animFrameGauge: 45,
      animOverdriveTimer: 0,
      animWordCd: 0,
      animSquashTimer: 0,
      animLastAttackDirX: 0,
      animLastAttackDirZ: -1,
      animLastAttackDmg: 14,
      animLastAttackRange: 3.6,
      animLastAttackStep: 0,
      animHasRecordedAttack: false,
      musicBpm: 120,
      musicBpmTimer: 0,
      musicClimaxTimer: 0,
      musicClimaxBeatTimer: 0,
      musicClimaxTelegraph: 0,
      musicClimaxHitTimers: {},
      musicInLiveStage: false,
      musicLastRating: "",
      musicLastRatingTimer: 0,
      constMenuTimer: 0,
      constTitanTimer: 0,
      constTitanHp: 0,
      constTitanMaxHp: 180,
      constTitanShieldTimer: 0,
      bowlerFrameThrow: 0,
      bowlerPinsKnockedThisFrame: 0,
      bowlerStrikeStreak: 0,
      bowlerNextBonus: "none",
      bowlerBannerText: "",
      bowlerBannerTimer: 0,
      bowlerUltTimer: 0,
      bowlerUltThrowsLeft: 0,
      bowlerUltThrowTimer: 0,
      bowlerUltScore: 0,
      bowlerUltOriginX: 0,
      bowlerUltOriginZ: 0,
      bowlerUltDirX: 0,
      bowlerUltDirZ: -1,
      bowlerInMyLane: false,
      bowlerCurveSpin: 0.45,
      chronosHandStep: 0,
      chronosClockHours: 0,
      chronosHistory: [],
      chronosHistoryTimer: 0,
      chronosTimeStopTimer: 0,
      chronosTimeStopImmunity: 0,
      chronosInTimeDominion: false,
      chronosSlowedByDominion: false,
      chronosAfterimageTimer: 0,
      chronosAfterimageX: 0,
      chronosAfterimageZ: 0,
      resonanceKind: null,
      resonanceBuffTimer: 0,
      resonanceProcCd: 0,
      resonanceProcsLeft: 0,
      hitStopTimer: 0,
      lastHitStopAttackId: "",
      recentHitAttackIds: /* @__PURE__ */ new Map(),
      bufferedDash: false,
      bufferedSkill1: false,
      bufferedSkill2: false,
      bufferedUlt: false,
      bufferedParry: false,
      bufferedRelease: false,
      bufferedSwitchSlot: -1,
      invulnTimer: 1,
      stunTimer: 0,
      stunImmunityTimer: 0,
      positionControlImmunityTimer: 0,
      kbRecentHits: 0,
      kbDiminishTimer: 0,
      slowTimer: 0,
      slowFactor: 0.55,
      speedBuffTimer: 0,
      imaginationNullTimer: 0,
      parryTimer: 0,
      rideTimer: 0,
      rideDirX: 0,
      rideDirZ: -1,
      combatLockTimer: 0,
      attackingFlag: false,
      alive: true,
      respawnTimer: 0,
      kos: 0,
      deaths: 0,
      damageDealt: 0,
      lastHitBy: null,
      lastHitTimer: 0,
      coatColor: cDef.appearance.coatColor,
      accentColor: cDef.appearance.accentColor,
      flashTimer: 0,
      autoAimTargetDist: null
    };
  }
  getPlayer() {
    return this.fighters[0];
  }
  /**
   * Finds the nearest valid hostile target within action-appropriate range for Quick-Fire Auto-Aim.
   * Excludes allies (same team), KO'd fighters, and invincible targets (invulnTimer > 0).
   */
  findAutoAimTarget(shooter, action = "normal") {
    if (!shooter || !shooter.alive) return null;
    const maxRange = this.getAutoAimRange(shooter, action);
    let bestScore = maxRange;
    let best = null;
    for (const other of this.fighters) {
      if (other.id === shooter.id || !other.alive || other.team === shooter.team) continue;
      if (other.invulnTimer > 0) continue;
      const dx = other.x - shooter.x;
      const dz = other.z - shooter.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.05 || dist > maxRange) continue;
      if (dist < bestScore) {
        bestScore = dist;
        best = {
          id: other.id,
          x: other.x,
          z: other.z,
          dirX: dx / dist,
          dirZ: dz / dist,
          dist
        };
      }
    }
    for (const s of this.summons) {
      if (s.hp <= 0 || s.ownerId === shooter.id) continue;
      if (s.kind !== "unknown_soul" && s.kind !== "paint_creature" && s.kind !== "mirror_clone" && s.kind !== "prog_cpu" && s.kind !== "const_turret") {
        continue;
      }
      const owner = this.fighters.find((ft) => ft.id === s.ownerId);
      if (owner && owner.team === shooter.team) continue;
      const dx = s.x - shooter.x;
      const dz = s.z - shooter.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.05 || dist > maxRange) continue;
      const priorityDist = s.kind === "unknown_soul" ? dist : dist + 2.5;
      if (priorityDist < bestScore) {
        bestScore = priorityDist;
        best = {
          id: s.id,
          x: s.x,
          z: s.z,
          dirX: dx / dist,
          dirZ: dz / dist,
          dist
        };
      }
    }
    if (best && shooter.cattiaDecoyTimer > 0) {
      const wobble = Math.sin(this.elapsed * 17.3 + shooter.x) >= 0 ? 0.24 : -0.24;
      const cos = Math.cos(wobble);
      const sin = Math.sin(wobble);
      const rx = best.dirX * cos - best.dirZ * sin;
      const rz = best.dirX * sin + best.dirZ * cos;
      best = {
        ...best,
        dirX: rx,
        dirZ: rz
      };
    }
    return best;
  }
  getAutoAimRange(f, action) {
    const wid = f.weaponId;
    if (action === "normal" || action === "charge") {
      if (wid === "mouse") return 11.5;
      if (wid === "railway" || wid === "handmirror" || wid === "laptop") return 24;
      if (wid === "phone" || wid === "paintbrush" || wid === "headphones") return 21.5;
      if (wid === "eraser") return f.nullForm === "shot" ? 21 : 12;
      if (wid === "umbrella" && f.imaginationReleased) return 15;
      if (wid === "catheadband" && (action === "charge" || f.cattiaPounceReadyTimer > 0)) return 13.5;
      return 12;
    }
    if (action === "skill1") {
      if (wid === "enigma" || wid === "railway") return 24;
      if (wid === "laptop" || wid === "mouse" || wid === "glasses" || wid === "stopsign" || wid === "blocks") return 15;
      return 16;
    }
    if (action === "skill2") {
      if (wid === "stopsign" || wid === "railway") return 25;
      return 18;
    }
    if (wid === "railway") return 28;
    return 20;
  }
  resolveCastDist(f, defaultDist, minDist, maxDist) {
    if (f.autoAimTargetDist !== null && Number.isFinite(f.autoAimTargetDist)) {
      return Math.max(minDist, Math.min(maxDist, f.autoAimTargetDist));
    }
    return defaultDist;
  }
  getRankings() {
    return [...this.fighters].sort((a, b) => {
      if (b.kos !== a.kos) return b.kos - a.kos;
      if (a.deaths !== b.deaths) return a.deaths - b.deaths;
      return b.damageDealt - a.damageDealt;
    });
  }
  step(dt, inputs) {
    if (this.finished) return;
    this.cameraShake = Math.max(0, this.cameraShake - dt * 3.2);
    this.quoteCooldown = Math.max(0, this.quoteCooldown - dt);
    this.elapsed += dt;
    if (this.mode !== "sandbox") {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.finished = true;
        this.emit("gameover", { rankings: this.getRankings() });
        return;
      }
    }
    for (const f of this.fighters) {
      f.inDreamLeakZone = false;
    }
    for (const owner of this.fighters) {
      if (owner.alive && owner.characterId === "unknown" && owner.imaginationReleased && owner.unknownSeparatedTimer <= 0) {
        for (const other of this.fighters) {
          if (!other.alive || other.id === owner.id) continue;
          if (Math.hypot(other.x - owner.x, other.z - owner.z) <= 4) {
            other.inDreamLeakZone = true;
          }
        }
      }
    }
    for (const f of this.fighters) {
      const inp = inputs.get(f.id) ?? this.emptyInput(f);
      this.updateFighter(f, inp, dt);
    }
    if (this.mode === "sandbox" && !this.sandboxSettings.autoRespawnCpu) {
      const removedIds = /* @__PURE__ */ new Set();
      this.fighters = this.fighters.filter((f) => {
        if (f.isPlayer || f.alive || f.respawnTimer > RESPAWN_TIME - 0.85) return true;
        removedIds.add(f.id);
        return false;
      });
      if (removedIds.size > 0) {
        this.projectiles = this.projectiles.filter((p) => !removedIds.has(p.ownerId));
        this.walls = this.walls.filter((w) => !removedIds.has(w.ownerId));
        this.summons = this.summons.filter((s) => !removedIds.has(s.ownerId));
        this.itemBoxes = this.itemBoxes.filter((b) => !removedIds.has(b.ownerId));
        this.jumpPads = this.jumpPads.filter((j) => !removedIds.has(j.ownerId));
        this.tracks = this.tracks.filter((t) => !removedIds.has(t.ownerId));
        this.zones = this.zones.filter((z) => !removedIds.has(z.ownerId));
      }
    }
    this.resolveFighterSeparation();
    this.updateProjectiles(dt);
    this.updateSummons(dt);
    this.updateWalls(dt);
    this.updateItemBoxes(dt);
    this.updateJumpPads(dt);
    this.updateTracks(dt);
    this.updateZones(dt);
    this.killFeed = this.killFeed.filter((k) => this.elapsed - k.time < 6.5);
  }
  emptyInput(f) {
    return {
      moveX: 0,
      moveZ: 0,
      aimX: f.facingX,
      aimZ: f.facingZ,
      attackHeld: false,
      dashPressed: false,
      skill1Pressed: false,
      skill2Pressed: false,
      ultPressed: false,
      releaseTogglePressed: false,
      parryPressed: false,
      switchSlot: -1,
      clickMenuChoice: null
    };
  }
  applyCharacterHitStop(f, tier, attackId) {
    if (!f.alive) return;
    if (attackId && f.lastHitStopAttackId === attackId) return;
    f.lastHitStopAttackId = attackId;
    const dur = HIT_STOP_DURATIONS[tier];
    f.hitStopTimer = Math.max(f.hitStopTimer, dur);
  }
  deactivateRelease(f, emitQuoteFlag = true) {
    if (!f.imaginationReleased) return;
    f.imaginationReleased = false;
    f.releaseTimer = 0;
    f.releaseCooldown = f.characterId === "animation" || f.characterId === "musician" || f.characterId === "construction" || f.characterId === "bowler" || f.characterId === "chronos" ? 25 : RELEASE_COOLDOWN;
    if (f.characterId === "unknown") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "dream_leak"));
    } else if (f.characterId === "click") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "desktop_world"));
      this.walls = this.walls.filter((w2) => !(w2.ownerId === f.id && w2.isDesktopWindow));
    } else if (f.characterId === "editor") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "editor_studio"));
      f.editorInStudio = false;
    } else if (f.characterId === "cattia") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "cattia_second_cat"));
      f.cattiaInSecondCat = false;
    } else if (f.characterId === "animation") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "anim_world"));
    } else if (f.characterId === "musician") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "music_stage"));
      f.musicInLiveStage = false;
    } else if (f.characterId === "construction") {
      this.trimConstBlocks(f, 6);
    } else if (f.characterId === "bowler") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "bowler_my_lane"));
      f.bowlerInMyLane = false;
    } else if (f.characterId === "chronos") {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "chronos_time_dominion"));
      f.chronosInTimeDominion = false;
    }
    const w = WEAPONS[f.weaponId];
    this.emit("release", {
      fighterId: f.id,
      weaponId: f.weaponId,
      active: false,
      x: f.x,
      z: f.z,
      color: w.colorHex
    });
    if (emitQuoteFlag && f.isPlayer && w.soul.quotes.revert.length > 0) {
      this.emitQuote(f, w.soul.quotes.revert[0]);
    }
  }
  addUltGauge(f, amount) {
    if (f.characterId === "unknown" && f.unknownPossessedTimer > 0) return;
    f.ultGauge = Math.min(100, f.ultGauge + amount);
  }
  updateFighter(f, rawInp, dt) {
    if (!f.alive) {
      f.respawnTimer -= dt;
      if (f.respawnTimer <= 0) {
        if (this.mode === "sandbox" && !f.isPlayer && !this.sandboxSettings.autoRespawnCpu) {
          return;
        }
        this.respawnFighter(f);
      }
      return;
    }
    if (f.characterId === "bowler" && rawInp.curveSpin !== void 0) {
      f.bowlerCurveSpin = Math.max(-1, Math.min(1, rawInp.curveSpin));
    }
    f.bowlerInMyLane = false;
    f.chronosInTimeDominion = false;
    f.chronosSlowedByDominion = false;
    for (const z of this.zones) {
      if (z.kind === "bowler_my_lane" && z.ownerId === f.id) {
        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) f.bowlerInMyLane = true;
      } else if (z.kind === "chronos_time_dominion") {
        const d = Math.hypot(f.x - z.x, f.z - z.z);
        if (d <= z.radius) {
          if (z.ownerId === f.id) {
            f.chronosInTimeDominion = true;
          } else {
            const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
            if (!zOwner || zOwner.team !== f.team) {
              f.chronosSlowedByDominion = true;
            }
          }
        }
      }
    }
    if (f.chronosTimeStopTimer > 0) {
      f.chronosTimeStopTimer = Math.max(0, f.chronosTimeStopTimer - dt);
      if (f.chronosTimeStopTimer <= 0) {
        f.chronosTimeStopImmunity = 4;
      }
    }
    if (f.chronosTimeStopImmunity > 0) {
      f.chronosTimeStopImmunity = Math.max(0, f.chronosTimeStopImmunity - dt);
    }
    if (f.chronosAfterimageTimer > 0) {
      f.chronosAfterimageTimer = Math.max(0, f.chronosAfterimageTimer - dt);
    }
    if (f.bowlerBannerTimer > 0) {
      f.bowlerBannerTimer = Math.max(0, f.bowlerBannerTimer - dt);
      if (f.bowlerBannerTimer <= 0) f.bowlerBannerText = "";
    }
    if (f.characterId === "chronos") {
      f.chronosHistoryTimer -= dt;
      if (f.chronosHistoryTimer <= 0 || f.chronosHistory.length === 0) {
        f.chronosHistoryTimer = 1 / 15;
        f.chronosHistory.push({
          t: this.elapsed,
          x: f.x,
          z: f.z,
          hp: f.hp,
          slowTimer: f.slowTimer,
          stunTimer: f.stunTimer
        });
        while (f.chronosHistory.length > 56) {
          f.chronosHistory.shift();
        }
      }
    }
    if (f.characterId === "bowler" && f.bowlerUltTimer > 0) {
      f.bowlerUltTimer = Math.max(0, f.bowlerUltTimer - dt);
      if (f.bowlerUltThrowsLeft > 0) {
        f.bowlerUltThrowTimer -= dt;
        if (f.bowlerUltThrowTimer <= 0) {
          f.bowlerUltThrowsLeft--;
          f.bowlerUltThrowTimer = 1.15;
          const throwNum = 12 - f.bowlerUltThrowsLeft;
          const laneOffsets = [-4.2, -2.1, 0, 2.1, 4.2];
          const laneIdx = (throwNum - 1) % laneOffsets.length;
          const perpX = -f.bowlerUltDirZ;
          const perpZ = f.bowlerUltDirX;
          const lateral = laneOffsets[laneIdx];
          const lx = this.clampArena(f.bowlerUltOriginX + perpX * lateral);
          const lz = this.clampArena(f.bowlerUltOriginZ + perpZ * lateral);
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "bowler_ult_lane",
            x: lx,
            z: lz,
            dirX: f.bowlerUltDirX,
            dirZ: f.bowlerUltDirZ,
            radius: 2.2,
            width: 2.2,
            depth: 22,
            life: 0.65,
            maxLife: 0.65,
            tickTimer: throwNum,
            phase: throwNum === 12 ? 1 : 0,
            color: throwNum === 12 ? 16436245 : 15680580,
            laneIndex: laneIdx
          });
          f.bowlerUltScore = Math.min(300, throwNum * 25);
          if (throwNum === 12) {
            f.bowlerBannerText = "PERFECT GAME 300!!";
            f.bowlerBannerTimer = 2.6;
            this.emit("bowler_banner", {
              text: "PERFECT GAME",
              sub: "SCORE 300 \u2014 FINAL STRIKE!!",
              color: "#facc15",
              isPlayer: f.isPlayer
            });
            this.emit("time_strike_sfx", { kind: "turkey", isPlayer: f.isPlayer });
          }
        }
      }
    }
    const optAccel = f.progOptimizeTimer > 0 ? 1.3 : f.progAllyOptimizeTimer > 0 ? 1.15 : 1;
    const studioAccel = f.editorInStudio ? 1.25 : 1;
    const dominionAccel = f.chronosInTimeDominion ? 1.3 : 1;
    const cdAccel = Math.min(1.3, optAccel * studioAccel * dominionAccel);
    f.attackCooldown = Math.max(0, f.nextAttackAllowedTime - this.elapsed);
    f.rangedAttackSlowTimer = Math.max(0, f.rangedAttackSlowTimer - dt);
    f.deflectCooldown = Math.max(0, f.deflectCooldown - dt);
    f.stunImmunityTimer = Math.max(0, f.stunImmunityTimer - dt);
    f.positionControlImmunityTimer = Math.max(0, f.positionControlImmunityTimer - dt);
    if (f.kbDiminishTimer > 0) {
      f.kbDiminishTimer = Math.max(0, f.kbDiminishTimer - dt);
      if (f.kbDiminishTimer <= 0) f.kbRecentHits = 0;
    }
    f.normalFatigueIdleTimer += dt;
    if (f.normalFatigueIdleTimer >= COMMON_FATIGUE_RECOVERY_DELAY && f.normalFatigueStacks > 0) {
      f.normalFatigueStacks = Math.max(0, f.normalFatigueStacks - dt * COMMON_FATIGUE_RECOVERY_RATE);
    }
    if (f.recentHitAttackIds.size > 24) {
      for (const [aid, ts] of f.recentHitAttackIds) {
        if (this.elapsed - ts > 4) f.recentHitAttackIds.delete(aid);
      }
    }
    f.dashCooldown = Math.max(0, f.dashCooldown - dt * cdAccel);
    if (!f.skill1PendingCd) {
      f.skill1Cooldown = Math.max(0, f.skill1Cooldown - dt * cdAccel);
    }
    if (!f.skill2PendingCd && !(f.characterId === "unknown" && f.unknownSeparatedTimer > 0)) {
      const s2Accel = f.characterId === "programmer" ? studioAccel : cdAccel;
      f.skill2Cooldown = Math.max(0, f.skill2Cooldown - dt * s2Accel);
    }
    if (!f.ultPendingCd) {
      f.ultCooldown = Math.max(0, f.ultCooldown - dt);
    }
    f.switchCooldown = Math.max(0, f.switchCooldown - dt);
    f.releaseCooldown = Math.max(0, f.releaseCooldown - dt);
    f.universalParryCooldown = Math.max(0, f.universalParryCooldown - dt);
    f.passiveBuffTimer = Math.max(0, f.passiveBuffTimer - dt);
    f.passiveProcCooldown = Math.max(0, f.passiveProcCooldown - dt);
    f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    f.combatLockTimer = Math.max(0, f.combatLockTimer - dt);
    f.flashTimer = Math.max(0, f.flashTimer - dt);
    f.lastHitTimer = Math.max(0, f.lastHitTimer - dt);
    f.imaginationNullTimer = Math.max(0, f.imaginationNullTimer - dt);
    f.progOptimizeTimer = Math.max(0, f.progOptimizeTimer - dt);
    f.progAllyOptimizeTimer = Math.max(0, f.progAllyOptimizeTimer - dt);
    f.bugHitboxTimer = Math.max(0, f.bugHitboxTimer - dt);
    if (f.bugHitboxTimer <= 0) f.bugHitboxMult = 1;
    f.bugGhostTimer = Math.max(0, f.bugGhostTimer - dt);
    f.progHitQuoteCooldown = Math.max(0, f.progHitQuoteCooldown - dt);
    f.editorGlassesDropCd = Math.max(0, f.editorGlassesDropCd - dt);
    f.editorLowHpQuoteCd = Math.max(0, f.editorLowHpQuoteCd - dt);
    f.cattiaDecoyTimer = Math.max(0, f.cattiaDecoyTimer - dt);
    f.cattiaPurrBuffTimer = Math.max(0, f.cattiaPurrBuffTimer - dt);
    if (f.cattiaPurrBuffTimer <= 0) f.cattiaPurrDrMult = 1;
    if (f.characterId === "editor") {
      if (f.editorPitchResetTimer > 0) {
        f.editorPitchResetTimer = Math.max(0, f.editorPitchResetTimer - dt);
        if (f.editorPitchResetTimer <= 0) {
          f.editorPitchStep = 0;
          f.editorComboStep = 0;
        }
      }
      if (f.editorGlassesLostTimer > 0) {
        f.editorGlassesLostTimer = Math.max(0, f.editorGlassesLostTimer - dt);
        const distToGlasses = Math.hypot(f.x - f.editorGlassesX, f.z - f.editorGlassesZ);
        if (distToGlasses <= 1.55 || f.editorGlassesLostTimer <= 0) {
          f.editorGlassesLostTimer = 0;
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "editor_dropped_glasses"));
          this.emit("pickup", { x: f.x, z: f.z, effect: "speed" });
        }
      }
      f.editorInStudio = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === "editor_studio" && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.editorInStudio = true;
          break;
        }
      }
    }
    if (f.characterId === "cattia") {
      if (f.cattiaComboResetTimer > 0) {
        f.cattiaComboResetTimer = Math.max(0, f.cattiaComboResetTimer - dt);
        if (f.cattiaComboResetTimer <= 0) f.cattiaComboStep = 0;
      }
      f.cattiaBehindAlertTimer = Math.max(0, f.cattiaBehindAlertTimer - dt);
      f.cattiaBehindAlertCd = Math.max(0, f.cattiaBehindAlertCd - dt);
      f.cattiaPlayfulCd = Math.max(0, f.cattiaPlayfulCd - dt);
      f.cattiaWaveCd = Math.max(0, f.cattiaWaveCd - dt);
      f.cattiaPounceReadyTimer = Math.max(0, f.cattiaPounceReadyTimer - dt);
      f.cattiaPounceCd = Math.max(0, f.cattiaPounceCd - dt);
      f.cattiaSoulWordTimer = Math.max(0, f.cattiaSoulWordTimer - dt);
      if (f.cattiaSoulWordTimer <= 0) f.cattiaSoulWord = "";
      f.cattiaInSecondCat = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === "cattia_second_cat" && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.cattiaInSecondCat = true;
          break;
        }
      }
      let enemyBehind = false;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.team === f.team) continue;
        const dx = other.x - f.x;
        const dz = other.z - f.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2 && dist <= 5.5) {
          const dot = dx / dist * f.facingX + dz / dist * f.facingZ;
          if (dot < -0.25) {
            enemyBehind = true;
            break;
          }
        }
      }
      if (enemyBehind && f.cattiaBehindAlertCd <= 0) {
        f.cattiaBehindAlertTimer = 1.6;
        f.cattiaBehindAlertCd = 2;
        f.cattiaMood = "alert";
        f.cattiaSoulWord = "\u3042\u3076\u306A\u3044\uFF01";
        f.cattiaSoulWordTimer = 1.6;
        if (f.isPlayer) this.emit("cattia_sfx", { kind: "meow", pitch: 1.35, isPlayer: true });
      }
      if (f.combatLockTimer <= 0 && !f.attackingFlag) {
        f.cattiaAffectionTimer += dt;
        if (f.cattiaAffectionTimer >= 4) {
          f.imagination = Math.min(f.maxImagination, f.imagination + 3 * dt);
          if (f.cattiaSoulWordTimer <= 0) {
            f.cattiaSoulWord = "\u306A\u3067\u3066\u266A";
            f.cattiaSoulWordTimer = 1.8;
          }
        }
      } else {
        f.cattiaAffectionTimer = 0;
      }
      if (f.cattiaBehindAlertTimer > 0) f.cattiaMood = "alert";
      else if (this.isSkill2Active(f)) f.cattiaMood = "purr";
      else if (this.isUltActive(f)) f.cattiaMood = "fierce";
      else if (f.cattiaAffectionTimer >= 4 || f.cattiaInSecondCat) f.cattiaMood = "happy";
      else f.cattiaMood = "idle";
    }
    if (f.characterId === "animation") {
      if (f.animComboResetTimer > 0) {
        f.animComboResetTimer = Math.max(0, f.animComboResetTimer - dt);
        if (f.animComboResetTimer <= 0) f.animComboStep = 0;
      }
      f.animWordCd = Math.max(0, f.animWordCd - dt);
      f.animSquashTimer = Math.max(0, f.animSquashTimer - dt);
      if (f.animOverdriveTimer > 0) {
        f.animOverdriveTimer = Math.max(0, f.animOverdriveTimer - dt);
      }
      if (f.combatLockTimer <= 0) {
        f.animFrameGauge = Math.max(0, f.animFrameGauge - dt * 8);
      }
      f.passiveReady = getAnimFrameTier(f.animFrameGauge) === 60 || f.animOverdriveTimer > 0;
    }
    if (f.characterId === "musician") {
      f.musicLastRatingTimer = Math.max(0, f.musicLastRatingTimer - dt);
      if (f.musicLastRatingTimer <= 0) f.musicLastRating = "";
      if (f.musicBpmTimer > 0) {
        f.musicBpmTimer = Math.max(0, f.musicBpmTimer - dt);
        if (f.musicBpmTimer <= 0) {
          f.musicBpm = 120;
        }
      }
      for (const tid of Object.keys(f.musicClimaxHitTimers)) {
        f.musicClimaxHitTimers[tid] = Math.max(0, f.musicClimaxHitTimers[tid] - dt);
        if (f.musicClimaxHitTimers[tid] <= 0) delete f.musicClimaxHitTimers[tid];
      }
      if (f.musicClimaxTimer > 0) {
        f.musicClimaxTimer = Math.max(0, f.musicClimaxTimer - dt);
        const beatInterval = 60 / f.musicBpm * 2;
        f.musicClimaxBeatTimer -= dt;
        if (f.musicClimaxBeatTimer <= 0.35 && f.musicClimaxTelegraph <= 0) {
          f.musicClimaxTelegraph = 0.35;
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "music_climax_ring",
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 6.2,
            life: 0.38,
            maxLife: 0.38,
            tickTimer: 0,
            phase: 0,
            color: 2282478
          });
        }
        if (f.musicClimaxBeatTimer <= 0) {
          f.musicClimaxBeatTimer = Math.max(0.65, beatInterval);
          f.musicClimaxTelegraph = 0;
          const pulseId = `climax_${this.nextAttackId++}`;
          this.emit("slash", {
            x: f.x,
            z: f.z,
            angle: 0,
            radius: 6.2,
            arc: Math.PI * 2,
            color: 11032055,
            weaponId: "headphones",
            isHeavy: true
          });
          this.emit("creative_sfx", { kind: "bass_boost", isPlayer: f.isPlayer });
          for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || other.team === f.team) continue;
            if ((f.musicClimaxHitTimers[other.id] ?? 0) > 0) continue;
            const dx = other.x - f.x;
            const dz = other.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 6.2 + other.radius) {
              const len = d || 1;
              f.musicClimaxHitTimers[other.id] = 0.85;
              this.applyDamage(other, f, 16, dx / len * 9, dz / len * 9, 2282478, true, {
                attackId: pulseId,
                hitStopTier: "light",
                noUltCharge: true
              });
            }
          }
        }
      }
      f.musicInLiveStage = false;
      for (const z of this.zones) {
        if (z.kind === "music_stage") {
          const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
          if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.musicInLiveStage = true;
            break;
          }
        }
      }
      f.passiveReady = f.musicLastRating === "PERFECT" || f.musicInLiveStage || f.musicClimaxTimer > 0;
    }
    if (f.characterId === "construction") {
      if (f.constMenuTimer > 0) {
        f.constMenuTimer = Math.max(0, f.constMenuTimer - dt);
        if (rawInp.constBuildChoice) {
          this.executeConstBuildChoice(f, rawInp.constBuildChoice);
        }
      }
      f.constTitanShieldTimer = Math.max(0, f.constTitanShieldTimer - dt);
      if (f.constTitanTimer > 0) {
        f.constTitanTimer = Math.max(0, f.constTitanTimer - dt);
        if (f.constTitanTimer <= 0 || f.constTitanHp <= 0) {
          f.constTitanTimer = 0;
          f.constTitanHp = 0;
          f.constTitanShieldTimer = 0;
          this.emit("slash", {
            x: f.x,
            z: f.z,
            angle: 0,
            radius: 3.4,
            arc: Math.PI * 2,
            color: 16347926,
            weaponId: "blocks",
            isHeavy: true
          });
        }
      }
      f.passiveReady = this.getConstBlockCount(f.id) >= 2 || f.constTitanTimer > 0;
    }
    if (f.resonanceBuffTimer > 0) {
      f.resonanceBuffTimer = Math.max(0, f.resonanceBuffTimer - dt);
      f.resonanceProcCd = Math.max(0, f.resonanceProcCd - dt);
      if (f.resonanceKind === "cat_tower" && f.characterId === "cattia" && f.resonanceProcCd <= 0 && f.resonanceProcsLeft > 0) {
        const nearBlock = this.walls.find((w) => {
          if (!w.isConstBlock) return false;
          const bOwner = this.fighters.find((ft) => ft.id === w.ownerId);
          return Boolean(bOwner && bOwner.team === f.team && Math.hypot(w.x - f.x, w.z - f.z) <= 8.5);
        });
        if (nearBlock) {
          let target = null;
          let bestD = 9;
          for (const other of this.fighters) {
            if (!other.alive || other.team === f.team) continue;
            const d = Math.hypot(other.x - nearBlock.x, other.z - nearBlock.z);
            if (d < bestD) {
              bestD = d;
              target = other;
            }
          }
          if (target) {
            f.resonanceProcCd = 2;
            f.resonanceProcsLeft--;
            const dx = target.x - nearBlock.x;
            const dz = target.z - nearBlock.z;
            const len = Math.hypot(dx, dz) || 1;
            this.applyDamage(target, f, 14, dx / len * 8.5, dz / len * 8.5, 16436245, true, {
              attackId: `cattower_${this.nextAttackId++}`,
              hitStopTier: "light",
              noUltCharge: true
            });
            this.emit("cattia_sfx", { kind: "meow", pitch: 1.3, isPlayer: f.isPlayer });
          }
        }
      }
      if (f.resonanceBuffTimer <= 0) {
        f.resonanceKind = null;
        f.resonanceProcsLeft = 0;
      }
    }
    if (f.lastHitTimer <= 0) f.lastHitBy = null;
    if (f.characterId === "unknown") {
      if (f.unknownComboResetTimer > 0) {
        f.unknownComboResetTimer = Math.max(0, f.unknownComboResetTimer - dt);
        if (f.unknownComboResetTimer <= 0) f.unknownComboStep = 0;
      }
      if (f.unknownSeparatedTimer > 0) {
        f.unknownSeparatedTimer = Math.max(0, f.unknownSeparatedTimer - dt);
        if (f.unknownSeparatedTimer <= 0) {
          this.returnUnknownSoul(f, "timeout");
        }
      }
      if (f.unknownPossessedTimer > 0) {
        f.unknownPossessedTimer = Math.max(0, f.unknownPossessedTimer - dt);
        f.ultGauge = 0;
        if (f.unknownPossessedTimer <= 0) {
          this.emit("release", { fighterId: f.id, weaponId: f.weaponId, active: false, x: f.x, z: f.z, color: 3900150 });
          if (f.isPlayer) {
            this.emitCustomBanter(f, "\u300C\u2026\u2026\u3048\uFF1F \u4F55\u3057\u305F\u306E\uFF1F\u300D", "", "#3b82f6", true);
          }
        }
      }
      if (f.unknownCannonTimer > 0) {
        f.unknownCannonTimer = Math.max(0, f.unknownCannonTimer - dt);
        if (f.unknownCannonTimer <= 0) {
          this.fireUnknownOverwriteBeam(f);
        }
      }
      if (f.unknownSeparatedTimer > 0) f.unknownState = "SEPARATED";
      else if (f.unknownPossessedTimer > 0) f.unknownState = "POSSESSED";
      else if (f.imaginationReleased) f.unknownState = "DREAM_LEAK";
      else f.unknownState = "NORMAL";
    }
    if (f.characterId === "null") {
      f.nullManifestTimer = Math.max(0, f.nullManifestTimer - dt);
      if (f.nullManifestTimer <= 0) f.nullManifestKind = "none";
      if (f.nullShieldTimer > 0) {
        f.nullShieldTimer = Math.max(0, f.nullShieldTimer - dt);
        if (f.nullShieldTimer <= 0) f.nullShieldHp = 0;
      }
      const keys = ["blade", "shot", "fist", "shield", "wing"];
      for (const k of keys) {
        if (f.nullFatigueDelay[k] > 0) {
          f.nullFatigueDelay[k] = Math.max(0, f.nullFatigueDelay[k] - dt);
        } else if (f.nullFatigue[k] > 0) {
          f.nullFatigue[k] = Math.max(0, f.nullFatigue[k] - dt * 0.38);
        }
      }
      if (f.nullUltComboTimer > 0) {
        this.updateNullUltCombo(f, dt);
      }
    }
    if (f.characterId === "click") {
      if (f.clickShieldTimer > 0) {
        f.clickShieldTimer = Math.max(0, f.clickShieldTimer - dt);
        if (f.clickShieldTimer <= 0) f.clickShieldHp = 0;
      }
      if (f.clickMenuTimer > 0) {
        if (rawInp.clickMenuChoice) {
          this.executeClickMenuChoice(f, rawInp.clickMenuChoice);
          f.clickMenuTimer = 0;
          f.skill2Cooldown = WEAPONS.mouse.combat.skill2Cooldown;
        } else {
          f.clickMenuTimer = Math.max(0, f.clickMenuTimer - dt);
          if (f.clickMenuTimer <= 0) {
            f.skill2Cooldown = 1.5;
          }
        }
      }
    }
    if (f.hitStopTimer > 0) {
      f.hitStopTimer = Math.max(0, f.hitStopTimer - dt);
      if (rawInp.dashPressed) f.bufferedDash = true;
      if (rawInp.skill1Pressed) f.bufferedSkill1 = true;
      if (rawInp.skill2Pressed) f.bufferedSkill2 = true;
      if (rawInp.ultPressed) f.bufferedUlt = true;
      if (rawInp.parryPressed) f.bufferedParry = true;
      if (rawInp.releaseTogglePressed) f.bufferedRelease = true;
      if (rawInp.switchSlot >= 0) f.bufferedSwitchSlot = rawInp.switchSlot;
      return;
    }
    const inp = {
      ...rawInp,
      dashPressed: rawInp.dashPressed || f.bufferedDash,
      skill1Pressed: rawInp.skill1Pressed || f.bufferedSkill1,
      skill2Pressed: rawInp.skill2Pressed || f.bufferedSkill2,
      ultPressed: rawInp.ultPressed || f.bufferedUlt,
      parryPressed: rawInp.parryPressed || f.bufferedParry,
      releaseTogglePressed: rawInp.releaseTogglePressed || f.bufferedRelease,
      switchSlot: rawInp.switchSlot >= 0 ? rawInp.switchSlot : f.bufferedSwitchSlot
    };
    f.bufferedDash = false;
    f.bufferedSkill1 = false;
    f.bufferedSkill2 = false;
    f.bufferedUlt = false;
    f.bufferedParry = false;
    f.bufferedRelease = false;
    f.bufferedSwitchSlot = -1;
    f.attackAnimTimer = Math.max(0, f.attackAnimTimer - dt);
    f.attackRecoveryTimer = Math.max(0, f.attackRecoveryTimer - dt);
    f.skillGlowTimer = Math.max(0, f.skillGlowTimer - dt);
    f.stunTimer = Math.max(0, f.stunTimer - dt);
    f.slowTimer = Math.max(0, f.slowTimer - dt);
    if (f.slowTimer <= 0) f.slowFactor = 0.55;
    f.speedBuffTimer = Math.max(0, f.speedBuffTimer - dt);
    f.parryTimer = Math.max(0, f.parryTimer - dt);
    f.universalParryRecoveryTimer = Math.max(0, f.universalParryRecoveryTimer - dt);
    if (f.universalParryTimer > 0) {
      f.universalParryTimer -= dt;
      if (f.universalParryTimer <= 0) {
        f.universalParryTimer = 0;
        if (!f.universalParryTriggered) {
          f.imagination = Math.max(0, f.imagination - UNIVERSAL_PARRY_FAIL_COST);
          f.universalParryRecoveryTimer = UNIVERSAL_PARRY_RECOVERY;
          this.emit("parry_fail", {
            fighterId: f.id,
            x: f.x,
            z: f.z,
            color: WEAPONS[f.weaponId].colorHex
          });
        }
        f.universalParryTriggered = false;
      }
    }
    const wDefCurr = WEAPONS[f.weaponId];
    if (f.skill1PendingCd && !this.isSkill1Active(f)) {
      f.skill1PendingCd = false;
      f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, wDefCurr.combat.skill1Cooldown);
    }
    if (f.skill2PendingCd && !this.isSkill2Active(f)) {
      f.skill2PendingCd = false;
      const baseS2 = f.characterId === "unknown" && f.unknownPossessedTimer > 0 ? 16.5 : wDefCurr.combat.skill2Cooldown;
      f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, baseS2);
    }
    if (f.ultPendingCd && !this.isUltActive(f)) {
      f.ultPendingCd = false;
      f.ultCooldown = getWeaponUltCooldown(f.weaponId);
    }
    if (this.mode === "sandbox" && f.isPlayer) {
      if (this.sandboxSettings.infiniteImagination) {
        f.imagination = f.maxImagination;
        this.addUltGauge(f, dt * 25);
      }
      if (this.sandboxSettings.noCooldowns) {
        f.dashCooldown = 0;
        f.skill1Cooldown = 0;
        f.skill2Cooldown = 0;
        f.ultCooldown = 0;
        f.releaseCooldown = 0;
        f.universalParryCooldown = 0;
        f.deflectCooldown = 0;
        f.switchCooldown = 0;
      }
    }
    if (f.weapons.length > 1 && inp.switchSlot >= 0 && inp.switchSlot < f.weapons.length && inp.switchSlot !== f.activeSlot && f.switchCooldown <= 0 && f.stunTimer <= 0) {
      f.activeSlot = inp.switchSlot;
      f.weaponId = f.weapons[inp.switchSlot];
      f.switchCooldown = 0.65;
      f.isCharging = false;
      f.chargeTimer = 0;
      f.skillGlowTimer = 0.4;
      this.emit("switch", { fighterId: f.id, weaponId: f.weaponId });
    }
    const wDef = WEAPONS[f.weaponId];
    if (inp.releaseTogglePressed && f.stunTimer <= 0) {
      if (f.characterId === "null") {
        if (f.releaseCooldown <= 0) {
          const order = ["blade", "shot", "fist"];
          const nextIdx = (order.indexOf(f.nullForm) + 1) % order.length;
          f.nullForm = order[nextIdx];
          f.releaseCooldown = 1;
          f.skillGlowTimer = 0.35;
          this.emit("switch", { fighterId: f.id, weaponId: f.weaponId });
          if (f.isPlayer && Math.random() < 0.45) {
            this.emitCustomBanter(f, "\u300C\u540C\u3058\u3053\u3068\u3070\u3063\u304B\u308A\u8003\u3048\u3066\u3089\u308C\u306A\u3044\u3093\u3060\u3088\u3002\u300D", "", "#e2e8f0", false);
          }
        }
      } else if (f.characterId === "unknown" && f.unknownSeparatedTimer > 0) {
      } else if (f.characterId === "editor" && f.editorGlassesLostTimer > 0) {
      } else if (f.imaginationReleased) {
        this.deactivateRelease(f, true);
      } else if (f.releaseCooldown <= 0 && f.imagination >= (f.characterId === "bowler" || f.characterId === "chronos" ? 15 : RELEASE_MIN_IMAG)) {
        if (!(this.sandboxInfinite && f.isPlayer)) {
          const actCost = f.characterId === "bowler" || f.characterId === "chronos" ? 15 : RELEASE_ACTIVATION_COST;
          f.imagination = Math.max(0, f.imagination - actCost);
        }
        f.imaginationReleased = true;
        f.releaseTimer = RELEASE_MAX_DURATION;
        f.skillGlowTimer = 1;
        if (f.characterId === "unknown") {
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "dream_leak",
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 4,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 10033947
          });
        } else if (f.characterId === "click") {
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "desktop_world",
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 9.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 2282478
          });
          this.spawnClickDesktopWindows(f, 2);
        } else if (f.characterId === "programmer") {
          this.emit("prog_update_toast", { fighterId: f.id, isPlayer: f.isPlayer });
          for (const gz of this.zones) {
            if (gz.ownerId === f.id && gz.kind === "prog_game_world") {
              gz.enhancedV2 = true;
            }
          }
        } else if (f.characterId === "editor") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "editor_studio"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "editor_studio",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 11032055
          });
          f.editorInStudio = true;
        } else if (f.characterId === "cattia") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "cattia_second_cat"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "cattia_second_cat",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 9684477
          });
          f.cattiaInSecondCat = true;
          f.cattiaMood = "happy";
          f.cattiaSoulWord = "\u3053\u3053\u3001\u3059\u304D\u266A";
          f.cattiaSoulWordTimer = 2.4;
          if (f.isPlayer) this.emit("cattia_sfx", { kind: "meow", pitch: 1.15, isPlayer: true });
        } else if (f.characterId === "animation") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "anim_world"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "anim_world",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 16436245
          });
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === "musician") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "music_stage"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "music_stage",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 11032055
          });
          f.musicInLiveStage = true;
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === "construction") {
          for (const w of this.walls) {
            if (w.ownerId === f.id && w.isConstBlock) {
              w.maxHp = Math.round(w.maxHp * 1.2);
              w.hp = Math.min(w.maxHp, Math.round(w.hp * 1.2));
            }
          }
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === "bowler") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "bowler_my_lane"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "bowler_my_lane",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 16347926
          });
          f.bowlerInMyLane = true;
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === "chronos") {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "chronos_time_dominion"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "chronos_time_dominion",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 15381256
          });
          f.chronosInTimeDominion = true;
          this.tryTriggerSpecialResonance(f);
        }
        this.emit("release", {
          fighterId: f.id,
          weaponId: f.weaponId,
          active: true,
          x: f.x,
          z: f.z,
          color: f.characterId === "unknown" ? 10033947 : wDef.colorHex
        });
        if (f.isPlayer) {
          this.emitBanter(f, "release", true);
        }
      }
    }
    let inGameWorld = false;
    for (const z of this.zones) {
      if ((z.kind === "game_world" || z.kind === "prog_game_world") && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
        inGameWorld = true;
        break;
      }
    }
    const onTrack = this.isPointOnTrack(f.x, f.z);
    let inIrohaAtelier = false;
    if (f.characterId === "iroha") {
      inIrohaAtelier = this.isNearOwnPaintCreation(f);
      f.passiveReady = inIrohaAtelier;
      if (inIrohaAtelier && f.hp < f.maxHp) {
        f.hp = Math.min(f.maxHp, f.hp + 2.5 * dt);
      }
    } else if (f.characterId === "rail") {
      if (onTrack) {
        f.passiveReady = true;
      } else if (f.passiveBuffTimer <= 0) {
        f.passiveReady = false;
      }
    } else if (f.characterId === "unknown") {
      f.passiveReady = f.unknownState !== "NORMAL";
    } else if (f.characterId === "null") {
      const formKey = f.nullForm;
      f.passiveReady = getNullFatigueMultiplier(f.nullFatigue[formKey]) >= 0.85;
    } else if (f.characterId === "programmer") {
      f.passiveReady = f.progChaos >= 80 || f.progChaos <= 20;
    } else if (f.characterId === "editor") {
      f.passiveReady = f.editorGlassesLostTimer > 0 || f.editorInStudio;
    } else if (f.characterId === "cattia") {
      f.passiveReady = f.cattiaBehindAlertTimer > 0 || f.cattiaPounceReadyTimer > 0 || f.cattiaAffectionTimer >= 4 || f.cattiaInSecondCat;
    } else {
      f.passiveReady = f.passiveBuffTimer > 0;
    }
    if (f.characterId === "programmer" && f.progBurstLeft > 0) {
      f.progBurstTimer -= dt;
      if (f.progBurstTimer <= 0) {
        const isThird = f.progBurstLeft === 1;
        f.progBurstLeft--;
        f.progBurstTimer = f.progBurstLeft > 0 ? 0.085 : 0;
        const qualityMode = f.progChaos <= 20;
        const fatMult = getCommonFatigueMultiplier(Math.max(0, f.normalFatigueStacks - 1));
        const shotSpd = (qualityMode ? 29.5 : 25) * RANGED_NORMAL_SPEED_MULT;
        const baseDmg = WEAPONS.laptop.combat.normalDamage;
        const shotDmg = Math.max(
          2,
          Math.round((isThird ? baseDmg + 3 : baseDmg) * (qualityMode ? 1.15 : 1) * RANGED_NORMAL_DMG_MULT * fatMult)
        );
        this.spawnProjectile(
          f,
          isThird ? "code_pierce" : "code_shot",
          f.progBurstDirX,
          f.progBurstDirZ,
          shotSpd,
          isThird ? 0.44 : 0.36,
          shotDmg,
          isThird ? 7.5 : 4.5,
          0.78 * RANGED_NORMAL_RANGE_MULT,
          isThird,
          true,
          isThird ? 3718648 : 10741301,
          `${f.progBurstAttackId}_b${f.progBurstLeft}`,
          false,
          0,
          { deflectable: !isThird, applyOptimalRange: true }
        );
      }
    }
    if (f.characterId === "editor" && (f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0)) {
      f.editorUploadTimer -= dt;
      if (f.editorUploadTimer <= 0 && this.projectiles.length < 56) {
        f.editorUploadTimer = 0.085;
        const fireComment = f.editorUploadCommentsLeft > 0 && (f.editorUploadLikesLeft <= 0 || (f.editorUploadLikesLeft + f.editorUploadCommentsLeft) % 2 === 0);
        let aimX = f.facingX;
        let aimZ = f.facingZ;
        let bestD = 16;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === f.id || cand.team === f.team) continue;
          const d = Math.hypot(cand.x - f.x, cand.z - f.z);
          if (d < bestD && d > 0.1) {
            bestD = d;
            aimX = (cand.x - f.x) / d;
            aimZ = (cand.z - f.z) / d;
          }
        }
        const spread = (Math.random() - 0.5) * 0.35;
        const a = Math.atan2(aimZ, aimX) + spread;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        if (fireComment) {
          f.editorUploadCommentsLeft--;
          this.spawnProjectile(
            f,
            "comment_pierce",
            dx,
            dz,
            26,
            0.46,
            13,
            6.5,
            0.9,
            true,
            true,
            16317180,
            `eup_c_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true }
          );
        } else {
          f.editorUploadLikesLeft--;
          this.spawnProjectile(
            f,
            "like_homing",
            dx,
            dz,
            21,
            0.36,
            8,
            4,
            1.15,
            false,
            true,
            15680580,
            `eup_l_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true, homing: true }
          );
        }
      }
    }
    if ((f.characterId === "programmer" || f.characterId === "editor") && this.hasResonancePartner(f)) {
      f.resonanceGauge = Math.min(100, f.resonanceGauge + dt * 4.5);
    }
    if (f.editorResLikesLeft > 0 || f.editorResCommentsLeft > 0) {
      f.editorResTimer -= dt;
      if (f.editorResTimer <= 0 && this.projectiles.length < 54) {
        f.editorResTimer = 0.09;
        const fireComment = f.editorResCommentsLeft > 0 && (f.editorResLikesLeft <= 0 || (f.editorResLikesLeft + f.editorResCommentsLeft) % 2 === 0);
        let aimX = f.facingX;
        let aimZ = f.facingZ;
        let bestD = 18;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === f.id || cand.team === f.team) continue;
          const d = Math.hypot(cand.x - f.x, cand.z - f.z);
          if (d < bestD && d > 0.1) {
            bestD = d;
            aimX = (cand.x - f.x) / d;
            aimZ = (cand.z - f.z) / d;
          }
        }
        const a = Math.atan2(aimZ, aimX) + (Math.random() - 0.5) * 0.32;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        if (fireComment) {
          f.editorResCommentsLeft--;
          this.spawnProjectile(
            f,
            "comment_pierce",
            dx,
            dz,
            26,
            0.46,
            12,
            6,
            0.9,
            true,
            true,
            10741301,
            `res_c_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true }
          );
        } else {
          f.editorResLikesLeft--;
          this.spawnProjectile(
            f,
            "like_homing",
            dx,
            dz,
            22,
            0.36,
            8,
            4,
            1.15,
            false,
            true,
            12616956,
            `res_l_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true, homing: true }
          );
        }
      }
    }
    if (f.imaginationReleased) {
      f.releaseTimer -= dt;
      if (!(this.sandboxInfinite && f.isPlayer)) {
        const netDrain = f.characterId === "editor" && f.editorInStudio ? RELEASE_DRAIN_PER_SEC - 5 : RELEASE_DRAIN_PER_SEC;
        f.imagination = Math.max(0, Math.min(f.maxImagination, f.imagination - netDrain * dt));
      }
      if (f.releaseTimer <= 0 || f.imagination <= 0) {
        this.deactivateRelease(f, true);
      }
    } else {
      const imagRegen = (f.attackingFlag || f.isCharging ? 6.5 : 15.5) * (inGameWorld ? 1.5 : 1) * (inIrohaAtelier ? 1.55 : 1);
      f.imagination = Math.min(f.maxImagination, f.imagination + imagRegen * dt);
    }
    if (f.combatLockTimer <= 0 && f.hp < f.maxHp) {
      f.hp = Math.min(f.maxHp, f.hp + 7.5 * dt);
    }
    this.addUltGauge(f, dt * 1.4);
    f.autoAimTargetDist = inp.aimTargetDist ?? null;
    if (f.stunTimer <= 0) {
      const aimLen = Math.hypot(inp.aimX, inp.aimZ);
      if (aimLen > 0.05) {
        f.facingX = inp.aimX / aimLen;
        f.facingZ = inp.aimZ / aimLen;
      }
    }
    f.attackingFlag = f.attackAnimTimer > 0 || f.isCharging;
    if (f.editorHyperTimer > 0) {
      const prevTimer = f.editorHyperTimer;
      f.editorHyperTimer = Math.max(0, f.editorHyperTimer - dt);
      const stepDt = prevTimer - f.editorHyperTimer;
      const hyperSpeed = 40;
      const subSteps = 4;
      const subDist = hyperSpeed * stepDt / subSteps;
      for (const k of Object.keys(f.editorHyperHitTimers)) {
        f.editorHyperHitTimers[k] = Math.max(0, f.editorHyperHitTimers[k] - stepDt);
      }
      let hitWall = false;
      for (let s = 0; s < subSteps; s++) {
        const nx = f.x + f.editorHyperDirX * subDist;
        const nz = f.z + f.editorHyperDirZ * subDist;
        if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) {
          hitWall = true;
          break;
        }
        if (!this.isPointInEditorCut(nx, nz) && (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.85) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.85, f.id))) {
          hitWall = true;
          break;
        }
        f.x = nx;
        f.z = nz;
        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1;
        const hitDmg = Math.max(3, Math.round(9 * nullMult));
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const count = f.editorHyperHits[other.id] ?? 0;
          if (count >= 5) continue;
          if ((f.editorHyperHitTimers[other.id] ?? 0) > 0) continue;
          if (Math.hypot(other.x - f.x, other.z - f.z) <= f.radius + other.radius + 1.35) {
            f.editorHyperHits[other.id] = count + 1;
            f.editorHyperHitTimers[other.id] = 0.05;
            other.invulnTimer = 0;
            this.applyDamage(other, f, hitDmg, f.editorHyperDirX * 5, f.editorHyperDirZ * 5, 11032055, count === 4, {
              attackId: `hyper_${f.id}_${other.id}_${count}_${Math.floor(this.elapsed * 2)}`,
              hitStopTier: "light",
              isMelee: true
            });
          }
        }
      }
      f.vx = hitWall ? 0 : f.editorHyperDirX * hyperSpeed * 0.35;
      f.vz = hitWall ? 0 : f.editorHyperDirZ * hyperSpeed * 0.35;
      if (hitWall || f.editorHyperTimer <= 0) {
        f.editorHyperTimer = 0;
        f.attackRecoveryTimer = 0.6;
        const distinctHit = Object.keys(f.editorHyperHits).length;
        if (distinctHit >= 2) {
          this.awardEditorEngagement(f, 0, 3);
        }
        this.emit("slash", {
          x: f.x,
          z: f.z,
          angle: Math.atan2(f.editorHyperDirZ, f.editorHyperDirX),
          radius: 3.6,
          arc: 2.2,
          color: 11032055,
          weaponId: "glasses",
          isHeavy: true
        });
      }
      return;
    } else if (f.rideTimer > 0) {
      f.rideTimer -= dt;
      const rideSpeed = f.imaginationReleased ? 25.5 : 22;
      f.vx = f.rideDirX * rideSpeed;
      f.vz = f.rideDirZ * rideSpeed;
      const rideAtkId = `ride_${f.id}_${Math.floor(this.elapsed * 3)}`;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.7) {
          this.applyDamage(other, f, 20, f.rideDirX * 16, f.rideDirZ * 16, wDef.colorHex, true, {
            attackId: rideAtkId,
            hitStopTier: "heavy"
          });
        }
      }
    } else if (f.unknownRushTimer > 0) {
      f.unknownRushTimer = Math.max(0, f.unknownRushTimer - dt);
      const rushSpeed = 25.5;
      f.vx = f.unknownRushDirX * rushSpeed;
      f.vz = f.unknownRushDirZ * rushSpeed;
      const rushAtkId = `urush_${f.id}_${Math.floor(this.elapsed * 4)}`;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.85) {
          this.applyDamage(other, f, 28, f.unknownRushDirX * 19, f.unknownRushDirZ * 19, 14427686, true, {
            attackId: rushAtkId,
            hitStopTier: "heavy"
          });
        }
      }
    } else if (f.nullWingTimer > 0) {
      f.nullWingTimer = Math.max(0, f.nullWingTimer - dt);
      f.vx = f.nullWingDirX * f.nullWingSpeed;
      f.vz = f.nullWingDirZ * f.nullWingSpeed;
    } else if (f.dashTimer > 0) {
      f.dashTimer -= dt;
      let dashSpd = DASH_SPEED * (isMeleeArchetype(f.characterId) ? MELEE_DASH_MULT : 1);
      if (f.characterId === "unknown" && f.unknownPossessedTimer > 0) dashSpd *= 1.1;
      f.vx = f.dashDirX * dashSpd;
      f.vz = f.dashDirZ * dashSpd;
    } else if (f.chronosTimeStopTimer > 0) {
      f.vx = 0;
      f.vz = 0;
      f.isCharging = false;
      f.chargeTimer = 0;
    } else if (f.stunTimer > 0) {
      f.vx *= Math.pow(0.05, dt);
      f.vz *= Math.pow(0.05, dt);
      f.isCharging = false;
      f.chargeTimer = 0;
    } else {
      let mx = inp.moveX;
      let mz = inp.moveZ;
      const mLen = Math.hypot(mx, mz);
      if (mLen > 1) {
        mx /= mLen;
        mz /= mLen;
      }
      const isMeleeChar = isMeleeArchetype(f.characterId);
      const baseSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * (isMeleeChar ? MELEE_SPEED_MULT : 1);
      let buffMult = 1;
      if (f.characterId === "unknown" && f.unknownPossessedTimer > 0) buffMult *= 1.15;
      if (f.progOptimizeTimer > 0) buffMult *= 1.2;
      else if (f.progAllyOptimizeTimer > 0) buffMult *= 1.1;
      if (f.characterId === "cattia" && f.cattiaInSecondCat) buffMult *= 1.2;
      if (f.characterId === "bowler" && f.bowlerInMyLane) buffMult *= 1.15;
      if (f.characterId === "chronos" && f.chronosInTimeDominion) buffMult *= 1.2;
      if (f.characterId === "animation") {
        const tier = getAnimFrameTier(f.animFrameGauge);
        if (tier === 60) buffMult *= 1.12;
        else if (tier === 12) buffMult *= 0.97;
        if (f.animOverdriveTimer > 0) buffMult *= 1.15;
      }
      if (f.characterId === "musician" && f.musicBpm === 180) buffMult *= 1.15;
      for (const lz of this.zones) {
        if (lz.kind === "music_stage") {
          const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
          if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - lz.x, f.z - lz.z) <= lz.radius) {
            buffMult *= 1.1;
            break;
          }
        }
      }
      if (f.resonanceKind === "opening_op" && f.resonanceBuffTimer > 0) buffMult *= 1.15;
      if (f.speedBuffTimer > 0 || inGameWorld) buffMult *= 1.25;
      if (onTrack) buffMult *= f.imaginationReleased && f.weaponId === "railway" ? 1.42 : 1.28;
      else if (f.imaginationReleased && f.weaponId === "railway") buffMult *= 1.15;
      if (f.characterId === "rail" && !onTrack && f.passiveBuffTimer > 0) {
        buffMult *= 1.15;
      }
      buffMult = Math.min(MAX_MOVE_SPEED_BUFF_MULT, buffMult);
      let slowMult = 1;
      if (f.isCharging) slowMult = Math.min(slowMult, 0.62);
      if (f.rangedAttackSlowTimer > 0) slowMult = Math.min(slowMult, RANGED_ATTACK_SLOW_MULT);
      if (f.attackRecoveryTimer > 0) slowMult = Math.min(slowMult, isMeleeChar ? 0.88 : 0.72);
      if (f.universalParryRecoveryTimer > 0) slowMult = Math.min(slowMult, 0.45);
      if (f.universalParryTimer > 0) slowMult = Math.min(slowMult, 0.5);
      if (f.parryTimer > 0 || f.nullShieldTimer > 0) slowMult = Math.min(slowMult, 0.68);
      if (f.slowTimer > 0) slowMult = Math.min(slowMult, f.slowFactor);
      if (f.inDreamLeakZone) slowMult = Math.min(slowMult, 0.75);
      if (f.chronosSlowedByDominion) slowMult = Math.min(slowMult, 0.75);
      for (const sz of this.zones) {
        if (sz.kind === "cattia_second_cat" && sz.ownerId !== f.id) {
          const zOwner = this.fighters.find((o) => o.id === sz.ownerId);
          if ((!zOwner || zOwner.team !== f.team) && Math.hypot(f.x - sz.x, f.z - sz.z) <= sz.radius) {
            slowMult = Math.min(slowMult, 0.75);
            break;
          }
        }
      }
      slowMult = Math.max(MIN_SLOW_SPEED_MULT, slowMult);
      const speed = baseSpeed * buffMult * slowMult;
      const targetVx = mx * speed;
      const targetVz = mz * speed;
      const accel = 16;
      f.vx += (targetVx - f.vx) * Math.min(1, accel * dt);
      f.vz += (targetVz - f.vz) * Math.min(1, accel * dt);
      const lockedByParryRecovery = f.universalParryRecoveryTimer > 0;
      const unknownPossessed = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
      if (!lockedByParryRecovery && inp.parryPressed && f.universalParryCooldown <= 0 && f.universalParryTimer <= 0) {
        f.universalParryTimer = UNIVERSAL_PARRY_WINDOW;
        f.universalParryCooldown = UNIVERSAL_PARRY_COOLDOWN;
        f.universalParryTriggered = false;
        f.isCharging = false;
        f.chargeTimer = 0;
      } else if (!lockedByParryRecovery && inp.dashPressed && f.dashCooldown <= 0) {
        const dx = mLen > 0.1 ? mx / mLen : f.facingX;
        const dz = mLen > 0.1 ? mz / mLen : f.facingZ;
        f.dashDirX = dx;
        f.dashDirZ = dz;
        f.dashTimer = DASH_DURATION;
        f.dashCooldown = DASH_COOLDOWN;
        f.invulnTimer = Math.max(f.invulnTimer, 0.24);
        f.isCharging = false;
        f.chargeTimer = 0;
        if (f.characterId === "rail") {
          f.passiveBuffTimer = 2.2;
          f.passiveReady = true;
        } else if (f.characterId === "cattia" && f.cattiaPounceCd <= 0) {
          f.cattiaPounceReadyTimer = 1.25;
          f.cattiaSoulWord = "\u3068\u3073\u3064\u304F\uFF01";
          f.cattiaSoulWordTimer = 1;
        }
        const dashCol = unknownPossessed ? 10033947 : wDef.colorHex;
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: dx, dirZ: dz, color: dashCol });
      } else if (inp.ultPressed && this.canUseUlt(f)) {
        this.executeUltimate(f);
      } else if (inp.skill1Pressed && this.canUseSkill1(f)) {
        this.executeSkill1(f);
      } else if (inp.skill2Pressed && this.canUseSkill2(f)) {
        this.executeSkill2(f);
      } else if (!lockedByParryRecovery && f.universalParryTimer <= 0) {
        this.handleNormalAndChargeAttack(f, inp.attackHeld, dt);
      }
    }
    if (f.y > 0 || f.vy !== 0) {
      f.y += f.vy * dt;
      f.vy -= GRAVITY * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
      }
    }
    f.x += f.vx * dt;
    f.z += f.vz * dt;
    this.resolveFighterCollisions(f, f.nullWingTimer > 0);
  }
  handleNormalAndChargeAttack(f, attackHeld, dt) {
    const wDef = WEAPONS[f.weaponId];
    const isUnknownPossessed = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
    const normalCost = isUnknownPossessed ? 3 : getProgImagCost(f, wDef.combat.normalImagination);
    const chargeCost = isUnknownPossessed ? 12 : getProgImagCost(f, wDef.combat.chargeImagination);
    const canAttackNow = this.elapsed >= f.nextAttackAllowedTime;
    if (attackHeld) {
      if (!f.wasAttackHeld && canAttackNow) {
        f.isCharging = true;
        f.chargeTimer = 0;
      } else if (f.isCharging) {
        f.chargeTimer += dt;
      }
    } else if (f.wasAttackHeld && f.isCharging) {
      if (canAttackNow && f.chargeTimer >= wDef.combat.chargeTime && f.imagination >= chargeCost) {
        this.executeChargeAttack(f);
      } else if (canAttackNow && f.imagination >= normalCost) {
        this.executeNormalAttack(f);
      }
      f.isCharging = false;
      f.chargeTimer = 0;
    }
    if (attackHeld && !f.isCharging && canAttackNow && f.imagination >= normalCost) {
      f.isCharging = true;
      f.chargeTimer = 0;
    }
    f.wasAttackHeld = attackHeld;
  }
  executeNormalAttack(f) {
    if (this.elapsed < f.nextAttackAllowedTime) return;
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    const isUnknownPossessed = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
    const isPurePhysical = f.characterId === "unknown" && !isUnknownPossessed;
    const usesCommonFatigue = !isPurePhysical && f.characterId !== "null";
    const isRanged = isRangedNormalAttack(f);
    let fatigueMult = 1;
    if (usesCommonFatigue) {
      fatigueMult = getCommonFatigueMultiplier(f.normalFatigueStacks);
      f.normalFatigueStacks = Math.min(4, Math.floor(f.normalFatigueStacks) + 1);
      f.normalFatigueIdleTimer = 0;
    }
    const rangedDmgMult = isRanged ? RANGED_NORMAL_DMG_MULT : 1;
    const rangedSpdMult = isRanged ? RANGED_NORMAL_SPEED_MULT : 1;
    const rangedRangeMult = isRanged ? RANGED_NORMAL_RANGE_MULT : 1;
    const totalDmgMult = fatigueMult * rangedDmgMult;
    let postComboBonus = 0;
    if (f.weaponId === "enigma" && f.unknownComboStep % 3 === 2) postComboBonus = 0.1;
    else if (f.weaponId === "glasses" && f.editorComboStep % 3 === 2) postComboBonus = 0.08;
    else if (f.weaponId === "catheadband" && f.cattiaComboStep % 3 === 2) postComboBonus = 0.1;
    const interval = computeNormalAttackInterval(f, postComboBonus);
    f.nextAttackAllowedTime = this.elapsed + interval;
    f.attackCooldown = interval;
    const normalImagCost = isUnknownPossessed ? 3 : getProgImagCost(f, w.combat.normalImagination);
    f.imagination = Math.max(0, f.imagination - normalImagCost);
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1;
    const animSpd = f.characterId === "editor" ? Math.min(MAX_EDITOR_ATTACK_SPEED_MULT, getEditorPitchMultiplier(f.editorPitchStep) * (f.editorInStudio ? 1.15 : 1) * optMult) : Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, optMult);
    f.attackAnimTimer = Math.max(0.11, 0.22 / animSpd);
    f.attackRecoveryTimer = Math.max(0.06, (rel ? 0.18 : 0.13) / animSpd);
    if (isRanged) {
      f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + RANGED_POST_ATTACK_SLOW_SEC);
    }
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);
    const attackId = `atk_${this.nextAttackId++}`;
    const baseAngle = Math.atan2(f.facingZ, f.facingX);
    switch (f.weaponId) {
      case "phone": {
        if (rel) {
          const dmg = Math.max(2, Math.round(w.combat.normalDamage * 0.85 * totalDmgMult));
          for (let bi = 0; bi < 3; bi++) {
            const off = (bi - 1) * 0.18;
            const a = baseAngle + off;
            this.spawnProjectile(
              f,
              "digital_burst",
              Math.cos(a),
              Math.sin(a),
              25 * rangedSpdMult,
              0.36,
              dmg,
              5,
              0.85 * rangedRangeMult,
              false,
              true,
              8246268,
              `${attackId}_${bi}`,
              false,
              0,
              { deflectable: true, applyOptimalRange: true }
            );
          }
        } else {
          const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
          this.spawnProjectile(
            f,
            "digital",
            f.facingX,
            f.facingZ,
            24 * rangedSpdMult,
            0.36,
            dmg,
            5.5,
            0.85 * rangedRangeMult,
            false,
            true,
            w.colorHex,
            attackId,
            false,
            0,
            { deflectable: true, applyOptimalRange: true }
          );
        }
        break;
      }
      case "umbrella": {
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * fatigueMult));
        this.applySafeForwardLunge(f, 0.42);
        this.performMeleeArc(f, 3.55, 1.45, dmg, 9.5, w.colorHex, false, attackId, "normal", 0, false, true);
        if (rel) {
          this.spawnProjectile(
            f,
            "water_wave",
            f.facingX,
            f.facingZ,
            22,
            0.95,
            Math.max(4, Math.round(13 * fatigueMult)),
            8.5,
            0.52,
            true,
            true,
            3718648,
            `${attackId}_w`,
            false,
            0,
            { deflectable: false }
          );
        }
        break;
      }
      case "stopsign": {
        this.applySafeForwardLunge(f, 0.38);
        if (rel) {
          const dmg = Math.max(6, Math.round((w.combat.normalDamage + 4) * fatigueMult));
          this.performMeleeArc(f, 5.1, 2.35, dmg, 15.5, 16478597, true, attackId, "heavy", 1.3, false, true);
          const zx = this.clampArena(f.x + f.facingX * 3.6);
          const zz = this.clampArena(f.z + f.facingZ * 3.6);
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "stop_field",
            x: zx,
            z: zz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 3.1,
            life: 1.35,
            maxLife: 1.35,
            tickTimer: 0,
            phase: 0,
            color: 16007006
          });
        } else {
          const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
          this.performMeleeArc(f, 4.2, 1.95, dmg, 14.5, w.colorHex, false, attackId, "normal", 0.9, false, true);
        }
        break;
      }
      case "paintbrush": {
        const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          "ink",
          f.facingX,
          f.facingZ,
          21 * rangedSpdMult,
          0.44,
          dmg,
          6,
          0.9 * rangedRangeMult,
          false,
          true,
          w.colorHex,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        if (rel) {
          const px = this.clampArena(f.x + f.facingX * 5.2);
          const pz = this.clampArena(f.z + f.facingZ * 5.2);
          const palette = [12616956, 3718648, 16020150, 16498468, 3462041];
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "paint_puddle",
            x: px,
            z: pz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 2.6,
            life: 3.2,
            maxLife: 3.2,
            tickTimer: 0.25,
            phase: 0,
            color: palette[this.nextEntityId % palette.length]
          });
        }
        break;
      }
      case "railway": {
        const onTrack = this.isPointOnTrack(f.x, f.z);
        const railBoosted = f.characterId === "rail" && (onTrack || f.passiveReady);
        const speed = (onTrack ? 28 : 20) * (railBoosted && !onTrack ? 1.2 : 1) * rangedSpdMult;
        const dmg = Math.max(
          3,
          Math.round((onTrack ? w.combat.normalDamage + 6 : w.combat.normalDamage) * (railBoosted && !onTrack ? 1.25 : 1) * totalDmgMult)
        );
        const shotColor = railBoosted ? 16707722 : w.colorHex;
        if (railBoosted && !onTrack) {
          f.passiveReady = false;
          f.passiveBuffTimer = 0;
        }
        if (rel) {
          for (let car = 0; car < 3; car++) {
            this.spawnProjectile(
              f,
              "train_mini",
              f.facingX,
              f.facingZ,
              speed + 3.5,
              0.58,
              Math.max(2, Math.round(dmg * 0.72)),
              9.5,
              1.2 * rangedRangeMult,
              false,
              true,
              car === 0 ? 16638023 : shotColor,
              `${attackId}_c${car}`,
              false,
              car * 1.45,
              { deflectable: true, applyOptimalRange: true }
            );
          }
        } else {
          this.spawnProjectile(
            f,
            "train_mini",
            f.facingX,
            f.facingZ,
            speed,
            0.55,
            dmg,
            9,
            1.15 * rangedRangeMult,
            false,
            true,
            shotColor,
            attackId,
            false,
            0,
            { deflectable: true, applyOptimalRange: true }
          );
        }
        break;
      }
      case "enigma": {
        const possessed = isUnknownPossessed;
        const step = f.unknownComboStep % 3;
        f.unknownComboStep = (step + 1) % 3;
        f.unknownComboResetTimer = 1.25;
        if (possessed) {
          const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1;
          const dmg = Math.max(6, Math.round((step === 2 ? 34 : step === 1 ? 23 : 20) * nullMult * fatigueMult));
          const range = step === 2 ? 5 : step === 1 ? 4.5 : 4.3;
          const arc = step === 2 ? 2.1 : 1.65;
          const kb = step === 2 ? 20 : step === 1 ? 11.5 : 9.5;
          const tier = step === 2 ? "heavy" : "normal";
          this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.34);
          this.performMeleeArc(f, range, arc, dmg, kb, 14427686, step === 2, attackId, tier, 0, false, true);
        } else {
          const dmg = step === 2 ? 24 : step === 1 ? 15 : 13;
          const range = step === 2 ? 3.8 : step === 1 ? 3.3 : 3.2;
          const arc = step === 2 ? 1.85 : step === 1 ? 1.45 : 1.35;
          const kb = step === 2 ? 18 : step === 1 ? 6.5 : 5.5;
          const tier = step === 2 ? "heavy" : step === 1 ? "normal" : "light";
          this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.28);
          this.performMeleeArc(f, range, arc, dmg, kb, 9684477, step === 2, attackId, tier, 0, true, true);
        }
        break;
      }
      case "eraser": {
        if (f.nullForm === "blade") {
          const mult = this.consumeNullFatigue(f, "blade");
          f.nullManifestKind = "blade";
          f.nullManifestTimer = 0.36;
          const dmg = Math.max(3, Math.round(18 * mult));
          this.applySafeForwardLunge(f, 0.35);
          this.performMeleeArc(f, 3.8, 1.75, dmg, 8.5, 16317180, false, attackId, "normal", 0, false, true);
        } else if (f.nullForm === "shot") {
          const mult = this.consumeNullFatigue(f, "shot");
          f.nullManifestKind = "shot";
          f.nullManifestTimer = 0.36;
          const dmg = Math.max(3, Math.round(16 * mult * rangedDmgMult));
          const life = 0.85 * rangedRangeMult * (0.35 + 0.65 * mult);
          this.spawnProjectile(
            f,
            "null_shot",
            f.facingX,
            f.facingZ,
            24 * rangedSpdMult,
            0.44,
            dmg,
            6,
            life,
            false,
            true,
            16317180,
            attackId,
            false,
            0,
            { cracked: mult <= 0.4, deflectable: true, applyOptimalRange: true }
          );
        } else {
          const mult = this.consumeNullFatigue(f, "fist");
          f.nullManifestKind = "fist";
          f.nullManifestTimer = 0.4;
          const dmg = Math.max(5, Math.round(26 * mult));
          const kb = 15 * (0.5 + 0.5 * mult);
          this.applySafeForwardLunge(f, 0.42);
          this.performMeleeArc(f, 3, 1.35, dmg, kb, 16317180, true, attackId, "heavy", 0, false, true);
        }
        break;
      }
      case "handmirror": {
        const bounces = rel ? 3 : 2;
        const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          "prism_beam",
          f.facingX,
          f.facingZ,
          28 * rangedSpdMult,
          0.36,
          dmg,
          5.5,
          0.85 * rangedRangeMult,
          false,
          true,
          14870768,
          attackId,
          false,
          0,
          { bouncesLeft: bounces, reflectedCloneIds: /* @__PURE__ */ new Set(), isMimic: false, deflectable: true, applyOptimalRange: true }
        );
        const mimicDmg = Math.max(3, Math.round(dmg * 0.4));
        const mimicDelay = rel ? 0.18 : 0.34;
        for (const s of this.summons) {
          if (s.ownerId === f.id && s.kind === "mirror_clone" && !s.isUltClone) {
            if (!s.mimicQueue) s.mimicQueue = [];
            if (s.attackCooldown <= 0 && s.mimicQueue.length < 1) {
              s.attackCooldown = 1.25;
              s.mimicQueue.push({ delay: mimicDelay, dirX: f.facingX, dirZ: f.facingZ, damage: mimicDmg });
              s.telegraphTimer = Math.max(s.telegraphTimer, mimicDelay);
            }
          }
        }
        break;
      }
      case "mouse": {
        const maxCastRange = 6.5 * rangedRangeMult;
        const castRange = this.resolveCastDist(f, maxCastRange, 1.2, maxCastRange);
        const tx = this.clampArena(f.x + f.facingX * castRange);
        const tz = this.clampArena(f.z + f.facingZ * castRange);
        const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "click_strike",
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 1.75,
          life: 0.24,
          maxLife: 0.24,
          tickTimer: dmg,
          phase: 0,
          color: 2282478,
          originX: f.x,
          originZ: f.z,
          applyOptimalRange: true
        });
        break;
      }
      case "laptop": {
        const qualityMode = f.progChaos <= 20;
        const shotSpd = (qualityMode ? 29.5 : 25) * rangedSpdMult;
        const shotDmg = Math.max(2, Math.round(w.combat.normalDamage * (qualityMode ? 1.15 : 1) * totalDmgMult));
        this.spawnProjectile(
          f,
          "code_shot",
          f.facingX,
          f.facingZ,
          shotSpd,
          0.36,
          shotDmg,
          4.5,
          0.78 * rangedRangeMult,
          false,
          true,
          10741301,
          `${attackId}_b2`,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        f.progBurstLeft = 2;
        f.progBurstTimer = 0.085;
        f.progBurstDirX = f.facingX;
        f.progBurstDirZ = f.facingZ;
        f.progBurstAttackId = attackId;
        if (f.isPlayer && Math.random() < 0.16) {
          if (Math.random() < 0.5) {
            this.emitCustomBanter(f, "\u300C\u5B9F\u884C\uFF01\u300D", "\u300C\u30C6\u30B9\u30C8\u3057\u305F\uFF1F\u300D", "#a3e635", false);
          } else {
            this.emitCustomBanter(f, "\u300C\u3068\u308A\u3042\u3048\u305A\u52D5\u3044\u305F\uFF01\u300D", "\u300C\u52D5\u3051\u3070\u3044\u3044\u3063\u3066\u3082\u3093\u3058\u3083\u306A\u3044\uFF01\u300D", "#a3e635", false);
          }
        }
        break;
      }
      case "glasses": {
        const step = f.editorComboStep % 3;
        f.editorComboStep = (step + 1) % 3;
        f.editorPitchStep = Math.min(4, f.editorPitchStep + 1);
        f.editorPitchResetTimer = 1.65;
        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1;
        const noGlasses = f.editorGlassesLostTimer > 0;
        const range = noGlasses ? 2.3 : step === 2 ? 4.35 : 3.8;
        const arc = step === 2 ? 2.15 : 1.65;
        const dmg = Math.max(4, Math.round((step === 2 ? 22 : step === 1 ? 15 : 13) * nullMult * fatigueMult));
        const kb = step === 2 ? 11.5 : 5.5;
        this.applySafeForwardLunge(f, step === 2 ? 0.48 : 0.35);
        const savedFX = f.facingX;
        const savedFZ = f.facingZ;
        if (noGlasses) {
          const jitter = (Math.random() - 0.5) * 0.52;
          const a = Math.atan2(f.facingZ, f.facingX) + jitter;
          f.facingX = Math.cos(a);
          f.facingZ = Math.sin(a);
        }
        const hitsLanded = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          step === 2 ? 16007006 : 11032055,
          step === 2,
          attackId,
          step === 2 ? "normal" : "light",
          0,
          false,
          true
        );
        f.facingX = savedFX;
        f.facingZ = savedFZ;
        this.emit("editor_pitch_slash", { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: animSpd });
        if (step === 2 && hitsLanded > 0) {
          this.awardEditorEngagement(f, 1, 0);
        }
        if (f.isPlayer && Math.random() < 0.14) {
          this.emitCustomBanter(f, "\u300C\u500D\u901F\u3067\u3044\u304D\u307E\u3059\u300D", "\u300C\u97F3\u30BA\u30EC\u3057\u3066\u308B\u305E\u300D", "#a855f7", false);
        }
        break;
      }
      case "catheadband": {
        const step = f.cattiaComboStep % 3;
        f.cattiaComboStep = (step + 1) % 3;
        f.cattiaComboResetTimer = 1.35;
        const pounceActive = f.cattiaPounceReadyTimer > 0;
        if (pounceActive) {
          f.cattiaPounceReadyTimer = 0;
          f.cattiaPounceCd = 4;
        }
        const inDomain = f.cattiaInSecondCat;
        const range = (step === 2 ? 4 : 3.5) + (inDomain ? 0.5 : 0) + (pounceActive ? 0.65 : 0);
        const arc = step === 2 ? 2 : 1.7;
        const dmg = Math.max(4, Math.round(((step === 2 ? 17 : step === 1 ? 13 : 12) + (pounceActive ? 6 : 0)) * fatigueMult));
        const kb = step === 2 ? 9 : 4.2;
        const clawCol = step === 2 ? 16708551 : 9684477;
        this.applySafeForwardLunge(f, step === 2 || pounceActive ? 0.5 : 0.38);
        const hitsLanded = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          clawCol,
          step === 2,
          attackId,
          step === 2 ? "normal" : "light",
          0,
          false,
          true
        );
        this.emit("cattia_sfx", { kind: "scratch", step, isPlayer: f.isPlayer });
        if (step === 2 && hitsLanded > 0 && f.cattiaPlayfulCd <= 0) {
          f.cattiaPlayfulCd = 4;
          f.cattiaSoulWord = "\u3058\u3083\u308C\u3061\u3083\u3046\u266A";
          f.cattiaSoulWordTimer = 1.4;
          this.performMeleeArc(
            f,
            range + 0.4,
            1.9,
            inDomain ? 12 : 8,
            5,
            14742270,
            false,
            `${attackId}_play`,
            "light",
            0,
            false,
            false
          );
        }
        const ultActive = this.isUltActive(f);
        if ((inDomain || ultActive) && f.cattiaWaveCd <= 0) {
          f.cattiaWaveCd = 0.9;
          const waveDmg = Math.max(3, Math.round(((ultActive ? 10 : 7) + (inDomain && ultActive ? 4 : 0)) * fatigueMult));
          this.spawnProjectile(
            f,
            "cat_claw_wave",
            f.facingX,
            f.facingZ,
            23,
            0.48,
            waveDmg,
            4.5,
            0.38,
            true,
            true,
            ultActive ? 16708551 : 9684477,
            `${attackId}_soul`,
            false,
            0,
            { noUltCharge: true, deflectable: false }
          );
        }
        break;
      }
      case "flipbook": {
        const step = f.animComboStep;
        f.animComboStep = (f.animComboStep + 1) % 3;
        f.animComboResetTimer = 1.6;
        f.animSquashTimer = 0.28;
        if (step === 2) {
          const postCombo = computeNormalAttackInterval(f, 0.14);
          f.nextAttackAllowedTime = this.elapsed + postCombo;
          f.attackCooldown = postCombo;
        }
        const od = f.animOverdriveTimer > 0;
        const range = (step === 2 ? 4.1 : 3.5) * (od ? 1.2 : 1);
        const arc = step === 2 ? 2.15 : 1.75;
        const baseDmg = step === 2 ? 19 : step === 1 ? 15 : 13;
        const dmg = Math.max(4, Math.round(baseDmg * (od ? 1.2 : 1) * fatigueMult));
        const kb = step === 2 ? 9.5 : 4.2;
        this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.25);
        f.animLastAttackDirX = f.facingX;
        f.animLastAttackDirZ = f.facingZ;
        f.animLastAttackDmg = dmg;
        f.animLastAttackRange = range;
        f.animLastAttackStep = step;
        f.animHasRecordedAttack = true;
        const hits = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          od ? 16707722 : 16436245,
          step === 2 || od,
          attackId,
          step === 2 ? "normal" : "light",
          0,
          false,
          true
        );
        this.emit("creative_sfx", { kind: "anim_flip", isPlayer: f.isPlayer });
        if (hits > 0) {
          f.animFrameGauge = Math.min(100, f.animFrameGauge + 14);
        }
        if (od && hits > 0) {
          this.performMeleeArc(
            f,
            range + 0.35,
            arc,
            Math.max(3, Math.round(dmg * 0.22)),
            3,
            16777215,
            false,
            `${attackId}_od`,
            "light",
            0,
            false,
            false
          );
        }
        if (f.imaginationReleased && f.animWordCd <= 0) {
          f.animWordCd = 0.9;
          const words = ["\u30C9\u30F3\uFF01", "\u30D0\u30AD\u30C3\uFF01", "\u30C9\u30B4\u30C3\uFF01", "\u30D0\u30F3\u30C3\uFF01"];
          const wx = this.clampArena(f.x + f.facingX * (range * 0.72));
          const wz = this.clampArena(f.z + f.facingZ * (range * 0.72));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "anim_sfx_word",
            x: wx,
            z: wz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 2.2,
            life: 0.45,
            maxLife: 0.45,
            tickTimer: 0.12,
            phase: 0,
            color: 16436245,
            sfxText: words[step % words.length]
          });
          this.emit("creative_sfx", { kind: "anim_word", isPlayer: f.isPlayer });
        }
        if (hits > 0 && f.resonanceBuffTimer > 0 && f.resonanceProcCd <= 0 && f.resonanceProcsLeft > 0) {
          if (f.resonanceKind === "god_mad" || f.resonanceKind === "opening_op") {
            f.resonanceProcCd = f.resonanceKind === "god_mad" ? 0.85 : 1.2;
            f.resonanceProcsLeft--;
            this.performMeleeArc(
              f,
              range + 0.6,
              2.2,
              f.resonanceKind === "god_mad" ? 10 : 12,
              5.5,
              f.resonanceKind === "god_mad" ? 11032055 : 2282478,
              true,
              `${attackId}_res`,
              "light",
              0,
              false,
              false
            );
          }
        }
        break;
      }
      case "headphones": {
        const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage);
        f.musicLastRating = beat.rating;
        f.musicLastRatingTimer = 1.1;
        const ownNotes = this.projectiles.filter((p) => p.ownerId === f.id && p.kind === "music_note");
        if (ownNotes.length >= 10) {
          const oldestIdx = this.projectiles.indexOf(ownNotes[0]);
          if (oldestIdx >= 0) this.projectiles.splice(oldestIdx, 1);
        }
        const stageBonus = f.musicInLiveStage ? 1.1 : 1;
        const dmg = Math.max(5, Math.round(w.combat.normalDamage * beat.mult * stageBonus * RANGED_NORMAL_DMG_MULT * fatigueMult));
        const col = beat.rating === "PERFECT" ? 2282478 : beat.rating === "GOOD" ? 12616956 : 11032055;
        this.spawnProjectile(
          f,
          "music_note",
          f.facingX,
          f.facingZ,
          23.5 * RANGED_NORMAL_SPEED_MULT,
          0.95 * RANGED_NORMAL_RANGE_MULT,
          dmg,
          beat.rating === "PERFECT" ? 7.5 : 4.5,
          beat.rating === "PERFECT" ? 0.48 : 0.4,
          false,
          true,
          col,
          attackId,
          false,
          0,
          { applyOptimalRange: true, beatRating: beat.rating }
        );
        this.emit("creative_sfx", { kind: "music_note", rating: beat.rating, isPlayer: f.isPlayer });
        break;
      }
      case "blocks": {
        const inTitan = f.constTitanTimer > 0;
        const range = inTitan ? 5.4 : 4.2;
        const arc = inTitan ? 2.2 : 1.9;
        const baseDmg = inTitan ? 32 : w.combat.normalDamage;
        const dmg = Math.max(6, Math.round(baseDmg * fatigueMult));
        const kb = inTitan ? 14 : 10.5;
        this.applySafeForwardLunge(f, inTitan ? 0.45 : 0.3);
        this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          inTitan ? 16436245 : 16347926,
          true,
          attackId,
          inTitan ? "heavy" : "normal",
          0,
          false,
          true
        );
        this.emit("creative_sfx", { kind: "block_place", isPlayer: f.isPlayer });
        break;
      }
      case "bowling": {
        const hasPointBlankEnemy = this.fighters.some(
          (other) => other.alive && other.id !== f.id && other.team !== f.team && Math.hypot(other.x - f.x, other.z - f.z) <= 2.65
        );
        const isTurkey = f.bowlerNextBonus === "turkey";
        const isStrike = f.bowlerNextBonus === "strike";
        const inLane = f.bowlerInMyLane;
        const baseDmg = w.combat.normalDamage * (isTurkey ? 1.4 : isStrike ? 1.3 : 1) * (inLane ? 1.15 : 1);
        const finalDmg = Math.max(8, Math.round(baseDmg * fatigueMult));
        if (hasPointBlankEnemy && !isTurkey) {
          if (isStrike) f.bowlerNextBonus = "none";
          this.performMeleeArc(f, 3.2, 1.85, finalDmg, 11.5, 15680580, true, attackId, "heavy", 0, false, true);
          this.emit("time_strike_sfx", { kind: "bowling_roll", isPlayer: f.isPlayer });
        } else {
          if (isTurkey) {
            f.bowlerNextBonus = "none";
            f.bowlerStrikeStreak = 0;
          } else if (isStrike) {
            f.bowlerNextBonus = "none";
          }
          const hasPins = this.getBowlerPinCount(f.id) > 0;
          if (hasPins) {
            this.registerBowlerFrameThrow(f);
          }
          const speed = (isTurkey ? 15 : 13.5) * (inLane ? 1.3 : 1);
          const radius = isTurkey ? 1.15 : 0.62;
          const kb = isTurkey ? 15.5 : 9;
          const bounces = inLane ? 2 : f.resonanceKind === "custom_alley" && f.resonanceBuffTimer > 0 ? 2 : 0;
          const col = isTurkey ? 16436245 : isStrike ? 16347926 : 15680580;
          this.spawnProjectile(
            f,
            isTurkey ? "bowling_giant" : "bowling_ball",
            f.facingX,
            f.facingZ,
            speed,
            radius,
            finalDmg,
            kb,
            1.65,
            true,
            true,
            col,
            attackId,
            false,
            0,
            {
              maxPierceHits: 3,
              pierceDmgDecay: 0.8,
              bouncesLeft: bounces,
              wallBounceable: bounces > 0,
              isBowlerFrameThrow: hasPins,
              isBowlerTurkey: isTurkey,
              perEnemyHitCooldown: {},
              spinAngle: 0
            }
          );
          this.emit("time_strike_sfx", { kind: "bowling_roll", isPlayer: f.isPlayer });
        }
        break;
      }
      case "pocketwatch": {
        const step = f.chronosHandStep;
        const range = step === 0 ? 3.3 : step === 1 ? 4.2 : 5.2;
        const arc = step === 0 ? 1.5 : step === 1 ? 2.35 : 0.68;
        const baseDmg = step === 0 ? 26 : step === 1 ? 17 : 11;
        const kb = step === 0 ? 12.5 : step === 1 ? 6 : 3;
        const col = step === 0 ? 15381256 : step === 1 ? 16436245 : 2278750;
        const dmg = Math.max(5, Math.round(baseDmg * fatigueMult));
        this.applySafeForwardLunge(f, step === 2 ? 0.45 : 0.25);
        const midnightReady = f.chronosClockHours >= 12;
        const hitCount = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          midnightReady ? 16707722 : col,
          step === 0 || midnightReady,
          attackId,
          step === 0 || midnightReady ? "heavy" : step === 1 ? "normal" : "light",
          0,
          false,
          true
        );
        if (midnightReady) {
          this.triggerChronosMidnightBell(f, attackId);
        } else if (hitCount > 0) {
          f.chronosClockHours = Math.min(12, f.chronosClockHours + 1);
          if (f.chronosClockHours >= 12 && f.isPlayer) {
            this.emit("time_strike_sfx", { kind: "midnight_bell", isPlayer: true });
          }
        }
        this.emit("time_strike_sfx", { kind: "clock_tick", handStep: step, isPlayer: f.isPlayer });
        f.chronosHandStep = (step + 1) % 3;
        break;
      }
    }
  }
  executeChargeAttack(f) {
    if (this.elapsed < f.nextAttackAllowedTime) return;
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    const isRanged = isRangedNormalAttack(f);
    f.imagination = Math.max(0, f.imagination - getProgImagCost(f, w.combat.chargeImagination));
    const chargeInterval = computeNormalAttackInterval(f, rel ? 0.28 : 0.22);
    f.nextAttackAllowedTime = this.elapsed + chargeInterval;
    f.attackCooldown = chargeInterval;
    f.attackAnimTimer = 0.32;
    f.attackRecoveryTimer = rel ? 0.3 : 0.24;
    if (isRanged) {
      f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + RANGED_POST_ATTACK_SLOW_SEC);
    }
    f.skillGlowTimer = 0.45;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);
    const attackId = `chg_${this.nextAttackId++}`;
    const baseAngle = Math.atan2(f.facingZ, f.facingX);
    switch (f.weaponId) {
      case "phone": {
        const offsets = rel ? [-0.32, -0.16, 0, 0.16, 0.32] : [-0.22, 0, 0.22];
        for (const offset of offsets) {
          const a = baseAngle + offset;
          this.spawnProjectile(
            f,
            "digital_burst",
            Math.cos(a),
            Math.sin(a),
            26,
            0.44,
            w.combat.chargeDamage,
            8,
            0.9,
            true,
            true,
            8246268,
            attackId,
            false
          );
        }
        break;
      }
      case "umbrella": {
        this.performMeleeArc(f, rel ? 5.2 : 4.4, Math.PI * 2, w.combat.chargeDamage, 15, 9684477, true, attackId, "heavy");
        if (rel) {
          this.spawnProjectile(f, "water_wave", f.facingX, f.facingZ, 23, 1.1, 16, 10, 0.6, true, true, 3718648, attackId, false);
        }
        break;
      }
      case "stopsign": {
        this.performMeleeArc(f, rel ? 6 : 5.2, Math.PI * 2, w.combat.chargeDamage, 19, 16478597, true, attackId, "heavy", rel ? 1.5 : 0.8);
        this.cameraShake = Math.max(this.cameraShake, 0.45);
        break;
      }
      case "paintbrush": {
        const colors = [12616956, 3718648, 16020150, 16498468, 3462041];
        for (let i = 0; i < 5; i++) {
          const offset = (i - 2) * 0.16;
          const a = baseAngle + offset;
          this.spawnProjectile(
            f,
            "ink",
            Math.cos(a),
            Math.sin(a),
            20,
            0.42,
            w.combat.chargeDamage,
            6.5,
            0.8,
            false,
            true,
            colors[i],
            attackId,
            false
          );
        }
        if (rel) {
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "paint_puddle",
            x: this.clampArena(f.x + f.facingX * 6),
            z: this.clampArena(f.z + f.facingZ * 6),
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 3.4,
            life: 4,
            maxLife: 4,
            tickTimer: 0.2,
            phase: 0,
            color: 16020150
          });
        }
        break;
      }
      case "railway": {
        this.spawnProjectile(
          f,
          "train_express",
          f.facingX,
          f.facingZ,
          28,
          0.85,
          w.combat.chargeDamage,
          14,
          1.35,
          true,
          false,
          16638023,
          attackId,
          false
        );
        break;
      }
      case "enigma": {
        const possessed = f.unknownPossessedTimer > 0;
        if (possessed) {
          f.imagination = Math.max(0, f.imagination - 12);
          const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1;
          this.performMeleeArc(f, 5.2, 2.4, Math.round(36 * nullMult), 22, 14427686, true, attackId, "heavy", 0, false);
        } else {
          this.performMeleeArc(f, 3.8, 1.9, 24, 18, 9684477, true, attackId, "heavy", 0, true);
        }
        break;
      }
      case "eraser": {
        if (f.nullForm === "blade") {
          const mult = this.consumeNullFatigue(f, "blade");
          f.nullManifestKind = "blade";
          f.nullManifestTimer = 0.45;
          this.performMeleeArc(f, 4.8, 2.6, Math.max(5, Math.round(28 * mult)), 13, 16317180, true, attackId, "heavy");
        } else if (f.nullForm === "shot") {
          const mult = this.consumeNullFatigue(f, "shot");
          f.nullManifestKind = "shot";
          f.nullManifestTimer = 0.45;
          const life = 0.95 * (0.35 + 0.65 * mult);
          this.spawnProjectile(
            f,
            "null_shot",
            f.facingX,
            f.facingZ,
            27,
            0.62,
            Math.max(5, Math.round(26 * mult)),
            10,
            life,
            true,
            true,
            16317180,
            attackId,
            false,
            0,
            { cracked: mult <= 0.4 }
          );
        } else {
          const mult = this.consumeNullFatigue(f, "fist");
          f.nullManifestKind = "fist";
          f.nullManifestTimer = 0.45;
          this.performMeleeArc(f, 3.5, 1.6, Math.max(6, Math.round(34 * mult)), 19 * (0.5 + 0.5 * mult), 16317180, true, attackId, "heavy");
        }
        break;
      }
      case "handmirror": {
        const bounces = rel ? 3 : 2;
        this.spawnProjectile(
          f,
          "prism_beam",
          f.facingX,
          f.facingZ,
          30,
          0.48,
          w.combat.chargeDamage,
          9,
          0.92,
          true,
          true,
          3718648,
          attackId,
          false,
          0,
          { bouncesLeft: bounces, reflectedCloneIds: /* @__PURE__ */ new Set(), isMimic: false }
        );
        break;
      }
      case "mouse": {
        const castDist = this.resolveCastDist(f, 7.2, 1.2, 7.5);
        const tx = this.clampArena(f.x + f.facingX * castDist);
        const tz = this.clampArena(f.z + f.facingZ * castDist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "click_strike",
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 2.35,
          life: 0.28,
          maxLife: 0.28,
          tickTimer: w.combat.chargeDamage,
          phase: 1,
          color: 10741301
        });
        break;
      }
      case "laptop": {
        const qualityMode = f.progChaos <= 20;
        const spread = qualityMode ? 0.14 : 0.2;
        const spd = qualityMode ? 30 : 27;
        const dmg = Math.round(w.combat.chargeDamage * (qualityMode ? 1.15 : 1));
        for (const off of [-spread, 0, spread]) {
          const a = baseAngle + off;
          this.spawnProjectile(
            f,
            "code_pierce",
            Math.cos(a),
            Math.sin(a),
            spd,
            0.42,
            dmg,
            7.5,
            0.82,
            true,
            true,
            off === 0 ? 3718648 : 10741301,
            attackId,
            false
          );
        }
        break;
      }
      case "glasses": {
        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1;
        const noGlasses = f.editorGlassesLostTimer > 0;
        const hits = this.performMeleeArc(
          f,
          noGlasses ? 2.6 : 4.9,
          2.5,
          Math.max(6, Math.round(w.combat.chargeDamage * nullMult)),
          14.5,
          16007006,
          true,
          attackId,
          "heavy"
        );
        this.emit("editor_pitch_slash", { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: 1.75 });
        if (hits > 0) this.awardEditorEngagement(f, 1, 0);
        break;
      }
      case "catheadband": {
        this.performMeleeArc(
          f,
          f.cattiaInSecondCat ? 4.8 : 4.3,
          2.25,
          w.combat.chargeDamage,
          12,
          9684477,
          true,
          attackId,
          "heavy"
        );
        this.spawnProjectile(
          f,
          "cat_claw_wave",
          f.facingX,
          f.facingZ,
          24,
          0.58,
          14,
          7,
          0.42,
          true,
          true,
          16708551,
          `${attackId}_w`,
          false
        );
        this.emit("cattia_sfx", { kind: "scratch", step: 2, isPlayer: f.isPlayer });
        break;
      }
      case "flipbook": {
        const od = f.animOverdriveTimer > 0;
        f.animSquashTimer = 0.34;
        const hits = this.performMeleeArc(
          f,
          4.4 * (od ? 1.2 : 1),
          2.25,
          Math.round(w.combat.chargeDamage * (od ? 1.2 : 1)),
          13,
          16436245,
          true,
          attackId,
          "heavy"
        );
        if (hits > 0) f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
        this.emit("creative_sfx", { kind: "anim_flip", isPlayer: f.isPlayer });
        break;
      }
      case "headphones": {
        const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage);
        f.musicLastRating = beat.rating;
        f.musicLastRatingTimer = 1.1;
        const base = Math.atan2(f.facingZ, f.facingX);
        const dmg = Math.round(w.combat.chargeDamage * 0.55 * beat.mult);
        [-0.2, 0, 0.2].forEach((off, idx) => {
          const a = base + off;
          this.spawnProjectile(
            f,
            "music_note",
            Math.cos(a),
            Math.sin(a),
            24,
            0.85,
            dmg,
            6.5,
            0.44,
            false,
            true,
            idx === 1 ? 2282478 : 11032055,
            `${attackId}_${idx}`,
            false,
            0,
            { beatRating: beat.rating }
          );
        });
        this.emit("creative_sfx", { kind: "music_note", rating: beat.rating, isPlayer: f.isPlayer });
        break;
      }
      case "blocks": {
        const inTitan = f.constTitanTimer > 0;
        this.performMeleeArc(
          f,
          inTitan ? 5.8 : 4.8,
          2.35,
          inTitan ? 42 : w.combat.chargeDamage,
          15.5,
          16347926,
          true,
          attackId,
          "heavy"
        );
        this.emit("creative_sfx", { kind: "block_build", isPlayer: f.isPlayer });
        break;
      }
      case "bowling": {
        const inLane = f.bowlerInMyLane;
        const isTurkey = f.bowlerNextBonus === "turkey";
        const isStrike = f.bowlerNextBonus === "strike";
        const dmg = Math.round(w.combat.chargeDamage * (isTurkey ? 1.35 : isStrike ? 1.3 : 1) * (inLane ? 1.15 : 1));
        if (isTurkey) {
          f.bowlerNextBonus = "none";
          f.bowlerStrikeStreak = 0;
        } else if (isStrike) {
          f.bowlerNextBonus = "none";
        }
        const hasPins = this.getBowlerPinCount(f.id) > 0;
        if (hasPins) this.registerBowlerFrameThrow(f);
        const speed = 15 * (inLane ? 1.3 : 1);
        const bounces = inLane ? 2 : f.resonanceKind === "custom_alley" && f.resonanceBuffTimer > 0 ? 2 : 0;
        this.spawnProjectile(
          f,
          isTurkey ? "bowling_giant" : "bowling_ball",
          f.facingX,
          f.facingZ,
          speed,
          isTurkey ? 1.15 : 0.72,
          dmg,
          isTurkey ? 16.5 : 12.5,
          1.75,
          true,
          true,
          isTurkey ? 16436245 : 16347926,
          attackId,
          false,
          0,
          {
            maxPierceHits: 3,
            pierceDmgDecay: 0.8,
            bouncesLeft: bounces,
            wallBounceable: bounces > 0,
            isBowlerFrameThrow: hasPins,
            isBowlerTurkey: isTurkey,
            perEnemyHitCooldown: {},
            spinAngle: 0
          }
        );
        this.emit("time_strike_sfx", { kind: "bowling_roll", isPlayer: f.isPlayer });
        break;
      }
      case "pocketwatch": {
        const step = f.chronosHandStep;
        const range = step === 0 ? 4 : step === 1 ? 4.8 : 5.6;
        const arc = step === 0 ? 1.9 : step === 1 ? 2.6 : 1;
        const midnightReady = f.chronosClockHours >= 12;
        const hitCount = this.performMeleeArc(
          f,
          range,
          arc,
          w.combat.chargeDamage,
          13,
          16436245,
          true,
          attackId,
          "heavy",
          0,
          false,
          true
        );
        if (midnightReady) {
          this.triggerChronosMidnightBell(f, attackId);
        } else if (hitCount > 0) {
          f.chronosClockHours = Math.min(12, f.chronosClockHours + 1);
        }
        this.emit("time_strike_sfx", { kind: "clock_tick", handStep: step, isPlayer: f.isPlayer });
        f.chronosHandStep = (step + 1) % 3;
        break;
      }
    }
  }
  executeSkill1(f) {
    if (!this.canUseSkill1(f)) return;
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    f.imagination = Math.max(0, f.imagination - getEffectiveImagCost(f, w.combat.skill1Imagination));
    const isDurationS1 = f.weaponId === "umbrella" || f.weaponId === "enigma" || f.weaponId === "eraser";
    if (isDurationS1) {
      f.skill1PendingCd = true;
      f.skill1Cooldown = 0;
    } else {
      f.skill1PendingCd = false;
      f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
    }
    f.skillGlowTimer = 0.85;
    f.attackAnimTimer = 0.35;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);
    const attackId = `s1_${this.nextAttackId++}`;
    this.emit("skill", { fighterId: f.id, weaponId: f.weaponId, slot: 1, x: f.x, z: f.z, color: w.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, "skill", false, 0);
    }
    switch (f.weaponId) {
      case "phone": {
        this.performMeleeArc(f, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, rel ? 34 : 30, 14, 3718648, true, attackId, "heavy");
        if (rel) {
          this.spawnProjectile(
            f,
            "digital_burst",
            f.facingX,
            f.facingZ,
            28,
            0.85,
            22,
            12,
            0.85,
            true,
            true,
            3718648,
            attackId,
            false
          );
        }
        f.vx += f.facingX * 8;
        f.vz += f.facingZ * 8;
        break;
      }
      case "umbrella": {
        f.parryTimer = 1.55;
        if (rel) {
          this.performMeleeArc(f, 4.6, Math.PI * 2, 14, 15, 3718648, true, attackId, "normal");
        }
        break;
      }
      case "stopsign": {
        const stopDist = this.resolveCastDist(f, 4.5, 1.2, 6.5);
        const zx = this.clampArena(f.x + f.facingX * stopDist);
        const zz = this.clampArena(f.z + f.facingZ * stopDist);
        const rad = rel ? 5.4 : 4.4;
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "stop_field",
          x: zx,
          z: zz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: rad,
          life: rel ? 2.4 : 1.8,
          maxLife: rel ? 2.4 : 1.8,
          tickTimer: 0,
          phase: 0,
          color: 16007006
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          if (Math.hypot(other.x - zx, other.z - zz) <= rad) {
            if (other.stunImmunityTimer <= 0) {
              const dur = rel ? 1.8 : 1.4;
              other.stunTimer = Math.max(other.stunTimer, dur);
              other.stunImmunityTimer = dur + 1.8;
            }
            this.triggerSignalPassive(f);
            this.applyDamage(other, f, 14, 0, 0, 16007006, true, {
              attackId,
              hitStopTier: "heavy",
              unparryable: true
            });
          }
        }
        break;
      }
      case "paintbrush": {
        const wallDist = f.autoAimTargetDist !== null ? Math.max(2, Math.min(5.5, f.autoAimTargetDist - 1.2)) : 3.8;
        const wx = this.clampArena(f.x + f.facingX * wallDist);
        const wz = this.clampArena(f.z + f.facingZ * wallDist);
        const angle = Math.atan2(f.facingX, f.facingZ);
        this.walls.push({
          id: `wall_${this.nextEntityId++}`,
          ownerId: f.id,
          x: wx,
          z: wz,
          angle,
          width: rel ? 6 : 4.8,
          depth: 0.9,
          hp: rel ? 95 : 75,
          maxHp: rel ? 95 : 75,
          life: 10,
          maxLife: 10,
          color: 12616956
        });
        break;
      }
      case "railway": {
        const len = rel ? 16 : 11;
        const tx = this.clampArena(f.x + f.facingX * (len * 0.45));
        const tz = this.clampArena(f.z + f.facingZ * (len * 0.45));
        this.tracks.push({
          id: `track_${this.nextEntityId++}`,
          ownerId: f.id,
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          length: len,
          width: rel ? 2.6 : 2.2,
          life: 14,
          maxLife: 14
        });
        if (this.tracks.length > 8) this.tracks.shift();
        break;
      }
      case "enigma": {
        f.unknownCannonTimer = 0.28;
        f.unknownCannonDirX = f.facingX;
        f.unknownCannonDirZ = f.facingZ;
        f.unknownCannonEnhanced = f.unknownPossessedTimer > 0;
        if (f.isPlayer) {
          if (f.unknownPossessedTimer > 0) {
            this.emitCustomBanter(f, "", "\u300C\u3082\u3063\u3068\u3076\u3063\u58CA\u305B\uFF01\uFF01\u4E0A\u66F8\u304D\u3057\u3066\u3084\u308B\u3088\uFF01\uFF01\u300D", "#dc2626", true);
          } else {
            this.emitCustomBanter(f, "\u300C\u3053\u308C\u304F\u3089\u3044\u306A\u3089\u2026\u2026\u300D", "\u300C\u305D\u3093\u306A\u5A01\u529B\u3058\u3083\u8DB3\u308A\u306D\u3047\u3088\uFF01\uFF01\u300D", "#3b82f6", true);
          }
        }
        break;
      }
      case "eraser": {
        const mult = this.consumeNullFatigue(f, "shield");
        f.nullShieldMaxTimer = 1.6;
        f.nullShieldTimer = 1.6;
        f.nullShieldMaxHp = Math.max(14, Math.round(70 * mult));
        f.nullShieldHp = f.nullShieldMaxHp;
        f.nullManifestKind = "shield";
        f.nullManifestTimer = 1.6;
        break;
      }
      case "handmirror": {
        const cloneDist = this.resolveCastDist(f, 5.8, 2, 7.5);
        const spawnPt = this.findSafePoint(f.x + f.facingX * cloneDist, f.z + f.facingZ * cloneDist, f.radius);
        const existingIdx = this.summons.findIndex((s) => s.ownerId === f.id && s.kind === "mirror_clone" && !s.isUltClone);
        if (existingIdx >= 0) this.summons.splice(existingIdx, 1);
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "mirror_clone",
          x: spawnPt.x,
          z: spawnPt.z,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 0.72,
          hp: 60,
          maxHp: 60,
          life: 8,
          maxLife: 8,
          color: 14870768,
          attackCooldown: 0,
          telegraphTimer: 0,
          isUltClone: false,
          mimicQueue: []
        });
        break;
      }
      case "mouse": {
        const target = this.findDragTarget(f, f.facingX, f.facingZ);
        if (target) {
          const immune = target.invulnTimer > 0 || target.rideTimer > 0 || target.nullWingTimer > 0 || target.clickShieldTimer > 0 || target.positionControlImmunityTimer > 0;
          if (!immune) {
            target.positionControlImmunityTimer = 2.5;
            const dx = f.x - target.x;
            const dz = f.z - target.z;
            const dist = Math.hypot(dx, dz) || 1;
            const pullDist = Math.min(3, Math.max(0.6, dist - 1.6));
            const dest = this.findSafePoint(
              target.x + dx / dist * pullDist,
              target.z + dz / dist * pullDist,
              target.radius
            );
            target.x = dest.x;
            target.z = dest.z;
            this.applyDamage(target, f, 10, dx / dist * 5, dz / dist * 5, 2282478, false, {
              attackId,
              hitStopTier: "light"
            });
            this.emit("slash", {
              x: dest.x,
              z: dest.z,
              angle: Math.atan2(dz, dx),
              radius: 2,
              arc: Math.PI * 2,
              color: 10741301,
              weaponId: "mouse",
              isHeavy: false
            });
          }
        } else if (f.imaginationReleased) {
          const myWin = this.walls.find((wl) => wl.ownerId === f.id && wl.isDesktopWindow);
          const wx = this.clampArena(f.x + f.facingX * 5.2);
          const wz = this.clampArena(f.z + f.facingZ * 5.2);
          if (myWin && this.isSafeDesktopWindowSpot(wx, wz, 3.4, f.id)) {
            myWin.x = wx;
            myWin.z = wz;
            myWin.angle = Math.atan2(f.facingX, f.facingZ);
          } else {
            this.spawnClickDesktopWindows(f, 1);
          }
        }
        break;
      }
      case "laptop": {
        f.progChaos = Math.min(100, f.progChaos + 20);
        const mode = getProgBalanceMode(f.progChaos);
        const bugDist = this.resolveCastDist(f, 6, 1.5, 10);
        const bx = this.clampArena(f.x + f.facingX * bugDist);
        const bz = this.clampArena(f.z + f.facingZ * bugDist);
        const myBugs = this.zones.filter((z) => z.ownerId === f.id && z.kind === "bug_space");
        if (myBugs.length >= 2) {
          const oldestIdx = this.zones.indexOf(myBugs[0]);
          if (oldestIdx >= 0) this.zones.splice(oldestIdx, 1);
        }
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "bug_space",
          x: bx,
          z: bz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 4,
          life: 6,
          maxLife: 6,
          tickTimer: 0.25,
          phase: Math.floor(Math.random() * 5),
          color: mode === "CHAOS" ? 15680580 : 10741301,
          chaosMode: mode
        });
        break;
      }
      case "glasses": {
        const cutDist = this.resolveCastDist(f, 4.2, 1.5, 6.5);
        const cx = this.clampArena(f.x + f.facingX * cutDist);
        const cz = this.clampArena(f.z + f.facingZ * cutDist);
        const cutW = 3.4;
        const cutD = 5;
        const myCuts = this.zones.filter((z) => z.ownerId === f.id && z.kind === "editor_cut_zone");
        if (myCuts.length >= 2) {
          const oldest = myCuts[0];
          const idx = this.zones.indexOf(oldest);
          if (idx >= 0) this.zones.splice(idx, 1);
          this.pushFightersOutOfRestoredCut(oldest);
        }
        const overlapsStatic = this.pointHitsStaticObstacle(cx, cz, 2.1);
        let overlapsEnemyWall = false;
        for (const wl of this.walls) {
          if (wl.ownerId !== f.id && Math.hypot(wl.x - cx, wl.z - cz) <= 3.4) {
            wl.hp -= 55;
            overlapsEnemyWall = true;
          }
        }
        for (let si = this.summons.length - 1; si >= 0; si--) {
          const s = this.summons[si];
          if (!s || s.ownerId === f.id) continue;
          if (Math.hypot(s.x - cx, s.z - cz) <= 3.3 + s.radius) {
            this.damageSummon(s, f, 45, 11032055, true);
          }
        }
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "editor_cut_zone",
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 2.6,
          width: cutW,
          depth: cutD,
          life: 6,
          maxLife: 6,
          tickTimer: 0,
          phase: overlapsStatic || overlapsEnemyWall ? 1 : 0,
          color: 11032055
        });
        if (overlapsStatic || overlapsEnemyWall) {
          this.spawnProjectile(
            f,
            "cut_rock",
            f.facingX,
            f.facingZ,
            20,
            1.15,
            30,
            15.5,
            0.95,
            true,
            false,
            16007006,
            attackId,
            false,
            0,
            void 0,
            { x: cx, z: cz }
          );
        } else {
          this.spawnProjectile(
            f,
            "cut_ground",
            f.facingX,
            f.facingZ,
            24,
            0.85,
            22,
            11,
            0.8,
            true,
            true,
            11032055,
            attackId,
            false,
            0,
            void 0,
            { x: cx, z: cz }
          );
        }
        break;
      }
      case "catheadband": {
        this.spawnProjectile(
          f,
          "cat_feint",
          f.facingX,
          f.facingZ,
          20,
          0.65,
          18,
          6.5,
          0.4,
          true,
          true,
          9684477,
          attackId,
          false,
          0,
          { maxPierceHits: 2 }
        );
        f.cattiaSoulWord = "\u3053\u3063\u3061\u3060\u3088\u266A";
        f.cattiaSoulWordTimer = 1.6;
        this.emit("cattia_sfx", { kind: "meow", pitch: 1.25, isPlayer: f.isPlayer });
        break;
      }
      case "flipbook": {
        const startX = f.x;
        const startZ = f.z;
        const maxDist = 7;
        const steps = 20;
        let curX = startX;
        let curZ = startZ;
        for (let s = 1; s <= steps; s++) {
          const nx = startX + f.facingX * (maxDist * s / steps);
          const nz = startZ + f.facingZ * (maxDist * s / steps);
          if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) break;
          if (!this.isPointInEditorCut(nx, nz) && (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))) {
            break;
          }
          curX = nx;
          curZ = nz;
        }
        const segDx = curX - startX;
        const segDz = curZ - startZ;
        const segLenSq = segDx * segDx + segDz * segDz;
        const odMult = f.animOverdriveTimer > 0 ? 1.2 : 1;
        const dmg = Math.round(22 * odMult);
        let hits = 0;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const t = segLenSq > 1e-4 ? Math.max(0, Math.min(1, ((other.x - startX) * segDx + (other.z - startZ) * segDz) / segLenSq)) : 0;
          const px = startX + segDx * t;
          const pz = startZ + segDz * t;
          if (Math.hypot(other.x - px, other.z - pz) <= 1.45 + other.radius) {
            if (this.applyDamage(other, f, dmg, f.facingX * 8, f.facingZ * 8, 16436245, true, {
              attackId,
              hitStopTier: "normal",
              isMelee: true
            })) {
              hits++;
            }
          }
        }
        f.x = curX;
        f.z = curZ;
        f.animSquashTimer = 0.25;
        if (hits > 0) f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
        this.emit("slash", {
          x: (startX + curX) * 0.5,
          z: (startZ + curZ) * 0.5,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: Math.max(2.2, Math.hypot(segDx, segDz) * 0.55),
          arc: 1.2,
          color: 16436245,
          weaponId: "flipbook",
          isHeavy: true
        });
        this.emit("creative_sfx", { kind: "anim_flip", isPlayer: f.isPlayer });
        break;
      }
      case "headphones": {
        const range = 7.2;
        const arc = 1.75;
        this.performMeleeArc(f, range, arc, 22, 13.5, 2282478, true, attackId, "normal", 0, false, false);
        const halfArc = arc * 0.52;
        for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
          const p = this.projectiles[pi];
          if (p.ownerId === f.id || p.unparryable || !p.reflectable) continue;
          const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
          if (pOwner && pOwner.team === f.team) continue;
          const dx = p.x - f.x;
          const dz = p.z - f.z;
          const d = Math.hypot(dx, dz);
          if (d <= range + p.radius) {
            const dot = dx / (d || 1) * f.facingX + dz / (d || 1) * f.facingZ;
            if (Math.acos(Math.max(-1, Math.min(1, dot))) <= halfArc) {
              this.emit("deflect", { fighterId: f.id, x: p.x, z: p.z, color: 2282478 });
              this.projectiles.splice(pi, 1);
            }
          }
        }
        this.emit("creative_sfx", { kind: "bass_boost", isPlayer: f.isPlayer });
        break;
      }
      case "blocks": {
        if (f.constTitanTimer > 0) {
          this.emit("slash", {
            x: f.x,
            z: f.z,
            angle: 0,
            radius: 6.2,
            arc: Math.PI * 2,
            color: 16347926,
            weaponId: "blocks",
            isHeavy: true
          });
          for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || other.team === f.team) continue;
            const dx = other.x - f.x;
            const dz = other.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 6.2 + other.radius) {
              const len = d || 1;
              this.applyDamage(other, f, 28, dx / len * 14.5, dz / len * 14.5, 16347926, true, {
                attackId,
                hitStopTier: "heavy"
              });
              other.slowTimer = Math.max(other.slowTimer, 1.4);
              other.slowFactor = Math.min(other.slowFactor, 0.68);
            }
          }
          this.emit("creative_sfx", { kind: "block_build", isPlayer: f.isPlayer });
        } else {
          this.placeConstBlocks(f, 3);
          if (f.imaginationReleased) {
            f.attackAnimTimer = 0.14;
          }
          this.emit("creative_sfx", { kind: "block_place", isPlayer: f.isPlayer });
        }
        break;
      }
      case "bowling": {
        const inLane = f.bowlerInMyLane;
        const spin = Math.abs(f.bowlerCurveSpin) < 0.08 ? 0.5 : f.bowlerCurveSpin;
        const speed = 15 * (inLane ? 1.3 : 1);
        const dmg = Math.round(28 * (inLane ? 1.15 : 1));
        const hasPins = this.getBowlerPinCount(f.id) > 0;
        if (hasPins) this.registerBowlerFrameThrow(f);
        const bounces = inLane ? 2 : f.resonanceKind === "custom_alley" && f.resonanceBuffTimer > 0 ? 2 : 0;
        const baseAng = Math.atan2(f.facingZ, f.facingX) - spin * 0.42;
        this.spawnProjectile(
          f,
          "bowling_curve",
          Math.cos(baseAng),
          Math.sin(baseAng),
          speed,
          0.66,
          dmg,
          12.5,
          1.75,
          true,
          true,
          16347926,
          attackId,
          false,
          0,
          {
            curveAccel: spin * 1.35,
            // angular velocity in rad/s!
            maxPierceHits: 3,
            pierceDmgDecay: 0.85,
            bouncesLeft: bounces,
            wallBounceable: bounces > 0,
            isBowlerFrameThrow: hasPins,
            perEnemyHitCooldown: {},
            spinAngle: 0
          }
        );
        this.emit("time_strike_sfx", { kind: "bowling_roll", isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "pocketwatch": {
        const dist = this.resolveCastDist(f, 5.2, 1.5, 9);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "chronos_time_stop",
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 3.5,
          life: 2.5,
          // 0.5s telegraph + 2.0s active freeze
          maxLife: 2.5,
          tickTimer: 0,
          phase: 0,
          color: 15381256,
          telegraphTimer: 0.5,
          timeStopTriggered: false
        });
        this.emit("time_strike_sfx", { kind: "clock_tick", handStep: 0, isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
    }
  }
  executeSkill2(f) {
    if (!this.canUseSkill2(f)) return;
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    if (f.weaponId === "blocks" && f.constTitanTimer <= 0) {
      f.constMenuTimer = f.constMenuTimer > 0 ? 0 : 4.5;
      return;
    }
    const isUnknownPos = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
    const s2Cost = isUnknownPos ? 20 : getEffectiveImagCost(f, w.combat.skill2Imagination);
    f.imagination = Math.max(0, f.imagination - s2Cost);
    const isDurationS2 = f.weaponId === "railway" || f.weaponId === "enigma" || f.weaponId === "eraser" || f.weaponId === "mouse" || f.weaponId === "laptop" || f.weaponId === "glasses" || f.weaponId === "catheadband" || f.weaponId === "headphones" || f.weaponId === "blocks" && f.constTitanTimer > 0;
    if (isDurationS2) {
      f.skill2PendingCd = true;
      f.skill2Cooldown = 0;
    } else {
      f.skill2PendingCd = false;
      f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill2Cooldown);
    }
    f.skillGlowTimer = 0.85;
    f.attackAnimTimer = 0.3;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2);
    const attackId = `s2_${this.nextAttackId++}`;
    this.emit("skill", { fighterId: f.id, weaponId: f.weaponId, slot: 2, x: f.x, z: f.z, color: w.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, "skill", false, 1);
    }
    switch (f.weaponId) {
      case "phone": {
        const count = rel ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const lateral = count === 2 ? i === 0 ? -1.1 : 1.1 : 0;
          const bx = this.clampArena(f.x + f.facingX * 3.5 - f.facingZ * lateral);
          const bz = this.clampArena(f.z + f.facingZ * 3.5 + f.facingX * lateral);
          const roll = Math.random();
          const effect = roll < 0.42 ? "heal" : roll < 0.76 ? "speed" : "bomb";
          this.itemBoxes.push({
            id: `box_${this.nextEntityId++}`,
            ownerId: f.id,
            x: bx,
            z: bz,
            radius: 1,
            effect,
            life: 14,
            maxLife: 14
          });
        }
        break;
      }
      case "umbrella": {
        f.dashDirX = f.facingX;
        f.dashDirZ = f.facingZ;
        f.dashTimer = 0.32;
        f.invulnTimer = Math.max(f.invulnTimer, 0.32);
        this.performMeleeArc(f, 4.2, 1.8, 22, 13, 6333946, true, attackId, "heavy");
        if (rel) {
          this.spawnProjectile(f, "water_wave", f.facingX, f.facingZ, 24, 1, 15, 10, 0.55, true, true, 3718648, attackId, false);
        }
        break;
      }
      case "stopsign": {
        const rx = this.clampArena(f.x + f.facingX * 7);
        const rz = this.clampArena(f.z + f.facingZ * 7);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "road_line",
          x: rx,
          z: rz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 8.5,
          life: 1.8,
          maxLife: 1.8,
          tickTimer: 0,
          phase: 0,
          color: 16007006
        });
        this.spawnProjectile(f, "car", f.facingX, f.facingZ, 30, 1.25, 34, 18, 1.4, true, false, 16007006, attackId, true);
        break;
      }
      case "paintbrush": {
        const count = rel ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const lateral = count === 2 ? i === 0 ? -1.1 : 1.1 : 0;
          const sx = this.clampArena(f.x + f.facingX * 2.5 - f.facingZ * lateral);
          const sz = this.clampArena(f.z + f.facingZ * 2.5 + f.facingX * lateral);
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "paint_creature",
            x: sx,
            z: sz,
            vx: 0,
            vz: 0,
            facingX: f.facingX,
            facingZ: f.facingZ,
            radius: 0.85,
            hp: 40,
            maxHp: 40,
            life: rel ? 10.5 : 9,
            maxLife: rel ? 10.5 : 9,
            color: i === 0 ? 15235577 : 3718648,
            attackCooldown: 0,
            telegraphTimer: 0
          });
        }
        break;
      }
      case "railway": {
        f.rideTimer = rel ? 0.8 : 0.65;
        f.rideDirX = f.facingX;
        f.rideDirZ = f.facingZ;
        f.invulnTimer = Math.max(f.invulnTimer, 0.4);
        break;
      }
      case "enigma": {
        if (f.unknownPossessedTimer > 0) {
          f.unknownRushTimer = 0.42;
          f.unknownRushDirX = f.facingX;
          f.unknownRushDirZ = f.facingZ;
          f.invulnTimer = Math.max(f.invulnTimer, 0.28);
          this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 14427686 });
        } else {
          if (f.imaginationReleased) {
            this.deactivateRelease(f, false);
          }
          f.skill2Cooldown = 0;
          f.unknownSeparatedTimer = 10;
          f.unknownState = "SEPARATED";
          const sx = this.clampArena(f.x + f.facingX * 2.2);
          const sz = this.clampArena(f.z + f.facingZ * 2.2);
          this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "unknown_soul"));
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "unknown_soul",
            x: sx,
            z: sz,
            vx: f.facingX * 12,
            vz: f.facingZ * 12,
            facingX: f.facingX,
            facingZ: f.facingZ,
            radius: 0.78,
            hp: 500,
            maxHp: 500,
            life: 10,
            maxLife: 10,
            color: 14427686,
            attackCooldown: 0.25,
            telegraphTimer: 0
          });
          if (f.isPlayer) {
            this.emitCustomBanter(f, "\u300C\u3084\u3063\u3068\u51FA\u3066\u3044\u3063\u305F\u2026\u2026\u300D", "\u300C\u30D2\u30E3\u30C3\u30CF\u30FC\uFF01\uFF01 \u81EA\u7531\u3060\u3041\uFF01\uFF01\u300D", "#3b82f6", true);
          }
        }
        break;
      }
      case "eraser": {
        const mult = this.consumeNullFatigue(f, "wing");
        const dist = Math.max(2.5, 10.5 * 1.15 * mult);
        f.nullWingTimer = 0.36;
        f.nullWingDirX = f.facingX;
        f.nullWingDirZ = f.facingZ;
        f.nullWingSpeed = dist / 0.36;
        f.vy = 7.4;
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        f.nullManifestKind = "wing";
        f.nullManifestTimer = 0.52;
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 16317180 });
        break;
      }
      case "handmirror": {
        const clone = this.findBestMirrorClone(f);
        if (clone) {
          const oldX = f.x;
          const oldZ = f.z;
          const safeDest = this.findSafePoint(clone.x, clone.z, f.radius);
          const safeClone = this.findSafePoint(oldX, oldZ, clone.radius);
          f.x = safeDest.x;
          f.z = safeDest.z;
          clone.x = safeClone.x;
          clone.z = safeClone.z;
          f.invulnTimer = Math.max(f.invulnTimer, 0.2);
          this.emit("slash", { x: oldX, z: oldZ, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 14870768, weaponId: "handmirror", isHeavy: false });
          this.emit("slash", { x: f.x, z: f.z, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 3718648, weaponId: "handmirror", isHeavy: false });
        }
        break;
      }
      case "mouse": {
        f.clickMenuTimer = 2;
        break;
      }
      case "laptop": {
        f.progChaos = Math.max(0, f.progChaos - 20);
        f.progOptimizeTimer = 8;
        f.slowTimer = 0;
        f.slowFactor = 0.55;
        const hadBugZone = this.zones.some((z) => z.ownerId === f.id && z.kind === "bug_space");
        if (hadBugZone) {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "bug_space"));
          f.imagination = Math.min(f.maxImagination, f.imagination + 15);
        }
        if (rel) {
          for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || other.team !== f.team) continue;
            if (Math.hypot(other.x - f.x, other.z - f.z) <= 8) {
              other.progAllyOptimizeTimer = 8;
            }
          }
        }
        this.emit("slash", {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: rel ? 6.5 : 2.6,
          arc: Math.PI * 2,
          color: 3718648,
          weaponId: "laptop",
          isHeavy: false
        });
        break;
      }
      case "glasses": {
        f.editorHyperTimer = 0.3;
        f.editorHyperDirX = f.facingX;
        f.editorHyperDirZ = f.facingZ;
        f.editorHyperHits = {};
        f.editorHyperHitTimers = {};
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 11032055 });
        this.emit("editor_pitch_slash", { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: 2 });
        break;
      }
      case "catheadband": {
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "cattia_purr_zone"));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "cattia_purr_zone",
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 3.5,
          life: 5,
          maxLife: 5,
          tickTimer: 0,
          phase: 0,
          color: 16708551
        });
        f.cattiaMood = "purr";
        f.cattiaSoulWord = "\u3054\u308D\u3054\u308D\u2026";
        f.cattiaSoulWordTimer = 2.5;
        this.emit("cattia_sfx", { kind: "purr", isPlayer: f.isPlayer });
        break;
      }
      case "flipbook": {
        const recDmg = Math.max(3, Math.round((f.animHasRecordedAttack ? f.animLastAttackDmg : 14) * 0.35));
        const recRange = f.animHasRecordedAttack ? f.animLastAttackRange : 3.6;
        const recDirX = f.animHasRecordedAttack ? f.animLastAttackDirX : f.facingX;
        const recDirZ = f.animHasRecordedAttack ? f.animLastAttackDirZ : f.facingZ;
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "anim_afterimage"));
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "anim_afterimage",
          x: f.x,
          z: f.z,
          vx: 0,
          vz: 0,
          facingX: recDirX,
          facingZ: recDirZ,
          radius: 0.72,
          hp: 50,
          maxHp: 50,
          life: 2.2,
          maxLife: 2.2,
          color: 16436245,
          attackCooldown: 0.25,
          telegraphTimer: 0,
          replayCountLeft: 3,
          replayDmg: recDmg,
          replayRange: recRange,
          replayStep: f.animLastAttackStep
        });
        this.emit("creative_sfx", { kind: "anim_flip", isPlayer: f.isPlayer });
        break;
      }
      case "headphones": {
        const nextBpm = f.musicBpm === 120 ? 180 : f.musicBpm === 180 ? 90 : 180;
        f.musicBpm = nextBpm;
        f.musicBpmTimer = 8;
        this.emit("creative_sfx", { kind: "bpm_switch", bpm: nextBpm, isPlayer: f.isPlayer });
        break;
      }
      case "blocks": {
        if (f.constTitanTimer > 0) {
          f.constTitanShieldTimer = 3;
          this.emit("creative_sfx", { kind: "block_build", isPlayer: f.isPlayer });
        }
        break;
      }
      case "bowling": {
        this.spawnBowlerPins(f);
        this.emit("time_strike_sfx", { kind: "pin_crash", count: 2, isPlayer: f.isPlayer });
        break;
      }
      case "pocketwatch": {
        if (!f.alive) break;
        const sample = this.getChronosRewindSample(f);
        f.chronosAfterimageX = f.x;
        f.chronosAfterimageZ = f.z;
        f.chronosAfterimageTimer = 1.4;
        if (sample) {
          const hpLost = Math.max(0, sample.hp - f.hp);
          if (hpLost > 0) {
            f.hp = Math.min(f.maxHp, f.hp + Math.round(hpLost * 0.5));
          }
          f.x = this.clampArena(sample.x);
          f.z = this.clampArena(sample.z);
          f.vx = 0;
          f.vz = 0;
          this.resolveFighterCollisions(f, false);
          f.slowTimer = 0;
          f.stunTimer = 0;
          f.bugHitboxTimer = 0;
          f.bugGhostTimer = 0;
        }
        this.emit("time_strike_sfx", { kind: "rewind", isPlayer: f.isPlayer });
        break;
      }
    }
  }
  executeUltimate(f) {
    if (!this.canUseUlt(f)) return;
    const w = WEAPONS[f.weaponId];
    f.ultGauge = 0;
    const isDurationUlt = f.weaponId === "enigma" || f.weaponId === "eraser" || f.weaponId === "laptop" || f.weaponId === "glasses" || f.weaponId === "catheadband" || f.weaponId === "flipbook" || f.weaponId === "headphones" || f.weaponId === "blocks" || f.weaponId === "bowling" || f.weaponId === "pocketwatch";
    if (isDurationUlt) {
      f.ultPendingCd = true;
      f.ultCooldown = 0;
    } else {
      f.ultPendingCd = false;
      f.ultCooldown = getWeaponUltCooldown(f.weaponId);
    }
    f.skillGlowTimer = 2;
    f.invulnTimer = Math.max(f.invulnTimer, 0.8);
    f.combatLockTimer = Math.max(f.combatLockTimer, 3);
    this.cameraShake = Math.max(this.cameraShake, 0.8);
    const ultAtkId = `ult_${this.nextAttackId++}`;
    this.emit("ult", {
      fighterName: f.name,
      soulName: w.soul.name,
      ultName: w.combat.ultName,
      weaponName: w.name,
      color: w.color,
      isPlayer: f.isPlayer,
      x: f.x,
      z: f.z
    });
    this.emitBanter(f, "ult", true);
    switch (f.weaponId) {
      case "phone": {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "game_world",
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 13,
          life: 11,
          maxLife: 11,
          tickTimer: 0,
          phase: 0,
          color: 3718648
        });
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2 + 0.4;
          this.jumpPads.push({
            id: `pad_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(f.x + Math.cos(a) * 6.5),
            z: this.clampArena(f.z + Math.sin(a) * 6.5),
            radius: 1.4,
            life: 11,
            maxLife: 11
          });
          const a2 = a + Math.PI / 4;
          this.itemBoxes.push({
            id: `box_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(f.x + Math.cos(a2) * 8.5),
            z: this.clampArena(f.z + Math.sin(a2) * 8.5),
            radius: 1,
            effect: i % 2 === 0 ? "heal" : "bomb",
            life: 11,
            maxLife: 11
          });
        }
        break;
      }
      case "umbrella": {
        const rainDist = this.resolveCastDist(f, 4, 1, 8);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "rain_storm",
          x: this.clampArena(f.x + f.facingX * rainDist),
          z: this.clampArena(f.z + f.facingZ * rainDist),
          dirX: 0,
          dirZ: 1,
          radius: 11.5,
          life: 7.5,
          maxLife: 7.5,
          tickTimer: 0.2,
          phase: 0,
          color: 6333946
        });
        break;
      }
      case "stopsign": {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "intersection",
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 13,
          life: 4.5,
          maxLife: 4.5,
          tickTimer: 0.9,
          phase: 0,
          color: 16007006
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          if (Math.hypot(other.x - f.x, other.z - f.z) <= 12) {
            if (other.stunImmunityTimer <= 0) {
              other.stunTimer = Math.max(other.stunTimer, 1.1);
              other.stunImmunityTimer = 2.9;
            }
            this.triggerSignalPassive(f);
            this.applyCharacterHitStop(other, "ult", ultAtkId);
          }
        }
        break;
      }
      case "paintbrush": {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "paint_world",
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 12.5,
          life: 10,
          maxLife: 10,
          tickTimer: 0.5,
          phase: 0,
          color: 12616956
        });
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI * 2 / 3;
          this.walls.push({
            id: `wall_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(f.x + Math.cos(a) * 6.5),
            z: this.clampArena(f.z + Math.sin(a) * 6.5),
            angle: a + Math.PI / 2,
            width: 4.2,
            depth: 0.9,
            hp: 65,
            maxHp: 65,
            life: 10,
            maxLife: 10,
            color: i === 0 ? 12616956 : i === 1 ? 3718648 : 16020150
          });
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "paint_creature",
            x: this.clampArena(f.x + Math.cos(a + 0.5) * 4),
            z: this.clampArena(f.z + Math.sin(a + 0.5) * 4),
            vx: 0,
            vz: 0,
            facingX: Math.cos(a + 0.5),
            facingZ: Math.sin(a + 0.5),
            radius: 0.9,
            hp: 45,
            maxHp: 45,
            life: 10,
            maxLife: 10,
            color: i === 0 ? 15235577 : i === 1 ? 3718648 : 16498468,
            attackCooldown: 0,
            telegraphTimer: 0
          });
        }
        break;
      }
      case "railway": {
        const startX = f.x - f.facingX * 14;
        const startZ = f.z - f.facingZ * 14;
        this.tracks.push({
          id: `track_${this.nextEntityId++}`,
          ownerId: f.id,
          x: this.clampArena(f.x + f.facingX * 6),
          z: this.clampArena(f.z + f.facingZ * 6),
          dirX: f.facingX,
          dirZ: f.facingZ,
          length: 28,
          width: 3.4,
          life: 6,
          maxLife: 6
        });
        this.projectiles.push({
          id: `proj_${this.nextEntityId++}`,
          attackId: ultAtkId,
          ownerId: f.id,
          weaponId: "railway",
          kind: "giant_train",
          x: startX,
          y: 1.1,
          z: startZ,
          vx: f.facingX * 36,
          vz: f.facingZ * 36,
          radius: 2.8,
          damage: 55,
          knockback: 24,
          life: 2.2,
          maxLife: 2.2,
          pierce: true,
          reflectable: false,
          unparryable: true,
          color: 16498468,
          hitIds: /* @__PURE__ */ new Set()
        });
        break;
      }
      case "enigma": {
        f.unknownPossessedTimer = 30;
        f.unknownState = "POSSESSED";
        f.ultGauge = 0;
        this.emit("slash", {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 14427686,
          weaponId: "enigma",
          isHeavy: true
        });
        break;
      }
      case "eraser": {
        f.nullUltComboTimer = 1.35;
        f.nullUltComboStep = 0;
        break;
      }
      case "handmirror": {
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "mirror_clone" && s.isUltClone));
        for (let i = 0; i < 3; i++) {
          const a = i / 3 * Math.PI * 2 + Math.atan2(f.facingZ, f.facingX);
          const pt = this.findSafePoint(f.x + Math.cos(a) * 4.2, f.z + Math.sin(a) * 4.2, f.radius);
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "mirror_clone",
            x: pt.x,
            z: pt.z,
            vx: 0,
            vz: 0,
            facingX: Math.cos(a),
            facingZ: Math.sin(a),
            radius: 0.72,
            hp: 75,
            maxHp: 75,
            life: 12,
            maxLife: 12,
            color: 3718648,
            attackCooldown: 0.7 + i * 0.25,
            telegraphTimer: 0,
            isUltClone: true,
            mimicQueue: []
          });
        }
        break;
      }
      case "mouse": {
        const cx = this.clampArena(f.x + f.facingX * 5.2);
        const cz = this.clampArena(f.z + f.facingZ * 5.2);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "click_select",
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 5.5,
          width: 9,
          depth: 7,
          life: 0.75,
          maxLife: 0.75,
          tickTimer: 0,
          phase: 0,
          color: 2282478
        });
        break;
      }
      case "laptop": {
        for (const oldZ of this.zones.filter((z) => z.ownerId === f.id && z.kind === "prog_game_world")) {
          this.cleanupProgGameWorld(oldZ.id, f, false);
        }
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "prog_game_world"));
        const gameDist = this.resolveCastDist(f, 3.5, 0, 6);
        const gx = this.clampArena(f.x + f.facingX * gameDist);
        const gz = this.clampArena(f.z + f.facingZ * gameDist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "prog_game_world",
          x: gx,
          z: gz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 12.5,
          life: 20,
          maxLife: 20,
          tickTimer: 0.6,
          phase: 0,
          color: 10741301,
          enhancedV2: f.imaginationReleased
        });
        this.emit("prog_game_banner", { kind: "start", isPlayer: f.isPlayer, fighterName: f.name });
        break;
      }
      case "glasses": {
        const minLikes = this.mode === "sandbox" ? 8 : 4;
        const minComments = this.mode === "sandbox" ? 5 : 2;
        const likes = Math.min(30, Math.max(minLikes, Math.round(f.editorLikes)));
        const comments = Math.min(20, Math.max(minComments, Math.round(f.editorComments)));
        f.editorUploadLikesLeft = likes;
        f.editorUploadCommentsLeft = comments;
        f.editorUploadTimer = 0.05;
        f.editorUploadHitCounts = {};
        f.editorLikes = 0;
        f.editorComments = 0;
        const titles = [
          "\u7A7A\u60F3\u5263\u30921024\u500D\u901F\u306B\u3057\u305F\u7D50\u679Cwww",
          "\u5730\u9762\u3092\u30AB\u30C3\u30C8\u3057\u3066\u6226\u3063\u3066\u307F\u305F",
          "\u30E1\u30AC\u30CD\u304C\u672C\u4F53\u306E\u4EBA\u306E\u6226\u95D8\u8A18\u9332"
        ];
        const title = titles[Math.floor(Math.random() * titles.length)];
        this.emit("editor_upload_card", {
          title,
          likes,
          comments,
          isPlayer: f.isPlayer,
          fighterName: f.name
        });
        break;
      }
      case "catheadband": {
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "cattia_giant_cat"));
        const sx = this.clampArena(f.x + f.facingX * 2.2);
        const sz = this.clampArena(f.z + f.facingZ * 2.2);
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "cattia_giant_cat",
          x: sx,
          z: sz,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 1.35,
          hp: 260,
          maxHp: 260,
          life: 15,
          maxLife: 15,
          color: 9684477,
          attackCooldown: 0.45,
          telegraphTimer: 0,
          dashesLeft: 9,
          dashCooldowns: {},
          dashDirX: f.facingX,
          dashDirZ: f.facingZ,
          dashActiveTimer: 0
        });
        f.cattiaMood = "fierce";
        f.cattiaSoulWord = "\u307E\u3082\u308B\uFF01\uFF01";
        f.cattiaSoulWordTimer = 3;
        this.emit("cattia_sfx", { kind: "meow", pitch: 0.72, isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "flipbook": {
        f.animOverdriveTimer = 20;
        f.animFrameGauge = Math.min(100, f.animFrameGauge + 35);
        this.emit("slash", {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.8,
          arc: Math.PI * 2,
          color: 16436245,
          weaponId: "flipbook",
          isHeavy: true
        });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "headphones": {
        f.musicClimaxTimer = 15;
        f.musicClimaxBeatTimer = 0.55;
        f.musicClimaxTelegraph = 0;
        f.musicClimaxHitTimers = {};
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "blocks": {
        f.constMenuTimer = 0;
        f.constTitanTimer = 20;
        f.constTitanMaxHp = 180;
        f.constTitanHp = 180;
        f.constTitanShieldTimer = 0;
        this.emit("slash", {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 16347926,
          weaponId: "blocks",
          isHeavy: true
        });
        this.emit("creative_sfx", { kind: "block_build", isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "bowling": {
        f.bowlerUltTimer = 15;
        f.bowlerUltThrowsLeft = 12;
        f.bowlerUltThrowTimer = 0.25;
        f.bowlerUltScore = 0;
        f.bowlerUltOriginX = f.x;
        f.bowlerUltOriginZ = f.z;
        f.bowlerUltDirX = f.facingX;
        f.bowlerUltDirZ = f.facingZ;
        this.emit("time_strike_sfx", { kind: "strike", isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case "pocketwatch": {
        const dist = this.resolveCastDist(f, 4.5, 0, 8);
        const cx = this.clampArena(f.x + f.facingX * dist);
        const cz = this.clampArena(f.z + f.facingZ * dist);
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "chronos_clock_break"));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "chronos_clock_break",
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 6,
          life: 12,
          maxLife: 12,
          tickTimer: 0,
          phase: 0,
          color: 15381256,
          hourAngle: 0,
          minuteAngle: Math.PI * 0.66,
          secondAngle: Math.PI * 1.33,
          handHitCooldowns: {}
        });
        this.emit("time_strike_sfx", { kind: "midnight_bell", isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
    }
  }
  /**
   * Wall-safe forward lunge for melee normal attacks (strictly capped <= 0.5m, never clips obstacles/walls).
   */
  applySafeForwardLunge(f, rawDist) {
    const dist = Math.min(0.5, Math.max(0, rawDist));
    if (dist <= 1e-3) return;
    const steps = 4;
    const step = dist / steps;
    for (let i = 0; i < steps; i++) {
      const nx = f.x + f.facingX * step;
      const nz = f.z + f.facingZ * step;
      if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) {
        break;
      }
      if (!this.isPointInEditorCut(nx, nz) && (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))) {
        break;
      }
      f.x = nx;
      f.z = nz;
    }
  }
  performMeleeArc(attacker, range, arcRad, damage, knockback, color, isHeavy, attackId = `melee_${this.nextAttackId++}`, hitStopTier = isHeavy ? "heavy" : "normal", slowDuration = 0, isPurePhysical = false, canDeflect = false) {
    const faceAngle = Math.atan2(attacker.facingZ, attacker.facingX);
    this.emit("slash", {
      x: attacker.x,
      z: attacker.z,
      angle: faceAngle,
      radius: range,
      arc: arcRad,
      color,
      weaponId: attacker.weaponId,
      isHeavy
    });
    if (canDeflect && attacker.deflectCooldown <= 0 && this.projectiles.length > 0) {
      const maxCheckDist = range + 1.1;
      const maxCheckDistSq = maxCheckDist * maxCheckDist;
      for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
        const p = this.projectiles[pi];
        if (!p.deflectable || p.pierce || p.unparryable || p.ownerId === attacker.id) continue;
        const pdx = p.x - attacker.x;
        const pdz = p.z - attacker.z;
        const dSq = pdx * pdx + pdz * pdz;
        if (dSq > maxCheckDistSq) continue;
        const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
        if (pOwner && pOwner.team === attacker.team) continue;
        const pDist = Math.sqrt(dSq);
        if (pDist > range + p.radius) continue;
        if (arcRad < Math.PI * 1.99 && pDist > 0.01) {
          const toAng = Math.atan2(pdz, pdx);
          let diff = toAng - faceAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) > arcRad * 0.5) continue;
        }
        this.projectiles.splice(pi, 1);
        attacker.deflectCooldown = DEFLECT_INTERNAL_COOLDOWN;
        this.emit("deflect", { fighterId: attacker.id, x: p.x, z: p.z, color });
        break;
      }
    }
    let hitsLanded = 0;
    for (const target of this.fighters) {
      if (!target.alive || target.id === attacker.id) continue;
      const dx = target.x - attacker.x;
      const dz = target.z - attacker.z;
      const dist = Math.hypot(dx, dz);
      if (dist > range + target.radius) continue;
      if (arcRad < Math.PI * 1.99 && dist > 0.01) {
        const toAngle = Math.atan2(dz, dx);
        let diff = toAngle - faceAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > arcRad * 0.5) continue;
      }
      const nx = dist > 0.01 ? dx / dist : attacker.facingX;
      const nz = dist > 0.01 ? dz / dist : attacker.facingZ;
      const landed = this.applyDamage(target, attacker, damage, nx * knockback, nz * knockback, color, isHeavy, {
        attackId,
        hitStopTier,
        isMelee: true,
        isPurePhysical
      });
      if (landed) {
        hitsLanded++;
        if (slowDuration > 0) {
          target.slowTimer = Math.max(target.slowTimer, slowDuration);
          target.slowFactor = Math.min(target.slowFactor, 0.55);
          this.triggerSignalPassive(attacker);
        }
      }
    }
    for (const wall of this.walls) {
      if (wall.ownerId === attacker.id) continue;
      if (Math.hypot(wall.x - attacker.x, wall.z - attacker.z) < range + wall.width * 0.4) {
        wall.hp -= damage;
      }
    }
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      if (!s || s.ownerId === attacker.id) continue;
      if (Math.hypot(s.x - attacker.x, s.z - attacker.z) <= range + s.radius) {
        this.damageSummon(s, attacker, damage, color, isHeavy);
      }
    }
    return hitsLanded;
  }
  spawnProjectile(owner, kind, dirX, dirZ, speed, radius, damage, knockback, life, pierce, reflectable, color, attackId = `proj_${this.nextAttackId++}`, unparryable = false, backOffset = 0, extra, originOverride) {
    const startOffset = owner.radius + radius + 0.15 - backOffset;
    const ox = originOverride ? originOverride.x + dirX * (radius + 0.35) : owner.x + dirX * startOffset;
    const oz = originOverride ? originOverride.z + dirZ * (radius + 0.35) : owner.z + dirZ * startOffset;
    const defaultDeflectable = !pierce && !unparryable && kind !== "car" && kind !== "giant_train" && kind !== "train_express" && kind !== "unknown_beam" && kind !== "cut_ground" && kind !== "cut_rock" && kind !== "comment_pierce";
    this.projectiles.push({
      id: `proj_${this.nextEntityId++}`,
      attackId,
      ownerId: owner.id,
      weaponId: owner.weaponId,
      kind,
      x: ox,
      y: 0.95,
      z: oz,
      spawnX: ox,
      spawnZ: oz,
      vx: dirX * speed,
      vz: dirZ * speed,
      radius,
      damage,
      knockback,
      life,
      maxLife: life,
      pierce,
      reflectable,
      unparryable,
      deflectable: extra?.deflectable ?? defaultDeflectable,
      color,
      hitIds: /* @__PURE__ */ new Set(),
      ...extra
    });
  }
  isFrontalHit(defender, sourceX, sourceZ) {
    const dx = sourceX - defender.x;
    const dz = sourceZ - defender.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) return true;
    const dot = dx / len * defender.facingX + dz / len * defender.facingZ;
    return dot > 0.1;
  }
  emitUmbrellaReleasedShockwave(defender) {
    if (!defender.imaginationReleased || defender.weaponId !== "umbrella") return;
    const shockId = `ushock_${this.nextAttackId++}`;
    this.emit("slash", {
      x: defender.x,
      z: defender.z,
      angle: 0,
      radius: 5,
      arc: Math.PI * 2,
      color: 3718648,
      weaponId: "umbrella",
      isHeavy: true
    });
    for (const other of this.fighters) {
      if (!other.alive || other.id === defender.id) continue;
      const dx = other.x - defender.x;
      const dz = other.z - defender.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 5 + other.radius) {
        const nx = dist > 0.01 ? dx / dist : defender.facingX;
        const nz = dist > 0.01 ? dz / dist : defender.facingZ;
        this.applyDamage(other, defender, 16, nx * 16, nz * 16, 3718648, true, {
          attackId: shockId,
          hitStopTier: "normal"
        });
      }
    }
  }
  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.timeFrozenTimer !== void 0 && p.timeFrozenTimer > 0) {
        p.timeFrozenTimer = Math.max(0, p.timeFrozenTimer - dt);
        if (p.timeFrozenTimer <= 0 && p.frozenVx !== void 0 && p.frozenVz !== void 0) {
          p.vx = p.frozenVx;
          p.vz = p.frozenVz;
          p.frozenVx = void 0;
          p.frozenVz = void 0;
        }
        continue;
      }
      if (p.perEnemyHitCooldown) {
        for (const key of Object.keys(p.perEnemyHitCooldown)) {
          p.perEnemyHitCooldown[key] -= dt;
          if (p.perEnemyHitCooldown[key] <= 0) delete p.perEnemyHitCooldown[key];
        }
      }
      p.life -= dt;
      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.curveAccel && Math.abs(p.curveAccel) > 1e-3) {
        const turn = p.curveAccel * dt;
        const c = Math.cos(turn);
        const s = Math.sin(turn);
        const nvx = p.vx * c - p.vz * s;
        const nvz = p.vx * s + p.vz * c;
        p.vx = nvx;
        p.vz = nvz;
      }
      if (p.kind === "bowling_ball" || p.kind === "bowling_curve" || p.kind === "bowling_giant") {
        const spd = Math.hypot(p.vx, p.vz);
        p.spinAngle = (p.spinAngle ?? 0) + spd / Math.max(0.3, p.radius) * dt;
      }
      if (p.homing) {
        const ownerTeam = this.fighters.find((ft) => ft.id === p.ownerId)?.team;
        let bestT = null;
        let bestD = 14;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === p.ownerId || ownerTeam !== void 0 && cand.team === ownerTeam || p.hitIds.has(cand.id)) continue;
          const d = Math.hypot(cand.x - p.x, cand.z - p.z);
          if (d < bestD && d > 0.1) {
            bestD = d;
            bestT = cand;
          }
        }
        if (bestT) {
          const spd = Math.hypot(p.vx, p.vz) || 20;
          const curA = Math.atan2(p.vz, p.vx);
          const desA = Math.atan2(bestT.z - p.z, bestT.x - p.x);
          let diff = desA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const maxTurn = 6.2 * dt;
          const newA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
          p.vx = Math.cos(newA) * spd;
          p.vz = Math.sin(newA) * spd;
        }
      }
      const prevX = p.x;
      const prevZ = p.z;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const isBowlingBall = p.kind === "bowling_ball" || p.kind === "bowling_curve" || p.kind === "bowling_giant";
      if (isBowlingBall && (p.bouncesLeft ?? 0) > 0) {
        for (const z of this.zones) {
          if (z.kind !== "bowler_my_lane" || z.ownerId !== p.ownerId) continue;
          const prevD = Math.hypot(prevX - z.x, prevZ - z.z);
          const curD = Math.hypot(p.x - z.x, p.z - z.z);
          if (prevD <= z.radius - 0.15 && curD >= z.radius - p.radius * 0.4) {
            const nx = (p.x - z.x) / (curD || 1);
            const nz = (p.z - z.z) / (curD || 1);
            const dot = p.vx * nx + p.vz * nz;
            if (dot > 0) {
              p.vx -= 2 * dot * nx;
              p.vz -= 2 * dot * nz;
              p.x = z.x + nx * (z.radius - p.radius * 0.55);
              p.z = z.z + nz * (z.radius - p.radius * 0.55);
              p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
              p.life = Math.max(p.life, 0.85);
              p.hitIds.clear();
              this.emit("reflect", { x: p.x, z: p.z, color: 16347926 });
              break;
            }
          }
        }
      }
      if (p.kind !== "giant_train" && (Math.abs(p.x) > ARENA_HALF_SIZE + 1 || Math.abs(p.z) > ARENA_HALF_SIZE + 1)) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.kind !== "giant_train" && p.kind !== "car" && p.kind !== "cut_rock" && !p.isBowlerUltBall) {
        if (!this.isPointInEditorCut(p.x, p.z) && this.pointHitsStaticObstacle(p.x, p.z, p.radius * 0.6)) {
          if (p.wallBounceable && (p.bouncesLeft ?? 0) > 0) {
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            const hitX = this.pointHitsStaticObstacle(p.x, prevZ, p.radius * 0.6);
            if (hitX) p.vx = -p.vx;
            else p.vz = -p.vz;
            p.x = prevX;
            p.z = prevZ;
            p.hitIds.clear();
            this.emit("reflect", { x: p.x, z: p.z, color: p.color });
          } else {
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }
      let destroyed = false;
      for (const wall of this.walls) {
        if (wall.ownerId === p.ownerId) continue;
        if (this.pointHitsWall(p.x, p.z, p.radius, wall)) {
          if (isBowlingBall && wall.isConstBlock && (p.bouncesLeft ?? 0) > 0) {
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            p.vx = -p.vx;
            p.vz = -p.vz;
            p.x = prevX;
            p.z = prevZ;
            p.hitIds.clear();
            this.emit("reflect", { x: p.x, z: p.z, color: 16347926 });
            break;
          }
          wall.hp -= p.damage;
          if (!p.pierce) {
            destroyed = true;
            break;
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const projOwner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
      for (let si = this.summons.length - 1; si >= 0; si--) {
        const s = this.summons[si];
        if (!s) continue;
        const sd = Math.hypot(s.x - p.x, s.z - p.z);
        if (sd <= s.radius + p.radius + 0.18) {
          if (isBowlingBall && s.kind === "bowling_pin" && s.ownerId === p.ownerId && projOwner) {
            this.triggerBowlerPinChain(projOwner, s, p);
            continue;
          } else if (p.kind === "prism_beam" && s.kind === "mirror_clone" && s.ownerId === p.ownerId && (p.bouncesLeft ?? 0) > 0 && !(p.reflectedCloneIds && p.reflectedCloneIds.has(s.id))) {
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            if (!p.reflectedCloneIds) p.reflectedCloneIds = /* @__PURE__ */ new Set();
            p.reflectedCloneIds.add(s.id);
            const spd = Math.hypot(p.vx, p.vz) || 28;
            let bestEnemy = null;
            let bestDist = 999;
            for (const cand of this.fighters) {
              if (!cand.alive || cand.id === p.ownerId) continue;
              const cd = Math.hypot(cand.x - s.x, cand.z - s.z);
              if (cd < bestDist) {
                bestDist = cd;
                bestEnemy = cand;
              }
            }
            if (bestEnemy) {
              const rdx = bestEnemy.x - s.x;
              const rdz = bestEnemy.z - s.z;
              const rlen = Math.hypot(rdx, rdz) || 1;
              p.vx = rdx / rlen * spd;
              p.vz = rdz / rlen * spd;
            } else {
              p.vx = -p.vx;
              p.vz = -p.vz;
            }
            p.x = s.x;
            p.z = s.z;
            p.life = Math.max(p.life, 0.72);
            p.hitIds.clear();
            this.emit("reflect", { x: s.x, z: s.z, color: 3718648 });
            break;
          } else if (s.ownerId !== p.ownerId && !p.hitIds.has(s.id)) {
            p.hitIds.add(s.id);
            const isHeavyProj = p.kind === "car" || p.kind === "giant_train" || p.kind === "train_express" || p.kind === "unknown_beam" || isBowlingBall;
            this.damageSummon(s, projOwner, p.damage, p.color, isHeavyProj);
            if (!p.pierce) {
              destroyed = true;
              break;
            }
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
      for (const f of this.fighters) {
        if (!f.alive || f.id === p.ownerId || p.hitIds.has(f.id)) continue;
        const dist = Math.hypot(f.x - p.x, f.z - p.z);
        if (dist <= f.radius + p.radius) {
          if (f.universalParryTimer > 0 && !p.unparryable && this.isFrontalHit(f, p.x, p.z)) {
            if (!f.universalParryTriggered) {
              f.universalParryTriggered = true;
              f.imagination = Math.min(f.maxImagination, f.imagination + UNIVERSAL_PARRY_REWARD);
            }
            const parryAtkId = `parry_${this.nextAttackId++}`;
            this.applyCharacterHitStop(f, "parry", parryAtkId);
            if (owner && owner.alive && Math.hypot(owner.x - f.x, owner.z - f.z) < 8) {
              this.applyCharacterHitStop(owner, "parry", parryAtkId);
            }
            if (p.reflectable) {
              const spd = Math.hypot(p.vx, p.vz) * 1.28;
              if (owner && owner.alive) {
                const rdx = owner.x - p.x;
                const rdz = owner.z - p.z;
                const rlen = Math.hypot(rdx, rdz) || 1;
                p.vx = rdx / rlen * spd;
                p.vz = rdz / rlen * spd;
              } else {
                p.vx = -p.vx * 1.28;
                p.vz = -p.vz * 1.28;
              }
              p.ownerId = f.id;
              p.attackId = parryAtkId;
              p.damage = Math.round(p.damage * 1.35);
              p.life = Math.max(p.life, 0.9);
              p.color = WEAPONS[f.weaponId].colorHex;
              p.hitIds.clear();
            } else {
              destroyed = true;
            }
            this.emit("parry_success", {
              fighterId: f.id,
              x: f.x,
              z: f.z,
              color: WEAPONS[f.weaponId].colorHex,
              isRanged: true
            });
            this.triggerShigurePassive(f);
            if (f.characterId === "editor") {
              this.awardEditorEngagement(f, 2, 0);
              if (f.isPlayer) {
                this.emitCustomBanter(f, "\u300C\u4ECA\u306E\u5207\u308A\u629C\u304D\u306B\u3057\u3088\u3046\u300D", "\u300C\u3044\u3044\u7D20\u6750\u64AE\u308C\u305F\u306A\u300D", "#a855f7", false);
              }
            }
            break;
          }
          if (f.parryTimer > 0 && p.reflectable) {
            p.ownerId = f.id;
            p.attackId = `refl_${this.nextAttackId++}`;
            p.vx = -p.vx * 1.25;
            p.vz = -p.vz * 1.25;
            p.damage = Math.round(p.damage * 1.4);
            p.life = Math.max(p.life, 0.8);
            p.color = 6333946;
            p.hitIds.clear();
            this.emit("reflect", { x: f.x, z: f.z, color: 6333946 });
            this.emitUmbrellaReleasedShockwave(f);
            this.triggerShigurePassive(f);
            break;
          }
          const vLen = Math.hypot(p.vx, p.vz) || 1;
          if (p.perEnemyHitCooldown && (p.perEnemyHitCooldown[f.id] ?? 0) > 0) {
            continue;
          }
          const isHeavy = p.kind === "car" || p.kind === "giant_train" || p.kind === "train_express" || p.kind === "unknown_beam" || p.kind === "cut_rock" || p.kind === "bowling_giant" || p.kind === "bowling_curve";
          const hitStopTier = p.kind === "giant_train" || p.isBowlerUltBall ? "ult" : isHeavy ? "heavy" : p.kind === "digital" || p.kind === "ink" || p.kind === "code_shot" || p.kind === "code_mini" || p.kind === "like_homing" || p.kind === "comment_pierce" ? "light" : "normal";
          let projDmg = p.damage;
          if (p.applyOptimalRange && p.spawnX !== void 0 && p.spawnZ !== void 0) {
            const travelDist = Math.hypot(f.x - p.spawnX, f.z - p.spawnZ);
            projDmg = Math.max(1, Math.round(projDmg * getOptimalRangeMultiplier(travelDist)));
          }
          if (owner && owner.characterId === "editor" && (p.kind === "like_homing" || p.kind === "comment_pierce")) {
            const prevHits = owner.editorUploadHitCounts[f.id] ?? 0;
            owner.editorUploadHitCounts[f.id] = prevHits + 1;
            if (prevHits >= 6) {
              projDmg = Math.max(2, Math.round(projDmg * 0.45));
            }
          }
          const landed = this.applyDamage(f, owner, projDmg, p.vx / vLen * p.knockback, p.vz / vLen * p.knockback, p.color, isHeavy, {
            attackId: p.attackId,
            hitStopTier,
            unparryable: p.unparryable,
            isMelee: false,
            noUltCharge: p.noUltCharge
          });
          if (landed) {
            if (p.perEnemyHitCooldown) {
              p.perEnemyHitCooldown[f.id] = 0.55;
            }
            if (p.pierceDmgDecay && p.pierceDmgDecay > 0 && p.pierceDmgDecay < 1) {
              p.damage = Math.max(4, Math.round(p.damage * p.pierceDmgDecay));
            }
            if (p.isBowlerTurkey && owner) {
              const splashId = `turkey_aoe_${this.nextAttackId++}`;
              this.emit("slash", {
                x: p.x,
                z: p.z,
                angle: 0,
                radius: 3.8,
                arc: Math.PI * 2,
                color: 16436245,
                weaponId: "bowling",
                isHeavy: true
              });
              for (const near of this.fighters) {
                if (!near.alive || near.id === owner.id || near.team === owner.team || near.id === f.id) continue;
                const nd = Math.hypot(near.x - p.x, near.z - p.z);
                if (nd <= 3.8 + near.radius) {
                  const nl = nd || 1;
                  this.applyDamage(near, owner, Math.round(projDmg * 0.6), (near.x - p.x) / nl * 12, (near.z - p.z) / nl * 12, 16436245, true, {
                    attackId: splashId,
                    hitStopTier: "normal"
                  });
                }
              }
            }
          }
          if (landed && p.slowDuration && p.slowDuration > 0) {
            f.slowTimer = Math.max(f.slowTimer, p.slowDuration);
            f.slowFactor = p.slowFactor ?? 0.7;
          }
          if (landed && owner && owner.characterId === "editor" && (p.kind === "cut_ground" || p.kind === "cut_rock")) {
            this.awardEditorEngagement(owner, 0, 2);
          }
          if (landed && p.kind === "cat_feint") {
            f.cattiaDecoyTimer = Math.max(f.cattiaDecoyTimer, 1.5);
          }
          if (landed && owner && owner.characterId === "programmer" && owner.imaginationReleased && !p.isSplitChild && (p.kind === "code_shot" || p.kind === "code_pierce") && this.projectiles.length < 48) {
            const baseAng = Math.atan2(p.vz, p.vx);
            const splitDmg = Math.max(3, Math.round(p.damage * 0.55));
            for (const off of [-0.55, 0.55]) {
              const sa = baseAng + off;
              const sdx = Math.cos(sa);
              const sdz = Math.sin(sa);
              this.spawnProjectile(
                owner,
                "code_mini",
                sdx,
                sdz,
                22,
                0.28,
                splitDmg,
                3,
                0.42,
                false,
                true,
                3718648,
                `${p.attackId}_sp`,
                false,
                0,
                { isSplitChild: true },
                { x: f.x, z: f.z }
              );
              const spawned = this.projectiles[this.projectiles.length - 1];
              if (spawned) spawned.hitIds.add(f.id);
            }
          }
          p.hitIds.add(f.id);
          if (!p.pierce || p.maxPierceHits !== void 0 && p.hitIds.size >= p.maxPierceHits) {
            destroyed = true;
            break;
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
      }
    }
  }
  updateSummons(dt) {
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      s.life -= dt;
      s.attackCooldown = Math.max(0, s.attackCooldown - dt);
      s.telegraphTimer = Math.max(0, s.telegraphTimer - dt);
      const owner = this.fighters.find((f) => f.id === s.ownerId) ?? null;
      if (s.life <= 0 || s.hp <= 0 || !owner || !owner.alive) {
        if (s.kind === "unknown_soul" && s.hp <= 0 && owner && owner.alive && owner.unknownSeparatedTimer > 0) {
          this.returnUnknownSoul(owner, "defeated");
          continue;
        }
        this.summons.splice(i, 1);
        continue;
      }
      if (s.timeFrozenTimer !== void 0 && s.timeFrozenTimer > 0) {
        s.timeFrozenTimer = Math.max(0, s.timeFrozenTimer - dt);
        continue;
      }
      if (s.kind === "bowling_pin") {
        continue;
      }
      if (s.kind === "anim_afterimage") {
        const left = s.replayCountLeft ?? 0;
        if (left <= 0) {
          this.summons.splice(i, 1);
          continue;
        }
        if (s.attackCooldown <= 0) {
          s.replayCountLeft = left - 1;
          s.attackCooldown = 0.55;
          const range = s.replayRange ?? 3.6;
          const dmg = s.replayDmg ?? 5;
          const ang = Math.atan2(s.facingZ, s.facingX);
          this.emit("slash", {
            x: s.x + s.facingX * (range * 0.45),
            z: s.z + s.facingZ * (range * 0.45),
            angle: ang,
            radius: range * 0.85,
            arc: 1.75,
            color: 16707722,
            weaponId: "flipbook",
            isHeavy: false
          });
          const replayId = `animloop_${s.id}_${left}`;
          for (const other of this.fighters) {
            if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
            const dx = other.x - s.x;
            const dz = other.z - s.z;
            const d = Math.hypot(dx, dz);
            if (d <= range + other.radius) {
              const dot = dx / (d || 1) * s.facingX + dz / (d || 1) * s.facingZ;
              if (Math.acos(Math.max(-1, Math.min(1, dot))) <= 0.92) {
                this.applyDamage(other, owner, dmg, s.facingX * 4.5, s.facingZ * 4.5, 16436245, false, {
                  attackId: replayId,
                  hitStopTier: "light",
                  isMelee: true,
                  noUltCharge: true
                });
              }
            }
          }
          if ((s.replayCountLeft ?? 0) <= 0) {
            s.life = Math.min(s.life, 0.28);
          }
        }
        continue;
      }
      if (s.kind === "const_turret") {
        let nearest2 = null;
        let bestDist2 = 13.5;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist2) {
            bestDist2 = d;
            nearest2 = f;
          }
        }
        if (nearest2) {
          const dx = nearest2.x - s.x;
          const dz = nearest2.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          if (s.attackCooldown <= 0) {
            const sandboxBoost = owner.resonanceKind === "sandbox_game" && owner.resonanceBuffTimer > 0 ? 0.82 : 1;
            s.attackCooldown = 1.4 * sandboxBoost;
            this.spawnProjectile(
              owner,
              "const_turret_shot",
              s.facingX,
              s.facingZ,
              21,
              0.75,
              11,
              4,
              0.38,
              false,
              true,
              16436245,
              `turret_${s.id}_${this.nextAttackId++}`,
              false,
              0,
              { noUltCharge: true },
              { x: s.x, z: s.z }
            );
          }
        }
        continue;
      }
      if (s.kind === "unknown_soul") {
        let nearest2 = null;
        let bestDist2 = 999;
        for (const f of this.fighters) {
          if (!f.alive || f.id === s.ownerId) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist2) {
            bestDist2 = d;
            nearest2 = f;
          }
        }
        if (nearest2) {
          const dx = nearest2.x - s.x;
          const dz = nearest2.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          if (bestDist2 > 1.7) {
            const spd = 12.2;
            s.vx = dx / len * spd;
            s.vz = dz / len * spd;
            s.x = this.clampArena(s.x + s.vx * dt);
            s.z = this.clampArena(s.z + s.vz * dt);
          } else {
            s.vx *= 0.85;
            s.vz *= 0.85;
          }
          if (bestDist2 <= 2.3 && s.attackCooldown <= 0) {
            s.attackCooldown = 0.72;
            this.emit("slash", {
              x: s.x,
              z: s.z,
              angle: Math.atan2(dz, dx),
              radius: 2.3,
              arc: 1.8,
              color: 14427686,
              weaponId: "enigma",
              isHeavy: false
            });
            this.applyDamage(nearest2, owner, 14, dx / len * 9, dz / len * 9, 14427686, false, {
              attackId: `usoul_${s.id}_${Math.floor(this.elapsed * 4)}`,
              hitStopTier: "light",
              isMelee: true,
              noUltCharge: true
            });
          }
        }
        continue;
      }
      if (s.kind === "mirror_clone") {
        if (s.isUltClone) {
          let nearest2 = null;
          let bestDist2 = 999;
          for (const f of this.fighters) {
            if (!f.alive || f.id === s.ownerId) continue;
            const d = Math.hypot(f.x - s.x, f.z - s.z);
            if (d < bestDist2) {
              bestDist2 = d;
              nearest2 = f;
            }
          }
          if (nearest2) {
            const dx = nearest2.x - s.x;
            const dz = nearest2.z - s.z;
            const len = Math.hypot(dx, dz) || 1;
            s.facingX = dx / len;
            s.facingZ = dz / len;
            if (bestDist2 > 8.5) {
              s.vx = dx / len * 5.2;
              s.vz = dz / len * 5.2;
            } else {
              s.vx = -dz / len * 2.8;
              s.vz = dx / len * 2.8;
            }
            const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
            s.x = nextPt.x;
            s.z = nextPt.z;
            if (s.attackCooldown <= 0 && s.telegraphTimer <= 0 && bestDist2 < 16) {
              s.telegraphTimer = 0.35;
              s.attackCooldown = 1.45;
              if (!s.mimicQueue) s.mimicQueue = [];
              const ultCloneDmg = Math.max(3, Math.round(WEAPONS.handmirror.combat.normalDamage * 0.3));
              s.mimicQueue.push({ delay: 0.35, dirX: dx / len, dirZ: dz / len, damage: ultCloneDmg });
            }
          }
        } else {
          s.vx = owner.vx * 0.85;
          s.vz = owner.vz * 0.85;
          const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
          s.x = nextPt.x;
          s.z = nextPt.z;
          s.facingX = owner.facingX;
          s.facingZ = owner.facingZ;
        }
        if (s.mimicQueue && s.mimicQueue.length > 0) {
          for (let q = s.mimicQueue.length - 1; q >= 0; q--) {
            s.mimicQueue[q].delay -= dt;
            if (s.mimicQueue[q].delay <= 0) {
              const shot = s.mimicQueue.splice(q, 1)[0];
              const bounces = owner.imaginationReleased ? 1 : 0;
              this.spawnProjectile(
                owner,
                "prism_beam",
                shot.dirX,
                shot.dirZ,
                26 * RANGED_NORMAL_SPEED_MULT,
                0.32,
                shot.damage,
                4,
                0.78 * RANGED_NORMAL_RANGE_MULT,
                false,
                true,
                3718648,
                `mclone_${s.id}_${Math.floor(this.elapsed * 10)}`,
                false,
                0,
                { bouncesLeft: bounces, reflectedCloneIds: /* @__PURE__ */ new Set([s.id]), isMimic: true, noUltCharge: true, deflectable: true, applyOptimalRange: true },
                { x: s.x, z: s.z }
              );
            }
          }
        }
        continue;
      }
      if (s.kind === "prog_cpu") {
        let nearest2 = null;
        let bestDist2 = 15;
        for (const f of this.fighters) {
          if (!f.alive || f.id === s.ownerId || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist2) {
            bestDist2 = d;
            nearest2 = f;
          }
        }
        if (nearest2) {
          const dx = nearest2.x - s.x;
          const dz = nearest2.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          const spd = s.isGoldenCpu ? 8.2 : 6.4;
          if (bestDist2 > 6.5) {
            s.vx = dx / len * spd;
            s.vz = dz / len * spd;
          } else {
            s.vx = -dz / len * (spd * 0.55);
            s.vz = dx / len * (spd * 0.55);
          }
          const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
          s.x = nextPt.x;
          s.z = nextPt.z;
          if (s.attackCooldown <= 0 && this.projectiles.length < 48) {
            s.attackCooldown = s.isGoldenCpu ? 0.85 : 1.25;
            this.spawnProjectile(
              owner,
              "code_mini",
              dx / len,
              dz / len,
              21,
              0.3,
              s.isGoldenCpu ? 10 : 7,
              4,
              0.7,
              false,
              true,
              s.isGoldenCpu ? 16498468 : 10741301,
              `pcpu_${s.id}_${Math.floor(this.elapsed * 4)}`,
              false,
              0,
              { isSplitChild: true, noUltCharge: true },
              { x: s.x, z: s.z }
            );
          }
        }
        continue;
      }
      if (s.kind === "cattia_giant_cat") {
        if (!owner || !owner.alive || s.hp <= 0) {
          this.summons.splice(i, 1);
          continue;
        }
        if (s.dashCooldowns) {
          for (const k of Object.keys(s.dashCooldowns)) {
            s.dashCooldowns[k] = Math.max(0, s.dashCooldowns[k] - dt);
          }
        } else {
          s.dashCooldowns = {};
        }
        if ((s.dashActiveTimer ?? 0) > 0) {
          s.dashActiveTimer = Math.max(0, (s.dashActiveTimer ?? 0) - dt);
          const dashSpd = 24;
          const dx = s.dashDirX ?? s.facingX;
          const dz = s.dashDirZ ?? s.facingZ;
          const nx = this.clampArena(s.x + dx * dashSpd * dt);
          const nz = this.clampArena(s.z + dz * dashSpd * dt);
          const resolved = this.resolveStaticObstacles(nx, nz, s.radius);
          const blocked = Math.hypot(resolved.x - nx, resolved.z - nz) > 0.08;
          s.x = resolved.x;
          s.z = resolved.z;
          if (blocked) {
            s.dashActiveTimer = 0;
          }
          for (const target of this.fighters) {
            if (!target.alive || target.id === owner.id || target.team === owner.team) continue;
            if ((s.dashCooldowns[target.id] ?? 0) > 0) continue;
            if (Math.hypot(target.x - s.x, target.z - s.z) <= s.radius + target.radius + 0.55) {
              s.dashCooldowns[target.id] = 1.1;
              this.applyDamage(target, owner, 22, dx * 10.5, dz * 10.5, 9684477, true, {
                attackId: `gcat_${s.id}_${s.dashesLeft ?? 0}_${target.id}`,
                hitStopTier: "normal",
                isMelee: true,
                noUltCharge: true
              });
            }
          }
          continue;
        }
        if (s.telegraphTimer > 0) {
          s.telegraphTimer = Math.max(0, s.telegraphTimer - dt);
          if (s.telegraphTimer <= 0) {
            s.dashActiveTimer = 0.3;
            s.dashesLeft = Math.max(0, (s.dashesLeft ?? 1) - 1);
            s.attackCooldown = 0.85;
            this.emit("slash", {
              x: s.x,
              z: s.z,
              angle: Math.atan2(s.dashDirZ ?? s.facingZ, s.dashDirX ?? s.facingX),
              radius: 3.4,
              arc: 1.8,
              color: 16708551,
              weaponId: "catheadband",
              isHeavy: true
            });
            this.emit("cattia_sfx", { kind: "scratch", step: 2, isPlayer: owner.isPlayer });
          }
          continue;
        }
        s.attackCooldown = Math.max(0, s.attackCooldown - dt);
        let bestTarget = null;
        let bestDist2 = 11.5;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === owner.id || cand.team === owner.team) continue;
          if ((s.dashCooldowns[cand.id] ?? 0) > 0) continue;
          const d = Math.hypot(cand.x - s.x, cand.z - s.z);
          if (d < bestDist2) {
            bestDist2 = d;
            bestTarget = cand;
          }
        }
        if (bestTarget && s.attackCooldown <= 0 && (s.dashesLeft ?? 0) > 0) {
          const dx = bestTarget.x - s.x;
          const dz = bestTarget.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          s.dashDirX = s.facingX;
          s.dashDirZ = s.facingZ;
          s.dashTargetId = bestTarget.id;
          s.telegraphTimer = 0.36;
        } else {
          const ang = this.elapsed * 1.4;
          const desiredX = this.clampArena(owner.x + Math.cos(ang) * 2.5);
          const desiredZ = this.clampArena(owner.z + Math.sin(ang) * 2.5);
          const ox = desiredX - s.x;
          const oz = desiredZ - s.z;
          const oLen = Math.hypot(ox, oz) || 1;
          const step = Math.min(oLen, 9.5 * dt);
          const res = this.resolveStaticObstacles(s.x + ox / oLen * step, s.z + oz / oLen * step, s.radius);
          s.x = res.x;
          s.z = res.z;
          if (oLen > 0.2) {
            s.facingX = ox / oLen;
            s.facingZ = oz / oLen;
          }
        }
        continue;
      }
      let nearest = null;
      let bestDist = 999;
      for (const f of this.fighters) {
        if (!f.alive || f.id === s.ownerId) continue;
        const d = Math.hypot(f.x - s.x, f.z - s.z);
        if (d < bestDist) {
          bestDist = d;
          nearest = f;
        }
      }
      if (nearest) {
        const dx = nearest.x - s.x;
        const dz = nearest.z - s.z;
        const len = Math.hypot(dx, dz) || 1;
        const speed = 10.5;
        s.vx = dx / len * speed;
        s.vz = dz / len * speed;
        s.facingX = dx / len;
        s.facingZ = dz / len;
        s.x = this.clampArena(s.x + s.vx * dt);
        s.z = this.clampArena(s.z + s.vz * dt);
        if (bestDist <= s.radius + nearest.radius + 0.35) {
          this.applyDamage(nearest, owner, 24, dx / len * 11, dz / len * 11, s.color, true, {
            attackId: `sum_${s.id}`,
            hitStopTier: "normal",
            isMelee: false,
            noUltCharge: true
          });
          this.summons.splice(i, 1);
        }
      }
    }
  }
  updateWalls(dt) {
    for (let i = this.walls.length - 1; i >= 0; i--) {
      const w = this.walls[i];
      w.life -= dt;
      if (w.life <= 0 || w.hp <= 0) {
        this.walls.splice(i, 1);
        continue;
      }
      if (w.isMovingPlatform && w.moveBaseX !== void 0 && w.moveBaseZ !== void 0) {
        const srcZone = w.sourceZoneId ? this.zones.find((z) => z.id === w.sourceZoneId) : null;
        const speedMult = srcZone?.resonanceActive ? srcZone.resGimmickSpeedMult ?? 1 : 1;
        w.movePhase = (w.movePhase ?? 0) + dt * 1.9 * speedMult;
        const offset = Math.sin(w.movePhase) * (w.moveRange ?? 3.6);
        w.x = this.clampArena(w.moveBaseX + (w.moveAxisX ?? 1) * offset);
        w.z = this.clampArena(w.moveBaseZ + (w.moveAxisZ ?? 0) * offset);
      }
    }
  }
  updateItemBoxes(dt) {
    for (let i = this.itemBoxes.length - 1; i >= 0; i--) {
      const b = this.itemBoxes[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.itemBoxes.splice(i, 1);
        continue;
      }
      for (const f of this.fighters) {
        if (!f.alive) continue;
        if (Math.hypot(f.x - b.x, f.z - b.z) <= f.radius + b.radius) {
          if (b.effect === "bomb" && f.id !== b.ownerId) {
            const owner = this.fighters.find((o) => o.id === b.ownerId) ?? null;
            this.applyDamage(f, owner, 26, (f.x - b.x) * 8, (f.z - b.z) * 8, 16347926, true, {
              attackId: `bomb_${b.id}`,
              hitStopTier: "heavy",
              isMelee: false
            });
          } else if (b.effect === "heal") {
            f.hp = Math.min(f.maxHp, f.hp + 30);
            f.imagination = Math.min(f.maxImagination, f.imagination + 25);
          } else {
            f.speedBuffTimer = Math.max(f.speedBuffTimer, 4.5);
            f.imagination = Math.min(f.maxImagination, f.imagination + 20);
          }
          this.emit("pickup", { x: b.x, z: b.z, effect: b.effect });
          this.itemBoxes.splice(i, 1);
          break;
        }
      }
    }
  }
  updateJumpPads(dt) {
    for (let i = this.jumpPads.length - 1; i >= 0; i--) {
      const p = this.jumpPads[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.jumpPads.splice(i, 1);
        continue;
      }
      const srcZone = p.sourceZoneId ? this.zones.find((z) => z.id === p.sourceZoneId) : null;
      const speedMult = srcZone?.resonanceActive ? srcZone.resGimmickSpeedMult ?? 1 : 1;
      const launchMult = speedMult > 1 ? 1.25 : speedMult < 1 ? 0.82 : 1;
      for (const f of this.fighters) {
        if (!f.alive || f.y > 0.5) continue;
        if (Math.hypot(f.x - p.x, f.z - p.z) <= p.radius) {
          f.vy = 13.5 * launchMult;
          f.vx += f.facingX * 10 * launchMult;
          f.vz += f.facingZ * 10 * launchMult;
          f.speedBuffTimer = Math.max(f.speedBuffTimer, 1.5);
        }
      }
    }
  }
  updateTracks(dt) {
    for (let i = this.tracks.length - 1; i >= 0; i--) {
      this.tracks[i].life -= dt;
      if (this.tracks[i].life <= 0) this.tracks.splice(i, 1);
    }
  }
  updateZones(dt) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      if (z.life <= 0) {
        if (z.kind === "editor_cut_zone") {
          this.zones.splice(i, 1);
          this.pushFightersOutOfRestoredCut(z);
          continue;
        }
        if (z.kind === "bowler_ult_lane") {
          const laneOwner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
          if (laneOwner && laneOwner.alive) {
            const isFinal = z.phase === 1;
            const startX = this.clampArena(z.x - z.dirX * 3);
            const startZ = this.clampArena(z.z - z.dirZ * 3);
            const proj = {
              id: `proj_${this.nextEntityId++}`,
              attackId: `bult_${this.nextAttackId++}`,
              ownerId: laneOwner.id,
              weaponId: "bowling",
              kind: "bowling_giant",
              x: startX,
              y: 1,
              z: startZ,
              vx: z.dirX * (isFinal ? 24 : 21),
              vz: z.dirZ * (isFinal ? 24 : 21),
              radius: isFinal ? 1.5 : 1.25,
              damage: isFinal ? 36 : 26,
              knockback: isFinal ? 16 : 12.5,
              life: 1.35,
              maxLife: 1.35,
              pierce: true,
              reflectable: false,
              unparryable: false,
              color: isFinal ? 16436245 : 15680580,
              hitIds: /* @__PURE__ */ new Set(),
              noUltCharge: true,
              isBowlerUltBall: true,
              spinAngle: 0
            };
            this.projectiles.push(proj);
            this.emit("time_strike_sfx", { kind: "bowling_roll", isPlayer: laneOwner.isPlayer });
          }
          this.zones.splice(i, 1);
          continue;
        }
        this.zones.splice(i, 1);
        continue;
      }
      const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
      if (z.kind === "bowler_my_lane") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === "bowler_ult_lane") {
        continue;
      } else if (z.kind === "chronos_time_dominion") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        z.phase += dt;
        continue;
      } else if (z.kind === "chronos_midnight_bell") {
        z.phase += dt;
        continue;
      } else if (z.kind === "chronos_time_stop") {
        if (z.telegraphTimer !== void 0 && z.telegraphTimer > 0) {
          z.telegraphTimer = Math.max(0, z.telegraphTimer - dt);
        } else if (!z.timeStopTriggered) {
          z.timeStopTriggered = true;
          const ownerTeam = owner?.team;
          for (const target of this.fighters) {
            if (!target.alive || target.id === z.ownerId || ownerTeam !== void 0 && target.team === ownerTeam) continue;
            if (target.chronosTimeStopImmunity > 0) continue;
            if (Math.hypot(target.x - z.x, target.z - z.z) <= z.radius + target.radius) {
              target.chronosTimeStopTimer = Math.max(target.chronosTimeStopTimer, 2);
              target.vx = 0;
              target.vz = 0;
            }
          }
          for (const proj of this.projectiles) {
            if (proj.ownerId === z.ownerId || proj.unparryable || proj.kind === "giant_train") continue;
            const pOwner = this.fighters.find((ft) => ft.id === proj.ownerId);
            if (pOwner && ownerTeam !== void 0 && pOwner.team === ownerTeam) continue;
            if (Math.hypot(proj.x - z.x, proj.z - z.z) <= z.radius + proj.radius) {
              if (!proj.timeFrozenTimer || proj.timeFrozenTimer <= 0) {
                proj.frozenVx = proj.vx;
                proj.frozenVz = proj.vz;
                proj.vx = 0;
                proj.vz = 0;
              }
              proj.timeFrozenTimer = Math.max(proj.timeFrozenTimer ?? 0, 2);
            }
          }
          for (const s of this.summons) {
            if (s.ownerId === z.ownerId) continue;
            const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
            if (sOwner && ownerTeam !== void 0 && sOwner.team === ownerTeam) continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              s.timeFrozenTimer = Math.max(s.timeFrozenTimer ?? 0, 2);
            }
          }
          this.emit("time_strike_sfx", { kind: "time_stop", isPlayer: Boolean(owner?.isPlayer) });
        }
        continue;
      } else if (z.kind === "chronos_clock_break") {
        z.hourAngle = (z.hourAngle ?? 0) + 0.65 * dt;
        z.minuteAngle = (z.minuteAngle ?? 0) + 1.45 * dt;
        z.secondAngle = (z.secondAngle ?? 0) + 2.85 * dt;
        if (!z.handHitCooldowns) z.handHitCooldowns = {};
        for (const k of Object.keys(z.handHitCooldowns)) {
          z.handHitCooldowns[k] -= dt;
          if (z.handHitCooldowns[k] <= 0) delete z.handHitCooldowns[k];
        }
        if (owner) {
          const hands = [
            { key: "H", angle: z.hourAngle, len: 4.5, halfWidth: 0.95, dmg: 26, kb: 10.5, cd: 1.1, heavy: true },
            { key: "M", angle: z.minuteAngle, len: 5.5, halfWidth: 0.65, dmg: 16, kb: 13.5, cd: 0.75, heavy: false },
            { key: "S", angle: z.secondAngle, len: 6, halfWidth: 0.42, dmg: 8, kb: 3.5, cd: 0.45, heavy: false }
          ];
          for (const target of this.fighters) {
            if (!target.alive || target.id === owner.id || target.team === owner.team) continue;
            const relX = target.x - z.x;
            const relZ = target.z - z.z;
            if (Math.hypot(relX, relZ) > z.radius + target.radius) continue;
            for (const h of hands) {
              const cdKey = `${target.id}:${h.key}`;
              if ((z.handHitCooldowns[cdKey] ?? 0) > 0) continue;
              const hx = Math.cos(h.angle);
              const hz = Math.sin(h.angle);
              const projDist = relX * hx + relZ * hz;
              if (projDist < 0 || projDist > h.len + target.radius) continue;
              const perpDist = Math.abs(-hz * relX + hx * relZ);
              if (perpDist <= h.halfWidth + target.radius) {
                z.handHitCooldowns[cdKey] = h.cd;
                const tanX = -hz;
                const tanZ = hx;
                this.applyDamage(target, owner, h.dmg, tanX * h.kb, tanZ * h.kb, h.key === "S" ? 2278750 : 15381256, h.heavy, {
                  attackId: `cbreak_${z.id}_${h.key}_${Math.floor(this.elapsed * 5)}`,
                  hitStopTier: h.heavy ? "normal" : "light",
                  noUltCharge: true
                });
              }
            }
          }
        }
        continue;
      }
      if (z.kind === "editor_studio") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === "editor_dropped_glasses") {
        if (!owner || !owner.alive || owner.editorGlassesLostTimer <= 0) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.editorGlassesLostTimer;
        continue;
      } else if (z.kind === "editor_cut_zone") {
        continue;
      }
      if (z.kind === "dream_leak") {
        if (!owner || !owner.alive || !owner.imaginationReleased || owner.unknownSeparatedTimer > 0) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === "desktop_world") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === "click_strike") {
        if (z.life <= dt * 1.1) {
          const dmg = Math.max(8, Math.round(z.tickTimer));
          const strikeId = `cstrike_${z.id}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: z.color,
            weaponId: "mouse",
            isHeavy: z.phase > 0
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= z.radius + f.radius) {
              const len = dist || 1;
              let finalStrikeDmg = dmg;
              if (z.applyOptimalRange && z.originX !== void 0 && z.originZ !== void 0) {
                const castDist = Math.hypot(f.x - z.originX, f.z - z.originZ);
                finalStrikeDmg = Math.max(2, Math.round(dmg * getOptimalRangeMultiplier(castDist)));
              }
              this.applyDamage(f, owner, finalStrikeDmg, dx / len * 6.5, dz / len * 6.5, z.color, z.phase > 0, {
                attackId: strikeId,
                hitStopTier: z.phase > 0 ? "normal" : "light"
              });
            }
          }
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId) continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, dmg, z.color, z.phase > 0);
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === "click_select") {
        if (z.life <= dt * 1.1) {
          const hw = (z.width ?? 9) * 0.5;
          const hd = (z.depth ?? 7) * 0.5;
          const angle = Math.atan2(z.dirX, z.dirZ);
          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);
          const selected = [];
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            const rx = f.x - z.x;
            const rz = f.z - z.z;
            const lx = rx * cos - rz * sin;
            const lz = rx * sin + rz * cos;
            if (Math.abs(lx) <= hw + f.radius && Math.abs(lz) <= hd + f.radius) {
              selected.push(f);
            }
          }
          const selAtkId = `csel_${z.id}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: Math.atan2(z.dirZ, z.dirX),
            radius: 5.5,
            arc: Math.PI * 2,
            color: 10741301,
            weaponId: "mouse",
            isHeavy: true
          });
          for (const target of selected.slice(0, 3)) {
            const immune = target.invulnTimer > 0 || target.rideTimer > 0 || target.nullWingTimer > 0 || target.positionControlImmunityTimer > 0;
            if (!immune) {
              target.positionControlImmunityTimer = 2.5;
              const dest = this.findSafePoint(
                target.x + z.dirX * 4.5,
                target.z + z.dirZ * 4.5,
                target.radius
              );
              target.x = dest.x;
              target.z = dest.z;
            }
            this.applyDamage(target, owner, 22, z.dirX * 10, z.dirZ * 10, 2282478, true, {
              attackId: selAtkId,
              hitStopTier: "ult",
              unparryable: true
            });
          }
          this.zones.splice(i, 1);
        }
        continue;
      }
      if (z.kind === "rain_storm") {
        z.tickTimer -= dt;
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.4);
          }
        }
        if (z.tickTimer <= 0) {
          z.tickTimer = 0.55;
          const tickAtkId = `rain_${z.id}_${Math.floor(this.elapsed * 2)}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
              this.applyDamage(f, owner, 9, 0, 0, 6333946, false, {
                attackId: tickAtkId,
                hitStopTier: "light",
                unparryable: true
              });
            }
          }
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId || s.kind !== "unknown_soul") continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, 9, 6333946, false);
            }
          }
        }
      } else if (z.kind === "stop_field") {
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.45);
            if (owner) this.triggerSignalPassive(owner);
          }
        }
      } else if (z.kind === "paint_puddle") {
        z.tickTimer -= dt;
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.45);
          }
        }
        if (z.tickTimer <= 0) {
          z.tickTimer = 0.65;
          const tickAtkId = `paint_${z.id}_${Math.floor(this.elapsed * 2)}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
              this.applyDamage(f, owner, 6, 0, 0, z.color, false, {
                attackId: tickAtkId,
                hitStopTier: "light",
                unparryable: true
              });
            }
          }
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId || s.kind !== "unknown_soul") continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, 6, z.color, false);
            }
          }
        }
      } else if (z.kind === "intersection") {
        z.tickTimer -= dt;
        if (z.tickTimer <= 0 && z.phase < 2 && owner) {
          z.phase++;
          z.tickTimer = 1.4;
          const waveAtkId = `inter_${z.id}_${z.phase}`;
          const dirs = [
            { x: 1, z: 0 },
            { x: -1, z: 0 },
            { x: 0, z: 1 },
            { x: 0, z: -1 }
          ];
          for (const d of dirs) {
            this.projectiles.push({
              id: `proj_${this.nextEntityId++}`,
              attackId: waveAtkId,
              ownerId: owner.id,
              weaponId: "stopsign",
              kind: "car",
              x: z.x - d.x * 13,
              y: 0.9,
              z: z.z - d.z * 13,
              vx: d.x * 28,
              vz: d.z * 28,
              radius: 1.25,
              damage: 26,
              knockback: 16,
              life: 1.15,
              maxLife: 1.15,
              pierce: true,
              reflectable: false,
              unparryable: true,
              color: 16007006,
              hitIds: /* @__PURE__ */ new Set()
            });
          }
        }
      } else if (z.kind === "bug_space") {
        if (owner && owner.alive && owner.imaginationReleased) {
          let nearest = null;
          let bestD = 18;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || f.team === owner.team) continue;
            const d = Math.hypot(f.x - z.x, f.z - z.z);
            if (d < bestD) {
              bestD = d;
              nearest = f;
            }
          }
          if (nearest && bestD > 0.6) {
            const dx = (nearest.x - z.x) / bestD;
            const dz = (nearest.z - z.z) / bestD;
            z.x = this.clampArena(z.x + dx * 2.6 * dt);
            z.z = this.clampArena(z.z + dz * 2.6 * dt);
          }
        }
        z.tickTimer -= dt;
        if (z.tickTimer <= 0) {
          z.tickTimer = 1.5;
          const bugType = z.phase % 5;
          z.phase = (z.phase + 1) % 5;
          const isChaos = z.chaosMode === "CHAOS";
          const isQuality = z.chaosMode === "QUALITY";
          const hitboxMult = isChaos ? 1.22 : isQuality ? 1.1 : 1.15;
          const slowFac = isChaos ? 0.6 : isQuality ? 0.8 : 0.7;
          const tickDmg = isChaos ? 8 : isQuality ? 4 : 6;
          const bugAtkId = `bug_${z.id}_${Math.floor(this.elapsed * 2)}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius * 0.5) {
              if (bugType === 0) {
                f.bugHitboxTimer = Math.max(f.bugHitboxTimer, 2.5);
                f.bugHitboxMult = Math.max(f.bugHitboxMult, hitboxMult);
              } else if (bugType === 1) {
                f.slowTimer = Math.max(f.slowTimer, 2);
                f.slowFactor = Math.min(f.slowFactor, slowFac);
              } else if (bugType === 2) {
                const ang = Math.random() * Math.PI * 2;
                const shiftDist = isChaos ? 2.2 : isQuality ? 1.3 : 1.8;
                const safe = this.findSafePoint(f.x + Math.cos(ang) * shiftDist, f.z + Math.sin(ang) * shiftDist, f.radius);
                f.x = safe.x;
                f.z = safe.z;
              } else if (bugType === 3) {
                f.bugGhostTimer = Math.max(f.bugGhostTimer, 2.2);
              } else {
                if (f.y <= 0.1) {
                  f.vy = isChaos ? 9.6 : isQuality ? 7.2 : 8.5;
                }
              }
              this.applyDamage(f, owner, tickDmg, 0, 0, z.color, false, {
                attackId: bugAtkId,
                hitStopTier: "light",
                unparryable: true
              });
            }
          }
        }
      } else if (z.kind === "prog_game_world") {
        if (z.life <= dt * 1.1) {
          this.cleanupProgGameWorld(z.id, owner, true);
          this.zones.splice(i, 1);
          continue;
        }
        if (owner && owner.alive) {
          if (!z.resonanceActive) {
            const allyEditor = this.fighters.find(
              (ed) => ed.alive && ed.id !== owner.id && ed.team === owner.team && ed.characterId === "editor" && Math.hypot(ed.x - z.x, ed.z - z.z) <= z.radius
            );
            if (allyEditor && (this.sandboxInfinite || owner.resonanceGauge >= 60 && allyEditor.resonanceGauge >= 60)) {
              if (!this.sandboxInfinite) {
                owner.resonanceGauge = Math.max(0, owner.resonanceGauge - 60);
                allyEditor.resonanceGauge = Math.max(0, allyEditor.resonanceGauge - 60);
              }
              z.resonanceActive = true;
              z.resonanceEditorId = allyEditor.id;
              z.resLikes = 0;
              z.resComments = 0;
              z.resGimmickSpeedMult = 1.75;
              z.resEditTimer = 3.2;
              z.color = 12616956;
              const involved = owner.isPlayer || allyEditor.isPlayer;
              this.emit("lets_play_resonance", {
                phase: "start",
                progName: owner.name,
                editorName: allyEditor.name,
                speedMult: 1.75,
                isPlayerInvolved: involved
              });
              if (involved) {
                this.emitCustomBanter(
                  owner,
                  "\u300C\u65B0\u4F5C\u30B2\u30FC\u30E0\u5B9F\u6CC1\u3057\u3066\u304F\u308C\uFF01\u300D \uFF0F EDITOR\u300C\u4E86\u89E3\uFF01 \u30D0\u30B0\u96C6\u3067\u6295\u7A3F\u3059\u308B\u306D\uFF01\u300D",
                  "\u300C\u666E\u901A\u306B\u5B9F\u6CC1\u3057\u3066\u304F\u308C\uFF01\uFF01\u300D",
                  "#c084fc",
                  true
                );
              }
            }
          } else {
            z.resEditTimer = (z.resEditTimer ?? 3.2) - dt;
            if (z.resEditTimer <= 0) {
              z.resEditTimer = 3.2;
              const nextSpd = (z.resGimmickSpeedMult ?? 1.75) > 1 ? 0.55 : 1.75;
              z.resGimmickSpeedMult = nextSpd;
              const ed = this.fighters.find((ft) => ft.id === z.resonanceEditorId);
              this.emit("lets_play_resonance", {
                phase: "edit",
                progName: owner.name,
                editorName: ed?.name ?? "EDITOR",
                speedMult: nextSpd,
                isPlayerInvolved: Boolean(owner.isPlayer || ed?.isPlayer)
              });
            }
          }
        }
        z.tickTimer -= dt;
        if (z.tickTimer <= 0 && owner && owner.alive) {
          z.tickTimer = 2.2;
          const step = z.phase % 6;
          z.phase++;
          const ang = Math.random() * Math.PI * 2;
          const dist = 2.5 + Math.random() * (z.radius - 4);
          const pt = this.findSafePoint(z.x + Math.cos(ang) * dist, z.z + Math.sin(ang) * dist, 1);
          const remLife = Math.max(1, z.life);
          if (step === 0) {
            const boxes = this.itemBoxes.filter((b) => b.sourceZoneId === z.id);
            if (boxes.length < 3) {
              const roll = Math.random();
              this.itemBoxes.push({
                id: `box_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                radius: 1,
                effect: roll < 0.4 ? "heal" : roll < 0.75 ? "speed" : "bomb",
                life: remLife,
                maxLife: remLife,
                sourceZoneId: z.id
              });
            }
          } else if (step === 1) {
            const pads = this.jumpPads.filter((p) => p.sourceZoneId === z.id);
            if (pads.length < 2) {
              this.jumpPads.push({
                id: `pad_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                radius: 1.45,
                life: remLife,
                maxLife: remLife,
                sourceZoneId: z.id
              });
            }
          } else if (step === 2) {
            const cpus = this.summons.filter((s) => s.sourceZoneId === z.id && s.kind === "prog_cpu");
            if (cpus.length < 2) {
              const golden = Boolean(z.enhancedV2 || owner.imaginationReleased);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: "prog_cpu",
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: 0,
                facingZ: 1,
                radius: 0.65,
                hp: golden ? 65 : 42,
                maxHp: golden ? 65 : 42,
                life: remLife,
                maxLife: remLife,
                color: golden ? 16498468 : 10741301,
                attackCooldown: 0.5,
                telegraphTimer: 0,
                sourceZoneId: z.id,
                isGoldenCpu: golden
              });
            }
          } else if (step === 3) {
            const plats = this.walls.filter((w) => w.sourceZoneId === z.id && w.isMovingPlatform);
            if (plats.length < 2) {
              const axisAng = Math.random() * Math.PI;
              this.walls.push({
                id: `wall_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                angle: axisAng,
                width: 3.4,
                depth: 0.9,
                hp: 80,
                maxHp: 80,
                life: remLife,
                maxLife: remLife,
                color: 3718648,
                isMovingPlatform: true,
                moveBaseX: pt.x,
                moveBaseZ: pt.z,
                moveAxisX: Math.cos(axisAng),
                moveAxisZ: Math.sin(axisAng),
                moveRange: 3.2,
                movePhase: Math.random() * Math.PI * 2,
                sourceZoneId: z.id
              });
            }
          } else if (step === 4) {
            const falls = this.zones.filter((fz) => fz.sourceZoneId === z.id && fz.kind === "prog_fall_telegraph");
            if (falls.length < 2) {
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: "prog_fall_telegraph",
                x: pt.x,
                z: pt.z,
                dirX: 0,
                dirZ: 1,
                radius: 2.8,
                life: 1.1,
                maxLife: 1.1,
                tickTimer: 0,
                phase: 0,
                color: 16347926,
                sourceZoneId: z.id
              });
            }
          } else {
            const aoes = this.zones.filter((az) => az.sourceZoneId === z.id && az.kind === "prog_minigame_aoe");
            if (aoes.length < 2) {
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: "prog_minigame_aoe",
                x: pt.x,
                z: pt.z,
                dirX: 0,
                dirZ: 1,
                radius: z.enhancedV2 || owner.imaginationReleased ? 3.8 : 3.2,
                life: 0.9,
                maxLife: 0.9,
                tickTimer: 0,
                phase: 0,
                color: 10741301,
                sourceZoneId: z.id
              });
            }
          }
        }
      } else if (z.kind === "prog_fall_telegraph" || z.kind === "prog_minigame_aoe") {
        if (z.life <= dt * 1.1) {
          const isFall = z.kind === "prog_fall_telegraph";
          const dmg = isFall ? 22 : 16;
          const kb = isFall ? 14 : 9;
          const atkId = `pgim_${z.id}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: z.color,
            weaponId: "laptop",
            isHeavy: isFall
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= z.radius + f.radius) {
              const len = dist || 1;
              this.applyDamage(f, owner, dmg, dx / len * kb, dz / len * kb, z.color, isFall, {
                attackId: atkId,
                hitStopTier: isFall ? "heavy" : "normal",
                noUltCharge: true
              });
            }
          }
          this.zones.splice(i, 1);
        }
      } else if (z.kind === "cattia_purr_zone") {
        if (!owner || !owner.alive) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        for (const f of this.fighters) {
          if (!f.alive) continue;
          const isSelf = f.id === owner.id;
          const isAlly = !isSelf && f.team === owner.team;
          if (!isSelf && !isAlly) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            const healRate = isSelf ? 0.03 : 0.015;
            f.hp = Math.min(f.maxHp, f.hp + f.maxHp * healRate * dt);
            const dr = isSelf ? 0.85 : 0.925;
            f.cattiaPurrBuffTimer = Math.max(f.cattiaPurrBuffTimer, 0.25);
            f.cattiaPurrDrMult = Math.min(f.cattiaPurrDrMult, dr);
          }
        }
      } else if (z.kind === "anim_world") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
      } else if (z.kind === "anim_sfx_word") {
        if (z.phase === 0 && z.tickTimer <= 0) {
          z.phase = 1;
          const atkId = `animword_${z.id}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              this.applyDamage(f, owner, 10, dx / len * 6.5, dz / len * 6.5, 16436245, false, {
                attackId: atkId,
                hitStopTier: "light",
                noUltCharge: true
              });
            }
          }
        }
      } else if (z.kind === "music_stage") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        if (z.tickTimer <= 0) {
          z.tickTimer = 2.5;
          const atkId = `stage_${z.id}_${Math.floor(this.elapsed * 10)}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius * 0.92,
            arc: Math.PI * 2,
            color: 2282478,
            weaponId: "headphones",
            isHeavy: false
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              this.applyDamage(f, owner, 11, dx / len * 6, dz / len * 6, 11032055, false, {
                attackId: atkId,
                hitStopTier: "light",
                noUltCharge: true
              });
            }
          }
        }
      }
    }
  }
  cleanupProgGameWorld(zoneId, owner, emitBanner) {
    const srcZone = this.zones.find((z) => z.id === zoneId) ?? null;
    if (emitBanner && srcZone?.resonanceActive && owner) {
      const resEditor = this.fighters.find((f) => f.id === srcZone.resonanceEditorId && f.alive) ?? this.fighters.find((f) => f.team === owner.team && f.characterId === "editor" && f.alive) ?? owner;
      const resLikes = Math.min(16, Math.max(4, Math.round(srcZone.resLikes ?? 0)));
      const resComments = Math.min(10, Math.max(3, Math.round(srcZone.resComments ?? 0)));
      if (resEditor && resEditor.alive) {
        resEditor.editorResLikesLeft = Math.min(16, resEditor.editorResLikesLeft + resLikes);
        resEditor.editorResCommentsLeft = Math.min(10, resEditor.editorResCommentsLeft + resComments);
        resEditor.editorResTimer = 0.06;
      }
      this.emit("lets_play_resonance", {
        phase: "upload",
        progName: owner.name,
        editorName: resEditor?.name ?? "EDITOR",
        likes: resLikes,
        comments: resComments,
        title: "\u3010\u795E\u30B2\u30FC\u691C\u8A3C\u3011\u65B0\u4F5C\u30D9\u30FC\u30BF\u7248\u306E\u30D0\u30B0\u96C6\u307E\u3068\u3081www",
        isPlayerInvolved: Boolean(owner.isPlayer || resEditor?.isPlayer)
      });
    }
    this.itemBoxes = this.itemBoxes.filter((b) => b.sourceZoneId !== zoneId);
    this.jumpPads = this.jumpPads.filter((p) => p.sourceZoneId !== zoneId);
    this.summons = this.summons.filter((s) => s.sourceZoneId !== zoneId);
    this.walls = this.walls.filter((w) => w.sourceZoneId !== zoneId);
    this.zones = this.zones.filter((z) => z.sourceZoneId !== zoneId);
    if (emitBanner && owner) {
      this.emit("prog_game_banner", { kind: "over", isPlayer: owner.isPlayer, fighterName: owner.name });
    }
  }
  applyDamage(target, attacker, damage, kbX, kbZ, color, isHeavy, opts) {
    if (!target.alive || target.invulnTimer > 0) return false;
    if (attacker && attacker.id !== target.id && attacker.team === target.team) return false;
    const attackId = opts?.attackId ?? `hit_${this.nextAttackId++}`;
    const prevHitTs = target.recentHitAttackIds.get(attackId);
    if (prevHitTs !== void 0 && this.elapsed - prevHitTs < 1.5) {
      return false;
    }
    const unparryable = opts?.unparryable ?? false;
    const isMelee = opts?.isMelee ?? false;
    if (target.universalParryTimer > 0 && !unparryable && attacker && attacker.id !== target.id && this.isFrontalHit(target, attacker.x, attacker.z)) {
      if (!target.universalParryTriggered) {
        target.universalParryTriggered = true;
        target.imagination = Math.min(target.maxImagination, target.imagination + UNIVERSAL_PARRY_REWARD);
      }
      if (isMelee) {
        attacker.stunTimer = Math.max(attacker.stunTimer, UNIVERSAL_PARRY_STAGGER);
      }
      const parryId = `parry_${this.nextAttackId++}`;
      this.applyCharacterHitStop(target, "parry", parryId);
      this.applyCharacterHitStop(attacker, "parry", parryId);
      target.invulnTimer = Math.max(target.invulnTimer, 0.22);
      this.emit("parry_success", {
        fighterId: target.id,
        x: target.x,
        z: target.z,
        color: WEAPONS[target.weaponId].colorHex,
        isRanged: false
      });
      this.triggerShigurePassive(target);
      if (target.characterId === "editor") {
        this.awardEditorEngagement(target, 2, 0);
        if (target.isPlayer) {
          this.emitCustomBanter(target, "\u300C\u4ECA\u306E\u5207\u308A\u629C\u304D\u306B\u3057\u3088\u3046\u300D", "\u300C\u3044\u3044\u7D20\u6750\u64AE\u308C\u305F\u306A\u300D", "#a855f7", false);
        }
      }
      return false;
    }
    if (target.parryTimer > 0 && attacker && attacker.id !== target.id) {
      this.emit("reflect", { x: target.x, z: target.z, color: 6333946 });
      const dx = attacker.x - target.x;
      const dz = attacker.z - target.z;
      const len = Math.hypot(dx, dz) || 1;
      attacker.vx += dx / len * 14;
      attacker.vz += dz / len * 14;
      target.invulnTimer = 0.25;
      this.emitUmbrellaReleasedShockwave(target);
      this.triggerShigurePassive(target);
      return false;
    }
    if (target.characterId === "null" && target.nullShieldTimer > 0 && target.nullShieldHp > 0 && (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))) {
      const timely = target.nullShieldMaxTimer - target.nullShieldTimer <= 0.45;
      target.nullShieldHp = Math.max(0, target.nullShieldHp - damage);
      if (target.nullShieldHp <= 0) {
        target.nullShieldTimer = 0;
      }
      this.emit("reflect", { x: target.x, z: target.z, color: 16317180 });
      if (timely) {
        const swId = `nshield_${this.nextAttackId++}`;
        this.emit("slash", {
          x: target.x,
          z: target.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 16317180,
          weaponId: "eraser",
          isHeavy: true
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === target.id) continue;
          const dx = other.x - target.x;
          const dz = other.z - target.z;
          const dist = Math.hypot(dx, dz);
          if (dist <= 4.5 + other.radius) {
            const len = dist || 1;
            this.applyDamage(other, target, 18, dx / len * 15, dz / len * 15, 16317180, true, {
              attackId: swId,
              hitStopTier: "normal"
            });
          }
        }
      }
      return false;
    }
    if (target.characterId === "click" && target.clickShieldTimer > 0 && target.clickShieldHp > 0) {
      const absorbed = Math.min(target.clickShieldHp, damage);
      target.clickShieldHp -= absorbed;
      damage -= absorbed;
      if (target.clickShieldHp <= 0) target.clickShieldTimer = 0;
      if (damage <= 0) {
        this.emit("reflect", { x: target.x, z: target.z, color: 2282478 });
        return false;
      }
    }
    if (target.characterId === "construction" && target.constTitanTimer > 0 && target.constTitanShieldTimer > 0 && (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))) {
      this.emit("reflect", { x: target.x, z: target.z, color: 16436245 });
      return false;
    }
    if (this.mode === "sandbox" && this.sandboxSettings.playerInvincible && target.isPlayer) {
      return false;
    }
    let dmgMult = 1;
    if (target.characterId === "signal" && target.passiveBuffTimer > 0) dmgMult *= 0.8;
    if (target.cattiaPurrBuffTimer > 0) dmgMult *= target.cattiaPurrDrMult;
    if (target.characterId === "musician" && target.musicBpm === 90) dmgMult *= 0.9;
    for (const sz of this.zones) {
      if (sz.kind === "const_shelter") {
        const sOwner = this.fighters.find((ft) => ft.id === sz.ownerId);
        if ((!sOwner || sOwner.team === target.team) && Math.hypot(target.x - sz.x, target.z - sz.z) <= sz.radius) {
          dmgMult *= 0.75;
          break;
        }
      }
    }
    if (target.characterId === "unknown" && target.unknownPossessedTimer > 0) dmgMult *= 1.15;
    if (target.inDreamLeakZone) dmgMult *= 1.2;
    if (target.bugHitboxTimer > 0) dmgMult *= target.bugHitboxMult;
    if (target.chronosTimeStopTimer > 0) dmgMult *= 0.5;
    const finalDamage = Math.max(1, Math.round(damage * dmgMult));
    target.recentHitAttackIds.set(attackId, this.elapsed);
    if (target.characterId === "construction" && target.constTitanTimer > 0 && target.constTitanHp > 0) {
      target.constTitanHp = Math.max(0, target.constTitanHp - finalDamage);
      if (target.constTitanHp <= 0) {
        target.constTitanTimer = 0;
        target.constTitanShieldTimer = 0;
        this.emit("slash", {
          x: target.x,
          z: target.z,
          angle: 0,
          radius: 3.6,
          arc: Math.PI * 2,
          color: 16347926,
          weaponId: "blocks",
          isHeavy: true
        });
      }
    } else {
      target.hp = Math.max(0, target.hp - finalDamage);
    }
    let kbMult = isMeleeArchetype(target.characterId) ? MELEE_KB_RESIST_MULT : 1;
    if (Math.hypot(kbX, kbZ) > 0.5) {
      const diminish = Math.max(0.4, 1 - target.kbRecentHits * 0.2);
      kbMult *= diminish;
      target.kbRecentHits = Math.min(4, target.kbRecentHits + 1);
      target.kbDiminishTimer = 1.5;
    }
    target.vx += kbX * kbMult;
    target.vz += kbZ * kbMult;
    target.flashTimer = 0.16;
    target.invulnTimer = isHeavy ? 0.26 : 0.14;
    target.combatLockTimer = Math.max(target.combatLockTimer, 3);
    this.addUltGauge(target, finalDamage * 0.45);
    if (target.characterId === "programmer" && target.isPlayer && target.hp > 0 && target.progHitQuoteCooldown <= 0 && Math.random() < 0.35) {
      target.progHitQuoteCooldown = 7;
      this.emitCustomBanter(target, "\u300C\u30E9\u30B0\u3044\u3063\u3066\uFF01\u300D", "\u300C\u305D\u308C\u306F\u5B9F\u529B\u3060\u300D", "#a3e635", false);
    }
    const kbMag = Math.hypot(kbX, kbZ);
    if (target.characterId === "editor" && target.hp > 0 && kbMag >= 13 && target.editorGlassesLostTimer <= 0 && target.editorGlassesDropCd <= 0) {
      const kbxN = kbX / (kbMag || 1);
      const kbzN = kbZ / (kbMag || 1);
      const dropPt = this.findSafePoint(target.x + kbxN * 3.2, target.z + kbzN * 3.2, 0.7);
      target.editorGlassesLostTimer = 5;
      target.editorGlassesDropCd = 20;
      target.editorGlassesX = dropPt.x;
      target.editorGlassesZ = dropPt.z;
      this.zones = this.zones.filter((z) => !(z.ownerId === target.id && z.kind === "editor_dropped_glasses"));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: target.id,
        kind: "editor_dropped_glasses",
        x: dropPt.x,
        z: dropPt.z,
        dirX: 0,
        dirZ: 1,
        radius: 1.55,
        life: 5,
        maxLife: 5,
        tickTimer: 0,
        phase: 0,
        color: 16007006
      });
      if (target.isPlayer) {
        this.emitCustomBanter(target, "\u300C\u30E1\u30AC\u30CD\uFF01 \u30E1\u30AC\u30CD\u3069\u3053\uFF01\uFF1F\u300D", "\u300C\u304A\u524D\u3001\u672C\u5F53\u306B\u30E1\u30AC\u30CD\u304C\u672C\u4F53\u3060\u306A\u300D", "#f43f5e", true);
      }
    } else if (target.characterId === "editor" && target.isPlayer && target.hp > 0 && target.hp / target.maxHp < 0.35 && target.progHitQuoteCooldown <= 0) {
      target.progHitQuoteCooldown = 9;
      this.emitCustomBanter(target, "\u300C\u3053\u3053\u30AB\u30C3\u30C8\u3067\u304D\u306A\u3044\uFF1F\u300D", "\u300C\u73FE\u5B9F\u304B\u3089\u9003\u3052\u308B\u306A\u300D", "#a855f7", false);
    }
    if (attacker && attacker.id !== target.id) {
      target.lastHitBy = attacker.id;
      target.lastHitTimer = 5;
      attacker.damageDealt += finalDamage;
      if (!opts?.noUltCharge && !attackId.startsWith("ult_")) {
        this.addUltGauge(attacker, finalDamage * 0.75);
      }
      attacker.combatLockTimer = Math.max(attacker.combatLockTimer, 2);
      if (attacker.characterId === "rei" && (attackId.startsWith("s1_") || attackId.startsWith("s2_") || attackId.startsWith("bomb_"))) {
        this.triggerReiPassive(attacker);
      }
      if ((attacker.characterId === "programmer" || attacker.characterId === "editor") && this.hasResonancePartner(attacker)) {
        attacker.resonanceGauge = Math.min(100, attacker.resonanceGauge + 6);
      }
      const resZone = this.getActiveResonanceForTeam(attacker.team);
      if (resZone && !attackId.startsWith("res_")) {
        resZone.resLikes = Math.min(16, (resZone.resLikes ?? 0) + 1);
        if (isHeavy) {
          resZone.resComments = Math.min(10, (resZone.resComments ?? 0) + 1);
        }
      }
    }
    const tier = opts?.hitStopTier ?? (isHeavy ? "heavy" : "normal");
    this.applyCharacterHitStop(target, tier, attackId);
    if (attacker && attacker.id !== target.id) {
      this.applyCharacterHitStop(attacker, tier, attackId);
    }
    if ((target.isPlayer || attacker?.isPlayer) && isHeavy) {
      this.cameraShake = Math.max(this.cameraShake, 0.35);
    } else if (target.isPlayer || attacker?.isPlayer) {
      this.cameraShake = Math.max(this.cameraShake, 0.14);
    }
    this.emit("hit", {
      x: target.x,
      y: target.y + 1,
      z: target.z,
      damage: finalDamage,
      color,
      isHeavy,
      targetId: target.id,
      attackerId: attacker?.id ?? ""
    });
    if (target.hp <= 0) {
      this.handleKO(target, attacker);
    }
    return true;
  }
  handleKO(victim, killer) {
    if (victim.imaginationReleased) {
      this.deactivateRelease(victim, false);
    }
    if (victim.characterId === "unknown" && victim.unknownSeparatedTimer > 0) {
      this.returnUnknownSoul(victim, "ko");
    }
    victim.unknownSeparatedTimer = 0;
    victim.unknownPossessedTimer = 0;
    victim.unknownCannonTimer = 0;
    victim.unknownRushTimer = 0;
    victim.unknownComboStep = 0;
    victim.unknownState = "NORMAL";
    victim.inDreamLeakZone = false;
    victim.nullShieldTimer = 0;
    victim.nullShieldHp = 0;
    victim.nullWingTimer = 0;
    victim.nullUltComboTimer = 0;
    victim.nullManifestTimer = 0;
    victim.nullManifestKind = "none";
    victim.clickMenuTimer = 0;
    victim.clickShieldTimer = 0;
    victim.clickShieldHp = 0;
    victim.progOptimizeTimer = 0;
    victim.progAllyOptimizeTimer = 0;
    victim.progBurstLeft = 0;
    victim.bugHitboxTimer = 0;
    victim.bugHitboxMult = 1;
    victim.bugGhostTimer = 0;
    victim.editorPitchStep = 0;
    victim.editorPitchResetTimer = 0;
    victim.editorComboStep = 0;
    victim.editorHyperTimer = 0;
    victim.editorUploadLikesLeft = 0;
    victim.editorUploadCommentsLeft = 0;
    victim.editorResLikesLeft = 0;
    victim.editorResCommentsLeft = 0;
    victim.editorGlassesLostTimer = 0;
    victim.editorInStudio = false;
    victim.cattiaComboStep = 0;
    victim.cattiaComboResetTimer = 0;
    victim.cattiaDecoyTimer = 0;
    victim.cattiaPurrBuffTimer = 0;
    victim.cattiaPurrDrMult = 1;
    victim.cattiaInSecondCat = false;
    victim.cattiaPounceReadyTimer = 0;
    victim.cattiaBehindAlertTimer = 0;
    if (victim.characterId === "cattia") {
      victim.cattiaMood = "snuggle";
      victim.cattiaSoulWord = "\u305D\u3070\u306B\u3044\u308B\u3088";
      victim.cattiaSoulWordTimer = 5;
    }
    const vw = WEAPONS[victim.weaponId];
    if (victim.skill1PendingCd) {
      victim.skill1PendingCd = false;
      victim.skill1Cooldown = Math.max(victim.skill1Cooldown, Math.max(MIN_SKILL_COOLDOWN, vw.combat.skill1Cooldown));
    }
    if (victim.skill2PendingCd) {
      victim.skill2PendingCd = false;
      victim.skill2Cooldown = Math.max(victim.skill2Cooldown, Math.max(MIN_SKILL_COOLDOWN, vw.combat.skill2Cooldown));
    }
    if (victim.ultPendingCd) {
      victim.ultPendingCd = false;
      victim.ultCooldown = Math.max(victim.ultCooldown, getWeaponUltCooldown(victim.weaponId));
    }
    for (const gz of this.zones.filter((z) => z.ownerId === victim.id && z.kind === "prog_game_world")) {
      this.cleanupProgGameWorld(gz.id, victim, true);
    }
    this.summons = this.summons.filter((s) => !(s.ownerId === victim.id && (s.kind === "unknown_soul" || s.kind === "mirror_clone" || s.kind === "prog_cpu" || s.kind === "cattia_giant_cat")));
    this.zones = this.zones.filter((z) => !(z.ownerId === victim.id && (z.kind === "cattia_purr_zone" || z.kind === "cattia_second_cat")));
    this.walls = this.walls.filter((w) => !(w.ownerId === victim.id && (w.isDesktopWindow || w.isMovingPlatform)));
    this.zones = this.zones.filter(
      (z) => !(z.ownerId === victim.id && (z.kind === "dream_leak" || z.kind === "desktop_world" || z.kind === "bug_space" || z.kind === "prog_game_world" || z.kind === "editor_studio" || z.kind === "editor_dropped_glasses"))
    );
    victim.alive = false;
    victim.deaths++;
    victim.respawnTimer = RESPAWN_TIME;
    victim.vx = 0;
    victim.vz = 0;
    victim.isCharging = false;
    victim.parryTimer = 0;
    victim.universalParryTimer = 0;
    victim.universalParryRecoveryTimer = 0;
    victim.hitStopTimer = 0;
    victim.rideTimer = 0;
    victim.animOverdriveTimer = 0;
    victim.musicClimaxTimer = 0;
    victim.musicBpmTimer = 0;
    victim.musicBpm = 120;
    victim.constMenuTimer = 0;
    victim.constTitanTimer = 0;
    victim.constTitanHp = 0;
    victim.constTitanShieldTimer = 0;
    const resolvedKiller = killer ?? (victim.lastHitBy ? this.fighters.find((f) => f.id === victim.lastHitBy) ?? null : null);
    const weaponId = resolvedKiller ? resolvedKiller.weaponId : victim.weaponId;
    const wDef = WEAPONS[weaponId];
    if (resolvedKiller && resolvedKiller.id !== victim.id) {
      resolvedKiller.kos++;
      this.addUltGauge(resolvedKiller, 18);
      if (resolvedKiller.characterId === "rei") {
        this.triggerReiPassive(resolvedKiller);
      }
      if (resolvedKiller.characterId === "editor") {
        const lowHpComeback = resolvedKiller.hp / resolvedKiller.maxHp < 0.4 ? 5 : 0;
        this.awardEditorEngagement(resolvedKiller, 5, lowHpComeback);
      }
      const resZone = this.getActiveResonanceForTeam(resolvedKiller.team);
      if (resZone) {
        resZone.resLikes = Math.min(16, (resZone.resLikes ?? 0) + 4);
        resZone.resComments = Math.min(10, (resZone.resComments ?? 0) + 3);
        const resEd = this.fighters.find((ft) => ft.id === resZone.resonanceEditorId && ft.alive);
        if (resEd) this.awardEditorEngagement(resEd, 2, 1);
      }
    }
    const entry = {
      id: this.nextFeedId++,
      killerName: resolvedKiller ? resolvedKiller.name : "\u90FD\u5E02\u30AE\u30DF\u30C3\u30AF",
      victimName: victim.name,
      weaponName: wDef.name,
      color: wDef.color,
      time: this.elapsed
    };
    this.killFeed.unshift(entry);
    if (this.killFeed.length > 5) this.killFeed.pop();
    this.emit("ko", { killer: resolvedKiller, victim, weaponId, entry });
    if (victim.isPlayer) {
      this.emitBanter(victim, "defeated", true);
    } else if (resolvedKiller?.isPlayer) {
      this.emitBanter(resolvedKiller, "ko", false);
    }
  }
  respawnFighter(f) {
    let spawnX = CITY_CROSSING_SPAWNS[0].x;
    let spawnZ = CITY_CROSSING_SPAWNS[0].z;
    if (this.mode === "sandbox" && !f.isPlayer && f.cpuBehavior !== "mobile_attack" && f.sandboxHomeX !== void 0 && f.sandboxHomeZ !== void 0) {
      spawnX = f.sandboxHomeX;
      spawnZ = f.sandboxHomeZ;
    } else {
      let bestSpawn = CITY_CROSSING_SPAWNS[0];
      let bestScore = -1;
      for (const sp of CITY_CROSSING_SPAWNS) {
        let minDist = 999;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id) continue;
          const d = Math.hypot(other.x - sp.x, other.z - sp.z);
          if (d < minDist) minDist = d;
        }
        if (minDist > bestScore) {
          bestScore = minDist;
          bestSpawn = sp;
        }
      }
      spawnX = bestSpawn.x;
      spawnZ = bestSpawn.z;
    }
    f.alive = true;
    f.x = spawnX;
    f.y = 0;
    f.z = spawnZ;
    f.vx = 0;
    f.vz = 0;
    f.vy = 0;
    f.hp = f.maxHp;
    f.imagination = f.maxImagination;
    f.invulnTimer = 2;
    f.stunTimer = 0;
    f.stunImmunityTimer = 0;
    f.positionControlImmunityTimer = 0;
    f.kbRecentHits = 0;
    f.kbDiminishTimer = 0;
    f.slowTimer = 0;
    f.slowFactor = 0.55;
    f.rangedAttackSlowTimer = 0;
    f.normalFatigueStacks = 0;
    f.normalFatigueIdleTimer = 0;
    f.deflectCooldown = 0;
    f.cattiaWaveCd = 0;
    f.nextAttackAllowedTime = 0;
    f.attackCooldown = 0;
    f.recentHitAttackIds.clear();
    f.combatLockTimer = 0;
    f.lastHitBy = null;
    if (f.isPlayer) {
      this.emitBanter(f, "respawn", true);
    }
  }
  // ---- Character-specific helpers for UNKNOWN, NULL, MIRROR, CLICK ----
  returnUnknownSoul(f, reason) {
    this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "unknown_soul"));
    f.unknownSeparatedTimer = 0;
    f.unknownState = f.unknownPossessedTimer > 0 ? "POSSESSED" : f.imaginationReleased ? "DREAM_LEAK" : "NORMAL";
    f.skill2PendingCd = false;
    f.skill2Cooldown = WEAPONS.enigma.combat.skill2Cooldown;
    if (reason !== "ko") {
      this.emit("skill", { fighterId: f.id, weaponId: f.weaponId, slot: 2, x: f.x, z: f.z, color: 3900150 });
      if (f.isPlayer) {
        if (reason === "defeated") {
          this.emitCustomBanter(f, "\u300C\u2026\u2026\u623B\u3063\u3066\u304D\u3061\u3083\u3063\u305F\u3002\u300D", "\u300C\u30C1\u30C3\u3001\u62BC\u3057\u623B\u3055\u308C\u305F\u304B\u2026\u2026\uFF01\u300D", "#3b82f6", true);
        } else {
          this.emitCustomBanter(f, "\u300C\u306A\u3093\u3067\u623B\u3063\u3066\u304F\u308B\u3093\u3060\u3088\uFF01\uFF01\u300D", "", "#3b82f6", true);
        }
      }
    }
  }
  damageSummon(s, attacker, damage, color, isHeavy = false) {
    if (s.hp <= 0) return;
    s.hp = Math.max(0, s.hp - damage);
    this.emit("hit", {
      x: s.x,
      y: 1,
      z: s.z,
      damage,
      color,
      isHeavy,
      targetId: s.id,
      attackerId: attacker?.id ?? ""
    });
    if (s.kind === "unknown_soul" && s.hp <= 0) {
      const owner = this.fighters.find((f) => f.id === s.ownerId);
      if (owner && owner.alive && owner.unknownSeparatedTimer > 0) {
        this.returnUnknownSoul(owner, "defeated");
      } else {
        this.summons = this.summons.filter((item) => item.id !== s.id);
      }
    }
  }
  fireUnknownOverwriteBeam(f) {
    const enh = f.unknownCannonEnhanced;
    const dmg = enh ? 38 : 28;
    const rad = enh ? 1.1 : 0.85;
    const atkId = `ubeam_${this.nextAttackId++}`;
    this.spawnProjectile(
      f,
      "unknown_beam",
      f.unknownCannonDirX,
      f.unknownCannonDirZ,
      34,
      rad,
      dmg,
      enh ? 15 : 10,
      0.68,
      true,
      false,
      enh ? 15680580 : 10033947,
      atkId,
      false,
      0,
      { slowDuration: 2, slowFactor: 0.7 }
      // 30% slow for 2s
    );
    this.cameraShake = Math.max(this.cameraShake, enh ? 0.42 : 0.24);
  }
  consumeNullFatigue(f, key) {
    const mult = getNullFatigueMultiplier(f.nullFatigue[key]);
    f.nullFatigue[key] = Math.min(5, f.nullFatigue[key] + 1);
    f.nullFatigueDelay[key] = 1.8;
    return mult;
  }
  updateNullUltCombo(f, dt) {
    f.nullUltComboTimer = Math.max(0, f.nullUltComboTimer - dt);
    const elapsedInCombo = 1.35 - f.nullUltComboTimer;
    const targetStep = Math.min(5, Math.floor(elapsedInCombo / 0.26) + 1);
    while (f.nullUltComboStep < targetStep && f.nullUltComboStep < 5) {
      const step = f.nullUltComboStep;
      f.nullUltComboStep++;
      const atkId = `nult_${this.nextAttackId++}_${step}`;
      f.attackAnimTimer = 0.24;
      if (step === 0) {
        f.nullManifestKind = "blade";
        f.nullManifestTimer = 0.28;
        this.performMeleeArc(f, 4.8, 2.3, 18, 8, 16317180, false, atkId, "normal");
      } else if (step === 1) {
        f.nullManifestKind = "shield";
        f.nullManifestTimer = 0.28;
        f.vx += f.facingX * 14;
        f.vz += f.facingZ * 14;
        this.performMeleeArc(f, 3.8, 1.8, 18, 12, 14870768, true, atkId, "normal");
      } else if (step === 2) {
        f.nullManifestKind = "shot";
        f.nullManifestTimer = 0.28;
        const base = Math.atan2(f.facingZ, f.facingX);
        for (const off of [-0.18, 0, 0.18]) {
          const a = base + off;
          this.spawnProjectile(
            f,
            "null_shot",
            Math.cos(a),
            Math.sin(a),
            28,
            0.48,
            16,
            7,
            0.75,
            true,
            true,
            16317180,
            atkId,
            false
          );
        }
      } else if (step === 3) {
        f.nullManifestKind = "wing";
        f.nullManifestTimer = 0.28;
        f.vx += f.facingX * 18;
        f.vz += f.facingZ * 18;
        this.performMeleeArc(f, 4.4, 2.1, 20, 10, 16317180, true, atkId, "normal");
      } else if (step === 4) {
        f.nullManifestKind = "fist";
        f.nullManifestTimer = 0.42;
        this.performMeleeArc(f, 5.2, 2.5, 34, 22, 16777215, true, atkId, "ult");
        this.cameraShake = Math.max(this.cameraShake, 0.55);
      }
    }
  }
  findBestMirrorClone(owner) {
    let best = null;
    let bestScore = -Infinity;
    for (const s of this.summons) {
      if (s.ownerId !== owner.id || s.kind !== "mirror_clone") continue;
      const dx = s.x - owner.x;
      const dz = s.z - owner.z;
      const dist = Math.hypot(dx, dz) || 1;
      const dot = dx / dist * owner.facingX + dz / dist * owner.facingZ;
      const score = dot * 10 - dist * 0.15;
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  }
  findDragTarget(owner, dirX, dirZ) {
    const cursorX = this.clampArena(owner.x + dirX * 6.5);
    const cursorZ = this.clampArena(owner.z + dirZ * 6.5);
    let best = null;
    let bestDist = 4.2;
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id) continue;
      const dToOwner = Math.hypot(other.x - owner.x, other.z - owner.z);
      if (dToOwner > 10.5) continue;
      const dToCursor = Math.hypot(other.x - cursorX, other.z - cursorZ);
      if (dToCursor < bestDist) {
        bestDist = dToCursor;
        best = other;
      }
    }
    return best;
  }
  executeClickMenuChoice(f, choice) {
    const atkId = `cmenu_${this.nextAttackId++}`;
    if (choice === "move") {
      const dest = this.findSafePoint(f.x + f.facingX * 6.5, f.z + f.facingZ * 6.5, f.radius);
      f.x = dest.x;
      f.z = dest.z;
      f.invulnTimer = Math.max(f.invulnTimer, 0.28);
      this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 2282478 });
    } else if (choice === "protect") {
      f.clickShieldTimer = 2.4;
      f.clickShieldHp = 50;
      this.emit("reflect", { x: f.x, z: f.z, color: 2282478 });
    } else if (choice === "attack") {
      this.performMeleeArc(f, 4.5, Math.PI * 2, 18, 13, 10741301, true, atkId, "normal");
    }
  }
  spawnClickDesktopWindows(f, count) {
    const existing = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length;
    const toSpawn = Math.min(count, Math.max(0, 3 - existing));
    for (let i = 0; i < toSpawn; i++) {
      const lat = toSpawn === 2 ? i === 0 ? -2.8 : 2.8 : 0;
      const wx = this.clampArena(f.x + f.facingX * 4.8 - f.facingZ * lat);
      const wz = this.clampArena(f.z + f.facingZ * 4.8 + f.facingX * lat);
      if (!this.isSafeDesktopWindowSpot(wx, wz, 3.6, f.id)) continue;
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: wx,
        z: wz,
        angle: Math.atan2(f.facingX, f.facingZ),
        width: 3.6,
        depth: 0.7,
        hp: 65,
        maxHp: 65,
        life: f.releaseTimer > 0 ? f.releaseTimer : RELEASE_MAX_DURATION,
        maxLife: RELEASE_MAX_DURATION,
        color: 2282478,
        isDesktopWindow: true
      });
    }
  }
  isSafeDesktopWindowSpot(x, z, width, ownerId) {
    for (const f of this.fighters) {
      if (!f.alive) continue;
      if (Math.hypot(f.x - x, f.z - z) < f.radius + width * 0.45) return false;
      if (f.id !== ownerId) {
        let nearWins = 0;
        for (const w of this.walls) {
          if (w.isDesktopWindow && Math.hypot(f.x - w.x, f.z - w.z) < 3.6) nearWins++;
        }
        if (nearWins >= 2 && Math.hypot(f.x - x, f.z - z) < 3.6) return false;
      }
    }
    return true;
  }
  findSafePoint(tx, tz, radius) {
    let x = this.clampArena(tx);
    let z = this.clampArena(tz);
    for (let iter = 0; iter < 3; iter++) {
      for (const ob of CITY_CROSSING_OBSTACLES) {
        const halfW = ob.w * 0.5;
        const halfD = ob.d * 0.5;
        const cx = Math.max(ob.x - halfW, Math.min(x, ob.x + halfW));
        const cz = Math.max(ob.z - halfD, Math.min(z, ob.z + halfD));
        const dx = x - cx;
        const dz = z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < radius * radius) {
          const d = Math.sqrt(dSq);
          if (d > 1e-3) {
            x += dx / d * (radius - d + 0.05);
            z += dz / d * (radius - d + 0.05);
          } else {
            x += radius + 0.2;
          }
        }
      }
      x = this.clampArena(x);
      z = this.clampArena(z);
    }
    return { x, z };
  }
  triggerReiPassive(f) {
    if (f.characterId !== "rei" || f.passiveProcCooldown > 0) return;
    f.passiveProcCooldown = 0.8;
    f.passiveBuffTimer = 3;
    f.speedBuffTimer = Math.max(f.speedBuffTimer, 3);
    f.imagination = Math.min(f.maxImagination, f.imagination + 12);
    f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.35);
  }
  triggerShigurePassive(f) {
    if (f.characterId !== "shigure" || f.passiveProcCooldown > 0) return;
    f.passiveProcCooldown = 0.5;
    f.passiveBuffTimer = 2;
    f.hp = Math.min(f.maxHp, f.hp + 14);
    const rippleId = `shigure_pass_${this.nextAttackId++}`;
    this.emit("slash", {
      x: f.x,
      z: f.z,
      angle: 0,
      radius: 4.2,
      arc: Math.PI * 2,
      color: 6333946,
      weaponId: "umbrella",
      isHeavy: false
    });
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id) continue;
      const dx = other.x - f.x;
      const dz = other.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 4.2 + other.radius) {
        const nx = dist > 0.01 ? dx / dist : f.facingX;
        const nz = dist > 0.01 ? dz / dist : f.facingZ;
        this.applyDamage(other, f, 10, nx * 9, nz * 9, 6333946, false, {
          attackId: rippleId,
          hitStopTier: "light"
        });
      }
    }
  }
  triggerSignalPassive(f) {
    if (f.characterId !== "signal" || f.passiveProcCooldown > 0) return;
    f.passiveProcCooldown = 1.2;
    f.passiveBuffTimer = Math.max(f.passiveBuffTimer, 3.5);
    f.skill1Cooldown = Math.max(0, f.skill1Cooldown - 0.8);
    f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 0.8);
  }
  isNearOwnPaintCreation(f) {
    const rad = 6.5;
    for (const z of this.zones) {
      if (z.ownerId === f.id && (z.kind === "paint_puddle" || z.kind === "paint_world")) {
        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + 2.5) return true;
      }
    }
    for (const w of this.walls) {
      if (w.ownerId === f.id && Math.hypot(f.x - w.x, f.z - w.z) <= rad) return true;
    }
    for (const s of this.summons) {
      if (s.ownerId === f.id && Math.hypot(f.x - s.x, f.z - s.z) <= rad) return true;
    }
    return false;
  }
  emitCustomBanter(f, dreamerLine, soulLine, color, force = false) {
    if (!force && this.quoteCooldown > 0) return;
    this.quoteCooldown = 3.2;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    this.emit("quote", {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine,
      soulName: f.characterId === "null" ? "" : `\u9B42\u30FB${w.soul.name}`,
      soulLine,
      text: soulLine || dreamerLine,
      color
    });
  }
  emitBanter(f, category, force = false, preferredIdx) {
    if (!force && this.quoteCooldown > 0) return;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    const list = cDef.banter[category];
    if (!list || list.length === 0) return;
    this.quoteCooldown = 3.6;
    const idx = preferredIdx !== void 0 ? preferredIdx % list.length : Math.floor(Math.random() * list.length);
    const ex = list[idx];
    this.emit("quote", {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine: ex.dreamerLine,
      soulName: f.characterId === "null" ? "" : `\u9B42\u30FB${w.soul.name}`,
      soulLine: ex.soulLine,
      text: ex.soulLine || ex.dreamerLine,
      color: cDef.color
    });
  }
  emitQuote(f, text, force = false) {
    if (!force && this.quoteCooldown > 0) return;
    this.quoteCooldown = 3.2;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    this.emit("quote", {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine: f.characterId === "null" ? text : "",
      soulName: f.characterId === "null" ? "" : `\u9B42\u30FB${w.soul.name}`,
      soulLine: f.characterId === "null" ? "" : text,
      text,
      color: cDef.color
    });
  }
  isPointOnTrack(x, z) {
    for (const t of this.tracks) {
      const dx = x - t.x;
      const dz = z - t.z;
      const along = dx * t.dirX + dz * t.dirZ;
      const perp = Math.abs(-dx * t.dirZ + dz * t.dirX);
      if (Math.abs(along) <= t.length * 0.5 && perp <= t.width * 0.65) {
        return true;
      }
    }
    return false;
  }
  resolveFighterCollisions(f, flying = false) {
    const limit = ARENA_HALF_SIZE - f.radius;
    f.x = Math.max(-limit, Math.min(limit, f.x));
    f.z = Math.max(-limit, Math.min(limit, f.z));
    const inEditorCut = this.isPointInEditorCut(f.x, f.z);
    if (!inEditorCut) {
      for (const ob of CITY_CROSSING_OBSTACLES) {
        if (flying && ob.kind !== "building") continue;
        const halfW = ob.w * 0.5;
        const halfD = ob.d * 0.5;
        const closestX = Math.max(ob.x - halfW, Math.min(f.x, ob.x + halfW));
        const closestZ = Math.max(ob.z - halfD, Math.min(f.z, ob.z + halfD));
        const dx = f.x - closestX;
        const dz = f.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < f.radius * f.radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 1e-4) {
            const push = f.radius - dist;
            f.x += dx / dist * push;
            f.z += dz / dist * push;
          } else {
            f.x += f.radius;
          }
        }
      }
    }
    if (!flying && !inEditorCut) {
      for (const w of this.walls) {
        const cos = Math.cos(-w.angle);
        const sin = Math.sin(-w.angle);
        const lx = (f.x - w.x) * cos - (f.z - w.z) * sin;
        const lz = (f.x - w.x) * sin + (f.z - w.z) * cos;
        const cx = Math.max(-w.width * 0.5, Math.min(lx, w.width * 0.5));
        const cz = Math.max(-w.depth * 0.5, Math.min(lz, w.depth * 0.5));
        const dx = lx - cx;
        const dz = lz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < f.radius * f.radius) {
          const d = Math.sqrt(dSq) || 1e-3;
          const push = f.radius - d;
          const plx = dx / d * push;
          const plz = dz / d * push;
          const wCos = Math.cos(w.angle);
          const wSin = Math.sin(w.angle);
          f.x += plx * wCos - plz * wSin;
          f.z += plx * wSin + plz * wCos;
        }
      }
    }
  }
  resolveFighterSeparation() {
    for (let i = 0; i < this.fighters.length; i++) {
      const a = this.fighters[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < this.fighters.length; j++) {
        const b = this.fighters[j];
        if (!b.alive) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minDist = a.radius + b.radius;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist * minDist && dSq > 1e-4) {
          const d = Math.sqrt(dSq);
          const overlap = (minDist - d) * 0.5;
          const nx = dx / d;
          const nz = dz / d;
          a.x -= nx * overlap;
          a.z -= nz * overlap;
          b.x += nx * overlap;
          b.z += nz * overlap;
        }
      }
    }
  }
  awardEditorEngagement(f, likes, comments) {
    if (f.characterId !== "editor") return;
    const mult = f.editorInStudio ? 1.5 : 1;
    if (likes > 0) {
      f.editorLikes = Math.min(30, Math.round((f.editorLikes + likes * mult) * 10) / 10);
    }
    if (comments > 0) {
      f.editorComments = Math.min(20, Math.round((f.editorComments + comments * mult) * 10) / 10);
    }
  }
  isPointInEditorCut(x, z) {
    for (const zone of this.zones) {
      if (zone.kind !== "editor_cut_zone") continue;
      const hw = (zone.width ?? 3.4) * 0.5;
      const hd = (zone.depth ?? 5) * 0.5;
      const angle = Math.atan2(zone.dirX, zone.dirZ);
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);
      const rx = x - zone.x;
      const rz = z - zone.z;
      const lx = rx * cos - rz * sin;
      const lz = rx * sin + rz * cos;
      if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) {
        return true;
      }
    }
    return false;
  }
  pushFightersOutOfRestoredCut(zone) {
    for (const f of this.fighters) {
      if (!f.alive) continue;
      if (Math.hypot(f.x - zone.x, f.z - zone.z) <= 4.5 && this.pointHitsStaticObstacle(f.x, f.z, f.radius)) {
        const safe = this.findSafePoint(f.x, f.z, f.radius);
        f.x = safe.x;
        f.z = safe.z;
      }
    }
  }
  pointHitsAnyEnemyWall(x, z, r, ownerId) {
    for (const w of this.walls) {
      if (w.ownerId === ownerId) continue;
      if (this.pointHitsWall(x, z, r, w)) return true;
    }
    return false;
  }
  pointHitsStaticObstacle(x, z, r) {
    for (const ob of CITY_CROSSING_OBSTACLES) {
      if (x >= ob.x - ob.w * 0.5 - r && x <= ob.x + ob.w * 0.5 + r && z >= ob.z - ob.d * 0.5 - r && z <= ob.z + ob.d * 0.5 + r) {
        return true;
      }
    }
    return false;
  }
  resolveStaticObstacles(x, z, r) {
    let rx = x;
    let rz = z;
    for (const ob of CITY_CROSSING_OBSTACLES) {
      const halfW = ob.w * 0.5 + r;
      const halfD = ob.d * 0.5 + r;
      const dx = rx - ob.x;
      const dz = rz - ob.z;
      if (Math.abs(dx) < halfW && Math.abs(dz) < halfD) {
        const penX = halfW - Math.abs(dx);
        const penZ = halfD - Math.abs(dz);
        if (penX < penZ) {
          rx += dx >= 0 ? penX : -penX;
        } else {
          rz += dz >= 0 ? penZ : -penZ;
        }
      }
    }
    return { x: this.clampArena(rx), z: this.clampArena(rz) };
  }
  pointHitsWall(x, z, r, w) {
    const cos = Math.cos(-w.angle);
    const sin = Math.sin(-w.angle);
    const lx = (x - w.x) * cos - (z - w.z) * sin;
    const lz = (x - w.x) * sin + (z - w.z) * cos;
    return Math.abs(lx) <= w.width * 0.5 + r && Math.abs(lz) <= w.depth * 0.5 + r;
  }
  getConstBlockCount(ownerId) {
    let c = 0;
    for (const w of this.walls) {
      if (w.ownerId === ownerId && w.isConstBlock) c++;
    }
    return c;
  }
  trimConstBlocks(owner, maxBlocks) {
    const owned = this.walls.filter((w) => w.ownerId === owner.id && w.isConstBlock).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    while (owned.length > maxBlocks) {
      const oldest = owned.shift();
      const idx = this.walls.indexOf(oldest);
      if (idx >= 0) this.walls.splice(idx, 1);
    }
  }
  isSafeConstBlockSpot(x, z) {
    if (Math.abs(x) > ARENA_HALF_SIZE - 2.2 || Math.abs(z) > ARENA_HALF_SIZE - 2.2) return false;
    for (const sp of CITY_CROSSING_SPAWNS) {
      if (Math.hypot(x - sp.x, z - sp.z) < 3) return false;
    }
    for (const ft of this.fighters) {
      if (!ft.alive) continue;
      if (Math.hypot(x - ft.x, z - ft.z) < ft.radius + 1.15) return false;
    }
    if (this.pointHitsStaticObstacle(x, z, 0.72)) return false;
    return true;
  }
  placeConstBlocks(f, count) {
    const maxBlocks = f.imaginationReleased ? 12 : 6;
    const perpX = -f.facingZ;
    const perpZ = f.facingX;
    const placeDist = f.autoAimTargetDist !== null ? Math.max(2, Math.min(5.2, f.autoAimTargetDist - 1.4)) : 4.2;
    const baseX = this.clampArena(f.x + f.facingX * placeDist);
    const baseZ = this.clampArena(f.z + f.facingZ * placeDist);
    const angle = Math.atan2(f.facingX, f.facingZ);
    const creativeMult = f.imaginationReleased ? 1.2 : 1;
    const sandboxMult = f.resonanceKind === "sandbox_game" && f.resonanceBuffTimer > 0 ? 1.25 : 1;
    for (let i = 0; i < count; i++) {
      const offset = (i - 1) * 1.45;
      const bx = this.clampArena(baseX + perpX * offset);
      const bz = this.clampArena(baseZ + perpZ * offset);
      if (!this.isSafeConstBlockSpot(bx, bz)) continue;
      let adjCount = 0;
      for (const w of this.walls) {
        if (w.ownerId === f.id && w.isConstBlock && Math.hypot(w.x - bx, w.z - bz) <= 3.2) {
          adjCount++;
        }
      }
      const structBonusPct = Math.min(30, adjCount * 10);
      const blockHp = Math.round(55 * (1 + structBonusPct / 100) * creativeMult * sandboxMult);
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: bx,
        z: bz,
        angle,
        width: 1.35,
        depth: 1.35,
        hp: blockHp,
        maxHp: blockHp,
        life: 24,
        maxLife: 24,
        color: i === 1 ? 16436245 : 16347926,
        isConstBlock: true,
        createdAt: this.elapsed + i * 1e-3,
        structBonusPct
      });
    }
    this.trimConstBlocks(f, maxBlocks);
    this.tryTriggerSpecialResonance(f);
  }
  executeConstBuildChoice(f, choice) {
    f.constMenuTimer = 0;
    if (f.skill2Cooldown > 0 || f.constTitanTimer > 0) return;
    const needed = choice === "jumppad" ? 2 : 3;
    const owned = this.walls.filter((w) => w.ownerId === f.id && w.isConstBlock).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    const cost = getEffectiveImagCost(f, WEAPONS.blocks.combat.skill2Imagination);
    if (owned.length < needed || f.imagination < cost) return;
    const consumed = owned.slice(0, needed);
    let cx = 0;
    let cz = 0;
    for (const b of consumed) {
      cx += b.x;
      cz += b.z;
      const idx = this.walls.indexOf(b);
      if (idx >= 0) this.walls.splice(idx, 1);
    }
    cx = this.clampArena(cx / consumed.length);
    cz = this.clampArena(cz / consumed.length);
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, WEAPONS.blocks.combat.skill2Cooldown);
    f.skillGlowTimer = 0.85;
    const creativeMult = f.imaginationReleased ? 1.2 : 1;
    const sandboxMult = f.resonanceKind === "sandbox_game" && f.resonanceBuffTimer > 0 ? 1.25 : 1;
    if (choice === "turret") {
      const ownTurrets = this.summons.filter((s) => s.ownerId === f.id && s.kind === "const_turret");
      if (ownTurrets.length >= 2) {
        const oi = this.summons.indexOf(ownTurrets[0]);
        if (oi >= 0) this.summons.splice(oi, 1);
      }
      const hp = Math.round(95 * creativeMult * sandboxMult);
      this.summons.push({
        id: `sum_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: "const_turret",
        x: cx,
        z: cz,
        vx: 0,
        vz: 0,
        facingX: f.facingX,
        facingZ: f.facingZ,
        radius: 0.9,
        hp,
        maxHp: hp,
        life: 14,
        maxLife: 14,
        color: 16347926,
        attackCooldown: 0.5,
        telegraphTimer: 0
      });
    } else if (choice === "jumppad") {
      const ownPads = this.jumpPads.filter((jp) => jp.ownerId === f.id && jp.isConstJumpPad);
      if (ownPads.length >= 2) {
        const oi = this.jumpPads.indexOf(ownPads[0]);
        if (oi >= 0) this.jumpPads.splice(oi, 1);
      }
      this.jumpPads.push({
        id: `pad_${this.nextEntityId++}`,
        ownerId: f.id,
        x: cx,
        z: cz,
        radius: 1.5,
        life: 16,
        maxLife: 16,
        isConstJumpPad: true
      });
    } else {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "const_shelter"));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: "const_shelter",
        x: cx,
        z: cz,
        dirX: 0,
        dirZ: 1,
        radius: 3.6,
        life: 10,
        maxLife: 10,
        tickTimer: 0,
        phase: 0,
        color: 16436245
      });
    }
    this.emit("creative_sfx", { kind: "block_build", isPlayer: f.isPlayer });
  }
  tryTriggerSpecialResonance(f) {
    if (f.resonanceGauge < 60 || f.resonanceBuffTimer > 0) return;
    const pairs = [
      { a: "animation", b: "editor", kind: "god_mad", title: "\u795E\u4F5C\u753BMAD", subtitle: "ANIMATION \xD7 EDITOR \u2014 \u624B\u63CF\u304D\xD7\u7DE8\u96C6\u9023\u643A\uFF01", color: "#facc15", procs: 6 },
      { a: "musician", b: "editor", kind: "music_video", title: "\u30DF\u30E5\u30FC\u30B8\u30C3\u30AF\u30D3\u30C7\u30AA", subtitle: "MUSICIAN \xD7 EDITOR \u2014 \u30EA\u30BA\u30E0\xD7\u52D5\u753B\u6295\u7A3F\u9023\u643A\uFF01", color: "#22d3ee", procs: 6 },
      { a: "construction", b: "programmer", kind: "sandbox_game", title: "\u30B5\u30F3\u30C9\u30DC\u30C3\u30AF\u30B9\u30B2\u30FC\u30E0", subtitle: "CONSTRUCTION \xD7 PROGRAMMER \u2014 \u5EFA\u7BC9\xD7\u30AE\u30DF\u30C3\u30AF\u9023\u52D5\uFF01", color: "#f97316", procs: 4 },
      { a: "animation", b: "musician", kind: "opening_op", title: "\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0\u6620\u50CF", subtitle: "ANIMATION \xD7 MUSICIAN \u2014 \u97F3\u697D\u540C\u671F\u30B3\u30F3\u30DC\uFF01", color: "#facc15", procs: 6 },
      { a: "construction", b: "cattia", kind: "cat_tower", title: "\u30AD\u30E3\u30C3\u30C8\u30BF\u30EF\u30FC", subtitle: "CONSTRUCTION \xD7 CATTIA \u2014 \u30D6\u30ED\u30C3\u30AF\u98DB\u3073\u304B\u304B\u308A\u9023\u643A\uFF01", color: "#93c5fd", procs: 4 },
      // TIME & STRIKE UPDATE Special Resonances (extensible table for future characters!)
      { a: "bowler", b: "chronos", kind: "time_strike", title: "\u6642\u9593\u5DEE\u30B9\u30C8\u30E9\u30A4\u30AF", subtitle: "BOWLER \xD7 CHRONOS \u2014 TIME STRIKE \u6642\u9593\u5DEE\u9023\u6483\uFF01", color: "#f97316", procs: 4 },
      { a: "bowler", b: "click", kind: "curve_edit", title: "\u8ECC\u9053\u7DE8\u96C6", subtitle: "BOWLER \xD7 CLICK \u2014 \u30AB\u30FC\u30BD\u30EB\u8ECC\u9053\u30EA\u30C0\u30A4\u30EC\u30AF\u30C8\uFF01", color: "#22d3ee", procs: 4 },
      { a: "bowler", b: "editor", kind: "hyper_bowling", title: "1024\u500D\u901F\u30DC\u30A6\u30EA\u30F3\u30B0", subtitle: "BOWLER \xD7 EDITOR \u2014 \u8D85\u9AD8\u901F\u30DC\u30A6\u30EA\u30F3\u30B0\u7403\u767A\u5C04\uFF01", color: "#a855f7", procs: 4 },
      { a: "bowler", b: "construction", kind: "custom_alley", title: "\u81EA\u4F5C\u30DC\u30A6\u30EA\u30F3\u30B0\u5834", subtitle: "BOWLER \xD7 CONSTRUCTION \u2014 \u30D6\u30ED\u30C3\u30AF\u53CD\u5C04\u30EC\u30FC\u30F3\uFF01", color: "#f97316", procs: 5 },
      { a: "chronos", b: "editor", kind: "timeline_edit", title: "\u6642\u9593\u8EF8\u7DE8\u96C6", subtitle: "CHRONOS \xD7 EDITOR \u2014 \u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u540C\u671F\u65AC\u6483\uFF01", color: "#eab308", procs: 4 },
      { a: "chronos", b: "animation", kind: "frame_stop", title: "\u30D5\u30EC\u30FC\u30E0\u505C\u6B62", subtitle: "CHRONOS \xD7 ANIMATION \u2014 \u6642\u9593\u505C\u6B62\xD7\u6B8B\u50CF\u30B3\u30F3\u30DC\uFF01", color: "#facc15", procs: 4 },
      { a: "chronos", b: "musician", kind: "time_rhythm", title: "\u6642\u9593\u3068\u30EA\u30BA\u30E0", subtitle: "CHRONOS \xD7 MUSICIAN \u2014 \u30EA\u30BA\u30E0\u6642\u9593\u5DEE\u885D\u6483\u6CE2\uFF01", color: "#eab308", procs: 4 }
    ];
    for (const pair of pairs) {
      if (f.characterId !== pair.a && f.characterId !== pair.b) continue;
      const otherChar = f.characterId === pair.a ? pair.b : pair.a;
      const ally = this.fighters.find(
        (ft) => ft.alive && ft.id !== f.id && ft.team === f.team && ft.characterId === otherChar
      );
      if (!ally) continue;
      if (pair.kind === "cat_tower" && this.getConstBlockCount(f.characterId === "construction" ? f.id : ally.id) <= 0) {
        continue;
      }
      f.resonanceGauge = 0;
      ally.resonanceGauge = 0;
      f.resonanceKind = pair.kind;
      ally.resonanceKind = pair.kind;
      f.resonanceBuffTimer = 10;
      ally.resonanceBuffTimer = 10;
      f.resonanceProcCd = 0;
      ally.resonanceProcCd = 0;
      f.resonanceProcsLeft = pair.procs;
      ally.resonanceProcsLeft = pair.procs;
      if (pair.kind === "music_video") {
        const ed = f.characterId === "editor" ? f : ally;
        this.awardEditorEngagement(ed, 4, 2);
        ed.editorResLikesLeft = Math.min(6, ed.editorResLikesLeft + 4);
      } else if (pair.kind === "sandbox_game") {
        const con = f.characterId === "construction" ? f : ally;
        const blocks = this.walls.filter((w) => w.ownerId === con.id && w.isConstBlock).slice(0, 2);
        for (const b of blocks) {
          this.itemBoxes.push({
            id: `box_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(b.x + 1.2),
            z: this.clampArena(b.z + 1.2),
            radius: 0.9,
            effect: "speed",
            life: 10,
            maxLife: 10
          });
        }
      } else if (pair.kind === "time_strike") {
        const bowler = f.characterId === "bowler" ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === "bowling_ball" || p.kind === "bowling_curve" || p.kind === "bowling_giant")) {
            if (!p.timeFrozenTimer || p.timeFrozenTimer <= 0) {
              p.frozenVx = p.vx * 1.25;
              p.frozenVz = p.vz * 1.25;
              p.vx = 0;
              p.vz = 0;
              p.damage = Math.round(p.damage * 1.2);
              p.timeFrozenTimer = 1.1;
            }
          }
        }
      } else if (pair.kind === "curve_edit") {
        const bowler = f.characterId === "bowler" ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === "bowling_ball" || p.kind === "bowling_curve")) {
            const target = this.findAutoAimTarget(bowler, "normal");
            if (target) {
              const spd = Math.hypot(p.vx, p.vz) || 14;
              const dx = target.x - p.x;
              const dz = target.z - p.z;
              const len = Math.hypot(dx, dz) || 1;
              p.vx = dx / len * spd * 1.15;
              p.vz = dz / len * spd * 1.15;
            }
          }
        }
      } else if (pair.kind === "hyper_bowling") {
        const bowler = f.characterId === "bowler" ? f : ally;
        this.spawnProjectile(
          bowler,
          "bowling_giant",
          bowler.facingX,
          bowler.facingZ,
          28,
          0.92,
          30,
          14,
          1.2,
          true,
          false,
          11032055,
          `res_hbowl_${this.nextAttackId++}`,
          false,
          0,
          { maxPierceHits: 3, pierceDmgDecay: 0.85, noUltCharge: true, spinAngle: 0 }
        );
      } else if (pair.kind === "custom_alley") {
        const bowler = f.characterId === "bowler" ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === "bowling_ball" || p.kind === "bowling_curve")) {
            p.bouncesLeft = Math.min(2, (p.bouncesLeft ?? 0) + 2);
            p.wallBounceable = true;
          }
        }
      } else if (pair.kind === "timeline_edit" || pair.kind === "frame_stop" || pair.kind === "time_rhythm") {
        const chr = f.characterId === "chronos" ? f : ally;
        this.triggerChronosMidnightBell(chr, `res_chr_${this.nextAttackId++}`, true);
      }
      this.emit("special_resonance", {
        kind: pair.kind,
        title: pair.title,
        subtitle: pair.subtitle,
        color: pair.color,
        isPlayerInvolved: f.isPlayer || ally.isPlayer
      });
      return;
    }
  }
  getBowlerPinCount(ownerId) {
    let count = 0;
    for (const s of this.summons) {
      if (s.ownerId === ownerId && s.kind === "bowling_pin" && s.hp > 0) count++;
    }
    return count;
  }
  getChronosRewindSample(f) {
    if (f.chronosHistory.length === 0) return null;
    const targetTime = this.elapsed - 3;
    let best = f.chronosHistory[0];
    for (const sample of f.chronosHistory) {
      if (sample.t <= targetTime) best = sample;
      else break;
    }
    return best;
  }
  registerBowlerFrameThrow(f) {
    f.bowlerFrameThrow = Math.min(2, f.bowlerFrameThrow + 1);
  }
  spawnBowlerPins(f) {
    this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === "bowling_pin"));
    f.bowlerFrameThrow = 0;
    f.bowlerPinsKnockedThisFrame = 0;
    const dist = this.resolveCastDist(f, 5.2, 3, 9);
    const apexX = this.clampArena(f.x + f.facingX * dist);
    const apexZ = this.clampArena(f.z + f.facingZ * dist);
    const fwdX = f.facingX;
    const fwdZ = f.facingZ;
    const rightX = -fwdZ;
    const rightZ = fwdX;
    const rowSpacing = 0.92;
    const colSpacing = 0.88;
    let idx = 0;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        const lat = (col - row * 0.5) * colSpacing;
        let px = this.clampArena(apexX + fwdX * (row * rowSpacing) + rightX * lat);
        let pz = this.clampArena(apexZ + fwdZ * (row * rowSpacing) + rightZ * lat);
        for (const ft of this.fighters) {
          if (!ft.alive) continue;
          const dx = px - ft.x;
          const dz = pz - ft.z;
          const d = Math.hypot(dx, dz);
          if (d < ft.radius + 0.65) {
            const len = d || 1;
            px = this.clampArena(ft.x + dx / len * (ft.radius + 0.72));
            pz = this.clampArena(ft.z + dz / len * (ft.radius + 0.72));
          }
        }
        this.summons.push({
          id: `pin_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "bowling_pin",
          x: px,
          z: pz,
          vx: 0,
          vz: 0,
          facingX: -fwdX,
          facingZ: -fwdZ,
          radius: 0.36,
          hp: 32,
          maxHp: 32,
          life: 15,
          maxLife: 15,
          color: 16777215,
          attackCooldown: 0,
          telegraphTimer: 0,
          pinIndex: idx++
        });
      }
    }
  }
  triggerBowlerPinChain(owner, hitPin, ball) {
    const hitPins = [];
    const queue = [{ pin: hitPin, depth: 0 }];
    const visited = /* @__PURE__ */ new Set([hitPin.id]);
    while (queue.length > 0 && hitPins.length < 10) {
      const cur = queue.shift();
      hitPins.push(cur.pin);
      if (cur.depth >= 3) continue;
      const chainRadius = ball.kind === "bowling_giant" ? 2.6 : 1.95;
      for (const s of this.summons) {
        if (s.kind !== "bowling_pin" || s.ownerId !== owner.id || s.hp <= 0 || visited.has(s.id)) continue;
        if (Math.hypot(s.x - cur.pin.x, s.z - cur.pin.z) <= chainRadius) {
          visited.add(s.id);
          queue.push({ pin: s, depth: cur.depth + 1 });
        }
      }
    }
    let cx = 0;
    let cz = 0;
    for (const pin of hitPins) {
      pin.hp = 0;
      pin.life = 0;
      cx += pin.x;
      cz += pin.z;
    }
    const knockedNow = hitPins.length;
    if (knockedNow === 0) return;
    cx /= knockedNow;
    cz /= knockedNow;
    this.summons = this.summons.filter((s) => !(s.kind === "bowling_pin" && s.hp <= 0));
    const aoeRadius = knockedNow >= 7 ? 4.8 : knockedNow >= 4 ? 3.8 : 2.6;
    const aoeDmg = Math.min(36, 10 + knockedNow * 2.5);
    const aoeKb = knockedNow >= 7 ? 15.5 : knockedNow >= 4 ? 10.5 : 6;
    const chainAtkId = `pinchain_${this.nextAttackId++}`;
    this.emit("slash", {
      x: cx,
      z: cz,
      angle: 0,
      radius: aoeRadius,
      arc: Math.PI * 2,
      color: knockedNow >= 7 ? 16436245 : 16347926,
      weaponId: "bowling",
      isHeavy: knockedNow >= 4
    });
    for (const enemy of this.fighters) {
      if (!enemy.alive || enemy.id === owner.id || enemy.team === owner.team) continue;
      const dx = enemy.x - cx;
      const dz = enemy.z - cz;
      const d = Math.hypot(dx, dz);
      if (d <= aoeRadius + enemy.radius) {
        const len = d || 1;
        this.applyDamage(enemy, owner, Math.round(aoeDmg), dx / len * aoeKb, dz / len * aoeKb, 16347926, knockedNow >= 4, {
          attackId: chainAtkId,
          hitStopTier: knockedNow >= 7 ? "heavy" : "normal",
          noUltCharge: ball.isBowlerUltBall
        });
      }
    }
    this.emit("time_strike_sfx", { kind: "pin_crash", count: knockedNow, isPlayer: owner.isPlayer });
    if (!ball.isBowlerUltBall) {
      owner.bowlerPinsKnockedThisFrame = Math.min(10, owner.bowlerPinsKnockedThisFrame + knockedNow);
      const remaining = this.getBowlerPinCount(owner.id);
      if (remaining === 0 && owner.bowlerPinsKnockedThisFrame >= 10) {
        if (owner.bowlerFrameThrow <= 1) {
          owner.bowlerStrikeStreak = Math.min(3, owner.bowlerStrikeStreak + 1);
          if (owner.bowlerStrikeStreak >= 3) {
            owner.bowlerNextBonus = "turkey";
            owner.bowlerBannerText = "TURKEY!!";
            owner.bowlerBannerTimer = 2.4;
            this.emit("bowler_banner", {
              text: "TURKEY!!",
              sub: "3\u9023\u7D9A\u30B9\u30C8\u30E9\u30A4\u30AF \u2014 \u6B21\u901A\u5E38\u7403\u304C\u5DE8\u5927\u5316\uFF01",
              color: "#facc15",
              isPlayer: owner.isPlayer
            });
            this.emit("time_strike_sfx", { kind: "turkey", isPlayer: owner.isPlayer });
            if (owner.isPlayer) {
              this.emitCustomBanter(owner, "\u300C3\u9023\u7D9A\u30B9\u30C8\u30E9\u30A4\u30AF\uFF01\uFF01\u300D", "\u300C\u305D\u306E\u8ABF\u5B50\u3060\uFF01\u300D", "#facc15", true);
            }
          } else {
            owner.bowlerNextBonus = "strike";
            owner.bowlerBannerText = "STRIKE!!";
            owner.bowlerBannerTimer = 2;
            this.emit("bowler_banner", {
              text: "STRIKE!!",
              sub: "\u6B21\u306E\u901A\u5E38\u653B\u6483\u30C0\u30E1\u30FC\u30B8 +30%",
              color: "#ef4444",
              isPlayer: owner.isPlayer
            });
            this.emit("time_strike_sfx", { kind: "strike", isPlayer: owner.isPlayer });
            if (owner.isPlayer) {
              this.emitCustomBanter(owner, "\u300C\u3088\u3063\u3057\u3083\u3042\uFF01\uFF01\u300D", "\u300C\u4ECA\u306E\u306F\u5B8C\u74A7\u3060\uFF01\u300D", "#ef4444", true);
            }
          }
        } else {
          owner.bowlerStrikeStreak = 0;
          owner.imagination = Math.min(owner.maxImagination, owner.imagination + 15);
          owner.bowlerBannerText = "SPARE!";
          owner.bowlerBannerTimer = 1.8;
          this.emit("bowler_banner", {
            text: "SPARE!",
            sub: "\u7A7A\u60F3\u529B +15 \u56DE\u5FA9",
            color: "#f97316",
            isPlayer: owner.isPlayer
          });
          this.emit("time_strike_sfx", { kind: "strike", isPlayer: owner.isPlayer });
        }
        owner.bowlerFrameThrow = 0;
        owner.bowlerPinsKnockedThisFrame = 0;
      } else if (owner.bowlerFrameThrow >= 2) {
        owner.bowlerStrikeStreak = 0;
        owner.bowlerBannerText = "OPEN FRAME";
        owner.bowlerBannerTimer = 1.4;
      }
    }
  }
  triggerChronosMidnightBell(f, attackId, isResonance = false) {
    if (!isResonance) {
      f.chronosClockHours = 0;
    }
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: "chronos_midnight_bell",
      x: f.x,
      z: f.z,
      dirX: f.facingX,
      dirZ: f.facingZ,
      radius: 4.8,
      life: 0.65,
      maxLife: 0.65,
      tickTimer: 0,
      phase: 0,
      color: 15381256
    });
    const bellAtkId = `${attackId}_bell`;
    for (const enemy of this.fighters) {
      if (!enemy.alive || enemy.id === f.id || enemy.team === f.team) continue;
      const dx = enemy.x - f.x;
      const dz = enemy.z - f.z;
      const d = Math.hypot(dx, dz);
      if (d <= 4.8 + enemy.radius) {
        const len = d || 1;
        this.applyDamage(enemy, f, 22, dx / len * 9, dz / len * 9, 16436245, true, {
          attackId: bellAtkId,
          hitStopTier: "heavy",
          noUltCharge: isResonance
        });
        enemy.slowTimer = Math.max(enemy.slowTimer, 1.8);
        enemy.slowFactor = Math.min(enemy.slowFactor, 0.72);
      }
    }
    this.emit("time_strike_sfx", { kind: "midnight_bell", isPlayer: f.isPlayer });
  }
  isSkill1Active(f) {
    if (f.weaponId === "umbrella") return f.parryTimer > 0;
    if (f.weaponId === "enigma") return f.unknownCannonTimer > 0;
    if (f.weaponId === "eraser") return f.nullShieldTimer > 0;
    return false;
  }
  isSkill2Active(f) {
    if (f.weaponId === "railway") return f.rideTimer > 0;
    if (f.weaponId === "enigma") return f.unknownSeparatedTimer > 0 || f.unknownRushTimer > 0;
    if (f.weaponId === "eraser") return f.nullWingTimer > 0;
    if (f.weaponId === "mouse") return f.clickMenuTimer > 0;
    if (f.weaponId === "laptop") return f.progOptimizeTimer > 0;
    if (f.weaponId === "glasses") return f.editorHyperTimer > 0;
    if (f.weaponId === "catheadband") return this.zones.some((z) => z.ownerId === f.id && z.kind === "cattia_purr_zone");
    if (f.weaponId === "headphones") return f.musicBpmTimer > 0;
    if (f.weaponId === "blocks") return f.constTitanShieldTimer > 0;
    return false;
  }
  isUltActive(f) {
    if (f.weaponId === "enigma") return f.unknownPossessedTimer > 0;
    if (f.weaponId === "eraser") return f.nullUltComboTimer > 0;
    if (f.weaponId === "laptop") return this.zones.some((z) => z.ownerId === f.id && z.kind === "prog_game_world");
    if (f.weaponId === "glasses") return f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0;
    if (f.weaponId === "catheadband") return this.summons.some((s) => s.ownerId === f.id && s.kind === "cattia_giant_cat");
    if (f.weaponId === "flipbook") return f.animOverdriveTimer > 0;
    if (f.weaponId === "headphones") return f.musicClimaxTimer > 0;
    if (f.weaponId === "blocks") return f.constTitanTimer > 0;
    if (f.weaponId === "bowling") return f.bowlerUltTimer > 0;
    if (f.weaponId === "pocketwatch") return this.zones.some((z) => z.ownerId === f.id && z.kind === "chronos_clock_break");
    return false;
  }
  canUseSkill1(f) {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (f.skill1PendingCd || this.isSkill1Active(f) || f.skill1Cooldown > 0) return false;
    if (f.characterId === "unknown" && f.unknownSeparatedTimer > 0) return false;
    if (f.characterId === "editor" && f.editorGlassesLostTimer > 0) return false;
    const cost = getEffectiveImagCost(f, WEAPONS[f.weaponId].combat.skill1Imagination);
    return f.imagination >= cost;
  }
  canUseSkill2(f) {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (f.skill2PendingCd || this.isSkill2Active(f) || f.skill2Cooldown > 0) return false;
    if (f.characterId === "unknown" && f.unknownSeparatedTimer > 0) return false;
    if (f.characterId === "editor" && f.editorGlassesLostTimer > 0) return false;
    if (f.characterId === "mirror" && this.findBestMirrorClone(f) === null) return false;
    if (f.characterId === "construction" && f.constTitanTimer <= 0) return true;
    const isUnknownPos = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
    const cost = isUnknownPos ? 20 : getEffectiveImagCost(f, WEAPONS[f.weaponId].combat.skill2Imagination);
    return f.imagination >= cost;
  }
  canUseUlt(f) {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (f.ultPendingCd || this.isUltActive(f) || f.ultCooldown > 0) return false;
    if (f.ultGauge < 100) return false;
    if (f.characterId === "unknown" && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) return false;
    if (f.characterId === "editor" && f.editorGlassesLostTimer > 0) return false;
    return true;
  }
  hasResonancePartner(f) {
    const partnerMap = {
      programmer: ["editor", "construction"],
      editor: ["programmer", "animation", "musician", "bowler", "chronos"],
      animation: ["editor", "musician", "chronos"],
      musician: ["editor", "animation", "chronos"],
      construction: ["programmer", "cattia", "bowler"],
      cattia: ["construction"],
      click: ["bowler"],
      bowler: ["chronos", "click", "editor", "construction"],
      chronos: ["bowler", "editor", "animation", "musician"]
    };
    const targets = partnerMap[f.characterId];
    if (!targets) return false;
    return this.fighters.some((other) => other.id !== f.id && other.team === f.team && targets.includes(other.characterId));
  }
  getActiveResonanceForTeam(team) {
    for (const z of this.zones) {
      if (z.kind === "prog_game_world" && z.resonanceActive) {
        const owner = this.fighters.find((f) => f.id === z.ownerId);
        if (owner && owner.team === team) return z;
      }
    }
    return null;
  }
  clampArena(v) {
    return Math.max(-ARENA_HALF_SIZE + 1.5, Math.min(ARENA_HALF_SIZE - 1.5, v));
  }
};

// src/ai/cpuController.ts
var DIFF_CONFIG = {
  easy: { reaction: 0.45, skillRate: 0.25, dodgeRate: 0.18, aimJitter: 0.26 },
  normal: { reaction: 0.24, skillRate: 0.52, dodgeRate: 0.42, aimJitter: 0.13 },
  hard: { reaction: 0.14, skillRate: 0.78, dodgeRate: 0.68, aimJitter: 0.06 },
  expert: { reaction: 0.07, skillRate: 0.94, dodgeRate: 0.88, aimJitter: 0.02 }
};
var CpuController = class {
  memory = /* @__PURE__ */ new Map();
  difficulty = "normal";
  reset() {
    this.memory.clear();
  }
  computeInput(sim, f, dt) {
    const out = {
      moveX: 0,
      moveZ: 0,
      aimX: f.facingX,
      aimZ: f.facingZ,
      attackHeld: false,
      dashPressed: false,
      skill1Pressed: false,
      skill2Pressed: false,
      ultPressed: false,
      releaseTogglePressed: false,
      parryPressed: false,
      switchSlot: -1
    };
    if (!f.alive) return out;
    if (f.cpuBehavior === "passive") return out;
    const isStationary = f.cpuBehavior === "stationary_attack";
    let mem = this.memory.get(f.id);
    if (!mem) {
      mem = {
        strafeSign: Math.random() < 0.5 ? 1 : -1,
        strafeTimer: 1.5 + Math.random() * 2,
        decisionTimer: Math.random() * 0.2,
        targetId: null,
        wantCharge: false,
        switchTimer: 9 + Math.random() * 10,
        lastX: f.x,
        lastZ: f.z,
        stuckTimer: 0
      };
      this.memory.set(f.id, mem);
    }
    if (!isStationary) {
      const movedDist = Math.hypot(f.x - mem.lastX, f.z - mem.lastZ);
      if (movedDist < 0.35 * dt) {
        mem.stuckTimer += dt;
        if (mem.stuckTimer > 0.45) {
          mem.strafeSign = -mem.strafeSign;
          mem.strafeTimer = 1.4;
          mem.stuckTimer = 0;
        }
      } else {
        mem.stuckTimer = Math.max(0, mem.stuckTimer - dt * 2);
      }
    }
    mem.lastX = f.x;
    mem.lastZ = f.z;
    const cfg = DIFF_CONFIG[this.difficulty];
    mem.strafeTimer -= dt;
    mem.decisionTimer -= dt;
    mem.switchTimer -= dt;
    if (mem.strafeTimer <= 0) {
      mem.strafeSign = -mem.strafeSign;
      mem.strafeTimer = 1.2 + Math.random() * 2.2;
    }
    if (f.weapons.length > 1 && mem.switchTimer <= 0 && f.switchCooldown <= 0) {
      out.switchSlot = (f.activeSlot + 1) % f.weapons.length;
      mem.switchTimer = 12 + Math.random() * 12;
    }
    let target = null;
    let bestScore = Infinity;
    for (const other of sim.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      const dist2 = Math.hypot(other.x - f.x, other.z - f.z);
      const hpWeight = other.hp / other.maxHp * 5;
      const score = dist2 + hpWeight;
      if (score < bestScore) {
        bestScore = score;
        target = other;
      }
    }
    for (const s of sim.summons) {
      if (s.kind !== "unknown_soul" || s.ownerId === f.id || s.hp <= 0) continue;
      const sOwner = sim.fighters.find((ft) => ft.id === s.ownerId);
      if (sOwner && sOwner.team === f.team) continue;
      const dist2 = Math.hypot(s.x - f.x, s.z - f.z);
      if (dist2 <= 10.5) {
        const score = dist2 + s.hp / Math.max(1, s.maxHp) * 3.5;
        if (score < bestScore) {
          bestScore = score;
          target = s;
        }
      }
    }
    if (!isStationary && f.characterId === "editor") {
      const allyGameWorld = sim.zones.find((z) => {
        if (z.kind !== "prog_game_world") return false;
        const zOwner = sim.fighters.find((ft) => ft.id === z.ownerId);
        return Boolean(zOwner && zOwner.team === f.team);
      });
      if (allyGameWorld) {
        const dZone = Math.hypot(allyGameWorld.x - f.x, allyGameWorld.z - f.z);
        if (dZone > allyGameWorld.radius * 0.72) {
          out.moveX = (allyGameWorld.x - f.x) / (dZone || 1);
          out.moveZ = (allyGameWorld.z - f.z) / (dZone || 1);
          out.aimX = out.moveX;
          out.aimZ = out.moveZ;
          return out;
        }
      }
    } else if (f.characterId === "programmer" && f.ultGauge >= 100) {
      const hasAllyEditor = sim.fighters.some((ft) => ft.alive && ft.team === f.team && ft.characterId === "editor");
      const hasActiveWorld = sim.zones.some((z) => z.ownerId === f.id && z.kind === "prog_game_world");
      if (hasAllyEditor && !hasActiveWorld && target && Math.hypot(target.x - f.x, target.z - f.z) < 15) {
        out.ultPressed = true;
      }
    }
    if (!target) return out;
    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 1e-3;
    const dirX = dx / dist;
    const dirZ = dz / dist;
    const decoyJitter = f.cattiaDecoyTimer > 0 ? Math.sin(sim.elapsed * 19 + f.z) * 0.72 : 0;
    const jitter = Math.sin(sim.elapsed * 3.7 + f.x) * cfg.aimJitter + decoyJitter;
    const baseAng = Math.atan2(dirZ, dirX) + jitter;
    out.aimX = Math.cos(baseAng);
    out.aimZ = Math.sin(baseAng);
    const wDef = WEAPONS[f.weaponId];
    const pref = wDef.combat.preferredRange;
    const lowHp = f.hp < f.maxHp * 0.28;
    if (!isStationary) {
      let moveX = 0;
      let moveZ = 0;
      if (lowHp && dist < 11) {
        moveX -= dirX * 0.9;
        moveZ -= dirZ * 0.9;
      } else if (dist > pref + 1.5) {
        moveX += dirX;
        moveZ += dirZ;
      } else if (dist < pref - 2.4 && pref > 6) {
        moveX -= dirX * 0.7;
        moveZ -= dirZ * 0.7;
      }
      moveX += -dirZ * mem.strafeSign * 0.65;
      moveZ += dirX * mem.strafeSign * 0.65;
      for (const ob of CITY_CROSSING_OBSTACLES) {
        const ox = f.x - ob.x;
        const oz = f.z - ob.z;
        const avoidR = Math.max(ob.w, ob.d) * 0.5 + 2.1;
        const od = Math.hypot(ox, oz);
        if (od < avoidR && od > 0.01) {
          const push = (avoidR - od) / avoidR;
          const nx = ox / od;
          const nz = oz / od;
          moveX += nx * push * 2.1 + -nz * mem.strafeSign * push * 1.1;
          moveZ += nz * push * 2.1 + nx * mem.strafeSign * push * 1.1;
        }
      }
      if (Math.abs(f.x) > 25) moveX -= Math.sign(f.x) * 1.2;
      if (Math.abs(f.z) > 25) moveZ -= Math.sign(f.z) * 1.2;
      const mLen = Math.hypot(moveX, moveZ);
      if (mLen > 0.01) {
        out.moveX = moveX / mLen;
        out.moveZ = moveZ / mLen;
      }
    }
    let incomingThreat = false;
    let incomingUnparryable = false;
    for (const p of sim.projectiles) {
      if (p.ownerId === f.id) continue;
      const pd = Math.hypot(p.x - f.x, p.z - f.z);
      if (pd < 5.8) {
        const dot = (f.x - p.x) * p.vx + (f.z - p.z) * p.vz;
        if (dot > 0) {
          incomingThreat = true;
          if (p.unparryable) incomingUnparryable = true;
          break;
        }
      }
    }
    if (!isStationary && incomingThreat && Math.random() < cfg.dodgeRate * dt * 8) {
      if (!incomingUnparryable && f.universalParryCooldown <= 0 && Math.random() < (this.difficulty === "expert" ? 0.42 : this.difficulty === "hard" ? 0.3 : 0.18)) {
        out.parryPressed = true;
      } else if (f.weaponId === "umbrella" && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination) {
        out.skill1Pressed = true;
      } else if (f.dashCooldown <= 0) {
        out.dashPressed = true;
      }
    }
    if (mem.decisionTimer <= 0) {
      mem.decisionTimer = cfg.reaction;
      if (f.characterId === "click" && f.clickMenuTimer > 0) {
        if (lowHp || incomingThreat) out.clickMenuChoice = "protect";
        else if (isStationary || dist < 4.5) out.clickMenuChoice = "attack";
        else out.clickMenuChoice = "move";
        return out;
      }
      if (f.characterId === "null") {
        const curFatigue = f.nullFatigue[f.nullForm];
        if (f.releaseCooldown <= 0 && (curFatigue >= 2 || f.nullForm === "shot" && dist < 3.5 || f.nullForm !== "shot" && dist > 7.5)) {
          out.releaseTogglePressed = true;
          return out;
        }
      } else if (f.characterId === "unknown") {
        if (f.unknownSeparatedTimer <= 0 && !f.imaginationReleased && f.releaseCooldown <= 0 && f.imagination >= 45 && dist < 4.5 && Math.random() < cfg.skillRate * 0.55) {
          out.releaseTogglePressed = true;
          return out;
        } else if (f.imaginationReleased && (f.imagination < 12 || dist > 8.5)) {
          out.releaseTogglePressed = true;
          return out;
        }
      } else {
        if (!f.imaginationReleased && f.releaseCooldown <= 0 && f.imagination >= 55 && dist < pref + 5.5) {
          if (Math.random() < cfg.skillRate * 0.32) {
            out.releaseTogglePressed = true;
            return out;
          }
        } else if (f.imaginationReleased && (f.imagination < 14 || dist > 18)) {
          out.releaseTogglePressed = true;
          return out;
        }
      }
      if (f.ultGauge >= 100 && dist < 13.5 && !(f.characterId === "unknown" && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) && Math.random() < cfg.skillRate) {
        out.ultPressed = true;
        return out;
      }
      if (f.characterId === "unknown") {
        const sep = f.unknownSeparatedTimer > 0;
        const pos = f.unknownPossessedTimer > 0;
        if (pos) {
          if (!isStationary && f.skill2Cooldown <= 0 && f.imagination >= 20 && dist > 4.2 && dist < 11.5 && Math.random() < cfg.skillRate * 0.72) {
            out.skill2Pressed = true;
            return out;
          }
          if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist > 3.5 && dist < 16 && Math.random() < cfg.skillRate * 0.6) {
            out.skill1Pressed = true;
            return out;
          }
        } else if (!sep) {
          if (f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && dist < 11 && Math.random() < cfg.skillRate * 0.45) {
            out.skill2Pressed = true;
            return out;
          }
          if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist > 4 && dist < 16 && Math.random() < cfg.skillRate * 0.55) {
            out.skill1Pressed = true;
            return out;
          }
        }
      } else if (f.characterId === "null") {
        if ((incomingThreat || dist < 4) && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && f.nullFatigue.shield < 3 && Math.random() < cfg.skillRate * 0.62) {
          out.skill1Pressed = true;
          return out;
        }
        if (!isStationary && f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && f.nullFatigue.wing < 3 && (dist > 6.5 || lowHp) && Math.random() < cfg.skillRate * 0.52) {
          if (lowHp) {
            out.aimX = -dirX;
            out.aimZ = -dirZ;
          }
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === "mirror") {
        const hasClone = sim.findBestMirrorClone(f) !== null;
        if (!hasClone && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist < 12 && Math.random() < cfg.skillRate * 0.72) {
          out.skill1Pressed = true;
          return out;
        }
        if (!isStationary && hasClone && f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && (incomingThreat || lowHp || dist < 4.5) && Math.random() < cfg.skillRate * 0.65) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === "click") {
        if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist > 3.5 && dist < 9.5 && Math.random() < cfg.skillRate * 0.65) {
          out.skill1Pressed = true;
          return out;
        }
        if (f.skill2Cooldown <= 0 && f.clickMenuTimer <= 0 && f.imagination >= wDef.combat.skill2Imagination && (lowHp || dist < 5 || dist > 9) && Math.random() < cfg.skillRate * 0.55) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === "programmer") {
        const costMult = f.progChaos >= 80 ? 1.2 : f.progChaos <= 20 ? 0.8 : 1;
        const s1Cost = Math.round(wDef.combat.skill1Imagination * costMult);
        const s2Cost = Math.round(wDef.combat.skill2Imagination * costMult);
        const hasOwnBugZone = sim.zones.some((z) => z.ownerId === f.id && z.kind === "bug_space");
        const disadvantaged = lowHp || f.slowTimer > 0 || dist < 4.8 || f.progChaos >= 80 && f.imagination < 45;
        if (f.skill2Cooldown <= 0 && f.imagination >= s2Cost && (disadvantaged || hasOwnBugZone && f.imagination < 35) && Math.random() < cfg.skillRate * 0.72) {
          out.skill2Pressed = true;
          return out;
        }
        if (f.skill1Cooldown <= 0 && f.imagination >= s1Cost && dist < 11.5 && f.progChaos < 90 && Math.random() < cfg.skillRate * 0.68) {
          let cx = target.x;
          let cz = target.z;
          let clusterCount = 1;
          for (const other of sim.fighters) {
            if (!other.alive || other.id === f.id) continue;
            if (Math.hypot(other.x - target.x, other.z - target.z) <= 5) {
              cx += other.x;
              cz += other.z;
              clusterCount++;
            }
          }
          cx /= clusterCount;
          cz /= clusterCount;
          const cdx = cx - f.x;
          const cdz = cz - f.z;
          const cLen = Math.hypot(cdx, cdz) || 1;
          out.aimX = cdx / cLen;
          out.aimZ = cdz / cLen;
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === "editor") {
        if (!isStationary && f.editorGlassesLostTimer > 0) {
          const gdx = f.editorGlassesX - f.x;
          const gdz = f.editorGlassesZ - f.z;
          const gd = Math.hypot(gdx, gdz) || 1;
          out.moveX = gdx / gd;
          out.moveZ = gdz / gd;
          if (gd > 3.5 && f.dashCooldown <= 0) out.dashPressed = true;
          return out;
        }
        if (!isStationary && f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && dist >= 3.2 && dist <= 11.5 && Math.random() < cfg.skillRate * 0.68) {
          out.skill2Pressed = true;
          return out;
        }
        if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist >= 3 && dist <= 9.5 && Math.random() < cfg.skillRate * 0.62) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === "cattia") {
        if (sim.canUseSkill2(f) && (f.hp < f.maxHp * 0.72 || incomingThreat) && Math.random() < cfg.skillRate * 0.75) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && dist >= 3 && dist <= 8.2 && Math.random() < cfg.skillRate * 0.65) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === "animation") {
        if (!isStationary && sim.canUseSkill1(f) && dist >= 3.2 && dist <= 7.2 && Math.random() < cfg.skillRate * 0.68) {
          out.skill1Pressed = true;
          return out;
        }
        if (sim.canUseSkill2(f) && f.animHasRecordedAttack && dist <= 4.8 && Math.random() < cfg.skillRate * 0.6) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === "musician") {
        if (sim.canUseSkill1(f) && (incomingThreat || dist <= 6.8) && Math.random() < cfg.skillRate * 0.7) {
          out.skill1Pressed = true;
          return out;
        }
        if (sim.canUseSkill2(f) && dist <= 13 && Math.random() < cfg.skillRate * 0.52) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === "construction") {
        if (f.constMenuTimer > 0) {
          const blocks = sim.getConstBlockCount(f.id);
          if (blocks >= 3) out.constBuildChoice = lowHp ? "shelter" : "turret";
          else if (blocks >= 2) out.constBuildChoice = "jumppad";
          return out;
        }
        if (f.constTitanTimer > 0) {
          if (sim.canUseSkill1(f) && dist <= 6 && Math.random() < cfg.skillRate * 0.75) {
            out.skill1Pressed = true;
            return out;
          }
          if (sim.canUseSkill2(f) && (incomingThreat || lowHp) && Math.random() < cfg.skillRate * 0.65) {
            out.skill2Pressed = true;
            return out;
          }
        } else {
          const blocks = sim.getConstBlockCount(f.id);
          if (blocks >= 3 && f.skill2Cooldown <= 0 && f.imagination >= 25 && Math.random() < cfg.skillRate * 0.62) {
            out.skill2Pressed = true;
            return out;
          }
          if (sim.canUseSkill1(f) && blocks < (f.imaginationReleased ? 10 : 5) && dist <= 10.5 && Math.random() < cfg.skillRate * 0.68) {
            out.skill1Pressed = true;
            return out;
          }
        }
      } else if (f.characterId === "bowler") {
        const pinCount = sim.getBowlerPinCount(f.id);
        if (pinCount === 0 && sim.canUseSkill2(f) && dist >= 4 && dist <= 10.5 && Math.random() < cfg.skillRate * 0.65) {
          out.skill2Pressed = true;
          return out;
        }
        if (pinCount > 0) {
          const pin = sim.summons.find((s) => s.ownerId === f.id && s.kind === "bowling_pin" && s.hp > 0);
          if (pin && Math.hypot(pin.x - target.x, pin.z - target.z) <= 5.2) {
            const pdx = pin.x - f.x;
            const pdz = pin.z - f.z;
            const pl = Math.hypot(pdx, pdz) || 1;
            out.aimX = pdx / pl;
            out.aimZ = pdz / pl;
          }
        }
        if (sim.canUseSkill1(f) && dist >= 4.5 && dist <= 14 && Math.random() < cfg.skillRate * 0.62) {
          out.curveSpin = mem.strafeSign * 0.65;
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === "chronos") {
        const rewindSample = sim.getChronosRewindSample(f);
        if (sim.canUseSkill2(f) && rewindSample && rewindSample.hp - f.hp >= 28 && f.hp < f.maxHp * 0.68 && Math.random() < cfg.skillRate * 0.78) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && dist <= 8.5 && Math.random() < cfg.skillRate * 0.68) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.imagination >= 30 && Math.random() < cfg.skillRate * 0.45) {
        if (f.skill1Cooldown <= 0 && dist < pref + 3.5) {
          out.skill1Pressed = true;
          return out;
        }
        const isMoveSkill2 = f.characterId === "shigure" || f.characterId === "rail";
        if (!(isStationary && isMoveSkill2) && f.skill2Cooldown <= 0 && dist < pref + 5) {
          out.skill2Pressed = true;
          return out;
        }
      }
      mem.wantCharge = f.imagination > 50 && Math.random() < 0.25;
    }
    const effectiveRange = f.characterId === "null" ? f.nullForm === "shot" ? 12.5 : f.nullForm === "blade" ? 4.4 : 3.4 : pref + 2.8;
    const minImag = f.characterId === "unknown" && f.unknownPossessedTimer > 0 ? 3 : wDef.combat.normalImagination;
    if (dist <= effectiveRange && f.imagination >= minImag) {
      if (mem.wantCharge) {
        out.attackHeld = f.chargeTimer < wDef.combat.chargeTime + 0.05;
        if (!out.attackHeld) mem.wantCharge = false;
      } else {
        out.attackHeld = f.attackCooldown <= 0 && !f.wasAttackHeld;
      }
    }
    return out;
  }
};

// src/input/inputManager.ts
var TOUCH_DRAG_THRESHOLD_PX = 14;
var InputManager = class {
  keys = /* @__PURE__ */ new Set();
  mouseDown = false;
  wasPcAttackHeld = false;
  hasMouseMoved = false;
  mouseNdcX = 0;
  mouseNdcY = 0;
  lastAimX = 0;
  lastAimZ = -1;
  // PC Auto-Aim setting (off by default; Shift+Attack/Skill also triggers auto-aim anytime)
  pcAutoAim = false;
  // One-shot queued triggers
  dashQueued = false;
  skill1Queued = false;
  skill2Queued = false;
  ultQueued = false;
  releaseToggleQueued = false;
  parryQueued = false;
  switchSlotQueued = -1;
  clickMenuChoiceQueued = null;
  constBuildChoiceQueued = null;
  curveSpin = 0.5;
  prevPadButtons = [];
  // Touch / tablet state
  isTouchDevice = false;
  touchControlsVisible = false;
  touchMode = "auto";
  touchMoveX = 0;
  touchMoveZ = 0;
  touchAimX = 0;
  touchAimZ = 0;
  touchFiring = false;
  touchAttackSeenBySim = false;
  pendingTapAttack = false;
  oneShotAimX = null;
  oneShotAimZ = null;
  oneShotAimDist = void 0;
  oneShotAutoAim = false;
  preserveFacingOnNextSample = false;
  // Simultaneous multi-touch pointer tracking
  leftStickPointerId = null;
  rightStickPointerId = null;
  rightStickMoved = false;
  leftOrigin = { x: 0, y: 0 };
  rightOrigin = { x: 0, y: 0 };
  rightStickDownPos = { x: 0, y: 0 };
  // Drag-to-aim / quick-tap skill button tracking (Q / E / R)
  skillPointerId = null;
  activeSkillAim = null;
  activeSkillBtn = null;
  skillOrigin = { x: 0, y: 0 };
  skillDownPos = { x: 0, y: 0 };
  skillAimX = 0;
  skillAimZ = 0;
  skillMoved = false;
  canvas;
  onPauseToggle;
  onUserGesture;
  aimResolver;
  autoAimResolver;
  // Touch UI refs
  touchLayer = null;
  leftKnob = null;
  rightKnob = null;
  rightBase = null;
  btnS1 = null;
  btnS2 = null;
  btnUlt = null;
  btnDash = null;
  btnRelease = null;
  btnParry = null;
  constructor(canvas, aimResolver, onPauseToggle, onUserGesture, autoAimResolver) {
    this.canvas = canvas;
    this.aimResolver = aimResolver;
    this.onPauseToggle = onPauseToggle;
    this.onUserGesture = onUserGesture;
    this.autoAimResolver = autoAimResolver ?? (() => null);
    this.isTouchDevice = this.detectTouchDevice();
    this.bindKeyboardAndMouse();
    this.buildTouchControls();
  }
  setPcAutoAim(enabled) {
    this.pcAutoAim = enabled;
  }
  isPcAutoAimActive() {
    return this.pcAutoAim || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
  }
  detectTouchDevice() {
    const ua = navigator.userAgent || "";
    const maxTouch = navigator.maxTouchPoints ?? 0;
    const isIPadDesktopUA = /Macintosh/i.test(ua) && maxTouch > 1;
    const isMobileUA = /iPad|iPhone|iPod|Android|Tablet|Mobile/i.test(ua);
    const hasCoarse = typeof window.matchMedia === "function" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches);
    const hasTouch = "ontouchstart" in window || maxTouch > 1;
    return isIPadDesktopUA || isMobileUA || hasCoarse || hasTouch;
  }
  setTouchVisibility(visible, mode) {
    this.touchControlsVisible = visible;
    this.touchMode = mode;
    this.applyTouchVisibility();
  }
  applyTouchVisibility() {
    if (!this.touchLayer) return;
    const show = this.touchControlsVisible && (this.touchMode === "on" || this.touchMode === "auto" && this.isTouchDevice);
    this.touchLayer.style.display = show ? "block" : "none";
    document.body.classList.toggle("touch-ui-active", show);
  }
  isTouchVisible() {
    return this.touchLayer !== null && this.touchLayer.style.display !== "none";
  }
  getAimPreview(player) {
    if (!player || !player.alive) {
      return { active: false, strong: false, action: "normal", dirX: 0, dirZ: -1, chargeRatio: 0 };
    }
    const wDef = WEAPONS[player.weaponId];
    const chargeRatio = player.isCharging ? Math.max(0, Math.min(1, player.chargeTimer / Math.max(0.1, wDef.combat.chargeTime))) : 0;
    if (this.activeSkillAim) {
      if (this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
        return {
          active: true,
          strong: true,
          action: this.activeSkillAim,
          dirX: this.skillAimX,
          dirZ: this.skillAimZ,
          chargeRatio: 0
        };
      }
      const target = this.autoAimResolver(this.activeSkillAim);
      return {
        active: true,
        strong: true,
        action: this.activeSkillAim,
        dirX: target ? target.dirX : player.facingX,
        dirZ: target ? target.dirZ : player.facingZ,
        chargeRatio: 0,
        autoAimLocked: target !== null,
        targetX: target?.x,
        targetZ: target?.z
      };
    }
    if (this.rightStickPointerId !== null) {
      const action = chargeRatio >= 1 ? "charge" : "normal";
      if (this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
        return {
          active: true,
          strong: true,
          action,
          dirX: this.touchAimX,
          dirZ: this.touchAimZ,
          chargeRatio
        };
      }
      const target = this.autoAimResolver(action);
      return {
        active: true,
        strong: true,
        action,
        dirX: target ? target.dirX : player.facingX,
        dirZ: target ? target.dirZ : player.facingZ,
        chargeRatio,
        autoAimLocked: target !== null,
        targetX: target?.x,
        targetZ: target?.z
      };
    }
    const pcAuto = this.isPcAutoAimActive();
    if (this.mouseDown || player.isCharging) {
      const action = chargeRatio >= 1 ? "charge" : "normal";
      if (pcAuto) {
        const target = this.autoAimResolver(action);
        if (target) {
          return {
            active: true,
            strong: true,
            action,
            dirX: target.dirX,
            dirZ: target.dirZ,
            chargeRatio,
            autoAimLocked: true,
            targetX: target.x,
            targetZ: target.z
          };
        }
      }
      return {
        active: true,
        strong: true,
        action,
        dirX: this.lastAimX || player.facingX,
        dirZ: this.lastAimZ || player.facingZ,
        chargeRatio
      };
    }
    if (!this.isTouchDevice && (this.hasMouseMoved || pcAuto)) {
      if (pcAuto) {
        const target = this.autoAimResolver("normal");
        if (target) {
          return {
            active: true,
            strong: this.keys.has("ShiftLeft") || this.keys.has("ShiftRight"),
            action: "normal",
            dirX: target.dirX,
            dirZ: target.dirZ,
            chargeRatio: 0,
            autoAimLocked: true,
            targetX: target.x,
            targetZ: target.z
          };
        }
      }
      return {
        active: true,
        strong: false,
        action: "normal",
        dirX: this.lastAimX || player.facingX,
        dirZ: this.lastAimZ || player.facingZ,
        chargeRatio: 0
      };
    }
    return { active: false, strong: false, action: "normal", dirX: player.facingX, dirZ: player.facingZ, chargeRatio: 0 };
  }
  updateTouchHUD(player, sim) {
    if (!player || !this.isTouchVisible()) return;
    const w = WEAPONS[player.weaponId];
    const unknownSep = player.characterId === "unknown" && player.unknownSeparatedTimer > 0;
    const unknownPos = player.characterId === "unknown" && player.unknownPossessedTimer > 0;
    const editorNoGlasses = player.characterId === "editor" && player.editorGlassesLostTimer > 0;
    const isNull = player.characterId === "null";
    const hasMirrorClone = sim ? sim.findBestMirrorClone(player) !== null : true;
    if (this.rightBase) {
      this.rightBase.style.borderColor = this.rightStickPointerId !== null ? w.color : `${w.color}aa`;
    }
    if (this.btnS1) {
      const locked = unknownSep || editorNoGlasses;
      const active = sim ? sim.isSkill1Active(player) : player.skill1PendingCd;
      const ready = sim ? sim.canUseSkill1(player) : !locked && !active && player.skill1Cooldown <= 0;
      this.btnS1.classList.toggle("locked", locked);
      this.btnS1.classList.toggle("skill-active", active);
      this.btnS1.classList.toggle("on-cd", !ready && !active);
      const sub = this.btnS1.querySelector("small");
      if (sub) {
        if (editorNoGlasses) sub.textContent = "\u30E1\u30AC\u30CD\u7D1B\u5931";
        else if (locked) sub.textContent = "\u{1F512}\u30ED\u30C3\u30AF";
        else if (active) sub.textContent = "ACTIVE";
        else if (player.skill1Cooldown > 0) sub.textContent = `${player.skill1Cooldown.toFixed(1)}s`;
        else sub.textContent = w.combat.skill1Name.slice(0, 5);
      }
    }
    if (this.btnS2) {
      const mirrorLocked = player.characterId === "mirror" && !hasMirrorClone;
      const locked = unknownSep || editorNoGlasses || mirrorLocked;
      const active = sim ? sim.isSkill2Active(player) : player.skill2PendingCd;
      const ready = sim ? sim.canUseSkill2(player) : !locked && !active && player.skill2Cooldown <= 0;
      this.btnS2.classList.toggle("locked", locked);
      this.btnS2.classList.toggle("skill-active", active);
      this.btnS2.classList.toggle("on-cd", !ready && !active);
      const sub = this.btnS2.querySelector("small");
      if (sub) {
        if (editorNoGlasses) sub.textContent = "\u30E1\u30AC\u30CD\u7D1B\u5931";
        else if (unknownSep) sub.textContent = "\u{1F512}\u30ED\u30C3\u30AF";
        else if (mirrorLocked) sub.textContent = "\u93E1\u50CF\u306A\u3057";
        else if (active) sub.textContent = "ACTIVE";
        else if (player.skill2Cooldown > 0) sub.textContent = `${player.skill2Cooldown.toFixed(1)}s`;
        else if (unknownPos) sub.textContent = "\u7834\u58CA\u7A81\u9032";
        else sub.textContent = w.combat.skill2Name.slice(0, 5);
      }
    }
    if (this.btnUlt) {
      const locked = unknownSep || editorNoGlasses;
      const active = sim ? sim.isUltActive(player) : player.ultPendingCd;
      const ready = sim ? sim.canUseUlt(player) : !locked && !active && player.ultCooldown <= 0 && player.ultGauge >= 100;
      this.btnUlt.classList.toggle("locked", locked);
      this.btnUlt.classList.toggle("skill-active", active);
      this.btnUlt.classList.toggle("on-cd", !ready && !active);
      this.btnUlt.classList.toggle("ult-ready", ready);
      const sub = this.btnUlt.querySelector("small");
      if (sub) {
        if (editorNoGlasses) sub.textContent = "\u30E1\u30AC\u30CD\u7D1B\u5931";
        else if (locked) sub.textContent = "\u{1F512}\u30ED\u30C3\u30AF";
        else if (active) sub.textContent = unknownPos ? `\u652F\u914D${player.unknownPossessedTimer.toFixed(0)}s` : "ACTIVE";
        else if (player.ultCooldown > 0) sub.textContent = `CD ${player.ultCooldown.toFixed(1)}s`;
        else sub.textContent = ready ? "\u767A\u52D5!" : `${Math.floor(player.ultGauge)}%`;
      }
    }
    if (this.btnDash) {
      this.btnDash.classList.toggle("on-cd", player.dashCooldown > 0);
    }
    if (this.btnRelease) {
      const title = this.btnRelease.querySelector("span");
      const sub = this.btnRelease.querySelector("small");
      if (isNull) {
        const onCd = player.releaseCooldown > 0;
        this.btnRelease.classList.toggle("locked", false);
        this.btnRelease.classList.toggle("release-active", false);
        this.btnRelease.classList.toggle("on-cd", onCd);
        this.btnRelease.style.borderColor = "#e2e8f0";
        const formLabel = player.nullForm === "blade" ? "\u5263" : player.nullForm === "shot" ? "\u5F3E" : "\u62F3";
        if (title) title.textContent = `\u8EE2\u63DB:${formLabel}`;
        if (sub) sub.textContent = onCd ? `${player.releaseCooldown.toFixed(1)}s` : "\u7A7A\u60F3\u8EE2\u63DB";
      } else {
        const locked = unknownSep || editorNoGlasses;
        const active = player.imaginationReleased;
        const minCost = player.characterId === "programmer" || player.characterId === "editor" ? 15 : 30;
        const canActivate = !locked && !active && player.releaseCooldown <= 0 && player.imagination >= minCost;
        this.btnRelease.classList.toggle("locked", locked);
        this.btnRelease.classList.toggle("release-active", active);
        this.btnRelease.classList.toggle("on-cd", !active && !canActivate);
        this.btnRelease.style.borderColor = locked ? "#64748b" : active ? w.color : canActivate ? "#c084fc" : "rgba(148,163,184,0.35)";
        if (title) title.textContent = locked ? "\u{1F512} \u89E3\u653E" : active ? "\u2726 \u89E3\u653E\u4E2D" : "\u2726 \u89E3\u653E";
        if (sub) {
          if (locked) sub.textContent = "\u30ED\u30C3\u30AF";
          else if (active) sub.textContent = `${player.releaseTimer.toFixed(1)}s`;
          else if (player.releaseCooldown > 0) sub.textContent = `CD ${player.releaseCooldown.toFixed(1)}s`;
          else if (player.imagination < minCost) sub.textContent = `\u7A7A\u60F3${minCost}+`;
          else sub.textContent = "\u7A7A\u60F3\u89E3\u653E";
        }
      }
    }
    if (this.btnParry) {
      const active = player.universalParryTimer > 0;
      const onCd = player.universalParryCooldown > 0;
      this.btnParry.classList.toggle("parry-active", active);
      this.btnParry.classList.toggle("on-cd", !active && onCd);
      const sub = this.btnParry.querySelector("small");
      if (sub) {
        sub.textContent = active ? "\u5C55\u958B!" : onCd ? `${player.universalParryCooldown.toFixed(1)}s` : "READY";
      }
    }
  }
  sampleInput(playerX, playerZ, fallbackAimX, fallbackAimZ) {
    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) moveZ -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) moveZ += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) moveX -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) moveX += 1;
    if (Math.hypot(this.touchMoveX, this.touchMoveZ) > 0.08) {
      moveX = this.touchMoveX;
      moveZ = this.touchMoveZ;
    }
    let aimX = fallbackAimX;
    let aimZ = fallbackAimZ;
    let aimTargetDist = void 0;
    let autoAimUsed = false;
    const justEmittedPendingTap = this.pendingTapAttack;
    let attackHeld = this.mouseDown || this.touchFiring;
    if (justEmittedPendingTap) {
      attackHeld = true;
      this.pendingTapAttack = false;
    } else if (this.touchFiring) {
      this.touchAttackSeenBySim = true;
    }
    const resolveMouseAim = () => {
      const worldPt = this.aimResolver(this.mouseNdcX, this.mouseNdcY);
      if (worldPt) {
        const dx = worldPt.x - playerX;
        const dz = worldPt.z - playerZ;
        const len = Math.hypot(dx, dz);
        if (len > 0.1) {
          aimX = dx / len;
          aimZ = dz / len;
        }
      }
    };
    if (this.oneShotAimX !== null && this.oneShotAimZ !== null) {
      aimX = this.oneShotAimX;
      aimZ = this.oneShotAimZ;
      aimTargetDist = this.oneShotAimDist;
      autoAimUsed = this.oneShotAutoAim;
      if (!justEmittedPendingTap) {
        this.oneShotAimX = null;
        this.oneShotAimZ = null;
        this.oneShotAimDist = void 0;
        this.oneShotAutoAim = false;
      }
    } else if (this.preserveFacingOnNextSample) {
      aimX = fallbackAimX;
      aimZ = fallbackAimZ;
      if (!justEmittedPendingTap) {
        this.preserveFacingOnNextSample = false;
      }
    } else if (this.activeSkillAim && this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
      aimX = this.skillAimX;
      aimZ = this.skillAimZ;
    } else if (this.rightStickPointerId !== null && this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
      aimX = this.touchAimX;
      aimZ = this.touchAimZ;
    } else if (this.rightStickPointerId !== null || this.activeSkillAim !== null) {
      const target = this.autoAimResolver(this.activeSkillAim ?? "normal");
      if (target) {
        aimX = target.dirX;
        aimZ = target.dirZ;
        aimTargetDist = target.dist;
        autoAimUsed = true;
      }
    } else if (!this.isTouchDevice || this.hasMouseMoved) {
      const pcAuto = this.isPcAutoAimActive();
      const pcAction = this.ultQueued ? "ult" : this.skill1Queued ? "skill1" : this.skill2Queued ? "skill2" : "normal";
      const pcTriggering = this.mouseDown || this.wasPcAttackHeld || this.skill1Queued || this.skill2Queued || this.ultQueued;
      if (pcAuto && (this.pcAutoAim || pcTriggering || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight"))) {
        const target = this.autoAimResolver(pcAction);
        if (target) {
          aimX = target.dirX;
          aimZ = target.dirZ;
          aimTargetDist = target.dist;
          autoAimUsed = true;
        } else if (this.hasMouseMoved) {
          resolveMouseAim();
        }
      } else if (this.hasMouseMoved) {
        resolveMouseAim();
      }
    } else if (Math.hypot(moveX, moveZ) > 0.15) {
      const mLen = Math.hypot(moveX, moveZ);
      aimX = moveX / mLen;
      aimZ = moveZ / mLen;
    }
    this.wasPcAttackHeld = this.mouseDown;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.hypot(pad.axes[0] ?? 0, pad.axes[1] ?? 0) > 0.2) {
        moveX = pad.axes[0];
        moveZ = pad.axes[1];
      }
      if (Math.hypot(pad.axes[2] ?? 0, pad.axes[3] ?? 0) > 0.25) {
        aimX = pad.axes[2];
        aimZ = pad.axes[3];
      }
      if (pad.buttons[7]?.pressed || pad.buttons[0]?.pressed) attackHeld = true;
      const justPressed = (idx) => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevPadButtons[idx]);
        this.prevPadButtons[idx] = cur;
        return cur && !prev;
      };
      if (justPressed(1)) this.dashQueued = true;
      if (justPressed(4)) this.skill1Queued = true;
      if (justPressed(5)) this.skill2Queued = true;
      if (justPressed(3)) this.ultQueued = true;
      if (justPressed(6)) this.parryQueued = true;
      if (justPressed(2)) this.releaseToggleQueued = true;
    } else if (this.prevPadButtons.length > 0) {
      this.prevPadButtons = [];
    }
    const aLen = Math.hypot(aimX, aimZ);
    if (aLen > 0.05) {
      this.lastAimX = aimX / aLen;
      this.lastAimZ = aimZ / aLen;
    }
    const input = {
      moveX,
      moveZ,
      aimX: this.lastAimX,
      aimZ: this.lastAimZ,
      attackHeld,
      dashPressed: this.dashQueued,
      skill1Pressed: this.skill1Queued,
      skill2Pressed: this.skill2Queued,
      ultPressed: this.ultQueued,
      releaseTogglePressed: this.releaseToggleQueued,
      parryPressed: this.parryQueued,
      switchSlot: this.switchSlotQueued,
      clickMenuChoice: this.clickMenuChoiceQueued,
      constBuildChoice: this.constBuildChoiceQueued,
      curveSpin: this.curveSpin,
      aimTargetDist,
      autoAimUsed
    };
    this.dashQueued = false;
    this.skill1Queued = false;
    this.skill2Queued = false;
    this.ultQueued = false;
    this.releaseToggleQueued = false;
    this.parryQueued = false;
    this.switchSlotQueued = -1;
    this.clickMenuChoiceQueued = null;
    this.constBuildChoiceQueued = null;
    return input;
  }
  clearState() {
    this.keys.clear();
    this.mouseDown = false;
    this.wasPcAttackHeld = false;
    this.touchFiring = false;
    this.touchAttackSeenBySim = false;
    this.pendingTapAttack = false;
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchAimX = 0;
    this.touchAimZ = 0;
    this.oneShotAimX = null;
    this.oneShotAimZ = null;
    this.oneShotAimDist = void 0;
    this.oneShotAutoAim = false;
    this.preserveFacingOnNextSample = false;
    this.leftStickPointerId = null;
    this.rightStickPointerId = null;
    this.rightStickMoved = false;
    this.skillPointerId = null;
    this.activeSkillAim = null;
    if (this.activeSkillBtn) {
      this.activeSkillBtn.classList.remove("aiming");
      this.activeSkillBtn.style.setProperty("--aim-x", "0px");
      this.activeSkillBtn.style.setProperty("--aim-y", "0px");
      this.activeSkillBtn = null;
    }
    if (this.leftKnob) this.leftKnob.style.transform = "translate(0px, 0px)";
    if (this.rightKnob) this.rightKnob.style.transform = "translate(0px, 0px)";
    this.dashQueued = false;
    this.skill1Queued = false;
    this.skill2Queued = false;
    this.ultQueued = false;
    this.releaseToggleQueued = false;
    this.parryQueued = false;
    this.switchSlotQueued = -1;
    this.clickMenuChoiceQueued = null;
    this.constBuildChoiceQueued = null;
    this.prevPadButtons = [];
  }
  triggerSwitch(slot) {
    this.switchSlotQueued = slot;
  }
  triggerReleaseToggle() {
    this.releaseToggleQueued = true;
  }
  triggerParry() {
    this.parryQueued = true;
  }
  triggerClickMenuChoice(choice) {
    this.clickMenuChoiceQueued = choice;
  }
  triggerConstBuildChoice(choice) {
    this.constBuildChoiceQueued = choice;
  }
  bindKeyboardAndMouse() {
    window.addEventListener("keydown", (e) => {
      this.onUserGesture();
      if (e.code === "Escape") {
        this.onPauseToggle();
        return;
      }
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (e.code === "Space") this.dashQueued = true;
        if (e.code === "KeyQ") this.skill1Queued = true;
        if (e.code === "KeyE") this.skill2Queued = true;
        if (e.code === "KeyR") this.ultQueued = true;
        if (e.code === "KeyF") this.releaseToggleQueued = true;
        if (e.code === "Digit1") {
          this.clickMenuChoiceQueued = "move";
          this.constBuildChoiceQueued = "turret";
        }
        if (e.code === "Digit2") {
          this.clickMenuChoiceQueued = "protect";
          this.constBuildChoiceQueued = "jumppad";
        }
        if (e.code === "Digit3") {
          this.clickMenuChoiceQueued = "attack";
          this.constBuildChoiceQueued = "shelter";
        }
        if (e.code === "KeyZ") {
          this.curveSpin = Math.max(-1, Math.round((this.curveSpin - 0.25) * 100) / 100);
        }
        if (e.code === "KeyC") {
          this.curveSpin = Math.min(1, Math.round((this.curveSpin + 0.25) * 100) / 100);
        }
      }
      this.keys.add(e.code);
    });
    this.canvas.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > 2) {
          const delta = e.deltaY > 0 ? 0.2 : -0.2;
          this.curveSpin = Math.max(-1, Math.min(1, Math.round((this.curveSpin + delta) * 100) / 100));
        }
      },
      { passive: true }
    );
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener("blur", () => {
      this.clearState();
    });
    window.addEventListener(
      "touchstart",
      () => {
        if (!this.isTouchDevice) {
          this.isTouchDevice = true;
          this.applyTouchVisibility();
        }
      },
      { passive: true }
    );
    this.canvas.addEventListener("mousemove", (e) => {
      this.hasMouseMoved = true;
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdcX = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
    this.canvas.addEventListener("mousedown", (e) => {
      this.onUserGesture();
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdcX = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.hasMouseMoved = true;
      if (e.button === 0) {
        this.mouseDown = true;
      } else if (e.button === 2) {
        e.preventDefault();
        this.parryQueued = true;
      }
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) this.mouseDown = false;
    });
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("gesturestart", (e) => e.preventDefault());
    document.addEventListener("gesturechange", (e) => e.preventDefault());
    document.addEventListener("gestureend", (e) => e.preventDefault());
  }
  buildTouchControls() {
    const layer = document.createElement("div");
    layer.id = "touch-controls";
    layer.className = "touch-controls";
    layer.style.display = "none";
    layer.innerHTML = `
      <div class="stick-zone stick-left" id="tc-left">
        <div class="stick-base"><div class="stick-knob" id="tc-left-knob"></div></div>
        <span class="stick-label">\u79FB\u52D5</span>
      </div>
      <div class="touch-actions-right">
        <div class="touch-btn-row">
          <button type="button" class="tc-btn tc-btn-release" data-act="release"><span>\u2726 \u89E3\u653E</span><small>\u7A7A\u60F3\u89E3\u653E</small></button>
          <button type="button" class="tc-btn tc-btn-q" data-act="s1"><span>Q</span><small>\u30B9\u30AD\u30EB1</small><i class="tc-aim-dot"></i></button>
          <button type="button" class="tc-btn tc-btn-e" data-act="s2"><span>E</span><small>\u30B9\u30AD\u30EB2</small><i class="tc-aim-dot"></i></button>
          <button type="button" class="tc-btn tc-btn-r" data-act="ult"><span>R</span><small>\u5FC5\u6BBA\u6280</small><i class="tc-aim-dot"></i></button>
        </div>
        <div class="touch-bottom-row">
          <div class="touch-utility-col">
            <button type="button" class="tc-btn tc-btn-parry" data-act="parry"><span>\u30D1\u30EA\u30A3</span><small>READY</small></button>
            <button type="button" class="tc-btn tc-btn-dash" data-act="dash"><span>\u56DE\u907F</span><small>DASH</small></button>
          </div>
          <div class="stick-zone stick-right" id="tc-right">
            <div class="stick-base stick-base-atk" id="tc-right-base"><div class="stick-knob stick-knob-atk" id="tc-right-knob"></div></div>
            <span class="stick-label">\u30BF\u30C3\u30D7\u81EA\u52D5 / \u30C9\u30E9\u30C3\u30B0\u7167\u6E96</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(layer);
    this.touchLayer = layer;
    this.leftKnob = layer.querySelector("#tc-left-knob");
    this.rightKnob = layer.querySelector("#tc-right-knob");
    this.rightBase = layer.querySelector("#tc-right-base");
    this.btnS1 = layer.querySelector(".tc-btn-q");
    this.btnS2 = layer.querySelector(".tc-btn-e");
    this.btnUlt = layer.querySelector(".tc-btn-r");
    this.btnDash = layer.querySelector(".tc-btn-dash");
    this.btnRelease = layer.querySelector(".tc-btn-release");
    this.btnParry = layer.querySelector(".tc-btn-parry");
    const leftZone = layer.querySelector("#tc-left");
    const rightZone = layer.querySelector("#tc-right");
    const maxR = 46;
    const skillMaxR = 40;
    const blockTouchScroll = (e) => {
      e.preventDefault();
    };
    layer.addEventListener("touchstart", blockTouchScroll, { passive: false });
    layer.addEventListener("touchmove", blockTouchScroll, { passive: false });
    layer.addEventListener("contextmenu", (e) => e.preventDefault());
    leftZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (e.pointerType === "touch") this.isTouchDevice = true;
      this.onUserGesture();
      if (this.leftStickPointerId !== null) return;
      this.leftStickPointerId = e.pointerId;
      const rect = leftZone.getBoundingClientRect();
      this.leftOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.updateLeftStick(e.clientX, e.clientY, maxR);
    });
    rightZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (e.pointerType === "touch") this.isTouchDevice = true;
      this.onUserGesture();
      if (this.rightStickPointerId !== null) return;
      this.rightStickPointerId = e.pointerId;
      this.rightStickMoved = false;
      this.touchAttackSeenBySim = false;
      const rect = rightZone.getBoundingClientRect();
      this.rightOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.rightStickDownPos = { x: e.clientX, y: e.clientY };
      this.touchFiring = true;
    });
    layer.querySelectorAll(".tc-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (e.pointerType === "touch") this.isTouchDevice = true;
        this.onUserGesture();
        const act = btn.dataset.act;
        if (act === "dash") {
          this.dashQueued = true;
          return;
        }
        if (act === "release") {
          if (btn.classList.contains("locked")) return;
          if (btn.classList.contains("on-cd") && !btn.classList.contains("release-active")) return;
          this.releaseToggleQueued = true;
          return;
        }
        if (act === "parry") {
          this.parryQueued = true;
          return;
        }
        if (this.skillPointerId !== null) return;
        if (btn.classList.contains("on-cd") || btn.classList.contains("locked") || btn.classList.contains("skill-active")) {
          return;
        }
        const mapped = act === "s1" ? "skill1" : act === "s2" ? "skill2" : act === "ult" ? "ult" : null;
        if (!mapped) return;
        this.skillPointerId = e.pointerId;
        this.activeSkillAim = mapped;
        this.activeSkillBtn = btn;
        this.skillMoved = false;
        const rect = btn.getBoundingClientRect();
        this.skillOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        this.skillDownPos = { x: e.clientX, y: e.clientY };
        btn.classList.add("aiming");
      });
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerId === this.leftStickPointerId) {
        e.preventDefault();
        this.updateLeftStick(e.clientX, e.clientY, maxR);
      } else if (e.pointerId === this.rightStickPointerId) {
        e.preventDefault();
        this.updateRightStick(e.clientX, e.clientY, maxR);
      } else if (e.pointerId === this.skillPointerId) {
        e.preventDefault();
        this.updateSkillAim(e.clientX, e.clientY, skillMaxR);
      }
    }, { passive: false });
    const finishPointer = (e, cancelled) => {
      if (e.pointerId === this.leftStickPointerId) {
        this.leftStickPointerId = null;
        this.touchMoveX = 0;
        this.touchMoveZ = 0;
        if (this.leftKnob) this.leftKnob.style.transform = "translate(0px, 0px)";
      } else if (e.pointerId === this.rightStickPointerId) {
        this.rightStickPointerId = null;
        if (!cancelled) {
          if (this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
            this.oneShotAimX = this.touchAimX;
            this.oneShotAimZ = this.touchAimZ;
            this.oneShotAimDist = void 0;
            this.oneShotAutoAim = false;
            this.preserveFacingOnNextSample = false;
          } else {
            const target = this.autoAimResolver("normal");
            if (target) {
              this.oneShotAimX = target.dirX;
              this.oneShotAimZ = target.dirZ;
              this.oneShotAimDist = target.dist;
              this.oneShotAutoAim = true;
              this.preserveFacingOnNextSample = false;
            } else {
              this.oneShotAimX = null;
              this.oneShotAimZ = null;
              this.oneShotAimDist = void 0;
              this.oneShotAutoAim = false;
              this.preserveFacingOnNextSample = true;
            }
          }
          if (!this.touchAttackSeenBySim) {
            this.pendingTapAttack = true;
          }
        }
        this.touchFiring = false;
        this.rightStickMoved = false;
        this.touchAimX = 0;
        this.touchAimZ = 0;
        if (this.rightKnob) this.rightKnob.style.transform = "translate(0px, 0px)";
      } else if (e.pointerId === this.skillPointerId) {
        const skill = this.activeSkillAim;
        const btnBlocked = this.activeSkillBtn !== null && (this.activeSkillBtn.classList.contains("on-cd") || this.activeSkillBtn.classList.contains("locked") || this.activeSkillBtn.classList.contains("skill-active"));
        if (!cancelled && skill && !btnBlocked) {
          if (this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
            this.oneShotAimX = this.skillAimX;
            this.oneShotAimZ = this.skillAimZ;
            this.oneShotAimDist = void 0;
            this.oneShotAutoAim = false;
            this.preserveFacingOnNextSample = false;
          } else {
            const target = this.autoAimResolver(skill);
            if (target) {
              this.oneShotAimX = target.dirX;
              this.oneShotAimZ = target.dirZ;
              this.oneShotAimDist = target.dist;
              this.oneShotAutoAim = true;
              this.preserveFacingOnNextSample = false;
            } else {
              this.oneShotAimX = null;
              this.oneShotAimZ = null;
              this.oneShotAimDist = void 0;
              this.oneShotAutoAim = false;
              this.preserveFacingOnNextSample = true;
            }
          }
          if (skill === "skill1") this.skill1Queued = true;
          else if (skill === "skill2") this.skill2Queued = true;
          else if (skill === "ult") this.ultQueued = true;
        }
        this.skillPointerId = null;
        this.activeSkillAim = null;
        this.skillMoved = false;
        if (this.activeSkillBtn) {
          this.activeSkillBtn.classList.remove("aiming");
          this.activeSkillBtn.style.setProperty("--aim-x", "0px");
          this.activeSkillBtn.style.setProperty("--aim-y", "0px");
          this.activeSkillBtn = null;
        }
      }
    };
    window.addEventListener("pointerup", (e) => finishPointer(e, false));
    window.addEventListener("pointercancel", (e) => finishPointer(e, true));
  }
  updateLeftStick(cx, cy, maxR) {
    const dx = cx - this.leftOrigin.x;
    const dy = cy - this.leftOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.touchMoveX = ox / maxR;
    this.touchMoveZ = oy / maxR;
    if (this.leftKnob) this.leftKnob.style.transform = `translate(${ox}px, ${oy}px)`;
  }
  updateRightStick(cx, cy, maxR) {
    const dragDx = cx - this.rightStickDownPos.x;
    const dragDy = cy - this.rightStickDownPos.y;
    const dragDist = Math.hypot(dragDx, dragDy);
    if (dragDist > TOUCH_DRAG_THRESHOLD_PX) {
      this.rightStickMoved = true;
    }
    if (!this.rightStickMoved) return;
    const dx = cx - this.rightStickDownPos.x;
    const dy = cy - this.rightStickDownPos.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.touchAimX = Math.cos(ang);
    this.touchAimZ = Math.sin(ang);
    if (this.rightKnob) this.rightKnob.style.transform = `translate(${ox}px, ${oy}px)`;
  }
  updateSkillAim(cx, cy, maxR) {
    const dragDx = cx - this.skillDownPos.x;
    const dragDy = cy - this.skillDownPos.y;
    const dragDist = Math.hypot(dragDx, dragDy);
    if (dragDist > TOUCH_DRAG_THRESHOLD_PX) {
      this.skillMoved = true;
    }
    if (!this.skillMoved) return;
    const clamped = Math.min(dragDist, maxR);
    const ang = Math.atan2(dragDy, dragDx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.skillAimX = Math.cos(ang);
    this.skillAimZ = Math.sin(ang);
    if (this.activeSkillBtn) {
      this.activeSkillBtn.style.setProperty("--aim-x", `${ox * 0.55}px`);
      this.activeSkillBtn.style.setProperty("--aim-y", `${oy * 0.55}px`);
    }
  }
};

// src/render/renderer3d.ts
import * as THREE3 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// src/render/assetTextures.ts
import * as THREE from "three";
var AssetTextureBank = class {
  loader = new THREE.TextureLoader();
  // Crisp 3-step anime cel-shading gradient map
  toonGradient;
  // Urban environment textures
  asphalt;
  asphaltNormal;
  asphaltRoughness;
  sidewalk;
  sidewalkNormal;
  sidewalkRoughness;
  buildingFacade;
  buildingNormal;
  buildingRoughness;
  concreteWall;
  bushFoliage;
  vendingMachine;
  vendingEmissive;
  shopSigns;
  manholeCover;
  metalFence;
  // Character & Weapon textures
  fighterDiffuse;
  weaponPhone;
  weaponUmbrella;
  weaponStopsign;
  weaponPaintbrush;
  weaponRailway;
  // Imaginary Domain (空想領域) ground textures
  domainGame;
  domainRailway;
  domainPaint;
  domainDream;
  domainStop;
  // Dedicated transparent Combat VFX textures
  vfxSlash;
  vfxShockwave;
  vfxMagicCircle;
  vfxParryShield;
  vfxInkSplash;
  vfxDigitalNoise;
  vfxWaterDrop;
  vfxSpark;
  vfxSpatialCrack;
  // Weapon-themed Fantasy Shards (空想の破片)
  shardByWeapon;
  // Clone Soul emotional face textures
  soulFaces;
  // Shared anime outline material (inverted hull)
  outlineMat;
  constructor() {
    const ramp = new Uint8Array([148, 148, 148, 255, 198, 198, 198, 255, 234, 234, 234, 255, 255, 255, 255, 255]);
    this.toonGradient = new THREE.DataTexture(ramp, 4, 1, THREE.RGBAFormat);
    this.toonGradient.minFilter = THREE.NearestFilter;
    this.toonGradient.magFilter = THREE.NearestFilter;
    this.toonGradient.generateMipmaps = false;
    this.toonGradient.needsUpdate = true;
    this.outlineMat = new THREE.MeshBasicMaterial({
      color: 724766,
      side: THREE.BackSide
    });
    this.asphalt = this.loadColor("assets/textures/asphalt_road.png", true, 7, 7);
    this.asphaltNormal = this.loadLinear("assets/textures/asphalt_road_normal.png", true, 7, 7);
    this.asphaltRoughness = this.loadLinear("assets/textures/asphalt_road_roughness.png", true, 7, 7);
    this.sidewalk = this.loadColor("assets/textures/sidewalk_tile.png", true, 5, 5);
    this.sidewalkNormal = this.loadLinear("assets/textures/sidewalk_tile_normal.png", true, 5, 5);
    this.sidewalkRoughness = this.loadLinear("assets/textures/sidewalk_tile_roughness.png", true, 5, 5);
    this.buildingFacade = this.loadColor("assets/textures/building_facade.png", true, 2, 2);
    this.buildingNormal = this.loadLinear("assets/textures/building_facade_normal.png", true, 2, 2);
    this.buildingRoughness = this.loadLinear("assets/textures/building_facade_roughness.png", true, 2, 2);
    this.concreteWall = this.loadColor("assets/textures/concrete_wall.png", true, 2, 2);
    this.bushFoliage = this.loadColor("assets/textures/bush_foliage.png", true, 2, 2);
    this.vendingMachine = this.loadColor("assets/textures/vending_machine.png", false);
    this.vendingEmissive = this.loadColor("assets/textures/vending_machine_emissive.png", false);
    this.shopSigns = this.loadColor("assets/textures/shop_signs_atlas.png", false);
    this.manholeCover = this.loadColor("assets/textures/manhole_cover.png", false);
    this.metalFence = this.loadColor("assets/textures/metal_fence.png", true, 3, 1);
    this.fighterDiffuse = this.loadGltfColor("assets/textures/fighter_diffuse.png");
    this.weaponPhone = this.loadGltfColor("assets/textures/weapon_phone.png");
    this.weaponUmbrella = this.loadGltfColor("assets/textures/weapon_umbrella.png");
    this.weaponStopsign = this.loadGltfColor("assets/textures/weapon_stopsign.png");
    this.weaponPaintbrush = this.loadGltfColor("assets/textures/weapon_paintbrush.png");
    this.weaponRailway = this.loadGltfColor("assets/textures/weapon_railway.png");
    this.domainGame = this.loadColor("assets/textures/domain_game.png", true, 3, 3);
    this.domainRailway = this.loadColor("assets/textures/domain_railway.png", true, 2, 4);
    this.domainPaint = this.loadColor("assets/textures/domain_paint.png", true, 2, 2);
    this.domainDream = this.loadColor("assets/textures/domain_dream.png", true, 2, 2);
    this.domainStop = this.loadColor("assets/textures/domain_stop.png", true, 2, 2);
    this.vfxSlash = this.loadVfx("assets/vfx/vfx_slash.png");
    this.vfxShockwave = this.loadVfx("assets/vfx/vfx_shockwave.png");
    this.vfxMagicCircle = this.loadVfx("assets/vfx/vfx_magic_circle.png");
    this.vfxParryShield = this.loadVfx("assets/vfx/vfx_parry_shield.png");
    this.vfxInkSplash = this.loadVfx("assets/vfx/vfx_ink_splash.png");
    this.vfxDigitalNoise = this.loadVfx("assets/vfx/vfx_digital_noise.png");
    this.vfxWaterDrop = this.loadVfx("assets/vfx/vfx_water_drop.png");
    this.vfxSpark = this.loadVfx("assets/vfx/vfx_spark.png");
    this.vfxSpatialCrack = this.loadVfx("assets/vfx/vfx_spatial_crack.png");
    this.shardByWeapon = {
      phone: this.loadVfx("assets/vfx/vfx_shard_phone.png"),
      umbrella: this.loadVfx("assets/vfx/vfx_shard_umbrella.png"),
      stopsign: this.loadVfx("assets/vfx/vfx_shard_stopsign.png"),
      paintbrush: this.loadVfx("assets/vfx/vfx_shard_paintbrush.png"),
      railway: this.loadVfx("assets/vfx/vfx_shard_railway.png"),
      enigma: this.vfxDigitalNoise,
      eraser: this.vfxSpark,
      handmirror: this.vfxSpark,
      mouse: this.vfxDigitalNoise,
      laptop: this.vfxDigitalNoise,
      glasses: this.vfxSpark,
      catheadband: this.vfxSpark,
      flipbook: this.vfxSpark,
      headphones: this.vfxDigitalNoise,
      blocks: this.vfxSpark,
      bowling: this.vfxSpark,
      pocketwatch: this.vfxSpark
    };
    this.soulFaces = {
      idle: this.loadVfx("assets/vfx/vfx_soul_face_idle.png"),
      happy: this.loadVfx("assets/vfx/vfx_soul_face_happy.png"),
      fierce: this.loadVfx("assets/vfx/vfx_soul_face_fierce.png"),
      dizzy: this.loadVfx("assets/vfx/vfx_soul_face_dizzy.png")
    };
  }
  loadColor(path, repeat, rx = 1, ry = 1) {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
    }
    return tex;
  }
  loadGltfColor(path) {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }
  loadLinear(path, repeat, rx = 1, ry = 1) {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.NoColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
    }
    return tex;
  }
  loadVfx(path) {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }
  resolveSharedTexture(matName) {
    if (matName.includes("VendFront")) return { map: this.vendingMachine, emissiveMap: this.vendingEmissive };
    if (matName.includes("Foliage")) return { map: this.bushFoliage };
    if (matName.includes("PlanterConcrete") || matName.includes("PoleConc")) return { map: this.concreteWall };
    if (matName.includes("Coat") || matName.includes("Face") || matName.includes("Hair")) return { map: this.fighterDiffuse };
    if (matName.includes("PhoneScreen")) return { map: this.weaponPhone };
    if (matName.includes("Canopy")) return { map: this.weaponUmbrella };
    if (matName.includes("StopFace")) return { map: this.weaponStopsign };
    if (matName.includes("BrushTex")) return { map: this.weaponPaintbrush };
    if (matName.includes("TrainLivery") || matName.includes("GiantTrainBody")) return { map: this.weaponRailway };
    return { map: null };
  }
  /**
   * Convert imported GLB MeshStandardMaterials into anime cel-shaded MeshToonMaterials
   * while binding shared high-craft textures and preserving emissive/transparency.
   */
  applyAnimeCelStyle(root, addOutline = false, outlineScale = 1.045) {
    const meshes = [];
    root.traverse((obj) => {
      if (obj.isMesh && !obj.userData.isOutline) {
        meshes.push(obj);
      }
    });
    for (const mesh of meshes) {
      const orig = mesh.material;
      if (!orig) continue;
      const isTransparent = orig.transparent || orig.opacity < 0.98;
      const resolved = this.resolveSharedTexture(orig.name || "");
      const boundMap = resolved.map ?? orig.map ?? null;
      const baseColor = resolved.map ? new THREE.Color(orig.name.includes("Foliage") ? 14218720 : orig.name.includes("PlanterConcrete") ? 12109012 : 16777215) : orig.color ? orig.color.clone() : new THREE.Color(16777215);
      const toon = new THREE.MeshToonMaterial({
        name: orig.name,
        color: baseColor,
        map: boundMap,
        emissive: orig.emissive ? orig.emissive.clone() : new THREE.Color(0),
        emissiveMap: resolved.emissiveMap ?? null,
        emissiveIntensity: resolved.emissiveMap ? 0.85 : orig.emissiveIntensity ?? 0,
        transparent: isTransparent,
        opacity: orig.opacity ?? 1,
        gradientMap: this.toonGradient,
        depthWrite: !isTransparent
      });
      mesh.material = toon;
      mesh.castShadow = !isTransparent;
      mesh.receiveShadow = !isTransparent;
      if (addOutline && !isTransparent && !mesh.name.includes("FacePlate")) {
        const outline = new THREE.Mesh(mesh.geometry, this.outlineMat);
        outline.scale.setScalar(outlineScale);
        outline.userData.isOutline = true;
        outline.castShadow = false;
        outline.receiveShadow = false;
        mesh.add(outline);
      }
    }
  }
};

// src/render/aimReticle.ts
import * as THREE2 from "three";
var WARNING_RED = 15680580;
var MAX_LANES = 5;
var ARC_SEGMENTS = 32;
var PredictiveAimReticle = class {
  root = new THREE2.Group();
  laneTex;
  impactTex;
  circleTex;
  crossTex;
  rectTex;
  arcTex;
  lanes = [];
  arcGroup = new THREE2.Group();
  arcMesh;
  arcGeo;
  arcMat;
  arcEdgeL;
  arcEdgeR;
  arcEdgeMat;
  lastArcRad = -1;
  circleGroup = new THREE2.Group();
  circleMesh;
  circleMat;
  crossMesh;
  crossMat;
  rectMesh;
  rectMat;
  lockRingMesh;
  lockRingMat;
  scrollOffset = 0;
  constructor() {
    this.root.position.y = 0.09;
    this.root.visible = false;
    this.laneTex = this.createLaneTexture();
    this.impactTex = this.createImpactTexture();
    this.circleTex = this.createCircleTexture();
    this.crossTex = this.createCrossTexture();
    this.rectTex = this.createRectTexture();
    this.arcTex = this.createArcTexture();
    const laneGeo = new THREE2.PlaneGeometry(1, 1);
    laneGeo.rotateX(-Math.PI / 2);
    laneGeo.translate(0, 0, 0.5);
    const capGeo = new THREE2.PlaneGeometry(1, 1);
    capGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < MAX_LANES; i++) {
      const tex = this.laneTex.clone();
      tex.needsUpdate = true;
      tex.wrapS = THREE2.ClampToEdgeWrapping;
      tex.wrapT = THREE2.RepeatWrapping;
      const mat = new THREE2.MeshBasicMaterial({
        map: tex,
        color: 3718648,
        transparent: true,
        opacity: 0.85,
        side: THREE2.DoubleSide,
        depthWrite: false,
        blending: THREE2.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2
      });
      const mesh = new THREE2.Mesh(laneGeo, mat);
      mesh.renderOrder = 10;
      mesh.visible = false;
      const capMat = new THREE2.MeshBasicMaterial({
        map: this.impactTex,
        color: 3718648,
        transparent: true,
        opacity: 0.92,
        side: THREE2.DoubleSide,
        depthWrite: false,
        blending: THREE2.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3
      });
      const cap = new THREE2.Mesh(capGeo, capMat);
      cap.position.y = 0.01;
      cap.renderOrder = 11;
      cap.visible = false;
      this.root.add(mesh, cap);
      this.lanes.push({ mesh, mat, cap, capMat });
    }
    this.arcGeo = new THREE2.BufferGeometry();
    this.buildArcGeometry(Math.PI * 0.7);
    this.arcMat = new THREE2.MeshBasicMaterial({
      map: this.arcTex,
      color: 3718648,
      transparent: true,
      opacity: 0.82,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    this.arcMesh = new THREE2.Mesh(this.arcGeo, this.arcMat);
    this.arcMesh.renderOrder = 10;
    const edgeGeo = new THREE2.PlaneGeometry(0.08, 1);
    edgeGeo.rotateX(-Math.PI / 2);
    edgeGeo.translate(0, 0.01, 0.5);
    this.arcEdgeMat = new THREE2.MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.85,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending
    });
    this.arcEdgeL = new THREE2.Mesh(edgeGeo, this.arcEdgeMat);
    this.arcEdgeR = new THREE2.Mesh(edgeGeo, this.arcEdgeMat);
    this.arcEdgeL.renderOrder = 11;
    this.arcEdgeR.renderOrder = 11;
    this.arcGroup.add(this.arcMesh, this.arcEdgeL, this.arcEdgeR);
    this.arcGroup.visible = false;
    this.root.add(this.arcGroup);
    const circleGeo = new THREE2.PlaneGeometry(2, 2);
    circleGeo.rotateX(-Math.PI / 2);
    this.circleMat = new THREE2.MeshBasicMaterial({
      map: this.circleTex,
      color: 3718648,
      transparent: true,
      opacity: 0.85,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    this.circleMesh = new THREE2.Mesh(circleGeo, this.circleMat);
    this.circleMesh.renderOrder = 10;
    this.crossMat = new THREE2.MeshBasicMaterial({
      map: this.crossTex,
      color: 16007006,
      transparent: true,
      opacity: 0.78,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3
    });
    this.crossMesh = new THREE2.Mesh(circleGeo, this.crossMat);
    this.crossMesh.position.y = 0.015;
    this.crossMesh.renderOrder = 11;
    this.crossMesh.visible = false;
    this.circleGroup.add(this.circleMesh, this.crossMesh);
    this.circleGroup.visible = false;
    this.root.add(this.circleGroup);
    const rectGeo = new THREE2.PlaneGeometry(1, 1);
    rectGeo.rotateX(-Math.PI / 2);
    this.rectMat = new THREE2.MeshBasicMaterial({
      map: this.rectTex,
      color: 12616956,
      transparent: true,
      opacity: 0.88,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    this.rectMesh = new THREE2.Mesh(rectGeo, this.rectMat);
    this.rectMesh.renderOrder = 10;
    this.rectMesh.visible = false;
    this.root.add(this.rectMesh);
    this.lockRingMat = new THREE2.MeshBasicMaterial({
      map: this.impactTex,
      color: 16436245,
      transparent: true,
      opacity: 0.92,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });
    this.lockRingMesh = new THREE2.Mesh(capGeo, this.lockRingMat);
    this.lockRingMesh.position.y = 0.03;
    this.lockRingMesh.renderOrder = 12;
    this.lockRingMesh.visible = false;
    this.root.add(this.lockRingMesh);
  }
  update(sim, preview, dt, isTitleMode) {
    const player = sim.getPlayer();
    if (isTitleMode || !player || !player.alive || !preview || !preview.active) {
      this.root.visible = false;
      return;
    }
    this.root.visible = true;
    this.scrollOffset = (this.scrollOffset + dt * 2.2) % 1;
    for (const lane of this.lanes) {
      lane.mesh.visible = false;
      lane.cap.visible = false;
    }
    this.arcGroup.visible = false;
    this.circleGroup.visible = false;
    this.crossMesh.visible = false;
    this.rectMesh.visible = false;
    this.lockRingMesh.visible = false;
    const wDef = WEAPONS[player.weaponId];
    const ready = this.isActionReady(sim, player, preview.action);
    const pulse = 0.88 + Math.sin(sim.elapsed * (ready ? 7.5 : 14)) * 0.12;
    const baseOpacity = (preview.strong ? 0.88 : 0.42) * pulse;
    let colorHex = ready ? wDef.colorHex : WARNING_RED;
    if (ready && preview.action === "charge" && preview.chargeRatio >= 1) {
      colorHex = new THREE2.Color(wDef.colorHex).lerp(new THREE2.Color(16777215), 0.38).getHex();
    }
    const dirLen = Math.hypot(preview.dirX, preview.dirZ);
    const dirX = dirLen > 0.01 ? preview.dirX / dirLen : player.facingX;
    const dirZ = dirLen > 0.01 ? preview.dirZ / dirLen : player.facingZ;
    const aimYaw = Math.atan2(dirX, dirZ);
    this.renderShapeForWeapon(
      sim,
      player,
      player.weaponId,
      preview.action,
      dirX,
      dirZ,
      aimYaw,
      colorHex,
      baseOpacity,
      sim.elapsed
    );
    if (preview.autoAimLocked && preview.targetX !== void 0 && preview.targetZ !== void 0) {
      this.lockRingMesh.visible = true;
      this.lockRingMesh.position.set(preview.targetX, 0.03, preview.targetZ);
      this.lockRingMesh.rotation.y = sim.elapsed * 3.6;
      const lockScale = 2.05 + Math.sin(sim.elapsed * 10) * 0.18;
      this.lockRingMesh.scale.set(lockScale, 1, lockScale);
      this.lockRingMat.color.setHex(ready ? 16436245 : WARNING_RED);
      this.lockRingMat.opacity = Math.min(1, (preview.strong ? 0.95 : 0.72) * pulse);
    }
  }
  isActionReady(sim, p, action) {
    const c = WEAPONS[p.weaponId].combat;
    const unknownPos = p.characterId === "unknown" && p.unknownPossessedTimer > 0;
    switch (action) {
      case "normal":
        return p.imagination >= (unknownPos ? 3 : c.normalImagination);
      case "charge":
        return p.imagination >= (unknownPos ? 12 : c.chargeImagination);
      case "skill1":
        return sim.canUseSkill1(p);
      case "skill2":
        return sim.canUseSkill2(p);
      case "ult":
        return sim.canUseUlt(p);
    }
  }
  renderShapeForWeapon(sim, p, wid, action, dirX, dirZ, aimYaw, colorHex, opacity, elapsed) {
    const rel = p.imaginationReleased;
    switch (wid) {
      case "phone": {
        if (action === "normal") {
          if (rel) {
            const base = Math.atan2(dirZ, dirX);
            [-0.18, 0, 0.18].forEach((off, idx) => {
              const a = base + off;
              this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 21.2, 0.86, 0.36, false, false, colorHex, opacity, elapsed);
            });
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 20.4, 0.92, 0.36, false, false, colorHex, opacity, elapsed);
          }
        } else if (action === "charge") {
          const base = Math.atan2(dirZ, dirX);
          const offs = rel ? [-0.32, -0.16, 0, 0.16, 0.32] : [-0.22, 0, 0.22];
          offs.forEach((off, idx) => {
            const a = base + off;
            this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 23.4, 0.9, 0.44, false, true, colorHex, opacity, elapsed);
          });
        } else if (action === "skill1") {
          this.showArc(p.x, p.z, aimYaw, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, colorHex, opacity);
          if (rel) {
            this.showLane(0, sim, p, dirX, dirZ, 22, 1.5, 0.85, false, true, colorHex, opacity * 0.85, elapsed);
          }
        } else if (action === "skill2") {
          const tx = this.clampArena(p.x + dirX * 3.5);
          const tz = this.clampArena(p.z + dirZ * 3.5);
          this.showCircle(tx, tz, rel ? 2.1 : 1.35, colorHex, opacity, elapsed, false);
        } else {
          this.showCircle(p.x, p.z, 13, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }
      case "umbrella": {
        if (action === "normal") {
          this.showArc(p.x, p.z, aimYaw, 3.4, 1.35, colorHex, opacity);
          if (rel) {
            this.showLane(0, sim, p, dirX, dirZ, 11.5, 1.7, 0.95, false, true, colorHex, opacity * 0.9, elapsed);
          }
        } else if (action === "charge") {
          this.showCircle(p.x, p.z, rel ? 5.2 : 4.4, colorHex, opacity, elapsed, false);
        } else if (action === "skill1") {
          this.showCircle(p.x, p.z, rel ? 4.6 : 1.85, colorHex, opacity, elapsed, false);
        } else if (action === "skill2") {
          this.showLane(0, sim, p, dirX, dirZ, 7.8, 2, 0.6, false, false, colorHex, opacity, elapsed);
        } else {
          const tx = this.clampArena(p.x + dirX * 4);
          const tz = this.clampArena(p.z + dirZ * 4);
          this.showCircle(tx, tz, 11.5, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }
      case "stopsign": {
        if (action === "normal") {
          this.showArc(p.x, p.z, aimYaw, rel ? 5.1 : 4.1, rel ? 2.35 : 1.9, colorHex, opacity);
        } else if (action === "charge") {
          this.showCircle(p.x, p.z, rel ? 6 : 5.2, colorHex, opacity, elapsed, false);
        } else if (action === "skill1") {
          const tx = this.clampArena(p.x + dirX * 4.5);
          const tz = this.clampArena(p.z + dirZ * 4.5);
          this.showCircle(tx, tz, rel ? 5.4 : 4.4, colorHex, opacity, elapsed, false);
        } else if (action === "skill2") {
          this.showLane(0, sim, p, dirX, dirZ, 26, 2.6, 1.25, true, true, colorHex, opacity, elapsed);
        } else {
          this.showCircle(p.x, p.z, 13, colorHex, opacity * 0.85, elapsed, true);
        }
        break;
      }
      case "paintbrush": {
        if (action === "normal") {
          this.showLane(0, sim, p, dirX, dirZ, 18.9, 1, 0.44, false, false, colorHex, opacity, elapsed);
        } else if (action === "charge") {
          const base = Math.atan2(dirZ, dirX);
          for (let i = 0; i < 5; i++) {
            const a = base + (i - 2) * 0.16;
            this.showLane(i, sim, p, Math.cos(a), Math.sin(a), 16, 0.78, 0.42, false, false, colorHex, opacity * 0.92, elapsed);
          }
        } else if (action === "skill1") {
          const wx = this.clampArena(p.x + dirX * 3.8);
          const wz = this.clampArena(p.z + dirZ * 3.8);
          this.showRect(wx, wz, aimYaw, rel ? 6 : 4.8, 0.95, colorHex, opacity);
        } else if (action === "skill2") {
          const sx = this.clampArena(p.x + dirX * 2.5);
          const sz = this.clampArena(p.z + dirZ * 2.5);
          this.showCircle(sx, sz, rel ? 2 : 1.35, colorHex, opacity, elapsed, false);
        } else {
          this.showCircle(p.x, p.z, 12.5, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }
      case "railway": {
        if (action === "normal") {
          this.showLane(0, sim, p, dirX, dirZ, 23, rel ? 1.45 : 1.15, 0.55, false, false, colorHex, opacity, elapsed);
        } else if (action === "charge") {
          this.showLane(0, sim, p, dirX, dirZ, 30, 1.85, 0.85, false, true, colorHex, opacity, elapsed);
        } else if (action === "skill1") {
          const len = rel ? 16 : 11;
          const tx = this.clampArena(p.x + dirX * (len * 0.45));
          const tz = this.clampArena(p.z + dirZ * (len * 0.45));
          this.showRect(tx, tz, aimYaw, rel ? 2.6 : 2.3, len, colorHex, opacity);
        } else if (action === "skill2") {
          this.showLane(0, sim, p, dirX, dirZ, rel ? 18 : 14.3, 2.2, 0.72, false, true, colorHex, opacity, elapsed);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 32, 5.4, 2.8, true, true, colorHex, opacity, elapsed);
        }
        break;
      }
      case "enigma": {
        const pos = p.unknownPossessedTimer > 0;
        const col = pos ? 14427686 : colorHex;
        if (action === "normal" || action === "charge") {
          this.showArc(p.x, p.z, aimYaw, pos ? 4.8 : 3.5, pos ? 2 : 1.55, col, opacity);
        } else if (action === "skill1") {
          this.showLane(0, sim, p, dirX, dirZ, 23, pos ? 2.5 : 1.9, pos ? 1.1 : 0.85, false, true, 14427686, opacity, elapsed);
        } else if (action === "skill2") {
          if (pos) {
            this.showLane(0, sim, p, dirX, dirZ, 10.7, 2.1, 0.8, false, true, 14427686, opacity, elapsed);
          } else {
            const sx = this.clampArena(p.x + dirX * 2.4);
            const sz = this.clampArena(p.z + dirZ * 2.4);
            this.showCircle(sx, sz, 2.2, 14427686, opacity, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 4.5, 14427686, opacity * 0.9, elapsed, false);
        }
        break;
      }
      case "eraser": {
        if (action === "normal" || action === "charge") {
          if (p.nullForm === "blade") {
            this.showArc(p.x, p.z, aimYaw, action === "charge" ? 4.8 : 3.8, action === "charge" ? 2.6 : 1.75, colorHex, opacity);
          } else if (p.nullForm === "shot") {
            const mult = [1, 0.85, 0.65, 0.4, 0.2][Math.min(4, Math.floor(p.nullFatigue.shot))];
            const range = 20.4 * (0.35 + 0.65 * mult);
            this.showLane(0, sim, p, dirX, dirZ, range, action === "charge" ? 1.3 : 0.92, 0.44, false, false, colorHex, opacity, elapsed);
          } else {
            this.showArc(p.x, p.z, aimYaw, action === "charge" ? 3.5 : 2.9, 1.35, colorHex, opacity);
          }
        } else if (action === "skill1") {
          this.showArc(p.x, p.z, aimYaw, 2.6, 1.7, 16317180, opacity);
        } else if (action === "skill2") {
          const mult = [1, 0.85, 0.65, 0.4, 0.2][Math.min(4, Math.floor(p.nullFatigue.wing))];
          const dist = Math.max(2.2, 10.5 * mult);
          this.showLane(0, sim, p, dirX, dirZ, dist, 1.6, 0.6, true, true, 16317180, opacity, elapsed);
        } else {
          this.showArc(p.x, p.z, aimYaw, 5.2, 2.5, 16777215, opacity);
        }
        break;
      }
      case "handmirror": {
        if (action === "normal" || action === "charge") {
          this.showLane(0, sim, p, dirX, dirZ, 23.8, action === "charge" ? 1.15 : 0.82, 0.36, false, false, colorHex, opacity, elapsed);
        } else if (action === "skill1") {
          const sx = this.clampArena(p.x + dirX * 5.8);
          const sz = this.clampArena(p.z + dirZ * 5.8);
          this.showCircle(sx, sz, 1.35, 3718648, opacity, elapsed, false);
        } else if (action === "skill2") {
          const clone = sim.findBestMirrorClone(p);
          if (clone) {
            this.showCircle(clone.x, clone.z, 1.65, 3718648, opacity, elapsed, false);
            const dx = clone.x - p.x;
            const dz = clone.z - p.z;
            const d = Math.hypot(dx, dz) || 1;
            this.showLane(0, sim, p, dx / d, dz / d, d, 0.7, 0.2, true, true, 14870768, opacity * 0.75, elapsed);
          } else {
            this.showCircle(p.x, p.z, 1.4, WARNING_RED, opacity * 0.7, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 4.6, 3718648, opacity * 0.9, elapsed, false);
        }
        break;
      }
      case "mouse": {
        if (action === "normal" || action === "charge") {
          const dist = action === "charge" ? 7.2 : 6.5;
          const tx = this.clampArena(p.x + dirX * dist);
          const tz = this.clampArena(p.z + dirZ * dist);
          this.showCircle(tx, tz, action === "charge" ? 2.35 : 1.75, colorHex, opacity, elapsed, false);
        } else if (action === "skill1") {
          const target = sim.findDragTarget(p, dirX, dirZ);
          if (target) {
            const dx = p.x - target.x;
            const dz = p.z - target.z;
            const dist = Math.hypot(dx, dz) || 1;
            const pullDist = Math.min(3, Math.max(0.6, dist - 1.6));
            const destX = this.clampArena(target.x + dx / dist * pullDist);
            const destZ = this.clampArena(target.z + dz / dist * pullDist);
            this.showCircle(destX, destZ, 1.35, 10741301, opacity, elapsed, false);
            this.showLane(0, sim, p, (target.x - p.x) / dist, (target.z - p.z) / dist, dist, 0.85, 0.3, true, true, 2282478, opacity * 0.85, elapsed);
          } else {
            const tx = this.clampArena(p.x + dirX * 6.5);
            const tz = this.clampArena(p.z + dirZ * 6.5);
            this.showCircle(tx, tz, 2.2, 2282478, opacity * 0.8, elapsed, false);
          }
        } else if (action === "skill2") {
          this.showCircle(p.x, p.z, 4.5, 10741301, opacity * 0.85, elapsed, false);
        } else {
          const cx = this.clampArena(p.x + dirX * 5.2);
          const cz = this.clampArena(p.z + dirZ * 5.2);
          this.showRect(cx, cz, aimYaw, 9, 7, 2282478, opacity);
          this.showLane(0, sim, p, dirX, dirZ, 9.5, 1.4, 0.5, true, true, 10741301, opacity * 0.75, elapsed);
        }
        break;
      }
      case "laptop": {
        if (action === "normal") {
          const range = p.progChaos <= 20 ? 22.5 : 19.5;
          this.showLane(0, sim, p, dirX, dirZ, range, 0.92, 0.36, false, false, colorHex, opacity, elapsed);
        } else if (action === "charge") {
          const base = Math.atan2(dirZ, dirX);
          const spread = p.progChaos <= 20 ? 0.14 : 0.2;
          [-spread, 0, spread].forEach((off, idx) => {
            const a = base + off;
            this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 21.5, 0.92, 0.42, false, true, colorHex, opacity, elapsed);
          });
        } else if (action === "skill1") {
          const tx = this.clampArena(p.x + dirX * 6);
          const tz = this.clampArena(p.z + dirZ * 6);
          this.showCircle(tx, tz, 4, 10741301, opacity, elapsed, false);
        } else if (action === "skill2") {
          this.showCircle(p.x, p.z, rel ? 8 : 2.3, 3718648, opacity * 0.9, elapsed, false);
        } else {
          const gx = this.clampArena(p.x + dirX * 3.5);
          const gz = this.clampArena(p.z + dirZ * 3.5);
          this.showCircle(gx, gz, 12.5, 10741301, opacity * 0.85, elapsed, false);
        }
        break;
      }
      case "glasses": {
        const noGlasses = p.editorGlassesLostTimer > 0;
        if (action === "normal" || action === "charge") {
          const range = noGlasses ? 2.3 : action === "charge" ? 4.6 : 3.7;
          const arc = action === "charge" ? 2.35 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
        } else if (action === "skill1") {
          const cx = this.clampArena(p.x + dirX * 4.2);
          const cz = this.clampArena(p.z + dirZ * 4.2);
          this.showRect(cx, cz, aimYaw, 3.4, 5, noGlasses ? WARNING_RED : 11032055, opacity);
        } else if (action === "skill2") {
          this.showLane(0, sim, p, dirX, dirZ, 12, 2.4, 0.75, false, false, noGlasses ? WARNING_RED : 12616956, opacity, elapsed);
        } else {
          this.showCircle(p.x, p.z, 14, noGlasses ? WARNING_RED : 15680580, opacity * 0.85, elapsed, false);
        }
        break;
      }
      case "catheadband": {
        if (action === "normal" || action === "charge") {
          const bonus = p.cattiaInSecondCat ? 0.5 : 0;
          const range = (action === "charge" ? 4.3 : 3.4) + bonus;
          const arc = action === "charge" ? 2.2 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
          if (action === "charge") {
            this.showLane(0, sim, p, dirX, dirZ, 9.5, 1.35, 0.55, false, false, 9684477, opacity * 0.85, elapsed);
          }
        } else if (action === "skill1") {
          this.showLane(0, sim, p, dirX, dirZ, 8, 1.4, 0.65, false, false, 9684477, opacity, elapsed);
        } else if (action === "skill2") {
          this.showCircle(p.x, p.z, 3.5, 16708551, opacity, elapsed, false);
        } else {
          const sx = this.clampArena(p.x + dirX * 2.4);
          const sz = this.clampArena(p.z + dirZ * 2.4);
          this.showCircle(sx, sz, 7.5, 9684477, opacity * 0.72, elapsed, false);
          this.showLane(0, sim, p, dirX, dirZ, 8.5, 1.8, 0.9, false, false, 16708551, opacity * 0.9, elapsed);
        }
        break;
      }
      case "flipbook": {
        const odMult = p.animOverdriveTimer > 0 ? 1.2 : 1;
        if (action === "normal" || action === "charge") {
          const range = (action === "charge" ? 4.4 : 3.6) * odMult;
          const arc = action === "charge" ? 2.25 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
        } else if (action === "skill1") {
          this.showLane(0, sim, p, dirX, dirZ, 7, 1.5, 0.65, false, false, 16436245, opacity, elapsed);
        } else if (action === "skill2") {
          this.showCircle(p.x, p.z, 2.2, 16436245, opacity, elapsed, false);
          this.showArc(p.x, p.z, aimYaw, 3.6 * odMult, 1.7, 16707722, opacity * 0.7);
        } else {
          this.showCircle(p.x, p.z, 4.5, 16436245, opacity * 0.9, elapsed, false);
        }
        break;
      }
      case "headphones": {
        if (action === "normal") {
          this.showLane(0, sim, p, dirX, dirZ, 19.5, 1.05, 0.44, false, false, colorHex, opacity, elapsed);
        } else if (action === "charge") {
          const base = Math.atan2(dirZ, dirX);
          [-0.2, 0, 0.2].forEach((off, idx) => {
            const a = base + off;
            this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 18.5, 0.95, 0.42, false, false, 2282478, opacity, elapsed);
          });
        } else if (action === "skill1") {
          this.showArc(p.x, p.z, aimYaw, 7.2, 1.75, 2282478, opacity);
        } else if (action === "skill2") {
          this.showCircle(p.x, p.z, 2.5, 11032055, opacity, elapsed, false);
        } else {
          this.showCircle(p.x, p.z, 6.2, 2282478, opacity * 0.9, elapsed, false);
        }
        break;
      }
      case "blocks": {
        const inTitan = p.constTitanTimer > 0;
        if (action === "normal" || action === "charge") {
          const range = inTitan ? 5.4 : action === "charge" ? 4.8 : 4.2;
          const arc = inTitan ? 2.2 : action === "charge" ? 2.3 : 1.9;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
        } else if (action === "skill1") {
          if (inTitan) {
            this.showCircle(p.x, p.z, 6.2, 16347926, opacity, elapsed, false);
          } else {
            const bx = this.clampArena(p.x + dirX * 4.2);
            const bz = this.clampArena(p.z + dirZ * 4.2);
            this.showRect(bx, bz, aimYaw, 4.4, 1.4, 16436245, opacity);
          }
        } else if (action === "skill2") {
          if (inTitan) {
            this.showArc(p.x, p.z, aimYaw, 3.2, 2, 16436245, opacity);
          } else {
            const bx = this.clampArena(p.x + dirX * 4);
            const bz = this.clampArena(p.z + dirZ * 4);
            this.showCircle(bx, bz, 3.6, 16347926, opacity * 0.85, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 3.4, 16347926, opacity * 0.9, elapsed, false);
        }
        break;
      }
      case "bowling": {
        const inLane = p.bowlerInMyLane;
        if (action === "normal" || action === "charge") {
          const pointBlank = sim.fighters.some(
            (ft) => ft.alive && ft.id !== p.id && ft.team !== p.team && Math.hypot(ft.x - p.x, ft.z - p.z) <= 2.65
          );
          if (pointBlank && action === "normal" && p.bowlerNextBonus !== "turkey") {
            this.showArc(p.x, p.z, aimYaw, 3.2, 1.85, colorHex, opacity);
          } else {
            const range = inLane ? 22 : 18;
            const width = p.bowlerNextBonus === "turkey" ? 2.1 : 1.25;
            this.showLane(0, sim, p, dirX, dirZ, range, width, 0.62, false, false, colorHex, opacity, elapsed);
            if (inLane) {
              this.showCircle(p.x, p.z, 6, 16347926, opacity * 0.45, elapsed, false);
            }
          }
        } else if (action === "skill1") {
          const spin = Math.abs(p.bowlerCurveSpin) < 0.08 ? 0.5 : p.bowlerCurveSpin;
          const speed = 15 * (inLane ? 1.3 : 1);
          const curveAccel = spin * 1.35;
          let ang = Math.atan2(dirZ, dirX) - spin * 0.42;
          let cx = p.x + Math.cos(ang) * (p.radius + 0.3);
          let cz = p.z + Math.sin(ang) * (p.radius + 0.3);
          const segDt = 0.28;
          for (let s = 0; s < MAX_LANES; s++) {
            const dx = Math.cos(ang);
            const dz = Math.sin(ang);
            const segLen = speed * segDt;
            const slot = this.lanes[s];
            if (slot) {
              slot.mesh.visible = true;
              slot.mesh.position.set(cx, 0, cz);
              slot.mesh.rotation.y = Math.atan2(dx, dz);
              slot.mesh.scale.set(1.18, 1, segLen);
              slot.mat.color.setHex(16347926);
              slot.mat.opacity = opacity * (1 - s * 0.1);
              const tex = slot.mat.map;
              tex.repeat.set(1, Math.max(1, segLen / 2.2));
              tex.offset.set(0, this.scrollOffset * 2);
              if (s === MAX_LANES - 1) {
                slot.cap.visible = true;
                slot.cap.position.set(cx + dx * segLen, 0.015, cz + dz * segLen);
                slot.cap.rotation.y = elapsed * 3.2;
                slot.cap.scale.set(1.5, 1, 1.5);
                slot.capMat.color.setHex(16436245);
                slot.capMat.opacity = opacity;
              }
            }
            cx += dx * segLen;
            cz += dz * segLen;
            ang += curveAccel * segDt;
          }
        } else if (action === "skill2") {
          const px = this.clampArena(p.x + dirX * 6.4);
          const pz = this.clampArena(p.z + dirZ * 6.4);
          this.showCircle(px, pz, 2.25, 16347926, opacity, elapsed, false);
          this.showRect(px, pz, aimYaw, 3, 3, 15680580, opacity * 0.65);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 22, 5.2, 1.25, true, true, 16436245, opacity, elapsed);
        }
        break;
      }
      case "pocketwatch": {
        if (action === "normal" || action === "charge") {
          const step = p.chronosHandStep;
          if (step === 0) {
            this.showArc(p.x, p.z, aimYaw, action === "charge" ? 4 : 3.3, action === "charge" ? 1.9 : 1.5, 15381256, opacity);
          } else if (step === 1) {
            this.showArc(p.x, p.z, aimYaw, action === "charge" ? 4.8 : 4.2, action === "charge" ? 2.6 : 2.35, 16436245, opacity);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, action === "charge" ? 5.6 : 5.2, 0.95, 0.35, true, true, 2278750, opacity, elapsed);
          }
        } else if (action === "skill1") {
          const tx = this.clampArena(p.x + dirX * 5.2);
          const tz = this.clampArena(p.z + dirZ * 5.2);
          this.showCircle(tx, tz, 3.5, 15381256, opacity, elapsed, false);
        } else if (action === "skill2") {
          const sample = sim.getChronosRewindSample(p);
          if (sample) {
            this.showCircle(sample.x, sample.z, 1.45, 16436245, opacity, elapsed, false);
            const dx = sample.x - p.x;
            const dz = sample.z - p.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.4) {
              this.showLane(0, sim, p, dx / d, dz / d, d, 0.75, 0.25, true, true, 15381256, opacity * 0.8, elapsed);
            }
          } else {
            this.showCircle(p.x, p.z, 1.45, 15381256, opacity * 0.7, elapsed, false);
          }
        } else {
          const cx = this.clampArena(p.x + dirX * 4.5);
          const cz = this.clampArena(p.z + dirZ * 4.5);
          this.showCircle(cx, cz, 6, 15381256, opacity * 0.9, elapsed, true);
        }
        break;
      }
    }
  }
  showLane(slotIndex, sim, p, dirX, dirZ, maxRange, width, projRadius, ignoreStatic, ignoreWalls, colorHex, opacity, elapsed) {
    const slot = this.lanes[slotIndex];
    if (!slot) return;
    const startOffset = p.radius + 0.25;
    const ox = p.x + dirX * startOffset;
    const oz = p.z + dirZ * startOffset;
    const { dist, hitObstacle } = this.raycastLane(
      ox,
      oz,
      dirX,
      dirZ,
      Math.max(1.2, maxRange - startOffset),
      projRadius,
      ignoreStatic,
      ignoreWalls,
      p.id,
      sim.walls
    );
    const yaw = Math.atan2(dirX, dirZ);
    slot.mesh.visible = true;
    slot.mesh.position.set(ox, 0, oz);
    slot.mesh.rotation.y = yaw;
    slot.mesh.scale.set(width, 1, dist);
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = opacity;
    const tex = slot.mat.map;
    const repeatY = Math.max(1, dist / Math.max(2.2, width * 1.9));
    tex.repeat.set(1, repeatY);
    tex.offset.set(0, this.scrollOffset * 2);
    slot.cap.visible = true;
    slot.cap.position.set(ox + dirX * dist, 0.015, oz + dirZ * dist);
    slot.cap.rotation.y = elapsed * (hitObstacle ? 4.5 : 1.8);
    const capSize = Math.max(1.15, width * (hitObstacle ? 1.45 : 1.18));
    slot.cap.scale.set(capSize, 1, capSize);
    slot.capMat.color.setHex(colorHex);
    slot.capMat.opacity = Math.min(1, opacity * (hitObstacle ? 1.25 : 1));
  }
  showArc(x, z, yaw, range, arcRad, colorHex, opacity) {
    if (Math.abs(arcRad - this.lastArcRad) > 0.01) {
      this.buildArcGeometry(arcRad);
    }
    this.arcGroup.visible = true;
    this.arcGroup.position.set(x, 0, z);
    this.arcGroup.rotation.y = yaw;
    this.arcMesh.scale.setScalar(range);
    this.arcMat.color.setHex(colorHex);
    this.arcMat.opacity = opacity;
    this.arcEdgeL.rotation.y = -arcRad * 0.5;
    this.arcEdgeL.scale.set(1, 1, range);
    this.arcEdgeR.rotation.y = arcRad * 0.5;
    this.arcEdgeR.scale.set(1, 1, range);
    this.arcEdgeMat.color.setHex(colorHex);
    this.arcEdgeMat.opacity = Math.min(1, opacity * 1.15);
  }
  showCircle(x, z, radius, colorHex, opacity, elapsed, showCross) {
    this.circleGroup.visible = true;
    this.circleGroup.position.set(x, 0, z);
    this.circleMesh.scale.set(radius, 1, radius);
    this.circleMesh.rotation.y = elapsed * 0.6;
    this.circleMat.color.setHex(colorHex);
    this.circleMat.opacity = opacity;
    this.crossMesh.visible = showCross;
    if (showCross) {
      this.crossMesh.scale.set(radius, 1, radius);
      this.crossMat.color.setHex(colorHex);
      this.crossMat.opacity = opacity * 0.9;
    }
  }
  showRect(x, z, yaw, width, depth, colorHex, opacity) {
    this.rectMesh.visible = true;
    this.rectMesh.position.set(x, 0, z);
    this.rectMesh.rotation.y = yaw;
    this.rectMesh.scale.set(width, 1, depth);
    this.rectMat.color.setHex(colorHex);
    this.rectMat.opacity = opacity;
  }
  buildArcGeometry(arcRad) {
    this.lastArcRad = arcRad;
    const half = arcRad * 0.5;
    const innerR = 0.22;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= ARC_SEGMENTS; i++) {
      const t = i / ARC_SEGMENTS;
      const a = -half + t * arcRad;
      const sx = Math.sin(a);
      const cz = Math.cos(a);
      positions.push(sx * innerR, 0, cz * innerR);
      uvs.push(t, 0);
      positions.push(sx, 0, cz);
      uvs.push(t, 1);
      if (i < ARC_SEGMENTS) {
        const base = i * 2;
        indices.push(base, base + 1, base + 3);
        indices.push(base, base + 3, base + 2);
      }
    }
    this.arcGeo.setAttribute("position", new THREE2.Float32BufferAttribute(positions, 3));
    this.arcGeo.setAttribute("uv", new THREE2.Float32BufferAttribute(uvs, 2));
    this.arcGeo.setIndex(indices);
    this.arcGeo.computeBoundingSphere();
  }
  raycastLane(ox, oz, dx, dz, maxDist, projRadius, ignoreStatic, ignoreWalls, ownerId, walls) {
    let best = maxDist;
    let hitObstacle = false;
    const limit = ARENA_HALF_SIZE + 0.5;
    if (Math.abs(dx) > 1e-4) {
      const tx = ((dx > 0 ? limit : -limit) - ox) / dx;
      if (tx > 0 && tx < best) {
        best = tx;
        hitObstacle = true;
      }
    }
    if (Math.abs(dz) > 1e-4) {
      const tz = ((dz > 0 ? limit : -limit) - oz) / dz;
      if (tz > 0 && tz < best) {
        best = tz;
        hitObstacle = true;
      }
    }
    if (!ignoreStatic) {
      const pad = projRadius * 0.6;
      for (const ob of CITY_CROSSING_OBSTACLES) {
        const t = this.rayIntersectAABB(
          ox,
          oz,
          dx,
          dz,
          ob.x - ob.w * 0.5 - pad,
          ob.x + ob.w * 0.5 + pad,
          ob.z - ob.d * 0.5 - pad,
          ob.z + ob.d * 0.5 + pad
        );
        if (t !== null && t < best) {
          best = t;
          hitObstacle = true;
        }
      }
    }
    if (!ignoreWalls) {
      for (const w of walls) {
        if (w.ownerId === ownerId) continue;
        const cos = Math.cos(-w.angle);
        const sin = Math.sin(-w.angle);
        const rx = ox - w.x;
        const rz = oz - w.z;
        const lox = rx * cos - rz * sin;
        const loz = rx * sin + rz * cos;
        const ldx = dx * cos - dz * sin;
        const ldz = dx * sin + dz * cos;
        const t = this.rayIntersectAABB(
          lox,
          loz,
          ldx,
          ldz,
          -w.width * 0.5 - projRadius,
          w.width * 0.5 + projRadius,
          -w.depth * 0.5 - projRadius,
          w.depth * 0.5 + projRadius
        );
        if (t !== null && t < best) {
          best = t;
          hitObstacle = true;
        }
      }
    }
    return { dist: Math.max(0.6, best), hitObstacle };
  }
  rayIntersectAABB(ox, oz, dx, dz, minX, maxX, minZ, maxZ) {
    let tmin = 0;
    let tmax = 1e9;
    if (Math.abs(dx) < 1e-6) {
      if (ox < minX || ox > maxX) return null;
    } else {
      const inv = 1 / dx;
      let t1 = (minX - ox) * inv;
      let t2 = (maxX - ox) * inv;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
    if (Math.abs(dz) < 1e-6) {
      if (oz < minZ || oz > maxZ) return null;
    } else {
      const inv = 1 / dz;
      let t1 = (minZ - oz) * inv;
      let t2 = (maxZ - oz) * inv;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
    return tmin >= 0 ? tmin : null;
  }
  clampArena(v) {
    return Math.max(-ARENA_HALF_SIZE + 1.5, Math.min(ARENA_HALF_SIZE - 1.5, v));
  }
  // ---- Procedural Canvas Textures (white-tinted so material.color controls weapon/warning color) ----
  createLaneTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    const fill = ctx.createLinearGradient(0, 0, c.width, 0);
    fill.addColorStop(0, "rgba(255,255,255,0)");
    fill.addColorStop(0.1, "rgba(255,255,255,0.22)");
    fill.addColorStop(0.5, "rgba(255,255,255,0.34)");
    fill.addColorStop(0.9, "rgba(255,255,255,0.22)");
    fill.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillRect(8, 0, 6, c.height);
    ctx.fillRect(c.width - 14, 0, 6, c.height);
    ctx.strokeStyle = "rgba(255,255,255,0.88)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let y = 32; y < c.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(26, y - 14);
      ctx.lineTo(c.width / 2, y + 14);
      ctx.lineTo(c.width - 26, y - 14);
      ctx.stroke();
    }
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.wrapS = THREE2.ClampToEdgeWrapping;
    tex.wrapT = THREE2.RepeatWrapping;
    return tex;
  }
  createImpactTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const cx = 64;
    const cy = 64;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
    grad.addColorStop(0, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.32)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      ctx.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createCircleTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const cx = 128;
    const cy = 128;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 118);
    grad.addColorStop(0, "rgba(255,255,255,0.12)");
    grad.addColorStop(0.75, "rgba(255,255,255,0.28)");
    grad.addColorStop(0.95, "rgba(255,255,255,0.65)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.96)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, 94, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createCrossTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(255,255,255,0.32)";
    ctx.fillRect(102, 12, 52, 232);
    ctx.fillRect(12, 102, 232, 52);
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 4;
    ctx.strokeRect(102, 12, 52, 232);
    ctx.strokeRect(12, 102, 232, 52);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createRectTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(255,255,255,0.26)";
    ctx.fillRect(10, 10, 236, 236);
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 6;
    for (let i = -256; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 10);
      ctx.lineTo(i + 236, 246);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.96)";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
  createArcTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0, "rgba(255,255,255,0.12)");
    grad.addColorStop(0.65, "rgba(255,255,255,0.34)");
    grad.addColorStop(0.9, "rgba(255,255,255,0.68)");
    grad.addColorStop(1, "rgba(255,255,255,0.98)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 128, 10);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(0, 38, 128, 4);
    ctx.fillRect(0, 76, 128, 3);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    return tex;
  }
};

// src/render/renderer3d.ts
var MAX_PARTICLES = 180;
var MAX_TIMED_VFX = 48;
var BattleRenderer3D = class {
  renderer;
  scene;
  camera;
  tex;
  highQuality;
  qualityPreset;
  sunLight;
  raycaster = new THREE3.Raycaster();
  groundPlane = new THREE3.Plane(new THREE3.Vector3(0, 1, 0), 0);
  loader = new GLTFLoader();
  fighterTemplate = null;
  weaponTemplates = {};
  propTemplates = {};
  // Urban dynamic references so quality toggles can update normal/roughness maps cleanly
  cityPropGroup = new THREE3.Group();
  roadMat;
  sideMat;
  buildingMat;
  centerEmblem;
  fighterVisuals = /* @__PURE__ */ new Map();
  projMeshes = /* @__PURE__ */ new Map();
  wallMeshes = /* @__PURE__ */ new Map();
  summonMeshes = /* @__PURE__ */ new Map();
  boxMeshes = /* @__PURE__ */ new Map();
  padMeshes = /* @__PURE__ */ new Map();
  trackMeshes = /* @__PURE__ */ new Map();
  zoneMeshes = /* @__PURE__ */ new Map();
  particles = [];
  particleCursor = 0;
  timedVfx = [];
  // Shared geometries & materials for optimization
  slashPlaneGeo = new THREE3.PlaneGeometry(2, 2);
  shockPlaneGeo = new THREE3.PlaneGeometry(2, 2);
  camTarget = new THREE3.Vector3(0, 0, 8);
  camPos = new THREE3.Vector3(0, 22, 18);
  demoAngle = 0;
  resizeHandler;
  aimReticle;
  constructor(canvas, settings) {
    this.qualityPreset = settings.qualityPreset ?? (settings.highQuality ? "high" : "low");
    this.highQuality = this.qualityPreset === "high";
    this.tex = new AssetTextureBank();
    this.renderer = new THREE3.WebGLRenderer({
      canvas,
      antialias: this.qualityPreset !== "low",
      powerPreference: "high-performance"
    });
    const maxDpr = this.qualityPreset === "low" ? 1 : this.qualityPreset === "medium" ? 1.15 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.toneMapping = THREE3.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    this.renderer.shadowMap.enabled = this.qualityPreset === "high";
    this.renderer.shadowMap.type = THREE3.PCFShadowMap;
    this.scene = new THREE3.Scene();
    this.scene.background = new THREE3.Color(3360619);
    this.scene.fog = new THREE3.FogExp2(3360619, this.qualityPreset === "low" ? 65e-4 : 45e-4);
    const farDist = this.qualityPreset === "low" ? 95 : this.qualityPreset === "medium" ? 135 : 165;
    this.camera = new THREE3.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.5, farDist);
    this.camera.position.copy(this.camPos);
    const hemi = new THREE3.HemisphereLight(15791871, 6583435, 2.35);
    this.scene.add(hemi);
    this.sunLight = new THREE3.DirectionalLight(16776432, 2.95);
    this.sunLight.position.set(18, 34, 16);
    this.sunLight.castShadow = this.qualityPreset === "high";
    const shadowSize = this.qualityPreset === "high" ? 1024 : 512;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 90;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -5e-4;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
    const rim = new THREE3.DirectionalLight(9684477, 1.35);
    rim.position.set(-22, 18, -20);
    this.scene.add(rim);
    const fill = new THREE3.DirectionalLight(14742270, 0.75);
    fill.position.set(-12, 22, 24);
    this.scene.add(fill);
    this.scene.add(this.cityPropGroup);
    this.buildCityCrossing();
    this.initParticlePool();
    this.aimReticle = new PredictiveAimReticle();
    this.scene.add(this.aimReticle.root);
    this.resize();
    this.resizeHandler = () => this.resize();
    window.addEventListener("resize", this.resizeHandler);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  async loadAssets() {
    const loadModel = async (path, addOutline = false) => {
      try {
        const gltf = await this.loader.loadAsync(path);
        this.tex.applyAnimeCelStyle(gltf.scene, addOutline && this.highQuality, 1.04);
        return gltf.scene;
      } catch {
        return null;
      }
    };
    const [
      fighter,
      phone,
      umbrella,
      stopsign,
      paintbrush,
      railway,
      laptop,
      glasses,
      flipbook,
      headphones,
      blocks,
      bowling,
      pocketwatch,
      vending,
      trafficLight,
      planter,
      utilityPole,
      car,
      trainGiant
    ] = await Promise.all([
      loadModel("assets/models/fighter.glb", true),
      loadModel(WEAPONS.phone.modelPath, false),
      loadModel(WEAPONS.umbrella.modelPath, false),
      loadModel(WEAPONS.stopsign.modelPath, false),
      loadModel(WEAPONS.paintbrush.modelPath, false),
      loadModel(WEAPONS.railway.modelPath, false),
      loadModel(WEAPONS.laptop.modelPath, false),
      loadModel(WEAPONS.glasses.modelPath, false),
      loadModel(WEAPONS.flipbook.modelPath, false),
      loadModel(WEAPONS.headphones.modelPath, false),
      loadModel(WEAPONS.blocks.modelPath, false),
      loadModel(WEAPONS.bowling.modelPath, false),
      loadModel(WEAPONS.pocketwatch.modelPath, false),
      loadModel("assets/models/prop_vending.glb", false),
      loadModel("assets/models/prop_traffic_light.glb", false),
      loadModel("assets/models/prop_planter.glb", false),
      loadModel("assets/models/prop_utility_pole.glb", false),
      loadModel("assets/models/prop_car.glb", true),
      loadModel("assets/models/prop_train_giant.glb", false)
    ]);
    if (fighter) {
      const box = new THREE3.Box3().setFromObject(fighter);
      fighter.position.y -= box.min.y;
      this.fighterTemplate = fighter;
    }
    const wMap = [
      ["phone", phone],
      ["umbrella", umbrella],
      ["stopsign", stopsign],
      ["paintbrush", paintbrush],
      ["railway", railway],
      ["laptop", laptop],
      ["glasses", glasses],
      ["flipbook", flipbook],
      ["headphones", headphones],
      ["blocks", blocks],
      ["bowling", bowling],
      ["pocketwatch", pocketwatch]
    ];
    for (const [id, obj] of wMap) {
      if (obj) this.weaponTemplates[id] = obj;
    }
    if (vending) this.propTemplates.vending = vending;
    if (trafficLight) this.propTemplates.traffic_pole = trafficLight;
    if (planter) this.propTemplates.planter = planter;
    if (utilityPole) this.propTemplates.utility_pole = utilityPole;
    if (car) this.propTemplates.car = car;
    if (trainGiant) this.propTemplates.train_giant = trainGiant;
    this.rebuildCityProps();
  }
  applySettings(settings) {
    this.qualityPreset = settings.qualityPreset ?? (settings.highQuality ? "high" : "low");
    this.highQuality = this.qualityPreset === "high";
    const isLow = this.qualityPreset === "low";
    const maxDpr = isLow ? 1 : this.qualityPreset === "medium" ? 1.15 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.shadowMap.enabled = this.highQuality;
    this.sunLight.castShadow = this.highQuality;
    const targetShadowSize = this.highQuality ? 1024 : 512;
    if (this.sunLight.shadow.mapSize.width !== targetShadowSize) {
      this.sunLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    this.camera.far = isLow ? 95 : this.qualityPreset === "medium" ? 135 : 165;
    if (this.scene.fog instanceof THREE3.FogExp2) {
      this.scene.fog.density = isLow ? 65e-4 : 45e-4;
    }
    if (this.roadMat) {
      this.roadMat.normalMap = this.highQuality ? this.tex.asphaltNormal : null;
      this.roadMat.roughnessMap = this.highQuality ? this.tex.asphaltRoughness : null;
      this.roadMat.needsUpdate = true;
    }
    if (this.sideMat) {
      this.sideMat.normalMap = this.highQuality ? this.tex.sidewalkNormal : null;
      this.sideMat.roughnessMap = this.highQuality ? this.tex.sidewalkRoughness : null;
      this.sideMat.needsUpdate = true;
    }
    if (this.buildingMat) {
      this.buildingMat.normalMap = this.highQuality ? this.tex.buildingNormal : null;
      this.buildingMat.roughnessMap = this.highQuality ? this.tex.buildingRoughness : null;
      this.buildingMat.needsUpdate = true;
    }
    this.resize();
  }
  resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  raycastGround(ndcX, ndcY) {
    this.raycaster.setFromCamera(new THREE3.Vector2(ndcX, ndcY), this.camera);
    const pt = new THREE3.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, pt)) {
      return { x: pt.x, z: pt.z };
    }
    return null;
  }
  resetVisuals() {
    for (const v of this.fighterVisuals.values()) this.scene.remove(v.root);
    this.fighterVisuals.clear();
    for (const m of this.projMeshes.values()) this.scene.remove(m);
    this.projMeshes.clear();
    for (const m of this.wallMeshes.values()) this.scene.remove(m);
    this.wallMeshes.clear();
    for (const m of this.summonMeshes.values()) this.scene.remove(m);
    this.summonMeshes.clear();
    for (const m of this.boxMeshes.values()) this.scene.remove(m);
    this.boxMeshes.clear();
    for (const m of this.padMeshes.values()) this.scene.remove(m);
    this.padMeshes.clear();
    for (const m of this.trackMeshes.values()) this.scene.remove(m);
    this.trackMeshes.clear();
    for (const m of this.zoneMeshes.values()) this.scene.remove(m);
    this.zoneMeshes.clear();
    for (const p of this.particles) p.sprite.visible = false;
  }
  /**
   * Spawn weapon-themed Fantasy Shards (空想の破片) + impact shockwaves/cracks.
   */
  spawnBurst(x, y, z, color, count, speed = 8, weaponId, tier = "light") {
    const budget = this.highQuality ? count : Math.max(3, Math.ceil(count * 0.6));
    const maxPool = this.highQuality ? MAX_PARTICLES : 100;
    for (let i = 0; i < budget; i++) {
      const p = this.particles[this.particleCursor % maxPool];
      this.particleCursor = (this.particleCursor + 1) % maxPool;
      p.sprite.visible = true;
      p.sprite.position.set(x, y, z);
      let mapTex = this.tex.vfxSpark;
      let tint = color;
      if (weaponId) {
        if (weaponId === "laptop") {
          mapTex = this.tex.vfxDigitalNoise;
          tint = i % 2 === 0 ? 10741301 : 3718648;
        } else if (i % 3 !== 0) {
          mapTex = this.tex.shardByWeapon[weaponId];
          tint = 16777215;
        } else if (weaponId === "umbrella") {
          mapTex = this.tex.vfxWaterDrop;
          tint = 12248829;
        } else if (weaponId === "paintbrush") {
          mapTex = this.tex.vfxInkSplash;
          const palette = [16007006, 16498468, 3462041, 3718648, 12616956];
          tint = palette[i % palette.length];
        } else if (weaponId === "phone") {
          mapTex = this.tex.vfxDigitalNoise;
          tint = i % 2 === 0 ? 3718648 : 10741301;
        }
      }
      const smat = p.sprite.material;
      smat.map = mapTex;
      smat.color.setHex(tint);
      smat.opacity = 1;
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      p.vx = Math.cos(ang) * spd;
      p.vy = (tier === "ult" ? 4.5 : 2.6) + Math.random() * 5.2;
      p.vz = Math.sin(ang) * spd;
      p.rotSpeed = (Math.random() - 0.5) * 9;
      p.maxLife = (tier === "ult" ? 0.55 : tier === "heavy" ? 0.42 : 0.3) + Math.random() * 0.22;
      p.life = p.maxLife;
      p.gravity = weaponId === "umbrella" ? 14 : 18;
      p.scale = (tier === "ult" ? 0.85 : tier === "heavy" ? 0.62 : 0.44) + Math.random() * 0.28;
      p.sprite.scale.setScalar(p.scale);
    }
    if (tier === "heavy" || tier === "ult") {
      this.spawnTimedPlane(
        this.tex.vfxShockwave,
        color,
        x,
        0.16,
        z,
        tier === "ult" ? 1.5 : 0.9,
        tier === "ult" ? 7.5 : 3.8,
        tier === "ult" ? 0.42 : 0.26,
        3.5,
        0.92
      );
      this.spawnTimedPlane(
        this.tex.vfxSpatialCrack,
        tier === "ult" ? 16777215 : color,
        x,
        0.12,
        z,
        tier === "ult" ? 2.2 : 1.3,
        tier === "ult" ? 5.2 : 2.6,
        tier === "ult" ? 0.52 : 0.32,
        0.2,
        0.85
      );
    }
  }
  spawnSlash(ev) {
    const tex = ev.weaponId === "paintbrush" ? this.tex.vfxInkSplash : this.tex.vfxSlash;
    const mat = new THREE3.MeshBasicMaterial({
      map: tex,
      color: ev.color,
      transparent: true,
      opacity: ev.isHeavy ? 0.95 : 0.84,
      side: THREE3.DoubleSide,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    const mesh = new THREE3.Mesh(this.slashPlaneGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -ev.angle;
    mesh.position.set(ev.x, 1.05, ev.z);
    const baseSize = ev.radius * (ev.isHeavy ? 1.35 : 1.12);
    mesh.scale.setScalar(baseSize);
    this.scene.add(mesh);
    this.pushTimedVfx({
      mesh,
      life: ev.isHeavy ? 0.26 : 0.18,
      maxLife: ev.isHeavy ? 0.26 : 0.18,
      startScale: baseSize * 0.85,
      endScale: baseSize * 1.25,
      spinSpeed: ev.isHeavy ? 2.4 : 1.6,
      baseOpacity: ev.isHeavy ? 0.95 : 0.84
    });
    if (ev.isHeavy) {
      this.spawnTimedPlane(this.tex.vfxShockwave, ev.color, ev.x, 0.14, ev.z, 0.8, ev.radius * 1.4, 0.24, 2, 0.85);
    }
  }
  spawnTimedPlane(texture, color, x, y, z, startScale, endScale, duration, spinSpeed, opacity) {
    const mat = new THREE3.MeshBasicMaterial({
      map: texture,
      color,
      transparent: true,
      opacity,
      side: THREE3.DoubleSide,
      depthWrite: false,
      blending: THREE3.AdditiveBlending
    });
    const mesh = new THREE3.Mesh(this.shockPlaneGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = Math.random() * Math.PI * 2;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.pushTimedVfx({
      mesh,
      life: duration,
      maxLife: duration,
      startScale,
      endScale,
      spinSpeed,
      baseOpacity: opacity
    });
  }
  pushTimedVfx(vfx) {
    const cap = this.highQuality ? MAX_TIMED_VFX : 24;
    while (this.timedVfx.length >= cap) {
      const oldest = this.timedVfx.shift();
      this.scene.remove(oldest.mesh);
      oldest.mesh.material.dispose();
    }
    this.timedVfx.push(vfx);
  }
  syncAndRender(sim, dt, isTitleMode, aimPreview) {
    if (this.centerEmblem) {
      this.centerEmblem.rotation.z = sim.elapsed * 0.16;
    }
    this.aimReticle.update(sim, aimPreview, dt, isTitleMode);
    const activeFighterIds = /* @__PURE__ */ new Set();
    for (const f of sim.fighters) {
      activeFighterIds.add(f.id);
      let vis = this.fighterVisuals.get(f.id);
      if (!vis) {
        vis = this.createFighterVisual(f);
        this.fighterVisuals.set(f.id, vis);
        this.scene.add(vis.root);
      }
      this.updateFighterVisual(vis, f, sim.elapsed, dt);
    }
    for (const [id, vis] of this.fighterVisuals) {
      if (!activeFighterIds.has(id)) {
        this.scene.remove(vis.root);
        this.fighterVisuals.delete(id);
      }
    }
    const activeProjIds = /* @__PURE__ */ new Set();
    for (const p of sim.projectiles) {
      activeProjIds.add(p.id);
      let mesh = this.projMeshes.get(p.id);
      if (!mesh) {
        mesh = this.createProjectileMesh(p.kind, p.radius, p.color, p.cracked);
        this.projMeshes.set(p.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.y = Math.atan2(p.vx, p.vz);
    }
    for (const [id, mesh] of this.projMeshes) {
      if (!activeProjIds.has(id)) {
        this.scene.remove(mesh);
        this.projMeshes.delete(id);
      }
    }
    const activeWallIds = /* @__PURE__ */ new Set();
    for (const w of sim.walls) {
      activeWallIds.add(w.id);
      let mesh = this.wallMeshes.get(w.id);
      if (!mesh) {
        if (w.isMovingPlatform) {
          const grp = new THREE3.Group();
          const block = new THREE3.Mesh(
            new THREE3.BoxGeometry(w.width, 1.5, w.depth),
            new THREE3.MeshToonMaterial({
              map: this.tex.domainGame,
              color: 3718648,
              emissive: 959977,
              emissiveIntensity: 0.45,
              gradientMap: this.tex.toonGradient
            })
          );
          const trim = new THREE3.Mesh(
            new THREE3.BoxGeometry(w.width + 0.08, 0.24, w.depth + 0.08),
            new THREE3.MeshBasicMaterial({ color: 10741301 })
          );
          trim.position.y = 0.65;
          grp.add(block, trim);
          mesh = grp;
        } else if (w.isDesktopWindow) {
          const grp = new THREE3.Group();
          const pane = new THREE3.Mesh(
            new THREE3.BoxGeometry(w.width, 2.25, w.depth),
            new THREE3.MeshBasicMaterial({
              color: 988970,
              transparent: true,
              opacity: 0.72
            })
          );
          const border = new THREE3.Mesh(
            new THREE3.BoxGeometry(w.width + 0.08, 2.32, w.depth + 0.08),
            new THREE3.MeshBasicMaterial({
              color: 2282478,
              wireframe: true,
              transparent: true,
              opacity: 0.9
            })
          );
          const titleBar = new THREE3.Mesh(
            new THREE3.BoxGeometry(w.width + 0.04, 0.34, w.depth + 0.06),
            new THREE3.MeshBasicMaterial({ color: 561586 })
          );
          titleBar.position.y = 0.98;
          const dot1 = new THREE3.Mesh(
            new THREE3.SphereGeometry(0.08, 6, 6),
            new THREE3.MeshBasicMaterial({ color: 10741301 })
          );
          dot1.position.set(w.width * 0.38, 0.98, w.depth * 0.55);
          const dot2 = new THREE3.Mesh(
            new THREE3.SphereGeometry(0.08, 6, 6),
            new THREE3.MeshBasicMaterial({ color: 16007006 })
          );
          dot2.position.set(w.width * 0.28, 0.98, w.depth * 0.55);
          grp.add(pane, border, titleBar, dot1, dot2);
          mesh = grp;
        } else if (w.isConstBlock) {
          const grp = new THREE3.Group();
          const bMat = new THREE3.MeshToonMaterial({
            color: w.color,
            emissive: w.color,
            emissiveIntensity: 0.16,
            gradientMap: this.tex.toonGradient
          });
          const cube = new THREE3.Mesh(new THREE3.BoxGeometry(w.width, 1.55, w.depth), bMat);
          cube.castShadow = this.highQuality;
          cube.receiveShadow = true;
          const studGeo = new THREE3.CylinderGeometry(0.18, 0.18, 0.18, 8);
          for (const sx of [-0.32, 0.32]) {
            for (const sz of [-0.32, 0.32]) {
              const stud = new THREE3.Mesh(studGeo, bMat);
              stud.position.set(sx, 0.85, sz);
              grp.add(stud);
            }
          }
          grp.add(cube);
          mesh = grp;
        } else {
          const geo = new THREE3.BoxGeometry(w.width, 2.35, w.depth);
          const mat = new THREE3.MeshToonMaterial({
            map: this.tex.domainPaint,
            color: 16777215,
            emissive: w.color,
            emissiveIntensity: 0.25,
            gradientMap: this.tex.toonGradient
          });
          const m = new THREE3.Mesh(geo, mat);
          m.castShadow = this.highQuality;
          m.receiveShadow = true;
          mesh = m;
        }
        this.wallMeshes.set(w.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(w.x, w.isMovingPlatform || w.isConstBlock ? 0.78 : 1.18, w.z);
      mesh.rotation.y = w.angle;
      const ratio = Math.max(0.25, w.hp / w.maxHp);
      mesh.scale.y = ratio;
    }
    for (const [id, mesh] of this.wallMeshes) {
      if (!activeWallIds.has(id)) {
        this.scene.remove(mesh);
        this.wallMeshes.delete(id);
      }
    }
    const activeSumIds = /* @__PURE__ */ new Set();
    for (const s of sim.summons) {
      activeSumIds.add(s.id);
      let grp = this.summonMeshes.get(s.id);
      if (!grp) {
        grp = this.createSummonMesh(s);
        this.summonMeshes.set(s.id, grp);
        this.scene.add(grp);
      }
      if (s.kind === "anim_afterimage") {
        grp.position.set(s.x, 0, s.z);
        grp.rotation.y = Math.atan2(s.facingX, s.facingZ);
        const pulse = 1 + Math.sin(sim.elapsed * 26) * 0.08;
        grp.scale.set(pulse, 1, pulse);
      } else if (s.kind === "const_turret") {
        grp.position.set(s.x, 0, s.z);
        const head = grp.getObjectByName("TurretHead");
        if (head) head.rotation.y = Math.atan2(s.facingX, s.facingZ);
        const hpBg = grp.getObjectByName("CpuHpBg");
        const hpFill = grp.getObjectByName("CpuHpFill");
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.56;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if (s.kind === "mirror_clone") {
        grp.position.set(s.x, 0, s.z);
        const body = grp.getObjectByName("MirrorCloneBody");
        if (body) body.rotation.y = Math.atan2(s.facingX, s.facingZ);
        const hpBg = grp.getObjectByName("CloneHpBg");
        const hpFill = grp.getObjectByName("CloneHpFill");
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.68;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
        const tele = grp.getObjectByName("CloneTelegraph");
        if (tele) {
          tele.visible = s.telegraphTimer > 0;
          if (s.telegraphTimer > 0) {
            tele.rotation.z = sim.elapsed * 8;
            const sc = 1 + Math.sin(sim.elapsed * 24) * 0.14;
            tele.scale.setScalar(sc);
          }
        }
      } else if (s.kind === "unknown_soul") {
        grp.position.set(s.x, 1.08 + Math.sin(sim.elapsed * 11) * 0.24, s.z);
        const body = grp.getObjectByName("RogueSoulBody");
        if (body) body.rotation.y = Math.atan2(s.facingX || s.vx, s.facingZ || s.vz);
        const aura = grp.getObjectByName("RogueSoulAura");
        if (aura) aura.scale.setScalar(1 + Math.sin(sim.elapsed * 18) * 0.12);
        const hpBg = grp.getObjectByName("SoulHpBg");
        const hpFill = grp.getObjectByName("SoulHpFill");
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.68;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if (s.kind === "prog_cpu") {
        grp.position.set(s.x, 0.72 + Math.abs(Math.sin(sim.elapsed * 8.5 + s.x)) * 0.25, s.z);
        const body = grp.getObjectByName("ProgCpuBody");
        if (body) body.rotation.y = Math.atan2(s.facingX || s.vx, s.facingZ || s.vz);
        const hpBg = grp.getObjectByName("CpuHpBg");
        const hpFill = grp.getObjectByName("CpuHpFill");
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.56;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if (s.kind === "cattia_giant_cat") {
        const dashBob = (s.dashActiveTimer ?? 0) > 0 ? 0.35 : Math.abs(Math.sin(sim.elapsed * 5.2)) * 0.16;
        grp.position.set(s.x, dashBob, s.z);
        const yaw = Math.atan2(s.facingX, s.facingZ);
        const body = grp.getObjectByName("GiantCatBody");
        if (body) body.rotation.y = yaw;
        const tele = grp.getObjectByName("CatTelegraph");
        if (tele) {
          tele.visible = s.telegraphTimer > 0;
          if (tele.visible) {
            tele.rotation.z = -yaw;
            tele.position.set(s.facingX * 3.8, 0.14, s.facingZ * 3.8);
          }
        }
        const hpBg = grp.getObjectByName("CpuHpBg");
        const hpFill = grp.getObjectByName("CpuHpFill");
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.89;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else {
        grp.position.set(s.x, 0.85 + Math.abs(Math.sin(sim.elapsed * 9)) * 0.48, s.z);
        grp.rotation.y = Math.atan2(s.vx, s.vz);
      }
    }
    for (const [id, grp] of this.summonMeshes) {
      if (!activeSumIds.has(id)) {
        this.scene.remove(grp);
        this.summonMeshes.delete(id);
      }
    }
    const activeBoxIds = /* @__PURE__ */ new Set();
    for (const b of sim.itemBoxes) {
      activeBoxIds.add(b.id);
      let grp = this.boxMeshes.get(b.id);
      if (!grp) {
        grp = new THREE3.Group();
        const col = b.effect === "heal" ? 3462041 : b.effect === "speed" ? 3718648 : 16347926;
        const cube = new THREE3.Mesh(
          new THREE3.BoxGeometry(1.15, 1.15, 1.15),
          new THREE3.MeshToonMaterial({
            map: this.tex.domainGame,
            color: col,
            emissive: col,
            emissiveIntensity: 0.55,
            gradientMap: this.tex.toonGradient
          })
        );
        cube.castShadow = this.highQuality;
        const frame = new THREE3.Mesh(
          new THREE3.BoxGeometry(1.26, 1.26, 1.26),
          new THREE3.MeshBasicMaterial({ color: 16777215, wireframe: true, transparent: true, opacity: 0.6 })
        );
        grp.add(cube, frame);
        this.boxMeshes.set(b.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(b.x, 0.95 + Math.sin(sim.elapsed * 4.2 + b.x) * 0.24, b.z);
      grp.rotation.y = sim.elapsed * 2.1;
    }
    for (const [id, grp] of this.boxMeshes) {
      if (!activeBoxIds.has(id)) {
        this.scene.remove(grp);
        this.boxMeshes.delete(id);
      }
    }
    const activePadIds = /* @__PURE__ */ new Set();
    for (const p of sim.jumpPads) {
      activePadIds.add(p.id);
      let grp = this.padMeshes.get(p.id);
      if (!grp) {
        grp = new THREE3.Group();
        const base = new THREE3.Mesh(
          new THREE3.CylinderGeometry(p.radius, p.radius * 1.15, 0.22, 16),
          new THREE3.MeshToonMaterial({
            map: this.tex.domainGame,
            color: 3718648,
            emissive: 959977,
            emissiveIntensity: 0.7,
            gradientMap: this.tex.toonGradient
          })
        );
        const halo = new THREE3.Mesh(
          new THREE3.PlaneGeometry(p.radius * 2.5, p.radius * 2.5),
          new THREE3.MeshBasicMaterial({
            map: this.tex.vfxMagicCircle,
            color: 10741301,
            transparent: true,
            opacity: 0.85,
            side: THREE3.DoubleSide,
            depthWrite: false,
            blending: THREE3.AdditiveBlending
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = 0.16;
        grp.add(base, halo);
        this.padMeshes.set(p.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(p.x, 0.14, p.z);
      const pulse = 1 + Math.sin(sim.elapsed * 7) * 0.09;
      grp.scale.set(pulse, 1, pulse);
      grp.rotation.y = sim.elapsed * 1.8;
    }
    for (const [id, grp] of this.padMeshes) {
      if (!activePadIds.has(id)) {
        this.scene.remove(grp);
        this.padMeshes.delete(id);
      }
    }
    const activeTrackIds = /* @__PURE__ */ new Set();
    for (const t of sim.tracks) {
      activeTrackIds.add(t.id);
      let grp = this.trackMeshes.get(t.id);
      if (!grp) {
        grp = new THREE3.Group();
        const bed = new THREE3.Mesh(
          new THREE3.PlaneGeometry(t.width * 1.25, t.length),
          new THREE3.MeshBasicMaterial({
            map: this.tex.domainRailway,
            transparent: true,
            opacity: 0.92,
            side: THREE3.DoubleSide,
            depthWrite: false
          })
        );
        bed.rotation.x = -Math.PI / 2;
        bed.position.y = 0.04;
        const railMat = new THREE3.MeshBasicMaterial({ color: 16498468 });
        const railL = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.1, t.length), railMat);
        railL.position.set(-t.width * 0.34, 0.08, 0);
        const railR = railL.clone();
        railR.position.x = t.width * 0.34;
        grp.add(bed, railL, railR);
        const postMat = new THREE3.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.72 });
        const gateCount = Math.max(2, Math.floor(t.length / 6));
        for (let i = 0; i < gateCount; i++) {
          const gz = -t.length * 0.4 + i / Math.max(1, gateCount - 1) * (t.length * 0.8);
          const pL = new THREE3.Mesh(new THREE3.BoxGeometry(0.1, 2.8, 0.1), postMat);
          pL.position.set(-t.width * 0.62, 1.4, gz);
          const pR = pL.clone();
          pR.position.x = t.width * 0.62;
          const beam = new THREE3.Mesh(new THREE3.BoxGeometry(t.width * 1.32, 0.08, 0.08), postMat);
          beam.position.set(0, 2.75, gz);
          grp.add(pL, pR, beam);
        }
        this.trackMeshes.set(t.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(t.x, 0.06, t.z);
      grp.rotation.y = Math.atan2(t.dirX, t.dirZ);
    }
    for (const [id, grp] of this.trackMeshes) {
      if (!activeTrackIds.has(id)) {
        this.scene.remove(grp);
        this.trackMeshes.delete(id);
      }
    }
    const activeZoneIds = /* @__PURE__ */ new Set();
    for (const z of sim.zones) {
      activeZoneIds.add(z.id);
      let grp = this.zoneMeshes.get(z.id);
      if (!grp) {
        grp = this.createZoneMesh(z);
        this.zoneMeshes.set(z.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(z.x, 0.07, z.z);
      if (z.kind === "road_line" || z.kind === "click_select" || z.kind === "editor_cut_zone" || z.kind === "bowler_ult_lane" || z.kind === "bowler_my_lane") {
        grp.rotation.y = Math.atan2(z.dirX, z.dirZ);
      } else if (z.kind === "chronos_clock_break") {
        const hHand = grp.getObjectByName("ClockHourHand");
        const mHand = grp.getObjectByName("ClockMinuteHand");
        const sHand = grp.getObjectByName("ClockSecondHand");
        if (hHand) hHand.rotation.y = -(z.hourAngle ?? 0);
        if (mHand) mHand.rotation.y = -(z.minuteAngle ?? 0);
        if (sHand) sHand.rotation.y = -(z.secondAngle ?? 0);
      } else if (z.kind === "chronos_time_dominion") {
        const g1 = grp.getObjectByName("DominionGearOuter");
        const g2 = grp.getObjectByName("DominionGearInner");
        if (g1) g1.rotation.z = sim.elapsed * 0.7;
        if (g2) g2.rotation.z = -sim.elapsed * 1.3;
      } else if (z.kind === "chronos_midnight_bell") {
        const prog = 1 - Math.max(0, Math.min(1, z.life / Math.max(0.05, z.maxLife)));
        const sc = 0.25 + prog * 1.05;
        grp.scale.set(sc, 1, sc);
      } else if (z.kind === "editor_dropped_glasses") {
        const gObj = grp.getObjectByName("DroppedGlassesMesh");
        if (gObj) {
          gObj.position.y = 0.55 + Math.sin(sim.elapsed * 7.5) * 0.14;
          gObj.rotation.y = sim.elapsed * 2.8;
        }
        const border = grp.getObjectByName("DomainBorder");
        if (border) border.rotation.z = -sim.elapsed * 2.4;
      } else if (z.kind === "click_strike") {
        const cursor = grp.getObjectByName("GiantCursor");
        if (cursor) {
          const drop = Math.max(0.18, Math.min(2.4, z.life * 7.5));
          cursor.position.y = drop;
        }
        const border = grp.getObjectByName("DomainBorder");
        if (border) border.rotation.z = sim.elapsed * 2.8;
      } else if (z.kind === "prog_fall_telegraph") {
        const block = grp.getObjectByName("FallingBlock");
        if (block) {
          const frac = Math.max(0, Math.min(1, z.life / Math.max(0.1, z.maxLife)));
          block.position.y = 0.8 + frac * frac * 11.5;
          block.rotation.y = sim.elapsed * 2.5;
        }
        const border = grp.getObjectByName("DomainBorder");
        if (border) border.rotation.z = -sim.elapsed * 3.2;
      } else if (z.kind === "bug_space") {
        const border = grp.getObjectByName("DomainBorder");
        if (border) border.rotation.z = sim.elapsed * 1.9;
        const winGrp = grp.getObjectByName("BugWindows");
        if (winGrp) {
          winGrp.rotation.y = sim.elapsed * 1.1;
          winGrp.position.y = 1.1 + Math.sin(sim.elapsed * 6.5) * 0.2;
        }
      } else {
        const border = grp.getObjectByName("DomainBorder");
        if (border) {
          border.rotation.z = sim.elapsed * (z.kind === "dream_leak" ? -1.4 : z.resonanceActive ? 1.55 : 0.45);
          if (z.kind === "prog_game_world" && z.resonanceActive) {
            border.material.color.setHex(12616956);
          }
        }
      }
    }
    for (const [id, grp] of this.zoneMeshes) {
      if (!activeZoneIds.has(id)) {
        this.scene.remove(grp);
        this.zoneMeshes.delete(id);
      }
    }
    for (const p of this.particles) {
      if (!p.sprite.visible) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y = Math.max(0.12, p.sprite.position.y + p.vy * dt);
      p.sprite.position.z += p.vz * dt;
      const ratio = p.life / p.maxLife;
      const mat = p.sprite.material;
      mat.opacity = Math.min(1, ratio * 1.4);
      mat.rotation += p.rotSpeed * dt;
      p.sprite.scale.setScalar(p.scale * (0.45 + ratio * 0.65));
    }
    for (let i = this.timedVfx.length - 1; i >= 0; i--) {
      const sv = this.timedVfx[i];
      sv.life -= dt;
      if (sv.life <= 0) {
        this.scene.remove(sv.mesh);
        sv.mesh.material.dispose();
        this.timedVfx.splice(i, 1);
      } else {
        const t = 1 - sv.life / sv.maxLife;
        const sc = sv.startScale + (sv.endScale - sv.startScale) * t;
        sv.mesh.scale.setScalar(sc);
        sv.mesh.rotation.z += sv.spinSpeed * dt;
        sv.mesh.material.opacity = (1 - t) * sv.baseOpacity;
      }
    }
    if (isTitleMode) {
      this.demoAngle += dt * 0.22;
      const r = 24;
      this.camera.position.set(Math.cos(this.demoAngle) * r, 21, Math.sin(this.demoAngle) * r);
      this.camera.lookAt(0, 1.5, 0);
    } else {
      const player = sim.getPlayer();
      if (player) {
        const aimShift = 2.4;
        const desiredTargetX = player.x + player.facingX * aimShift;
        const desiredTargetZ = player.z + player.facingZ * aimShift;
        this.camTarget.x += (desiredTargetX - this.camTarget.x) * Math.min(1, dt * 8.5);
        this.camTarget.z += (desiredTargetZ - this.camTarget.z) * Math.min(1, dt * 8.5);
        const shakeX = sim.cameraShake > 0 ? (Math.random() - 0.5) * sim.cameraShake * 0.9 : 0;
        const shakeZ = sim.cameraShake > 0 ? (Math.random() - 0.5) * sim.cameraShake * 0.9 : 0;
        this.camPos.set(this.camTarget.x + shakeX, 23.8, this.camTarget.z + 11.2 + shakeZ);
        this.camera.position.lerp(this.camPos, Math.min(1, dt * 10));
        this.camera.lookAt(this.camTarget.x, 0.8, this.camTarget.z);
        this.sunLight.position.set(this.camTarget.x + 18, 34, this.camTarget.z + 16);
        this.sunLight.target.position.set(this.camTarget.x, 0, this.camTarget.z);
      }
    }
    this.renderer.render(this.scene, this.camera);
  }
  buildCityCrossing() {
    this.roadMat = new THREE3.MeshStandardMaterial({
      map: this.tex.asphalt,
      normalMap: this.highQuality ? this.tex.asphaltNormal : null,
      normalScale: new THREE3.Vector2(0.22, 0.22),
      roughnessMap: this.highQuality ? this.tex.asphaltRoughness : null,
      roughness: 0.9,
      metalness: 0.02,
      color: 14410991
    });
    const ground = new THREE3.Mesh(
      new THREE3.PlaneGeometry(ARENA_HALF_SIZE * 2 + 6, ARENA_HALF_SIZE * 2 + 6),
      this.roadMat
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.sideMat = new THREE3.MeshStandardMaterial({
      map: this.tex.sidewalk,
      normalMap: this.highQuality ? this.tex.sidewalkNormal : null,
      normalScale: new THREE3.Vector2(0.22, 0.22),
      roughnessMap: this.highQuality ? this.tex.sidewalkRoughness : null,
      roughness: 0.84,
      color: 14870768
    });
    const curbMat = new THREE3.MeshStandardMaterial({
      map: this.tex.concreteWall,
      roughness: 0.85,
      color: 11977942
    });
    const fenceMat = new THREE3.MeshBasicMaterial({
      map: this.tex.metalFence,
      transparent: true,
      alphaTest: 0.25,
      side: THREE3.DoubleSide
    });
    const sideSize = 22;
    const sideOffset = 19.5;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const slab = new THREE3.Mesh(new THREE3.BoxGeometry(sideSize, 0.26, sideSize), this.sideMat);
      slab.position.set(sx * sideOffset, 0.13, sz * sideOffset);
      slab.receiveShadow = true;
      this.scene.add(slab);
      const curbX = new THREE3.Mesh(new THREE3.BoxGeometry(sideSize + 0.12, 0.28, 0.35), curbMat);
      curbX.position.set(sx * sideOffset, 0.14, sz * (sideOffset - sideSize * 0.5));
      this.scene.add(curbX);
      const curbZ = new THREE3.Mesh(new THREE3.BoxGeometry(0.35, 0.28, sideSize + 0.12), curbMat);
      curbZ.position.set(sx * (sideOffset - sideSize * 0.5), 0.14, sz * sideOffset);
      this.scene.add(curbZ);
      const rail1 = new THREE3.Mesh(new THREE3.PlaneGeometry(7.2, 0.95), fenceMat);
      rail1.position.set(sx * 19.5, 0.72, sz * 8.65);
      this.scene.add(rail1);
      const rail2 = new THREE3.Mesh(new THREE3.PlaneGeometry(7.2, 0.95), fenceMat);
      rail2.rotation.y = Math.PI / 2;
      rail2.position.set(sx * 8.65, 0.72, sz * 19.5);
      this.scene.add(rail2);
    }
    const paintMat = new THREE3.MeshBasicMaterial({ color: 15134197, transparent: true, opacity: 0.88 });
    const yellowLineMat = new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.82 });
    for (let i = -3; i <= 3; i++) {
      const sN = new THREE3.Mesh(new THREE3.PlaneGeometry(0.88, 3.6), paintMat);
      sN.rotation.x = -Math.PI / 2;
      sN.position.set(i * 1.9, 0.03, -10.5);
      this.scene.add(sN);
      const sS = sN.clone();
      sS.position.z = 10.5;
      this.scene.add(sS);
      const sE = new THREE3.Mesh(new THREE3.PlaneGeometry(3.6, 0.88), paintMat);
      sE.rotation.x = -Math.PI / 2;
      sE.position.set(10.5, 0.03, i * 1.9);
      this.scene.add(sE);
      const sW = sE.clone();
      sW.position.x = -10.5;
      this.scene.add(sW);
    }
    for (const dir of [-1, 1]) {
      const stopNS = new THREE3.Mesh(new THREE3.PlaneGeometry(6.8, 0.45), paintMat);
      stopNS.rotation.x = -Math.PI / 2;
      stopNS.position.set(dir * 3.6, 0.03, dir * 13.8);
      this.scene.add(stopNS);
      const stopEW = new THREE3.Mesh(new THREE3.PlaneGeometry(0.45, 6.8), paintMat);
      stopEW.rotation.x = -Math.PI / 2;
      stopEW.position.set(dir * 13.8, 0.03, -dir * 3.6);
      this.scene.add(stopEW);
      const centerNS = new THREE3.Mesh(new THREE3.PlaneGeometry(0.24, 14), yellowLineMat);
      centerNS.rotation.x = -Math.PI / 2;
      centerNS.position.set(0, 0.028, dir * 21.5);
      this.scene.add(centerNS);
      const centerEW = new THREE3.Mesh(new THREE3.PlaneGeometry(14, 0.24), yellowLineMat);
      centerEW.rotation.x = -Math.PI / 2;
      centerEW.position.set(dir * 21.5, 0.028, 0);
      this.scene.add(centerEW);
    }
    const manholeMat = new THREE3.MeshBasicMaterial({
      map: this.tex.manholeCover,
      transparent: true,
      depthWrite: false
    });
    for (const [mx, mz] of [[-4.8, -5.2], [5.4, 4.6], [-5.5, 16.5], [5.2, -17]]) {
      const mh = new THREE3.Mesh(new THREE3.PlaneGeometry(1.45, 1.45), manholeMat);
      mh.rotation.x = -Math.PI / 2;
      mh.position.set(mx, 0.025, mz);
      this.scene.add(mh);
    }
    this.centerEmblem = new THREE3.Mesh(
      new THREE3.PlaneGeometry(5.6, 5.6),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 8490232,
        transparent: true,
        opacity: 0.13,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    this.centerEmblem.rotation.x = -Math.PI / 2;
    this.centerEmblem.position.y = 0.032;
    this.scene.add(this.centerEmblem);
    const borderMat = new THREE3.MeshBasicMaterial({
      color: 8141549,
      transparent: true,
      opacity: 0.36,
      blending: THREE3.AdditiveBlending,
      depthWrite: false
    });
    const full = ARENA_HALF_SIZE * 2;
    for (const [bx, bz, bw, bd] of [
      [0, -ARENA_HALF_SIZE, full, 0.28],
      [0, ARENA_HALF_SIZE, full, 0.28],
      [-ARENA_HALF_SIZE, 0, 0.28, full],
      [ARENA_HALF_SIZE, 0, 0.28, full]
    ]) {
      const wall = new THREE3.Mesh(new THREE3.BoxGeometry(bw, 1, bd), borderMat);
      wall.position.set(bx, 0.5, bz);
      this.scene.add(wall);
    }
    this.buildingMat = new THREE3.MeshStandardMaterial({
      map: this.tex.buildingFacade,
      normalMap: this.highQuality ? this.tex.buildingNormal : null,
      normalScale: new THREE3.Vector2(0.32, 0.32),
      roughnessMap: this.highQuality ? this.tex.buildingRoughness : null,
      roughness: 0.65,
      metalness: 0.12,
      color: 14411250
      // bright readable architectural concrete/glass
    });
    const roofMat = new THREE3.MeshStandardMaterial({
      map: this.tex.concreteWall,
      roughness: 0.82,
      color: 8097190
    });
    let bldgIndex = 0;
    for (const ob of CITY_CROSSING_OBSTACLES) {
      if (ob.kind !== "building") continue;
      const mesh = new THREE3.Mesh(new THREE3.BoxGeometry(ob.w, ob.h, ob.d), this.buildingMat);
      mesh.position.set(ob.x, ob.h * 0.5, ob.z);
      mesh.castShadow = this.highQuality;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      const roofCap = new THREE3.Mesh(new THREE3.BoxGeometry(ob.w + 0.35, 0.6, ob.d + 0.35), roofMat);
      roofCap.position.set(ob.x, ob.h + 0.2, ob.z);
      this.scene.add(roofCap);
      const hvac = new THREE3.Mesh(new THREE3.BoxGeometry(3.2, 1.4, 2.4), roofMat);
      hvac.position.set(ob.x - 1.5, ob.h + 1.1, ob.z - 1.2);
      this.scene.add(hvac);
      const trim = new THREE3.Mesh(
        new THREE3.BoxGeometry(ob.w + 0.42, 0.24, ob.d + 0.42),
        new THREE3.MeshBasicMaterial({ color: ob.accentColor ?? 8141549 })
      );
      trim.position.set(ob.x, ob.h - 0.15, ob.z);
      this.scene.add(trim);
      const qx = bldgIndex % 2;
      const qy = Math.floor(bldgIndex / 2) % 2;
      const signGeo = new THREE3.PlaneGeometry(4.4, 2.2);
      const uv = signGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        uv.setXY(i, qx * 0.5 + u * 0.5, (1 - qy) * 0.5 - 0.5 + v * 0.5 + 0.5);
      }
      const signMat = new THREE3.MeshBasicMaterial({ map: this.tex.shopSigns, side: THREE3.DoubleSide });
      const sign = new THREE3.Mesh(signGeo, signMat);
      const faceZ = ob.z < 0 ? ob.z + ob.d * 0.5 + 0.12 : ob.z - ob.d * 0.5 - 0.12;
      sign.position.set(ob.x + (ob.x < 0 ? 1.2 : -1.2), 4.6, faceZ);
      if (ob.z > 0) sign.rotation.y = Math.PI;
      this.scene.add(sign);
      bldgIndex++;
    }
  }
  rebuildCityProps() {
    while (this.cityPropGroup.children.length > 0) {
      this.cityPropGroup.remove(this.cityPropGroup.children[0]);
    }
    for (const ob of CITY_CROSSING_OBSTACLES) {
      if (ob.kind === "building") continue;
      if (ob.kind === "vending" && this.propTemplates.vending) {
        const inst = this.propTemplates.vending.clone(true);
        inst.position.set(ob.x, 0.24, ob.z);
        if (ob.w < ob.d) {
          inst.rotation.y = ob.x > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          inst.rotation.y = ob.z > 0 ? 0 : Math.PI;
        }
        this.cityPropGroup.add(inst);
      } else if (ob.kind === "planter" && this.propTemplates.planter) {
        const inst = this.propTemplates.planter.clone(true);
        inst.position.set(ob.x, 0.24, ob.z);
        this.cityPropGroup.add(inst);
      } else if (ob.kind === "traffic_pole" && this.propTemplates.traffic_pole) {
        const inst = this.propTemplates.traffic_pole.clone(true);
        inst.position.set(ob.x, 0.2, ob.z);
        if (ob.x < 0 && ob.z < 0) inst.rotation.y = 0;
        else if (ob.x > 0 && ob.z < 0) inst.rotation.y = -Math.PI / 2;
        else if (ob.x > 0 && ob.z > 0) inst.rotation.y = Math.PI;
        else inst.rotation.y = Math.PI / 2;
        this.cityPropGroup.add(inst);
      }
    }
    if (this.propTemplates.utility_pole) {
      const poleCoords = [
        [-10.2, -25, Math.PI],
        [10.2, -25, 0],
        [-10.2, 25, Math.PI],
        [10.2, 25, 0]
      ];
      for (const [px, pz, rot] of poleCoords) {
        const inst = this.propTemplates.utility_pole.clone(true);
        inst.position.set(px, 0.24, pz);
        inst.rotation.y = rot;
        this.cityPropGroup.add(inst);
      }
    }
  }
  createFighterVisual(f) {
    const root = new THREE3.Group();
    const bodyGroup = new THREE3.Group();
    root.add(bodyGroup);
    const rig = {
      pelvis: null,
      torso: null,
      head: null,
      armL: null,
      armR: null,
      legL: null,
      legR: null
    };
    const cDef = CHARACTERS[f.characterId];
    const app = cDef.appearance;
    if (this.fighterTemplate) {
      const clone = this.fighterTemplate.clone(true);
      clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
      clone.traverse((obj) => {
        if (obj.name === "Pelvis") rig.pelvis = obj;
        else if (obj.name === "TorsoPivot") rig.torso = obj;
        else if (obj.name === "HeadPivot") rig.head = obj;
        else if (obj.name === "ArmLPivot") rig.armL = obj;
        else if (obj.name === "ArmRPivot") rig.armR = obj;
        else if (obj.name === "LegLPivot") rig.legL = obj;
        else if (obj.name === "LegRPivot") rig.legR = obj;
        if (obj.isMesh && !obj.userData.isOutline) {
          const m = obj;
          const orig = m.material;
          if (!orig) return;
          const mat = orig.clone();
          if (mat.name.includes("Coat")) {
            mat.color.setHex(app.coatColor).lerp(new THREE3.Color(16777215), 0.25);
          } else if (mat.name.includes("Accent")) {
            mat.color.setHex(app.accentColor);
            mat.emissive.setHex(app.accentColor);
            mat.emissiveIntensity = this.highQuality ? 1.25 : 0.85;
          } else if (mat.name.includes("Hair")) {
            mat.color.setHex(app.hairColor);
          }
          m.material = mat;
        }
      });
      bodyGroup.add(clone);
      this.attachCharacterOutfit(rig, bodyGroup, f.characterId);
    } else {
      const fallback = new THREE3.Mesh(
        new THREE3.CapsuleGeometry(0.42, 0.9, 6, 10),
        new THREE3.MeshToonMaterial({ color: app.coatColor, gradientMap: this.tex.toonGradient })
      );
      fallback.position.y = 0.9;
      bodyGroup.add(fallback);
    }
    const weaponPivot = new THREE3.Group();
    if (f.characterId === "programmer") {
      weaponPivot.position.set(0, 1.16, 0.72);
      bodyGroup.add(weaponPivot);
    } else if (rig.armR) {
      weaponPivot.position.set(0.08, -0.54, 0.14);
      rig.armR.add(weaponPivot);
    } else {
      weaponPivot.position.set(0.54, 0.95, 0.28);
      bodyGroup.add(weaponPivot);
    }
    const weaponSoulHalo = new THREE3.Mesh(
      new THREE3.PlaneGeometry(0.85, 0.85),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: WEAPONS[f.weaponId].colorHex,
        transparent: true,
        opacity: 0.42,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    weaponPivot.add(weaponSoulHalo);
    const weaponMeshes = {};
    const weaponReleaseGroups = {};
    for (const wid of WEAPON_LIST) {
      const tmpl = this.weaponTemplates[wid];
      const obj = tmpl ? tmpl.clone(true) : this.buildProceduralWeapon(wid);
      obj.visible = wid === f.weaponId;
      obj.scale.setScalar(wid === "phone" ? 0.95 : wid === "railway" ? 1.08 : wid === "laptop" ? 1.05 : 0.92);
      const rel = obj.getObjectByName("ReleaseGroup");
      if (rel) {
        rel.visible = false;
        weaponReleaseGroups[wid] = rel;
      }
      weaponPivot.add(obj);
      weaponMeshes[wid] = obj;
    }
    const soulOrb = new THREE3.Group();
    const wColor = f.characterId === "unknown" ? 1836556 : f.characterId === "programmer" ? 3718648 : WEAPONS[f.weaponId].colorHex;
    const auraColor = f.characterId === "unknown" ? 14427686 : wColor;
    const soulBody = new THREE3.Mesh(
      new THREE3.SphereGeometry(0.28, 12, 10),
      new THREE3.MeshBasicMaterial({
        color: wColor,
        transparent: true,
        opacity: f.characterId === "unknown" ? 0.9 : f.characterId === "programmer" ? 0.68 : 0.78
      })
    );
    soulBody.scale.set(1, 1.15, 0.95);
    const soulTail = new THREE3.Mesh(
      new THREE3.ConeGeometry(0.22, 0.36, 8),
      new THREE3.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.55 })
    );
    soulTail.rotation.x = Math.PI;
    soulTail.position.y = -0.34;
    soulBody.add(soulTail);
    const soulAura = new THREE3.Mesh(
      new THREE3.SphereGeometry(0.36, 12, 10),
      new THREE3.MeshBasicMaterial({
        color: auraColor,
        transparent: true,
        opacity: f.characterId === "unknown" ? 0.42 : 0.25,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      })
    );
    const soulFace = new THREE3.Sprite(
      new THREE3.SpriteMaterial({
        map: this.tex.soulFaces[f.characterId === "unknown" ? "fierce" : "idle"],
        transparent: true,
        depthWrite: false
      })
    );
    soulFace.scale.setScalar(0.46);
    soulFace.position.set(0, 0.02, 0.26);
    const soulAccessories = {};
    for (const wid of WEAPON_LIST) {
      const acc = this.buildSoulAccessory(wid);
      acc.visible = wid === f.weaponId;
      soulAccessories[wid] = acc;
      soulOrb.add(acc);
    }
    soulOrb.add(soulBody, soulAura, soulFace);
    soulOrb.position.set(-0.85, 1.95, -0.35);
    if (f.characterId === "null") {
      soulOrb.visible = false;
    }
    root.add(soulOrb);
    const parryShield = new THREE3.Mesh(
      new THREE3.SphereGeometry(1.52, 16, 12),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxParryShield,
        color: 8246268,
        transparent: true,
        opacity: 0.72,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    parryShield.position.y = 1.05;
    parryShield.visible = false;
    root.add(parryShield);
    const universalParryShield = new THREE3.Mesh(
      new THREE3.CylinderGeometry(1.32, 1.32, 1.75, 16, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxParryShield,
        color: 14742270,
        transparent: true,
        opacity: 0.86,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    universalParryShield.position.set(0, 1.05, 0.2);
    universalParryShield.visible = false;
    bodyGroup.add(universalParryShield);
    const releaseAuraGroups = {};
    for (const wid of WEAPON_LIST) {
      const aura = this.buildReleaseAura(wid);
      aura.visible = false;
      releaseAuraGroups[wid] = aura;
      root.add(aura);
    }
    let unknownCannon;
    let unknownEyeMats;
    let unknownGiantFists;
    if (f.characterId === "unknown") {
      const headParent = rig.head ?? bodyGroup;
      const eyeY = rig.head ? 0.14 : 1.66;
      const eyeMatL = new THREE3.MeshBasicMaterial({ color: 3718648 });
      const eyeMatR = new THREE3.MeshBasicMaterial({ color: 3718648 });
      const eyeL = new THREE3.Mesh(new THREE3.BoxGeometry(0.075, 0.04, 0.03), eyeMatL);
      eyeL.position.set(-0.08, eyeY, 0.215);
      const eyeR = new THREE3.Mesh(new THREE3.BoxGeometry(0.075, 0.04, 0.03), eyeMatR);
      eyeR.position.set(0.08, eyeY, 0.215);
      headParent.add(eyeL, eyeR);
      unknownEyeMats = [eyeMatL, eyeMatR];
      unknownCannon = new THREE3.Group();
      const barrel = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.18, 0.24, 1.05, 10),
        new THREE3.MeshToonMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.9, gradientMap: this.tex.toonGradient })
      );
      barrel.name = "CannonBarrel";
      barrel.rotation.x = Math.PI / 2;
      const muzzle = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.22, 0.04, 6, 14),
        new THREE3.MeshBasicMaterial({ color: 8246268 })
      );
      muzzle.name = "CannonMuzzle";
      muzzle.position.z = 0.52;
      unknownCannon.add(barrel, muzzle);
      unknownCannon.position.set(0.55, 1.35, 0.65);
      unknownCannon.visible = false;
      bodyGroup.add(unknownCannon);
      const fistMat = new THREE3.MeshToonMaterial({
        color: 1836556,
        emissive: 14427686,
        emissiveIntensity: 0.85,
        gradientMap: this.tex.toonGradient
      });
      const fistL = new THREE3.Mesh(new THREE3.BoxGeometry(0.52, 0.52, 0.56), fistMat);
      const fistR = new THREE3.Mesh(new THREE3.BoxGeometry(0.52, 0.52, 0.56), fistMat);
      if (rig.armL) {
        fistL.position.set(0, -0.58, 0.14);
        rig.armL.add(fistL);
      } else {
        fistL.position.set(-0.62, 1.05, 0.35);
        bodyGroup.add(fistL);
      }
      if (rig.armR) {
        fistR.position.set(0, -0.58, 0.14);
        rig.armR.add(fistR);
      } else {
        fistR.position.set(0.62, 1.05, 0.35);
        bodyGroup.add(fistR);
      }
      fistL.visible = false;
      fistR.visible = false;
      unknownGiantFists = [fistL, fistR];
    }
    let nullBlade;
    let nullFist;
    let nullShield;
    let nullWings;
    if (f.characterId === "null") {
      const whiteMat = new THREE3.MeshToonMaterial({
        color: 16777215,
        emissive: 14870768,
        emissiveIntensity: 0.55,
        gradientMap: this.tex.toonGradient
      });
      const crackMat = new THREE3.MeshBasicMaterial({ color: 988970, wireframe: true });
      nullBlade = new THREE3.Group();
      const bMesh = new THREE3.Mesh(new THREE3.BoxGeometry(0.11, 1.45, 0.22), whiteMat);
      bMesh.position.y = 0.55;
      const bCrack = new THREE3.Mesh(new THREE3.BoxGeometry(0.13, 1.47, 0.24), crackMat);
      bCrack.position.y = 0.55;
      bCrack.name = "CrackOverlay";
      bCrack.visible = false;
      nullBlade.add(bMesh, bCrack);
      nullBlade.visible = false;
      weaponPivot.add(nullBlade);
      nullFist = new THREE3.Group();
      const fMesh = new THREE3.Mesh(new THREE3.BoxGeometry(0.54, 0.54, 0.62), whiteMat);
      const fCrack = new THREE3.Mesh(new THREE3.BoxGeometry(0.57, 0.57, 0.65), crackMat);
      fCrack.name = "CrackOverlay";
      fCrack.visible = false;
      nullFist.add(fMesh, fCrack);
      nullFist.visible = false;
      weaponPivot.add(nullFist);
      nullShield = new THREE3.Group();
      const sMesh = new THREE3.Mesh(new THREE3.CylinderGeometry(0.92, 0.92, 0.12, 6), whiteMat);
      sMesh.rotation.x = Math.PI / 2;
      const sCrack = new THREE3.Mesh(new THREE3.CylinderGeometry(0.95, 0.95, 0.14, 6), crackMat);
      sCrack.rotation.x = Math.PI / 2;
      sCrack.name = "CrackOverlay";
      sCrack.visible = false;
      nullShield.add(sMesh, sCrack);
      nullShield.position.set(0, 1.1, 0.98);
      nullShield.visible = false;
      bodyGroup.add(nullShield);
      nullWings = new THREE3.Group();
      const wL = new THREE3.Mesh(new THREE3.BoxGeometry(1.15, 0.52, 0.08), whiteMat);
      wL.position.set(-0.72, 0.25, -0.3);
      wL.rotation.z = 0.28;
      wL.rotation.y = -0.35;
      const wR = new THREE3.Mesh(new THREE3.BoxGeometry(1.15, 0.52, 0.08), whiteMat);
      wR.position.set(0.72, 0.25, -0.3);
      wR.rotation.z = -0.28;
      wR.rotation.y = 0.35;
      const wCrack = new THREE3.Group();
      wCrack.name = "CrackOverlay";
      const wcL = new THREE3.Mesh(new THREE3.BoxGeometry(1.18, 0.55, 0.1), crackMat);
      wcL.position.copy(wL.position);
      wcL.rotation.copy(wL.rotation);
      const wcR = new THREE3.Mesh(new THREE3.BoxGeometry(1.18, 0.55, 0.1), crackMat);
      wcR.position.copy(wR.position);
      wcR.rotation.copy(wR.rotation);
      wCrack.add(wcL, wcR);
      wCrack.visible = false;
      nullWings.add(wL, wR, wCrack);
      nullWings.position.set(0, rig.torso ? 0.15 : 1.15, 0);
      nullWings.visible = false;
      (rig.torso ?? bodyGroup).add(nullWings);
    }
    let clickShield;
    if (f.characterId === "click") {
      clickShield = new THREE3.Mesh(
        new THREE3.IcosahedronGeometry(1.32, 1),
        new THREE3.MeshBasicMaterial({
          color: 2282478,
          wireframe: true,
          transparent: true,
          opacity: 0.78
        })
      );
      clickShield.position.y = 1.05;
      clickShield.visible = false;
      root.add(clickShield);
    }
    const stunRing = new THREE3.Mesh(
      new THREE3.PlaneGeometry(1.4, 1.4),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 16007006,
        transparent: true,
        opacity: 0.92,
        side: THREE3.DoubleSide,
        depthWrite: false
      })
    );
    stunRing.rotation.x = -Math.PI / 2;
    stunRing.position.y = 2.35;
    stunRing.visible = false;
    root.add(stunRing);
    const chargeRing = new THREE3.Mesh(
      new THREE3.PlaneGeometry(2.6, 2.6),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 16777215,
        transparent: true,
        opacity: 0.88,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    chargeRing.rotation.x = -Math.PI / 2;
    chargeRing.position.y = 0.08;
    chargeRing.visible = false;
    root.add(chargeRing);
    let rideTrain;
    if (this.propTemplates.train_giant) {
      rideTrain = this.propTemplates.train_giant.clone(true);
      rideTrain.scale.setScalar(0.28);
      rideTrain.position.y = 0.08;
    } else {
      rideTrain = new THREE3.Mesh(
        new THREE3.BoxGeometry(1.1, 0.75, 2.5),
        new THREE3.MeshToonMaterial({ color: 16498468, gradientMap: this.tex.toonGradient })
      );
      rideTrain.position.y = 0.45;
    }
    rideTrain.visible = false;
    bodyGroup.add(rideTrain);
    const hpBarBg = new THREE3.Mesh(
      new THREE3.PlaneGeometry(1.76, 0.24),
      new THREE3.MeshBasicMaterial({ color: 593178, side: THREE3.DoubleSide })
    );
    hpBarBg.position.set(0, 2.66, 0);
    hpBarBg.renderOrder = 14;
    const hpBarFill = new THREE3.Mesh(
      new THREE3.PlaneGeometry(1.64, 0.15),
      new THREE3.MeshBasicMaterial({ color: f.isPlayer ? 3462041 : 16726876, side: THREE3.DoubleSide })
    );
    hpBarFill.position.set(0, 2.66, 0.02);
    hpBarFill.renderOrder = 15;
    if (f.isPlayer) {
      hpBarBg.visible = false;
      hpBarFill.visible = false;
    }
    root.add(hpBarBg, hpBarFill);
    const contactShadow = new THREE3.Mesh(
      new THREE3.CircleGeometry(0.76, 20),
      new THREE3.MeshBasicMaterial({ color: 329748, transparent: true, opacity: 0.42, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.032;
    root.add(contactShadow);
    let aimArrow = null;
    if (f.isPlayer) {
      aimArrow = new THREE3.Mesh(
        new THREE3.RingGeometry(0.84, 1.06, 28),
        new THREE3.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.92, side: THREE3.DoubleSide, depthWrite: false })
      );
      aimArrow.rotation.x = -Math.PI / 2;
      aimArrow.position.y = 0.055;
      root.add(aimArrow);
    } else {
      const isAlly = f.team === 0;
      const enemyRing = new THREE3.Mesh(
        new THREE3.RingGeometry(0.74, 0.9, 24),
        new THREE3.MeshBasicMaterial({
          color: isAlly ? 3718648 : 16007006,
          transparent: true,
          opacity: isAlly ? 0.85 : 0.72,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      enemyRing.rotation.x = -Math.PI / 2;
      enemyRing.position.y = 0.048;
      root.add(enemyRing);
    }
    const bugGhosts = new THREE3.Group();
    const gMat1 = new THREE3.MeshBasicMaterial({ color: 10741301, transparent: true, opacity: 0.42, wireframe: true });
    const gMat2 = new THREE3.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.42, wireframe: true });
    const gh1 = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.36, 0.82, 4, 8), gMat1);
    gh1.position.set(-0.95, 0.92, 0.25);
    const gh2 = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.36, 0.82, 4, 8), gMat2);
    gh2.position.set(0.95, 0.92, -0.25);
    bugGhosts.add(gh1, gh2);
    bugGhosts.visible = false;
    root.add(bugGhosts);
    let editorSword;
    let editorFaceGlasses;
    if (f.characterId === "editor") {
      editorFaceGlasses = bodyGroup.getObjectByName("EditorFaceGlasses") ?? void 0;
      editorSword = new THREE3.Group();
      const hilt = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.04, 0.045, 0.34, 8),
        new THREE3.MeshToonMaterial({ color: 988970, gradientMap: this.tex.toonGradient })
      );
      hilt.position.y = -0.1;
      const guard = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.36, 0.06, 0.1),
        new THREE3.MeshToonMaterial({ color: 16007006, emissive: 16007006, emissiveIntensity: 0.7, gradientMap: this.tex.toonGradient })
      );
      guard.position.y = 0.08;
      const blade = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.11, 1.38, 0.05),
        new THREE3.MeshBasicMaterial({ color: 12616956 })
      );
      blade.position.y = 0.8;
      const bladeEdge = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.16, 1.44, 0.025),
        new THREE3.MeshBasicMaterial({ color: 16007006, transparent: true, opacity: 0.6, blending: THREE3.AdditiveBlending })
      );
      bladeEdge.position.y = 0.8;
      editorSword.add(hilt, guard, blade, bladeEdge);
      editorSword.rotation.x = Math.PI * 0.42;
      editorSword.visible = false;
      weaponPivot.add(editorSword);
    }
    let constTitanGroup;
    let constTitanShield;
    if (f.characterId === "construction") {
      constTitanGroup = new THREE3.Group();
      const tOrange = new THREE3.MeshToonMaterial({ color: 16347926, gradientMap: this.tex.toonGradient });
      const tYellow = new THREE3.MeshToonMaterial({ color: 16436245, gradientMap: this.tex.toonGradient });
      const tDark = new THREE3.MeshToonMaterial({ color: 1976635, gradientMap: this.tex.toonGradient });
      const tVisor = new THREE3.MeshBasicMaterial({ color: 3718648 });
      const torso = new THREE3.Mesh(new THREE3.BoxGeometry(1.55, 1.5, 1.15), tOrange);
      torso.position.set(0, 1.9, 0);
      const chestPlate = new THREE3.Mesh(new THREE3.BoxGeometry(1.15, 0.72, 1.24), tYellow);
      chestPlate.position.set(0, 1.98, 0.04);
      const head = new THREE3.Mesh(new THREE3.BoxGeometry(0.86, 0.72, 0.82), tYellow);
      head.position.set(0, 3, 0);
      const visor = new THREE3.Mesh(new THREE3.BoxGeometry(0.68, 0.22, 0.86), tVisor);
      visor.position.set(0, 3.04, 0.03);
      const armL = new THREE3.Mesh(new THREE3.BoxGeometry(0.62, 1.55, 0.62), tOrange);
      armL.position.set(-1.12, 1.75, 0.28);
      const armR = new THREE3.Mesh(new THREE3.BoxGeometry(0.62, 1.55, 0.62), tOrange);
      armR.position.set(1.12, 1.75, 0.28);
      const legL = new THREE3.Mesh(new THREE3.BoxGeometry(0.56, 1.15, 0.68), tDark);
      legL.position.set(-0.44, 0.58, 0);
      const legR = new THREE3.Mesh(new THREE3.BoxGeometry(0.56, 1.15, 0.68), tDark);
      legR.position.set(0.44, 0.58, 0);
      constTitanGroup.add(torso, chestPlate, head, visor, armL, armR, legL, legR);
      constTitanGroup.visible = false;
      bodyGroup.add(constTitanGroup);
      constTitanShield = new THREE3.Mesh(
        new THREE3.BoxGeometry(2.4, 2.2, 0.24),
        new THREE3.MeshToonMaterial({
          color: 16436245,
          emissive: 16347926,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.85,
          gradientMap: this.tex.toonGradient
        })
      );
      constTitanShield.position.set(0, 1.7, 1.45);
      constTitanShield.visible = false;
      bodyGroup.add(constTitanShield);
    }
    let musicBeatRing;
    if (f.characterId === "musician") {
      musicBeatRing = new THREE3.Mesh(
        new THREE3.RingGeometry(0.95, 1.22, 28),
        new THREE3.MeshBasicMaterial({
          color: 2282478,
          transparent: true,
          opacity: 0.55,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      musicBeatRing.rotation.x = -Math.PI / 2;
      musicBeatRing.position.y = 0.08;
      root.add(musicBeatRing);
    }
    return {
      root,
      bodyGroup,
      rig,
      weaponPivot,
      weaponMeshes,
      weaponReleaseGroups,
      weaponSoulHalo,
      soulOrb,
      soulBody,
      soulAura,
      soulFace,
      soulMood: f.characterId === "unknown" ? "fierce" : "idle",
      soulAccessories,
      parryShield,
      universalParryShield,
      releaseAuraGroups,
      stunRing,
      chargeRing,
      rideTrain,
      hpBarBg,
      hpBarFill,
      aimArrow,
      activeWeaponId: f.weaponId,
      koTimer: 0,
      lastDashTrail: 0,
      unknownLeakTimer: 0,
      animTime: 0,
      unknownCannon,
      unknownEyeMats,
      unknownGiantFists,
      nullBlade,
      nullFist,
      nullShield,
      nullWings,
      clickShield,
      bugGhosts,
      editorSword,
      editorFaceGlasses,
      constTitanGroup,
      constTitanShield,
      musicBeatRing
    };
  }
  attachCharacterOutfit(rig, fallbackGroup, charId) {
    const cDef = CHARACTERS[charId];
    const app = cDef.appearance;
    const headParent = rig.head ?? fallbackGroup;
    const torsoParent = rig.torso ?? fallbackGroup;
    const headOffY = rig.head ? 0 : 1.52;
    const torsoOffY = rig.torso ? 0 : 1.05;
    const toon = (color, emissive = 0, emInt = 0) => new THREE3.MeshToonMaterial({
      color,
      emissive,
      emissiveIntensity: emInt,
      gradientMap: this.tex.toonGradient
    });
    if (app.outfitStyle === "tech_hoodie") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const band = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.032, 8, 16, Math.PI), toon(app.accentColor, app.accentColor, 0.8));
      band.position.set(0, 0.16, 0);
      const earL = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.14, 0.11), toon(988970, app.accentColor, 0.45));
      earL.position.set(-0.24, 0.11, 0.01);
      const earR = earL.clone();
      earR.position.x = 0.24;
      const visor = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.06, 0.05), toon(8246268, 3718648, 1));
      visor.position.set(0, 0.15, 0.21);
      headGrp.add(band, earL, earR, visor);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const hood = new THREE3.Mesh(new THREE3.TorusGeometry(0.26, 0.085, 8, 16), toon(app.coatColor));
      hood.rotation.x = Math.PI * 0.42;
      hood.position.set(0, 0.46, -0.05);
      const pack = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.34, 0.14), toon(988970));
      pack.position.set(0, 0.24, -0.22);
      const strip = new THREE3.Mesh(new THREE3.BoxGeometry(0.24, 0.04, 0.03), toon(app.accentColor, app.accentColor, 1.1));
      strip.position.set(0, 0.32, -0.3);
      torsoGrp.add(hood, pack, strip);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "rain_coat") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const pin = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.065, 0), toon(3718648, 3718648, 0.9));
      pin.scale.set(0.7, 1.25, 0.7);
      pin.position.set(0.22, 0.22, 0.14);
      headGrp.add(pin);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const cape = new THREE3.Mesh(new THREE3.CylinderGeometry(0.24, 0.48, 0.34, 12, 1, true), toon(app.coatColor));
      cape.position.set(0, 0.34, 0);
      const trim = new THREE3.Mesh(new THREE3.TorusGeometry(0.47, 0.028, 6, 18), toon(app.accentColor, app.accentColor, 0.75));
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, 0.18, 0);
      const collar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.23, 0.25, 0.14, 12, 1, true), toon(2572390));
      collar.position.set(0, 0.48, 0);
      torsoGrp.add(cape, trim, collar);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "traffic_vest") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const crown = new THREE3.Mesh(new THREE3.CylinderGeometry(0.24, 0.22, 0.14, 12), toon(1976635));
      crown.position.set(0, 0.31, 0);
      const brim = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.03, 0.18), toon(988970));
      brim.position.set(0, 0.25, 0.18);
      brim.rotation.x = 0.12;
      const badge = new THREE3.Mesh(new THREE3.ConeGeometry(0.06, 0.09, 3), toon(app.accentColor, app.accentColor, 0.9));
      badge.position.set(0, 0.31, 0.22);
      headGrp.add(crown, brim, badge);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const strapMat = toon(16436245, 16436245, 0.55);
      const s1 = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.52, 0.32), strapMat);
      s1.position.set(0, 0.24, 0);
      s1.rotation.z = 0.55;
      const s2 = s1.clone();
      s2.rotation.z = -0.55;
      const padL = new THREE3.Mesh(new THREE3.BoxGeometry(0.18, 0.12, 0.24), toon(app.accentColor));
      padL.position.set(-0.32, 0.42, 0);
      const padR = padL.clone();
      padR.position.x = 0.32;
      torsoGrp.add(s1, s2, padL, padR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "painter_smock") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const beret = new THREE3.Mesh(new THREE3.CylinderGeometry(0.28, 0.22, 0.11, 14), toon(app.accentColor));
      beret.position.set(-0.04, 0.32, -0.02);
      beret.rotation.z = 0.24;
      const pom = new THREE3.Mesh(new THREE3.SphereGeometry(0.055, 8, 8), toon(16020150, 16020150, 0.6));
      pom.position.set(-0.08, 0.4, -0.02);
      headGrp.add(beret, pom);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const scarf = new THREE3.Mesh(new THREE3.TorusGeometry(0.23, 0.065, 8, 16), toon(16020150, 16020150, 0.35));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 0.44, 0);
      const tail = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.36, 0.05), toon(3718648, 3718648, 0.35));
      tail.position.set(0.14, 0.22, -0.2);
      tail.rotation.x = 0.22;
      const pouch = new THREE3.Mesh(new THREE3.CylinderGeometry(0.12, 0.12, 0.04, 10), toon(16498468));
      pouch.rotation.z = Math.PI / 2;
      pouch.position.set(-0.28, 0.06, 0.06);
      torsoGrp.add(scarf, tail, pouch);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "conductor_jacket") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const crown = new THREE3.Mesh(new THREE3.CylinderGeometry(0.26, 0.22, 0.14, 12), toon(1974840));
      crown.position.set(0, 0.32, 0);
      const goldBand = new THREE3.Mesh(new THREE3.CylinderGeometry(0.235, 0.23, 0.045, 12), toon(app.accentColor, app.accentColor, 0.65));
      goldBand.position.set(0, 0.27, 0);
      const brim = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.028, 0.17), toon(988970));
      brim.position.set(0, 0.25, 0.18);
      brim.rotation.x = 0.1;
      headGrp.add(crown, goldBand, brim);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const epL = new THREE3.Mesh(new THREE3.BoxGeometry(0.16, 0.06, 0.18), toon(app.accentColor, app.accentColor, 0.55));
      epL.position.set(-0.3, 0.45, 0);
      const epR = epL.clone();
      epR.position.x = 0.3;
      const scarf = new THREE3.Mesh(new THREE3.TorusGeometry(0.22, 0.055, 8, 16), toon(14251782));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 0.44, 0);
      const tail = new THREE3.Mesh(new THREE3.BoxGeometry(0.12, 0.38, 0.04), toon(app.accentColor));
      tail.position.set(-0.12, 0.22, -0.21);
      tail.rotation.x = 0.26;
      torsoGrp.add(epL, epR, scarf, tail);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "boy_hoodie") {
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const hoodRest = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.09, 8, 14), toon(app.coatColor));
      hoodRest.rotation.x = Math.PI * 0.44;
      hoodRest.position.set(0, 0.44, -0.07);
      const stringL = new THREE3.Mesh(new THREE3.CylinderGeometry(0.014, 0.014, 0.22, 6), toon(14870768));
      stringL.position.set(-0.08, 0.3, 0.21);
      const stringR = stringL.clone();
      stringR.position.x = 0.08;
      torsoGrp.add(hoodRest, stringL, stringR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "void_coat") {
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.23, 0.27, 0.14, 10, 1, true), toon(16317180));
      collar.position.set(0, 0.46, 0);
      const trim = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.44, 0.04), toon(16317180));
      trim.position.set(0, 0.24, 0.22);
      torsoGrp.add(collar, trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "prism_cape") {
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.24, 0.34, 0.16, 8, 1, true), toon(16317180, 9741240, 0.3));
      collar.position.set(0, 0.45, 0);
      const padL = new THREE3.Mesh(new THREE3.BoxGeometry(0.16, 0.08, 0.24), toon(13358561, 14870768, 0.4));
      padL.position.set(-0.31, 0.43, 0);
      const padR = padL.clone();
      padR.position.x = 0.31;
      const shardL = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.08, 0), toon(14742270, 6809849, 0.9));
      shardL.scale.set(0.6, 1.4, 0.3);
      shardL.position.set(-0.46, 0.52, -0.14);
      const shardR = shardL.clone();
      shardR.position.x = 0.46;
      torsoGrp.add(collar, padL, padR, shardL, shardR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "cursor_jacket") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const visor = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.065, 0.05), toon(2282478, 2282478, 1.15));
      visor.position.set(0, 0.15, 0.21);
      const earDot = new THREE3.Mesh(new THREE3.BoxGeometry(0.07, 0.07, 0.07), toon(10741301, 10741301, 1.1));
      earDot.position.set(0.24, 0.15, 0.04);
      headGrp.add(visor, earDot);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.055, 6, 14), toon(988970, 2282478, 0.75));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.45, 0);
      const stripe = new THREE3.Mesh(new THREE3.BoxGeometry(0.05, 0.42, 0.04), toon(10741301, 10741301, 1));
      stripe.position.set(0, 0.24, 0.22);
      torsoGrp.add(collar, stripe);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "coder_hoodie") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const band = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.036, 8, 16, Math.PI), toon(1120295, 10741301, 0.65));
      band.position.set(0, 0.16, 0);
      const earL = new THREE3.Mesh(new THREE3.CylinderGeometry(0.085, 0.085, 0.07, 12), toon(1120295, 3718648, 0.7));
      earL.rotation.z = Math.PI / 2;
      earL.position.set(-0.24, 0.11, 0.01);
      const earR = new THREE3.Mesh(new THREE3.CylinderGeometry(0.085, 0.085, 0.07, 12), toon(1120295, 10741301, 0.7));
      earR.rotation.z = Math.PI / 2;
      earR.position.set(0.24, 0.11, 0.01);
      headGrp.add(band, earL, earR);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const hood = new THREE3.Mesh(new THREE3.TorusGeometry(0.26, 0.088, 8, 14), toon(1120295));
      hood.rotation.x = Math.PI * 0.44;
      hood.position.set(0, 0.44, -0.06);
      const strL = new THREE3.Mesh(new THREE3.CylinderGeometry(0.015, 0.015, 0.24, 6), toon(10741301, 10741301, 0.85));
      strL.position.set(-0.08, 0.3, 0.22);
      const strR = new THREE3.Mesh(new THREE3.CylinderGeometry(0.015, 0.015, 0.24, 6), toon(3718648, 3718648, 0.85));
      strR.position.set(0.08, 0.3, 0.22);
      const trim = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.05, 0.04), toon(10741301, 10741301, 0.9));
      trim.position.set(0, 0.04, 0.21);
      torsoGrp.add(hood, strL, strR, trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "creator_casual") {
      const glassesGrp = new THREE3.Group();
      glassesGrp.name = "EditorFaceGlasses";
      glassesGrp.position.y = headOffY;
      const frameMat = toon(988970);
      const lensMat = new THREE3.MeshBasicMaterial({ color: 12616956, transparent: true, opacity: 0.72 });
      const rimL = new THREE3.Mesh(new THREE3.BoxGeometry(0.15, 0.095, 0.04), frameMat);
      rimL.position.set(-0.095, 0.14, 0.22);
      const rimR = rimL.clone();
      rimR.position.x = 0.095;
      const bridge = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.025, 0.04), frameMat);
      bridge.position.set(0, 0.145, 0.225);
      const lensL = new THREE3.Mesh(new THREE3.BoxGeometry(0.115, 0.065, 0.046), lensMat);
      lensL.position.set(-0.095, 0.14, 0.222);
      const lensR = lensL.clone();
      lensR.position.x = 0.095;
      glassesGrp.add(rimL, rimR, bridge, lensL, lensR);
      headParent.add(glassesGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE3.Mesh(new THREE3.TorusGeometry(0.25, 0.075, 8, 14), toon(16317180));
      collar.rotation.x = Math.PI * 0.44;
      collar.position.set(0, 0.44, -0.04);
      const stripeL = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.42, 0.04), toon(16007006, 16007006, 0.75));
      stripeL.position.set(-0.14, 0.22, 0.21);
      const stripeR = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.42, 0.04), toon(11032055, 11032055, 0.75));
      stripeR.position.set(0.14, 0.22, 0.21);
      const camBody = new THREE3.Mesh(new THREE3.BoxGeometry(0.16, 0.12, 0.12), toon(1120295));
      camBody.position.set(-0.28, 0.04, 0.14);
      const camLens = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.04, 0.04, 0.06, 10),
        toon(16007006, 16007006, 0.9)
      );
      camLens.rotation.x = Math.PI / 2;
      camLens.position.set(-0.28, 0.04, 0.21);
      torsoGrp.add(collar, stripeL, stripeR, camBody, camLens);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "cat_casual") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const band = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.032, 8, 18, Math.PI), toon(16317180));
      band.position.set(0, 0.25, 0);
      const earL = new THREE3.Mesh(new THREE3.ConeGeometry(0.095, 0.22, 4), toon(16708551));
      earL.position.set(-0.16, 0.44, 0.02);
      earL.rotation.z = 0.26;
      const earInL = new THREE3.Mesh(new THREE3.ConeGeometry(0.055, 0.14, 4), toon(9684477, 9684477, 0.7));
      earInL.position.set(-0.155, 0.43, 0.055);
      earInL.rotation.z = 0.26;
      const earR = earL.clone();
      earR.position.x = 0.16;
      earR.rotation.z = -0.26;
      const earInR = earInL.clone();
      earInR.position.x = 0.155;
      earInR.rotation.z = -0.26;
      const bell = new THREE3.Mesh(new THREE3.SphereGeometry(0.042, 8, 8), toon(16436245, 16436245, 0.45));
      bell.position.set(0.2, 0.34, 0.07);
      headGrp.add(band, earL, earInL, earR, earInR, bell);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const shawl = new THREE3.Mesh(new THREE3.CylinderGeometry(0.26, 0.34, 0.18, 12), toon(9684477));
      shawl.position.set(0, 0.36, 0);
      const bow = new THREE3.Mesh(new THREE3.BoxGeometry(0.18, 0.08, 0.06), toon(16708551, 16708551, 0.3));
      bow.position.set(0, 0.34, 0.22);
      const skirtHem = new THREE3.Mesh(new THREE3.CylinderGeometry(0.28, 0.36, 0.16, 12), toon(16317180));
      skirtHem.position.set(0, -0.02, 0);
      torsoGrp.add(shawl, bow, skirtHem);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "animator_casual") {
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.06, 8, 14), toon(16436245));
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.42;
      const pocketPad = new THREE3.Mesh(new THREE3.BoxGeometry(0.18, 0.22, 0.06), toon(16710888));
      pocketPad.position.set(0.24, 0.04, 0.18);
      const pocketPencil = new THREE3.Mesh(new THREE3.CylinderGeometry(0.025, 0.025, 0.36, 6), toon(16436245));
      pocketPencil.position.set(0.3, 0.14, 0.19);
      pocketPencil.rotation.z = -0.22;
      torsoGrp.add(collar, pocketPad, pocketPencil);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "musician_street") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const band = new THREE3.Mesh(new THREE3.TorusGeometry(0.27, 0.036, 8, 18, Math.PI), toon(988970, 2282478, 0.4));
      band.position.set(0, 0.22, 0);
      const cupL = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.11, 0.09, 12), toon(11032055, 2282478, 0.55));
      cupL.rotation.z = Math.PI / 2;
      cupL.position.set(-0.26, 0.14, 0);
      const cupR = cupL.clone();
      cupR.position.x = 0.26;
      headGrp.add(band, cupL, cupR);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const trim = new THREE3.Mesh(new THREE3.TorusGeometry(0.25, 0.055, 8, 14), toon(2282478, 2282478, 0.5));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.42;
      torsoGrp.add(trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "builder_workwear") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const helmet = new THREE3.Mesh(new THREE3.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), toon(16436245));
      helmet.position.set(0, 0.24, 0);
      const brim = new THREE3.Mesh(new THREE3.CylinderGeometry(0.32, 0.32, 0.04, 14), toon(16347926));
      brim.position.set(0, 0.23, 0.04);
      headGrp.add(helmet, brim);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const strapL = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.44, 0.38), toon(16436245));
      strapL.position.set(-0.14, 0.22, 0);
      const strapR = strapL.clone();
      strapR.position.x = 0.14;
      const pouch = new THREE3.Mesh(new THREE3.BoxGeometry(0.24, 0.2, 0.16), toon(16347926));
      pouch.position.set(-0.28, -0.02, 0.14);
      torsoGrp.add(strapL, strapR, pouch);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "bowling_shirt") {
      const headGrp = new THREE3.Group();
      headGrp.position.y = headOffY;
      const headband = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.04, 8, 16), toon(15680580, 16347926, 0.35));
      headband.rotation.x = Math.PI / 2;
      headband.position.set(0, 0.2, 0);
      headGrp.add(headband);
      headParent.add(headGrp);
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const stripeL = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.48, 0.38), toon(15680580));
      stripeL.position.set(-0.15, 0.22, 0);
      const stripeR = stripeL.clone();
      stripeR.position.x = 0.15;
      const collar = new THREE3.Mesh(new THREE3.TorusGeometry(0.21, 0.045, 8, 14), toon(16347926));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.44, 0);
      torsoGrp.add(stripeL, stripeR, collar);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === "clockwork_coat") {
      const torsoGrp = new THREE3.Group();
      torsoGrp.position.y = torsoOffY;
      const lapel = new THREE3.Mesh(new THREE3.TorusGeometry(0.24, 0.04, 8, 14), toon(15381256, 16436245, 0.4));
      lapel.rotation.x = Math.PI / 2;
      lapel.position.set(0, 0.43, 0);
      const chain = new THREE3.Mesh(new THREE3.TorusGeometry(0.18, 0.02, 6, 12, Math.PI), toon(16436245, 15381256, 0.45));
      chain.position.set(0, 0.24, 0.19);
      chain.rotation.z = Math.PI;
      const backClock = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.42, 0.025, 8, 24),
        new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.72 })
      );
      backClock.position.set(0, 0.36, -0.28);
      torsoGrp.add(lapel, chain, backClock);
      torsoParent.add(torsoGrp);
    }
  }
  buildReleaseAura(wid) {
    const grp = new THREE3.Group();
    const wColor = WEAPONS[wid].colorHex;
    const baseRing = new THREE3.Mesh(
      new THREE3.PlaneGeometry(2.8, 2.8),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: wColor,
        transparent: true,
        opacity: 0.72,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    baseRing.name = "AuraBase";
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.1;
    grp.add(baseRing);
    const orbit = new THREE3.Group();
    orbit.name = "AuraOrbit";
    grp.add(orbit);
    if (wid === "phone") {
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2;
        const win = new THREE3.Mesh(
          new THREE3.PlaneGeometry(0.7, 0.48),
          new THREE3.MeshBasicMaterial({
            map: this.tex.domainGame,
            color: i % 2 === 0 ? 3718648 : 10741301,
            transparent: true,
            opacity: 0.85,
            side: THREE3.DoubleSide,
            depthWrite: false,
            blending: THREE3.AdditiveBlending
          })
        );
        win.position.set(Math.cos(a) * 1.25, 1.35 + i % 2 * 0.25, Math.sin(a) * 1.25);
        win.rotation.y = -a;
        orbit.add(win);
      }
    } else if (wid === "umbrella") {
      const cloud = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.82, 0.96, 0.26, 12),
        new THREE3.MeshBasicMaterial({
          color: 6333946,
          transparent: true,
          opacity: 0.55,
          depthWrite: false
        })
      );
      cloud.position.y = 2.65;
      grp.add(cloud);
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const drop = new THREE3.Sprite(
          new THREE3.SpriteMaterial({ map: this.tex.vfxWaterDrop, color: 8246268, transparent: true, opacity: 0.9 })
        );
        drop.position.set(Math.cos(a) * 1.15, 1.15, Math.sin(a) * 1.15);
        drop.scale.setScalar(0.45);
        orbit.add(drop);
      }
    } else if (wid === "stopsign") {
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2;
        const sign = new THREE3.Sprite(
          new THREE3.SpriteMaterial({ map: this.tex.shardByWeapon.stopsign, transparent: true, opacity: 0.95 })
        );
        sign.position.set(Math.cos(a) * 1.3, 1.45, Math.sin(a) * 1.3);
        sign.scale.setScalar(0.62);
        orbit.add(sign);
      }
    } else if (wid === "paintbrush") {
      const cols = [16007006, 16498468, 3462041, 3718648, 12616956];
      cols.forEach((c, i) => {
        const a = i / cols.length * Math.PI * 2;
        const orb = new THREE3.Mesh(
          new THREE3.SphereGeometry(0.16, 8, 8),
          new THREE3.MeshBasicMaterial({ color: c })
        );
        orb.position.set(Math.cos(a) * 1.2, 1.2 + Math.sin(i * 1.5) * 0.25, Math.sin(a) * 1.2);
        orbit.add(orb);
      });
    } else if (wid === "railway") {
      const railRing = new THREE3.Mesh(
        new THREE3.TorusGeometry(1.25, 0.06, 8, 24),
        new THREE3.MeshBasicMaterial({ color: 16498468 })
      );
      railRing.rotation.x = Math.PI / 2;
      railRing.position.y = 0.24;
      orbit.add(railRing);
    } else if (wid === "enigma") {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const shard = new THREE3.Mesh(
          new THREE3.OctahedronGeometry(0.2, 0),
          new THREE3.MeshBasicMaterial({ color: i % 2 === 0 ? 14427686 : 1836556, wireframe: i % 2 === 1 })
        );
        shard.position.set(Math.cos(a) * 1.35, 1.35 + i % 2 * 0.25, Math.sin(a) * 1.35);
        orbit.add(shard);
      }
    } else if (wid === "eraser") {
      const r1 = new THREE3.Mesh(
        new THREE3.TorusGeometry(1.18, 0.04, 6, 24),
        new THREE3.MeshBasicMaterial({ color: 16777215 })
      );
      r1.rotation.x = Math.PI / 2;
      r1.position.y = 0.85;
      orbit.add(r1);
    } else if (wid === "handmirror") {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const pane = new THREE3.Mesh(
          new THREE3.BoxGeometry(0.32, 0.56, 0.05),
          new THREE3.MeshBasicMaterial({ color: i % 2 === 0 ? 16317180 : 6809849, transparent: true, opacity: 0.88 })
        );
        pane.position.set(Math.cos(a) * 1.25, 1.25, Math.sin(a) * 1.25);
        pane.rotation.y = -a;
        orbit.add(pane);
      }
    } else if (wid === "mouse") {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const ptr = new THREE3.Mesh(
          new THREE3.ConeGeometry(0.14, 0.38, 4),
          new THREE3.MeshBasicMaterial({ color: i % 2 === 0 ? 2282478 : 10741301 })
        );
        ptr.position.set(Math.cos(a) * 1.25, 1.3, Math.sin(a) * 1.25);
        ptr.rotation.x = Math.PI / 2;
        ptr.rotation.z = -a;
        orbit.add(ptr);
      }
    } else if (wid === "laptop") {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const win = new THREE3.Mesh(
          new THREE3.BoxGeometry(0.56, 0.36, 0.04),
          new THREE3.MeshBasicMaterial({
            color: i % 2 === 0 ? 10741301 : 3718648,
            transparent: true,
            opacity: 0.78,
            wireframe: i % 2 === 1
          })
        );
        win.position.set(Math.cos(a) * 1.32, 1.32 + i % 2 * 0.25, Math.sin(a) * 1.32);
        win.rotation.y = -a;
        orbit.add(win);
      }
    } else if (wid === "glasses") {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2;
        const clip = new THREE3.Mesh(
          new THREE3.BoxGeometry(0.52, 0.2, 0.04),
          new THREE3.MeshBasicMaterial({
            color: i % 2 === 0 ? 11032055 : 16007006,
            transparent: true,
            opacity: 0.82
          })
        );
        clip.position.set(Math.cos(a) * 1.3, 1.25 + i % 2 * 0.24, Math.sin(a) * 1.3);
        clip.rotation.y = -a;
        orbit.add(clip);
      }
    }
    return grp;
  }
  buildSoulAccessory(wid) {
    const grp = new THREE3.Group();
    if (wid === "phone") {
      const matC = new THREE3.MeshBasicMaterial({ color: 3718648 });
      const matL = new THREE3.MeshBasicMaterial({ color: 10741301 });
      const c1 = new THREE3.Mesh(new THREE3.BoxGeometry(0.11, 0.11, 0.11), matL);
      c1.position.set(-0.26, 0.28, 0);
      const c2 = new THREE3.Mesh(new THREE3.BoxGeometry(0.09, 0.09, 0.09), matC);
      c2.position.set(0.26, 0.24, 0.05);
      grp.add(c1, c2);
    } else if (wid === "umbrella") {
      const sp1 = new THREE3.Sprite(new THREE3.SpriteMaterial({ map: this.tex.vfxWaterDrop, transparent: true }));
      sp1.position.set(-0.3, 0.22, 0);
      sp1.scale.setScalar(0.24);
      const sp2 = sp1.clone();
      sp2.position.set(0.3, 0.12, 0);
      sp2.scale.setScalar(0.18);
      grp.add(sp1, sp2);
    } else if (wid === "stopsign") {
      const sp = new THREE3.Sprite(new THREE3.SpriteMaterial({ map: this.tex.shardByWeapon.stopsign, transparent: true }));
      sp.position.set(0, 0.42, 0);
      sp.scale.setScalar(0.34);
      grp.add(sp);
    } else if (wid === "paintbrush") {
      const cols = [16007006, 16498468, 3718648, 12616956];
      cols.forEach((c, i) => {
        const a = i / cols.length * Math.PI * 2;
        const orb = new THREE3.Mesh(new THREE3.SphereGeometry(0.065, 6, 6), new THREE3.MeshBasicMaterial({ color: c }));
        orb.position.set(Math.cos(a) * 0.36, 0.24, Math.sin(a) * 0.36);
        grp.add(orb);
      });
    } else if (wid === "railway") {
      const sp = new THREE3.Sprite(new THREE3.SpriteMaterial({ map: this.tex.shardByWeapon.railway, transparent: true }));
      sp.position.set(0.28, 0.26, 0);
      sp.scale.setScalar(0.3);
      const wheel = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.16, 0.03, 6, 12),
        new THREE3.MeshBasicMaterial({ color: 16498468 })
      );
      wheel.position.set(0, 0.42, 0);
      wheel.rotation.x = Math.PI / 2;
      grp.add(sp, wheel);
    } else if (wid === "enigma") {
      const hornL = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.08, 0.26, 5),
        new THREE3.MeshBasicMaterial({ color: 14427686 })
      );
      hornL.position.set(-0.18, 0.32, 0);
      hornL.rotation.z = 0.35;
      const hornR = hornL.clone();
      hornR.position.x = 0.18;
      hornR.rotation.z = -0.35;
      grp.add(hornL, hornR);
    } else if (wid === "eraser") {
    } else if (wid === "handmirror") {
      const crystal = new THREE3.Mesh(
        new THREE3.OctahedronGeometry(0.14, 0),
        new THREE3.MeshBasicMaterial({ color: 14870768 })
      );
      crystal.scale.set(0.75, 1.35, 0.75);
      crystal.position.set(0, 0.44, 0);
      grp.add(crystal);
    } else if (wid === "mouse") {
      const ptr = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.11, 0.28, 4),
        new THREE3.MeshBasicMaterial({ color: 10741301 })
      );
      ptr.position.set(0, 0.44, 0);
      ptr.rotation.z = -0.35;
      grp.add(ptr);
    } else if (wid === "laptop") {
      const gMat = new THREE3.MeshBasicMaterial({ color: 988970 });
      const lensL = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.09, 0.03), gMat);
      lensL.position.set(-0.09, 0.04, 0.29);
      const lensR = lensL.clone();
      lensR.position.x = 0.09;
      const bridge = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.025, 0.03), gMat);
      bridge.position.set(0, 0.04, 0.29);
      const dbgWin1 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.28, 0.18, 0.02),
        new THREE3.MeshBasicMaterial({ color: 10741301, transparent: true, opacity: 0.75 })
      );
      dbgWin1.position.set(-0.36, 0.24, 0);
      dbgWin1.rotation.y = 0.35;
      const dbgWin2 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.24, 0.16, 0.02),
        new THREE3.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.72 })
      );
      dbgWin2.position.set(0.36, 0.14, 0.04);
      dbgWin2.rotation.y = -0.35;
      grp.add(lensL, lensR, bridge, dbgWin1, dbgWin2);
    } else if (wid === "glasses") {
      const track1 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.46, 0.08, 0.02),
        new THREE3.MeshBasicMaterial({ color: 11032055, transparent: true, opacity: 0.82 })
      );
      track1.position.set(-0.34, 0.26, 0.02);
      track1.rotation.y = 0.28;
      const track2 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.42, 0.08, 0.02),
        new THREE3.MeshBasicMaterial({ color: 16007006, transparent: true, opacity: 0.82 })
      );
      track2.position.set(0.34, 0.16, 0.04);
      track2.rotation.y = -0.28;
      const playhead = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.03, 0.28, 0.03),
        new THREE3.MeshBasicMaterial({ color: 16707722 })
      );
      playhead.position.set(-0.28, 0.26, 0.05);
      grp.add(track1, track2, playhead);
    } else if (wid === "catheadband") {
      const earMat = new THREE3.MeshBasicMaterial({ color: 14742270, transparent: true, opacity: 0.9 });
      const inMat = new THREE3.MeshBasicMaterial({ color: 9684477, transparent: true, opacity: 0.95 });
      const earL = new THREE3.Mesh(new THREE3.ConeGeometry(0.11, 0.24, 4), earMat);
      earL.name = "CatSoulEarL";
      earL.position.set(-0.16, 0.3, 0);
      earL.rotation.z = 0.28;
      const earR = new THREE3.Mesh(new THREE3.ConeGeometry(0.11, 0.24, 4), earMat);
      earR.name = "CatSoulEarR";
      earR.position.set(0.16, 0.3, 0);
      earR.rotation.z = -0.28;
      const innerL = new THREE3.Mesh(new THREE3.ConeGeometry(0.06, 0.14, 4), inMat);
      innerL.position.set(-0.155, 0.29, 0.03);
      innerL.rotation.z = 0.28;
      const innerR = innerL.clone();
      innerR.position.x = 0.155;
      innerR.rotation.z = -0.28;
      const tailGrp = new THREE3.Group();
      tailGrp.name = "CatSoulTail";
      tailGrp.position.set(0, -0.04, -0.24);
      const t1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.04, 0.055, 0.36, 8), earMat);
      t1.position.set(0, 0.12, -0.1);
      t1.rotation.x = -0.65;
      const tTip = new THREE3.Mesh(new THREE3.SphereGeometry(0.06, 8, 8), inMat);
      tTip.position.set(0, 0.28, -0.2);
      tailGrp.add(t1, tTip);
      grp.add(earL, earR, innerL, innerR, tailGrp);
    } else if (wid === "flipbook") {
      const frame = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.46, 0.34, 0.03),
        new THREE3.MeshBasicMaterial({ color: 16710888, transparent: true, opacity: 0.9 })
      );
      frame.position.set(0, 0.32, -0.06);
      const border = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.49, 0.37, 0.04),
        new THREE3.MeshBasicMaterial({ color: 16436245, wireframe: true })
      );
      border.position.copy(frame.position);
      const pencil = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.03, 0.03, 0.42, 6),
        new THREE3.MeshBasicMaterial({ color: 16436245 })
      );
      pencil.position.set(0.3, 0.16, 0.04);
      pencil.rotation.z = -0.45;
      grp.add(frame, border, pencil);
    } else if (wid === "headphones") {
      const arc = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.28, 0.03, 6, 16, Math.PI),
        new THREE3.MeshBasicMaterial({ color: 2282478 })
      );
      arc.position.set(0, 0.14, 0);
      const noteHead = new THREE3.Mesh(
        new THREE3.SphereGeometry(0.08, 8, 8),
        new THREE3.MeshBasicMaterial({ color: 2282478 })
      );
      noteHead.position.set(0.32, 0.24, 0);
      const noteStem = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.035, 0.28, 0.035),
        new THREE3.MeshBasicMaterial({ color: 11032055 })
      );
      noteStem.position.set(0.37, 0.38, 0);
      grp.add(arc, noteHead, noteStem);
    } else if (wid === "blocks") {
      const helm = new THREE3.Mesh(
        new THREE3.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE3.MeshBasicMaterial({ color: 16436245 })
      );
      helm.position.set(0, 0.22, 0);
      const brim = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.28, 0.28, 0.035, 12),
        new THREE3.MeshBasicMaterial({ color: 16347926 })
      );
      brim.position.set(0, 0.22, 0.04);
      const miniBlock = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.16, 0.16, 0.16),
        new THREE3.MeshBasicMaterial({ color: 16347926 })
      );
      miniBlock.position.set(0.34, 0.12, 0);
      grp.add(helm, brim, miniBlock);
    } else if (wid === "bowling") {
      const ring = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.3, 0.03, 8, 16),
        new THREE3.MeshBasicMaterial({ color: 16347926, transparent: true, opacity: 0.78 })
      );
      ring.rotation.x = Math.PI / 2;
      const miniPin = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.045, 0.065, 0.24, 10),
        new THREE3.MeshBasicMaterial({ color: 16777215 })
      );
      miniPin.position.set(0.34, 0.12, 0);
      grp.add(ring, miniPin);
    } else if (wid === "pocketwatch") {
      const gearRing = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.34, 0.035, 8, 16),
        new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.85 })
      );
      const gearInner = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.18, 0.025, 6, 12),
        new THREE3.MeshBasicMaterial({ color: 16707722, transparent: true, opacity: 0.8 })
      );
      gearInner.position.set(0.26, 0.18, 0);
      grp.add(gearRing, gearInner);
    }
    return grp;
  }
  buildProceduralWeapon(wid) {
    const grp = new THREE3.Group();
    const wDef = WEAPONS[wid];
    if (wid === "enigma") {
      return grp;
    }
    if (wid === "eraser") {
      return grp;
    }
    if (wid === "handmirror") {
      const handle = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.045, 0.055, 0.4, 8),
        new THREE3.MeshToonMaterial({ color: 988970, gradientMap: this.tex.toonGradient })
      );
      handle.position.y = -0.24;
      const frame = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.28, 0.28, 0.06, 16),
        new THREE3.MeshToonMaterial({ color: 14870768, emissive: 9741240, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
      );
      frame.rotation.x = Math.PI / 2;
      frame.position.y = 0.22;
      const glass = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.22, 0.22, 0.08, 16),
        new THREE3.MeshBasicMaterial({ color: 16317180 })
      );
      glass.rotation.x = Math.PI / 2;
      glass.position.y = 0.22;
      const rel = new THREE3.Group();
      rel.name = "ReleaseGroup";
      const halo = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.44, 0.035, 6, 16),
        new THREE3.MeshBasicMaterial({ color: 6809849 })
      );
      halo.position.y = 0.22;
      rel.add(halo);
      rel.visible = false;
      grp.add(handle, frame, glass, rel);
      return grp;
    }
    if (wid === "mouse") {
      const body = new THREE3.Mesh(
        new THREE3.CapsuleGeometry(0.15, 0.24, 6, 10),
        new THREE3.MeshToonMaterial({ color: 988970, emissive: 2282478, emissiveIntensity: 0.32, gradientMap: this.tex.toonGradient })
      );
      body.scale.set(1, 1, 0.65);
      const wheel = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.042, 0.042, 0.14, 10),
        new THREE3.MeshBasicMaterial({ color: 10741301 })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.14, 0.1);
      const rel = new THREE3.Group();
      rel.name = "ReleaseGroup";
      const cursorRing = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.4, 0.035, 6, 16),
        new THREE3.MeshBasicMaterial({ color: 2282478 })
      );
      rel.add(cursorRing);
      rel.visible = false;
      grp.add(body, wheel, rel);
      return grp;
    }
    if (wid === "laptop") {
      const base = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.62, 0.05, 0.42),
        new THREE3.MeshToonMaterial({ color: 1120295, gradientMap: this.tex.toonGradient })
      );
      const screen = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.6, 0.38, 0.035),
        new THREE3.MeshToonMaterial({ color: 1976635, emissive: 3718648, emissiveIntensity: 0.55, gradientMap: this.tex.toonGradient })
      );
      screen.position.set(0, 0.2, -0.2);
      screen.rotation.x = -0.25;
      const rel = new THREE3.Group();
      rel.name = "ReleaseGroup";
      const w1 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.4, 0.24, 0.02),
        new THREE3.MeshBasicMaterial({ color: 10741301, transparent: true, opacity: 0.78 })
      );
      w1.position.set(-0.46, 0.35, -0.05);
      const w2 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.36, 0.22, 0.02),
        new THREE3.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.78 })
      );
      w2.position.set(0.46, 0.38, -0.05);
      rel.add(w1, w2);
      rel.visible = false;
      grp.add(base, screen, rel);
      return grp;
    }
    if (wid === "glasses") {
      const fMat = new THREE3.MeshToonMaterial({ color: 988970, gradientMap: this.tex.toonGradient });
      const lMat = new THREE3.MeshBasicMaterial({ color: 11032055, transparent: true, opacity: 0.72 });
      const l1 = new THREE3.Mesh(new THREE3.BoxGeometry(0.24, 0.16, 0.05), fMat);
      l1.position.set(-0.15, 0, 0);
      const l2 = l1.clone();
      l2.position.x = 0.15;
      const gl1 = new THREE3.Mesh(new THREE3.BoxGeometry(0.18, 0.11, 0.06), lMat);
      gl1.position.set(-0.15, 0, 0);
      const gl2 = gl1.clone();
      gl2.position.x = 0.15;
      grp.add(l1, l2, gl1, gl2);
      return grp;
    }
    const fallback = new THREE3.Mesh(
      new THREE3.BoxGeometry(0.32, 0.72, 0.2),
      new THREE3.MeshToonMaterial({ color: wDef.colorHex, gradientMap: this.tex.toonGradient })
    );
    grp.add(fallback);
    return grp;
  }
  updateFighterVisual(vis, f, elapsed, dt) {
    if (!f.alive) {
      vis.koTimer += dt;
      if (f.characterId === "cattia") {
        vis.root.visible = true;
        vis.bodyGroup.rotation.x = Math.min(Math.PI / 2, vis.koTimer * 3);
        vis.bodyGroup.position.y = Math.max(-0.35, -vis.koTimer * 0.65);
        vis.soulOrb.visible = true;
        vis.soulOrb.position.set(
          Math.cos(elapsed * 1.4) * 0.32 + 0.55,
          0.42 + Math.sin(elapsed * 2.8) * 0.08,
          Math.sin(elapsed * 1.4) * 0.25
        );
        return;
      }
      if (vis.koTimer < 0.65) {
        vis.root.visible = true;
        vis.bodyGroup.rotation.x = Math.min(Math.PI / 2, vis.koTimer * 3.2);
        vis.bodyGroup.position.y = Math.max(-0.35, -vis.koTimer * 0.7);
        vis.soulOrb.position.y += dt * 1.4;
      } else {
        vis.root.visible = false;
      }
      return;
    }
    vis.koTimer = 0;
    vis.root.visible = true;
    vis.bodyGroup.rotation.x = 0;
    vis.bodyGroup.position.y = 0;
    if (f.hitStopTimer <= 0) {
      vis.animTime += dt;
    }
    const animT = vis.animTime;
    vis.root.position.set(f.x, f.y, f.z);
    const faceAngle = Math.atan2(f.facingX, f.facingZ);
    vis.bodyGroup.rotation.y = faceAngle;
    const isUnknownPossessed = f.characterId === "unknown" && f.unknownPossessedTimer > 0;
    const isUnknownSeparated = f.characterId === "unknown" && f.unknownSeparatedTimer > 0;
    const wDef = WEAPONS[f.weaponId];
    if (vis.activeWeaponId !== f.weaponId) {
      const oldW = vis.weaponMeshes[vis.activeWeaponId];
      if (oldW) oldW.visible = false;
      const newW = vis.weaponMeshes[f.weaponId];
      if (newW) newW.visible = true;
      const oldAcc = vis.soulAccessories[vis.activeWeaponId];
      if (oldAcc) oldAcc.visible = false;
      const newAcc = vis.soulAccessories[f.weaponId];
      if (newAcc) newAcc.visible = true;
      vis.activeWeaponId = f.weaponId;
      const sCol = f.characterId === "unknown" ? 1836556 : wDef.colorHex;
      const aCol = f.characterId === "unknown" ? 14427686 : wDef.colorHex;
      vis.soulBody.material.color.setHex(sCol);
      vis.soulAura.material.color.setHex(aCol);
      vis.weaponSoulHalo.material.color.setHex(wDef.colorHex);
      if (vis.aimArrow) vis.aimArrow.material.color.setHex(wDef.colorHex);
    }
    const speed = Math.hypot(f.vx, f.vz);
    const isMoving = speed > 0.8;
    const isDashing = f.dashTimer > 0;
    const isParrying = f.parryTimer > 0 || f.universalParryTimer > 0 || f.nullShieldTimer > 0;
    const isAttacking = f.attackAnimTimer > 0;
    const isHit = f.flashTimer > 0;
    const swing = isAttacking ? Math.sin(f.attackAnimTimer / 0.25 * Math.PI) : 0;
    if (vis.rig.pelvis && vis.rig.torso && vis.rig.legL && vis.rig.legR && vis.rig.armL && vis.rig.armR) {
      const cid = f.characterId;
      const runFreq = isUnknownPossessed ? 16.5 : cid === "rail" ? 15.5 : cid === "signal" ? 11.2 : cid === "iroha" ? 14.2 : 13.5;
      const charRunPhase = animT * runFreq;
      const attackTwist = isUnknownPossessed ? -0.82 : cid === "signal" ? -0.72 : cid === "iroha" ? -0.62 : cid === "shigure" ? -0.55 : -0.42;
      if (isDashing || f.nullWingTimer > 0) {
        vis.rig.torso.rotation.x = isUnknownPossessed ? 0.56 : cid === "rail" ? 0.52 : 0.42;
        vis.rig.legL.rotation.x = -0.65;
        vis.rig.legR.rotation.x = 0.55;
        vis.rig.armL.rotation.x = 0.7;
        vis.rig.armR.rotation.x = 0.6;
      } else if (isParrying) {
        vis.rig.torso.rotation.x = -0.08;
        vis.rig.armR.rotation.x = -1.35;
        vis.rig.armR.rotation.z = -0.35;
        vis.rig.armL.rotation.x = -0.95;
        vis.rig.legL.rotation.x = -0.22;
        vis.rig.legR.rotation.x = 0.22;
      } else if (isHit) {
        vis.rig.torso.rotation.x = -0.32;
        vis.rig.armL.rotation.x = -0.45;
        vis.rig.armR.rotation.x = -0.35;
      } else if (isMoving) {
        const strideAmp = isUnknownPossessed ? 0.96 : cid === "signal" ? 0.66 : cid === "rail" ? 0.88 : 0.78;
        const stride = Math.sin(charRunPhase) * strideAmp;
        vis.rig.pelvis.position.y = (isUnknownPossessed ? 0.72 : 0.78) + Math.abs(Math.cos(charRunPhase)) * (cid === "iroha" ? 0.11 : 0.08);
        vis.rig.torso.rotation.x = isUnknownPossessed ? 0.34 : cid === "shigure" ? 0.1 : cid === "rail" ? 0.24 : 0.16;
        vis.rig.legL.rotation.x = stride;
        vis.rig.legR.rotation.x = -stride;
        vis.rig.armL.rotation.x = isUnknownPossessed && isAttacking ? -1.45 + swing * 1.9 : -stride * 0.65;
        vis.rig.armR.rotation.x = isAttacking ? -1.45 + swing * 1.9 : stride * 0.45 - (isUnknownPossessed ? 0.55 : 0.35);
        vis.rig.armR.rotation.z = isUnknownPossessed ? 0.24 : 0;
      } else {
        const bobAmp = isUnknownPossessed ? 0.04 : cid === "iroha" ? 0.045 : cid === "shigure" ? 0.018 : 0.025;
        const bobFreq = isUnknownPossessed ? 5.2 : cid === "iroha" ? 4.4 : cid === "shigure" ? 2.4 : 3.2;
        vis.rig.pelvis.position.y = (isUnknownPossessed ? 0.73 : 0.78) + Math.sin(animT * bobFreq) * bobAmp;
        vis.rig.torso.rotation.x = Math.sin(animT * bobFreq) * 0.03 + (isUnknownPossessed ? 0.24 : cid === "rail" ? 0.06 : 0);
        vis.rig.legL.rotation.x = cid === "signal" || isUnknownPossessed ? -0.1 : 0;
        vis.rig.legR.rotation.x = cid === "signal" || isUnknownPossessed ? 0.1 : 0;
        vis.rig.armL.rotation.x = isAttacking && cid === "unknown" && f.unknownComboStep === 2 ? -1.45 + swing * 1.9 : isUnknownPossessed ? -0.42 : cid === "rei" ? 0.14 : Math.sin(animT * bobFreq + 1) * 0.06;
        vis.rig.armR.rotation.x = isAttacking ? -1.45 + swing * 1.9 : (isUnknownPossessed ? -0.52 : cid === "shigure" ? -0.4 : -0.25) + Math.sin(animT * bobFreq) * 0.05;
        vis.rig.armR.rotation.z = isUnknownPossessed ? 0.22 : cid === "iroha" ? Math.sin(animT * 3) * 0.08 : 0;
      }
      if (isAttacking) {
        vis.rig.torso.rotation.y = swing * attackTwist;
      } else {
        vis.rig.torso.rotation.y = 0;
      }
      if (cid === "programmer" && !isDashing && !isParrying && !isHit) {
        const typeFreq = isAttacking || f.skillGlowTimer > 0 ? 28 : 15;
        vis.rig.armL.rotation.x = -0.85 + Math.sin(animT * typeFreq) * 0.16;
        vis.rig.armR.rotation.x = -0.85 + Math.cos(animT * typeFreq) * 0.16;
        vis.rig.armL.rotation.z = -0.18;
        vis.rig.armR.rotation.z = 0.18;
      }
    }
    if (vis.bugGhosts) {
      const showDecoy = f.bugGhostTimer > 0 || f.cattiaDecoyTimer > 0;
      vis.bugGhosts.visible = showDecoy;
      if (showDecoy) {
        vis.bugGhosts.rotation.y = elapsed * (f.cattiaDecoyTimer > 0 ? 6.5 : 4.5);
        vis.bugGhosts.position.x = Math.sin(elapsed * 32) * 0.18;
        vis.bugGhosts.position.z = Math.cos(elapsed * 29) * 0.18;
      }
    }
    if (f.characterId === "cattia") {
      const catAcc = vis.soulAccessories.catheadband;
      if (catAcc) {
        const tail = catAcc.getObjectByName("CatSoulTail");
        const earL = catAcc.getObjectByName("CatSoulEarL");
        const earR = catAcc.getObjectByName("CatSoulEarR");
        const mood = f.cattiaMood;
        if (tail) {
          const swayFreq = mood === "alert" || mood === "fierce" ? 14 : mood === "happy" ? 7.5 : mood === "purr" ? 2.4 : 4;
          const swayAmp = mood === "alert" ? 0.55 : mood === "happy" ? 0.42 : 0.25;
          tail.rotation.y = Math.sin(elapsed * swayFreq) * swayAmp;
          tail.rotation.x = mood === "alert" ? 0.45 : mood === "purr" ? -0.2 : 0;
        }
        if (earL && earR) {
          const earTilt = mood === "alert" ? 0.1 : mood === "purr" ? 0.48 : 0.28 + Math.sin(elapsed * 3.5) * 0.06;
          earL.rotation.z = earTilt;
          earR.rotation.z = -earTilt;
        }
      }
    }
    if (f.characterId === "animation") {
      if (f.animSquashTimer > 0) {
        const t = Math.sin(f.animSquashTimer / 0.28 * Math.PI);
        vis.bodyGroup.scale.set(1 + t * 0.24, 1 - t * 0.16, 1 + t * 0.24);
        if (vis.rig.armR) vis.rig.armR.scale.setScalar(1 + t * 1.45);
      } else {
        const odSc = f.animOverdriveTimer > 0 ? 1.06 : 1;
        vis.bodyGroup.scale.setScalar(odSc);
        if (vis.rig.armR) vis.rig.armR.scale.setScalar(1);
      }
    }
    if (f.characterId === "musician" && vis.musicBeatRing) {
      const beatPhase = elapsed * (f.musicBpm / 60) % 1;
      const distToBeat = Math.min(beatPhase, 1 - beatPhase);
      const pulse = distToBeat < 0.14 ? 1.24 : 0.96 + (1 - distToBeat) * 0.12;
      vis.musicBeatRing.scale.setScalar(pulse);
      const bm = vis.musicBeatRing.material;
      bm.color.setHex(f.musicClimaxTimer > 0 ? 16020150 : distToBeat < 0.14 ? 16436245 : 2282478);
      bm.opacity = distToBeat < 0.14 ? 0.88 : 0.42;
    }
    if (f.characterId === "construction") {
      const inTitan = f.constTitanTimer > 0;
      if (vis.constTitanGroup) {
        vis.constTitanGroup.visible = inTitan;
        if (inTitan) {
          vis.constTitanGroup.position.y = Math.abs(Math.sin(elapsed * 5)) * 0.08;
        }
      }
      if (vis.constTitanShield) {
        vis.constTitanShield.visible = inTitan && f.constTitanShieldTimer > 0;
      }
    }
    if (isDashing && elapsed - vis.lastDashTrail > 0.045) {
      vis.lastDashTrail = elapsed;
      const trailCol = isUnknownPossessed ? 14427686 : wDef.colorHex;
      this.spawnTimedPlane(this.tex.vfxSpark, trailCol, f.x, 0.9, f.z, 1, isUnknownPossessed ? 2.2 : 1.8, 0.22, 0, 0.65);
    }
    if (f.characterId === "unknown") {
      if (vis.unknownEyeMats) {
        const eyeHex = isUnknownPossessed ? 16719682 : 3718648;
        for (const m of vis.unknownEyeMats) m.color.setHex(eyeHex);
      }
      if (vis.unknownGiantFists) {
        for (const fist of vis.unknownGiantFists) fist.visible = isUnknownPossessed;
      }
      if (vis.unknownCannon) {
        vis.unknownCannon.visible = f.unknownCannonTimer > 0;
        if (f.unknownCannonTimer > 0) {
          const eroded = f.unknownCannonTimer <= 0.16;
          const barrel = vis.unknownCannon.getObjectByName("CannonBarrel");
          const muzzle = vis.unknownCannon.getObjectByName("CannonMuzzle");
          if (barrel) {
            const bm = barrel.material;
            bm.color.setHex(eroded ? 1836556 : 3718648);
            bm.emissive.setHex(eroded ? 14427686 : 165063);
          }
          if (muzzle) {
            muzzle.material.color.setHex(eroded ? 16719682 : 8246268);
          }
          const sc = eroded ? 1.28 + Math.sin(elapsed * 48) * 0.14 : 1;
          vis.unknownCannon.scale.setScalar(sc);
        }
      }
      if (vis.aimArrow) {
        vis.aimArrow.material.color.setHex(
          isUnknownPossessed || f.imaginationReleased ? 14427686 : 3718648
        );
      }
      if (!isUnknownSeparated) {
        vis.unknownLeakTimer -= dt;
        if (vis.unknownLeakTimer <= 0) {
          vis.unknownLeakTimer = isUnknownPossessed || f.imaginationReleased ? 0.18 + Math.random() * 0.16 : 0.45 + Math.random() * 0.65;
          this.spawnBurst(
            f.x + (Math.random() - 0.5) * 0.5,
            1.15 + Math.random() * 0.5,
            f.z + (Math.random() - 0.5) * 0.5,
            Math.random() < 0.65 ? 14427686 : 1836556,
            isUnknownPossessed ? 4 : 2,
            2.6
          );
        }
      }
    }
    if (f.characterId === "null") {
      if (vis.nullBlade) {
        vis.nullBlade.visible = f.nullManifestTimer > 0 && f.nullManifestKind === "blade";
        const crack = vis.nullBlade.getObjectByName("CrackOverlay");
        if (crack) crack.visible = f.nullFatigue.blade >= 3;
      }
      if (vis.nullFist) {
        vis.nullFist.visible = f.nullManifestTimer > 0 && f.nullManifestKind === "fist";
        const crack = vis.nullFist.getObjectByName("CrackOverlay");
        if (crack) crack.visible = f.nullFatigue.fist >= 3;
      }
      if (vis.nullShield) {
        vis.nullShield.visible = f.nullShieldTimer > 0;
        const crack = vis.nullShield.getObjectByName("CrackOverlay");
        if (crack) crack.visible = f.nullFatigue.shield >= 3;
      }
      if (vis.nullWings) {
        vis.nullWings.visible = f.nullWingTimer > 0;
        const crack = vis.nullWings.getObjectByName("CrackOverlay");
        if (crack) crack.visible = f.nullFatigue.wing >= 3;
      }
    }
    if (vis.clickShield) {
      vis.clickShield.visible = f.clickShieldTimer > 0;
      if (f.clickShieldTimer > 0) {
        vis.clickShield.rotation.y = elapsed * 2.5;
        vis.clickShield.rotation.x = elapsed * 1.3;
      }
    }
    if (f.characterId === "editor") {
      if (vis.editorFaceGlasses) {
        vis.editorFaceGlasses.visible = f.editorGlassesLostTimer <= 0;
      }
      if (vis.editorSword) {
        const showSword = f.editorGlassesLostTimer <= 0 && (isAttacking || f.isCharging || f.editorHyperTimer > 0 || f.skillGlowTimer > 0 || f.imaginationReleased);
        vis.editorSword.visible = showSword;
      }
      if (f.editorHyperTimer > 0 && elapsed - vis.lastDashTrail > 0.025) {
        vis.lastDashTrail = elapsed;
        this.spawnTimedPlane(this.tex.vfxSlash, 11032055, f.x, 0.95, f.z, 1.3, 2.6, 0.24, 6, 0.85);
      }
    }
    const isFantasyRelease = f.imaginationReleased || f.skillGlowTimer > 0 || f.isCharging || isAttacking || isParrying || f.rideTimer > 0;
    const relGrp = vis.weaponReleaseGroups[f.weaponId];
    if (relGrp) {
      relGrp.visible = isFantasyRelease;
      if (isFantasyRelease) {
        relGrp.rotation.y = animT * (f.imaginationReleased ? 6.5 : 4.5);
      }
    }
    const hideWeaponHalo = f.characterId === "null" || f.characterId === "unknown" && !isUnknownPossessed;
    vis.weaponSoulHalo.visible = !hideWeaponHalo;
    if (!hideWeaponHalo) {
      vis.weaponSoulHalo.rotation.z = animT * (f.imaginationReleased ? 6.4 : isFantasyRelease ? 5.2 : 1.4);
      vis.weaponSoulHalo.material.opacity = f.imaginationReleased ? 0.92 : isFantasyRelease ? 0.72 : 0.28;
      if (f.imaginationReleased && f.weaponId === "paintbrush") {
        const rainbow = [16007006, 16498468, 3462041, 3718648, 12616956];
        vis.weaponSoulHalo.material.color.setHex(rainbow[Math.floor(elapsed * 8) % rainbow.length]);
      } else {
        vis.weaponSoulHalo.material.color.setHex(isUnknownPossessed ? 14427686 : wDef.colorHex);
      }
    }
    for (const wid of WEAPON_LIST) {
      const aura = vis.releaseAuraGroups[wid];
      if (!aura) continue;
      const show = f.imaginationReleased && wid === f.weaponId;
      aura.visible = show;
      if (show) {
        const orbit = aura.getObjectByName("AuraOrbit");
        if (orbit) orbit.rotation.y = elapsed * 2.4;
        const base = aura.getObjectByName("AuraBase");
        if (base) base.rotation.z = -elapsed * 1.8;
      }
    }
    if (f.characterId === "programmer") {
      vis.weaponPivot.position.set(0, 1.16 + Math.sin(elapsed * 5) * 0.06, 0.72);
      vis.weaponPivot.rotation.x = 0.12 + swing * 0.15;
      vis.weaponPivot.rotation.y = Math.sin(elapsed * 2.2) * 0.08;
    } else {
      vis.weaponPivot.rotation.x = swing * 1.1;
      vis.weaponPivot.rotation.y = swing * -0.7;
    }
    const glowScale = f.imaginationReleased ? 1.24 + Math.sin(elapsed * 14) * 0.08 : f.skillGlowTimer > 0 ? 1.32 + Math.sin(elapsed * 22) * 0.1 : isFantasyRelease ? 1.12 : 1;
    vis.weaponPivot.scale.setScalar(glowScale);
    if (f.characterId === "null" || isUnknownSeparated) {
      vis.soulOrb.visible = false;
    } else {
      vis.soulOrb.visible = true;
      vis.soulOrb.position.set(
        -Math.cos(faceAngle) * 0.92,
        1.92 + Math.sin(elapsed * 4.5 + f.x) * 0.18,
        Math.sin(faceAngle) * 0.92
      );
      vis.soulOrb.rotation.y = Math.sin(elapsed * 2) * 0.35;
      let desiredMood = f.characterId === "unknown" ? "fierce" : "idle";
      if (f.stunTimer > 0 || f.flashTimer > 0 || f.hp < f.maxHp * 0.3) desiredMood = "dizzy";
      else if (f.imaginationReleased || isAttacking || f.isCharging || f.skillGlowTimer > 0 || isUnknownPossessed) desiredMood = "fierce";
      else if (f.speedBuffTimer > 0) desiredMood = "happy";
      if (desiredMood !== vis.soulMood) {
        vis.soulMood = desiredMood;
        vis.soulFace.material.map = this.tex.soulFaces[desiredMood];
      }
    }
    vis.parryShield.visible = f.parryTimer > 0;
    if (f.parryTimer > 0) vis.parryShield.rotation.y = elapsed * 3.5;
    vis.universalParryShield.visible = f.universalParryTimer > 0;
    if (f.universalParryTimer > 0) {
      const pPulse = 1 + Math.sin(elapsed * 40) * 0.06;
      vis.universalParryShield.scale.setScalar(pPulse);
      vis.universalParryShield.material.color.setHex(
        f.universalParryTriggered ? 16707722 : isUnknownPossessed ? 15680580 : 14742270
      );
    }
    vis.stunRing.visible = f.stunTimer > 0;
    if (f.stunTimer > 0) vis.stunRing.rotation.z = elapsed * 6;
    vis.rideTrain.visible = f.rideTimer > 0;
    if (f.isCharging && f.chargeTimer > 0.12) {
      const pct = Math.min(1, f.chargeTimer / wDef.combat.chargeTime);
      vis.chargeRing.visible = true;
      vis.chargeRing.scale.setScalar(0.75 + pct * 0.75);
      vis.chargeRing.rotation.z = elapsed * 3.2;
      vis.chargeRing.material.color.setHex(pct >= 1 ? 16777215 : wDef.colorHex);
    } else {
      vis.chargeRing.visible = false;
    }
    if (!f.isPlayer) {
      const ratio = Math.max(0.01, f.hp / f.maxHp);
      vis.hpBarFill.scale.x = ratio;
      vis.hpBarFill.position.x = -(1 - ratio) * 0.82;
      vis.hpBarBg.quaternion.copy(this.camera.quaternion);
      vis.hpBarFill.quaternion.copy(this.camera.quaternion);
    }
    if (f.hitStopTimer > 0) {
      vis.bodyGroup.scale.set(1.06, 0.94, 1.06);
    } else if (isHit) {
      vis.bodyGroup.scale.set(1.08, 0.92, 1.08);
    } else {
      vis.bodyGroup.scale.set(1, 1, 1);
    }
  }
  createSummonMesh(s) {
    const grp = new THREE3.Group();
    if (s.kind === "unknown_soul") {
      const bodyGrp = new THREE3.Group();
      bodyGrp.name = "RogueSoulBody";
      const core = new THREE3.Mesh(
        new THREE3.IcosahedronGeometry(s.radius * 0.82, 1),
        new THREE3.MeshToonMaterial({
          color: 1836556,
          emissive: 14427686,
          emissiveIntensity: 0.9,
          gradientMap: this.tex.toonGradient
        })
      );
      const aura = new THREE3.Mesh(
        new THREE3.SphereGeometry(s.radius * 1.15, 12, 10),
        new THREE3.MeshBasicMaterial({
          color: 14427686,
          transparent: true,
          opacity: 0.35,
          blending: THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      aura.name = "RogueSoulAura";
      const face2 = new THREE3.Sprite(
        new THREE3.SpriteMaterial({ map: this.tex.soulFaces.fierce, transparent: true, depthWrite: false })
      );
      face2.position.set(0, 0.08, s.radius * 0.88);
      face2.scale.setScalar(s.radius * 1.35);
      const hornL = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.16, 0.52, 5),
        new THREE3.MeshBasicMaterial({ color: 16719682 })
      );
      hornL.position.set(-0.34, 0.54, 0);
      hornL.rotation.z = 0.4;
      const hornR = hornL.clone();
      hornR.position.x = 0.34;
      hornR.rotation.z = -0.4;
      bodyGrp.add(core, aura, face2, hornL, hornR);
      const hpBg = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.48, 0.2),
        new THREE3.MeshBasicMaterial({ color: 593178, side: THREE3.DoubleSide })
      );
      hpBg.name = "SoulHpBg";
      hpBg.position.set(0, 1.32, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.36, 0.12),
        new THREE3.MeshBasicMaterial({ color: 15680580, side: THREE3.DoubleSide })
      );
      hpFill.name = "SoulHpFill";
      hpFill.position.set(0, 1.32, 0.02);
      hpFill.renderOrder = 15;
      grp.add(bodyGrp, hpBg, hpFill);
      return grp;
    }
    if (s.kind === "mirror_clone") {
      const bodyGrp = new THREE3.Group();
      bodyGrp.name = "MirrorCloneBody";
      const cDef = CHARACTERS.mirror;
      const app = cDef.appearance;
      const rig = { pelvis: null, torso: null, head: null, armL: null, armR: null, legL: null, legR: null };
      if (this.fighterTemplate) {
        const clone = this.fighterTemplate.clone(true);
        clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
        clone.traverse((obj) => {
          if (obj.name === "Pelvis") rig.pelvis = obj;
          else if (obj.name === "TorsoPivot") rig.torso = obj;
          else if (obj.name === "HeadPivot") rig.head = obj;
          else if (obj.name === "ArmLPivot") rig.armL = obj;
          else if (obj.name === "ArmRPivot") rig.armR = obj;
          else if (obj.name === "LegLPivot") rig.legL = obj;
          else if (obj.name === "LegRPivot") rig.legR = obj;
          if (obj.isMesh && !obj.userData.isOutline) {
            const m = obj;
            const orig = m.material;
            if (!orig) return;
            const mat = orig.clone();
            if (mat.name.includes("Coat")) mat.color.setHex(app.coatColor).lerp(new THREE3.Color(14742270), 0.35);
            else if (mat.name.includes("Accent")) {
              mat.color.setHex(6809849);
              mat.emissive.setHex(6809849);
              mat.emissiveIntensity = 1.1;
            } else if (mat.name.includes("Hair")) mat.color.setHex(app.hairColor);
            mat.transparent = true;
            mat.opacity = 0.84;
            m.material = mat;
          }
        });
        bodyGrp.add(clone);
        this.attachCharacterOutfit(rig, bodyGrp, "mirror");
      } else {
        const fb = new THREE3.Mesh(
          new THREE3.CapsuleGeometry(0.4, 0.88, 6, 10),
          new THREE3.MeshToonMaterial({ color: 14870768, transparent: true, opacity: 0.84, gradientMap: this.tex.toonGradient })
        );
        fb.position.y = 0.9;
        bodyGrp.add(fb);
      }
      const wp = new THREE3.Group();
      const mirrorMesh = this.buildProceduralWeapon("handmirror");
      wp.add(mirrorMesh);
      if (rig.armR) {
        rig.armR.rotation.x = -0.35;
        wp.position.set(0.08, -0.54, 0.14);
        rig.armR.add(wp);
      } else {
        wp.position.set(0.54, 0.95, 0.28);
        bodyGrp.add(wp);
      }
      const baseRing = new THREE3.Mesh(
        new THREE3.RingGeometry(0.72, 0.94, 24),
        new THREE3.MeshBasicMaterial({ color: 14870768, transparent: true, opacity: 0.85, side: THREE3.DoubleSide, depthWrite: false })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.05;
      const tele = new THREE3.Mesh(
        new THREE3.PlaneGeometry(2.3, 2.3),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 6809849,
          transparent: true,
          opacity: 0.95,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      tele.name = "CloneTelegraph";
      tele.rotation.x = -Math.PI / 2;
      tele.position.y = 0.12;
      tele.visible = false;
      const hpBg = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.48, 0.2),
        new THREE3.MeshBasicMaterial({ color: 593178, side: THREE3.DoubleSide })
      );
      hpBg.name = "CloneHpBg";
      hpBg.position.set(0, 2.52, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.36, 0.12),
        new THREE3.MeshBasicMaterial({ color: 6809849, side: THREE3.DoubleSide })
      );
      hpFill.name = "CloneHpFill";
      hpFill.position.set(0, 2.52, 0.02);
      hpFill.renderOrder = 15;
      grp.add(bodyGrp, baseRing, tele, hpBg, hpFill);
      return grp;
    }
    if (s.kind === "prog_cpu") {
      const bodyGrp = new THREE3.Group();
      bodyGrp.name = "ProgCpuBody";
      const mainCol = s.isGoldenCpu ? 16498468 : 10741301;
      const torso = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.76, 0.72, 0.64),
        new THREE3.MeshToonMaterial({ color: 1120295, emissive: mainCol, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
      );
      const visor = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.56, 0.22, 0.08),
        new THREE3.MeshBasicMaterial({ color: s.isGoldenCpu ? 16707722 : 3718648 })
      );
      visor.position.set(0, 0.12, 0.32);
      const ant = new THREE3.Mesh(
        new THREE3.CylinderGeometry(0.03, 0.03, 0.32, 6),
        new THREE3.MeshBasicMaterial({ color: mainCol })
      );
      ant.position.set(0, 0.52, 0);
      const tip = new THREE3.Mesh(
        new THREE3.SphereGeometry(0.08, 8, 8),
        new THREE3.MeshBasicMaterial({ color: mainCol })
      );
      tip.position.set(0, 0.7, 0);
      bodyGrp.add(torso, visor, ant, tip);
      const hpBg = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.22, 0.17),
        new THREE3.MeshBasicMaterial({ color: 593178, side: THREE3.DoubleSide })
      );
      hpBg.name = "CpuHpBg";
      hpBg.position.set(0, 1.05, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.12, 0.1),
        new THREE3.MeshBasicMaterial({ color: mainCol, side: THREE3.DoubleSide })
      );
      hpFill.name = "CpuHpFill";
      hpFill.position.set(0, 1.05, 0.02);
      hpFill.renderOrder = 15;
      grp.add(bodyGrp, hpBg, hpFill);
      return grp;
    }
    if (s.kind === "cattia_giant_cat") {
      const bodyGrp = new THREE3.Group();
      bodyGrp.name = "GiantCatBody";
      const spiritMat = new THREE3.MeshToonMaterial({
        color: 14742270,
        emissive: 9684477,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.86,
        gradientMap: this.tex.toonGradient
      });
      const creamMat = new THREE3.MeshBasicMaterial({ color: 16708551, transparent: true, opacity: 0.92 });
      const torso = new THREE3.Mesh(new THREE3.BoxGeometry(1.5, 1.05, 2.1), spiritMat);
      torso.position.set(0, 0.72, 0);
      const head = new THREE3.Mesh(new THREE3.SphereGeometry(0.68, 12, 10), spiritMat);
      head.position.set(0, 1.32, 0.95);
      const earL2 = new THREE3.Mesh(new THREE3.ConeGeometry(0.28, 0.56, 4), creamMat);
      earL2.position.set(-0.42, 1.96, 0.92);
      earL2.rotation.z = 0.24;
      const earR2 = earL2.clone();
      earR2.position.x = 0.42;
      earR2.rotation.z = -0.24;
      const eyeMat = new THREE3.MeshBasicMaterial({ color: 16436245 });
      const eyeL = new THREE3.Mesh(new THREE3.SphereGeometry(0.11, 8, 8), eyeMat);
      eyeL.position.set(-0.24, 1.38, 1.54);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.24;
      const tail = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.16, 1.55, 8), spiritMat);
      tail.position.set(0, 1.25, -1.25);
      tail.rotation.x = -0.65;
      bodyGrp.add(torso, head, earL2, earR2, eyeL, eyeR, tail);
      const tele = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.6, 6.8),
        new THREE3.MeshBasicMaterial({
          color: 16708551,
          transparent: true,
          opacity: 0.55,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      tele.name = "CatTelegraph";
      tele.rotation.x = -Math.PI / 2;
      tele.position.set(0, 0.14, 3.8);
      tele.visible = false;
      const hpBg = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.9, 0.2),
        new THREE3.MeshBasicMaterial({ color: 593178, side: THREE3.DoubleSide })
      );
      hpBg.name = "CpuHpBg";
      hpBg.position.set(0, 2.55, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.78, 0.12),
        new THREE3.MeshBasicMaterial({ color: 9684477, side: THREE3.DoubleSide })
      );
      hpFill.name = "CpuHpFill";
      hpFill.position.set(0, 2.55, 0.02);
      hpFill.renderOrder = 15;
      grp.add(bodyGrp, tele, hpBg, hpFill);
      return grp;
    }
    if (s.kind === "anim_afterimage") {
      const ghostMat = new THREE3.MeshBasicMaterial({
        color: 16436245,
        transparent: true,
        opacity: 0.52,
        wireframe: false
      });
      if (this.fighterTemplate) {
        const clone = this.fighterTemplate.clone(true);
        clone.traverse((obj) => {
          if (obj.isMesh) {
            obj.material = ghostMat;
          }
        });
        grp.add(clone);
      } else {
        const body2 = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.45, 0.9, 6, 10), ghostMat);
        body2.position.y = 1;
        grp.add(body2);
      }
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(0.65, 0.9, 16),
        new THREE3.MeshBasicMaterial({ color: 16707722, side: THREE3.DoubleSide, transparent: true, opacity: 0.8 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      grp.add(ring);
      return grp;
    }
    if (s.kind === "const_turret") {
      const baseMat = new THREE3.MeshToonMaterial({ color: 16347926, gradientMap: this.tex.toonGradient });
      const topMat = new THREE3.MeshToonMaterial({ color: 16436245, gradientMap: this.tex.toonGradient });
      const darkMat = new THREE3.MeshToonMaterial({ color: 1976635, gradientMap: this.tex.toonGradient });
      const base = new THREE3.Mesh(new THREE3.BoxGeometry(1.3, 0.85, 1.3), baseMat);
      base.position.y = 0.42;
      const head = new THREE3.Group();
      head.name = "TurretHead";
      head.position.y = 1.05;
      const core = new THREE3.Mesh(new THREE3.BoxGeometry(0.95, 0.62, 0.95), topMat);
      const barrelL = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.11, 0.9, 8), darkMat);
      barrelL.rotation.x = Math.PI / 2;
      barrelL.position.set(-0.22, 0.05, 0.65);
      const barrelR = barrelL.clone();
      barrelR.position.x = 0.22;
      head.add(core, barrelL, barrelR);
      const hpBg = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.2, 0.14),
        new THREE3.MeshBasicMaterial({ color: 988970, side: THREE3.DoubleSide })
      );
      hpBg.name = "CpuHpBg";
      hpBg.position.set(0, 1.95, 0);
      const hpFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(1.12, 0.09),
        new THREE3.MeshBasicMaterial({ color: 16347926, side: THREE3.DoubleSide })
      );
      hpFill.name = "CpuHpFill";
      hpFill.position.set(0, 1.95, 0.01);
      grp.add(base, head, hpBg, hpFill);
      return grp;
    }
    if (s.kind === "bowling_pin") {
      const whiteMat = new THREE3.MeshToonMaterial({ color: 16317180, gradientMap: this.tex.toonGradient });
      const redMat = new THREE3.MeshToonMaterial({ color: 15680580, emissive: 15680580, emissiveIntensity: 0.25, gradientMap: this.tex.toonGradient });
      const body2 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.16, 0.28, 0.95, 12), whiteMat);
      body2.position.y = 0.48;
      const neck = new THREE3.Mesh(new THREE3.CylinderGeometry(0.12, 0.16, 0.34, 12), whiteMat);
      neck.position.y = 1.08;
      const stripe1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.135, 0.145, 0.08, 12), redMat);
      stripe1.position.y = 1.02;
      const stripe2 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.125, 0.132, 0.07, 12), redMat);
      stripe2.position.y = 1.15;
      const head = new THREE3.Mesh(new THREE3.SphereGeometry(0.155, 10, 8), whiteMat);
      head.position.y = 1.32;
      grp.add(body2, neck, stripe1, stripe2, head);
      return grp;
    }
    const body = new THREE3.Mesh(
      new THREE3.IcosahedronGeometry(s.radius, 1),
      new THREE3.MeshToonMaterial({
        map: this.tex.domainPaint,
        color: s.color,
        emissive: s.color,
        emissiveIntensity: 0.35,
        gradientMap: this.tex.toonGradient
      })
    );
    body.castShadow = this.highQuality;
    const face = new THREE3.Sprite(
      new THREE3.SpriteMaterial({ map: this.tex.soulFaces.fierce, transparent: true, depthWrite: false })
    );
    face.position.set(0, 0.12, s.radius * 0.9);
    face.scale.setScalar(s.radius * 1.35);
    const earL = new THREE3.Mesh(
      new THREE3.ConeGeometry(0.18, 0.45, 6),
      new THREE3.MeshToonMaterial({ color: 16498468, gradientMap: this.tex.toonGradient })
    );
    earL.position.set(-0.36, 0.56, 0);
    earL.rotation.z = 0.35;
    const earR = earL.clone();
    earR.position.x = 0.36;
    earR.rotation.z = -0.35;
    grp.add(body, face, earL, earR);
    return grp;
  }
  createProjectileMesh(kind, radius, color, cracked = false) {
    if (kind === "bowling_ball" || kind === "bowling_curve" || kind === "bowling_giant") {
      const grp2 = new THREE3.Group();
      const sphere = new THREE3.Mesh(
        new THREE3.SphereGeometry(radius, 16, 12),
        new THREE3.MeshToonMaterial({
          color,
          emissive: kind === "bowling_giant" ? 16436245 : 16347926,
          emissiveIntensity: kind === "bowling_giant" ? 0.55 : 0.32,
          gradientMap: this.tex.toonGradient
        })
      );
      const stripe = new THREE3.Mesh(
        new THREE3.TorusGeometry(radius * 0.98, Math.max(0.05, radius * 0.1), 8, 16),
        new THREE3.MeshBasicMaterial({ color: kind === "bowling_curve" ? 16436245 : 1579035 })
      );
      stripe.rotation.x = Math.PI / 2;
      grp2.add(sphere, stripe);
      return grp2;
    }
    if (kind === "music_note") {
      const grp2 = new THREE3.Group();
      const mat = new THREE3.MeshBasicMaterial({ color });
      const head = new THREE3.Mesh(new THREE3.SphereGeometry(radius * 0.65, 10, 8), mat);
      const stem = new THREE3.Mesh(new THREE3.BoxGeometry(radius * 0.22, radius * 1.75, radius * 0.22), mat);
      stem.position.set(radius * 0.42, radius * 0.72, 0);
      const flag = new THREE3.Mesh(new THREE3.BoxGeometry(radius * 0.75, radius * 0.32, radius * 0.18), new THREE3.MeshBasicMaterial({ color: 2282478 }));
      flag.position.set(radius * 0.72, radius * 1.42, 0);
      grp2.add(head, stem, flag);
      return grp2;
    }
    if (kind === "const_turret_shot") {
      return new THREE3.Mesh(
        new THREE3.BoxGeometry(radius * 1.35, radius * 1.35, radius * 1.35),
        new THREE3.MeshToonMaterial({ color: 16436245, emissive: 16347926, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
    }
    if (kind === "car" && this.propTemplates.car) {
      const grp2 = new THREE3.Group();
      const inst = this.propTemplates.car.clone(true);
      inst.position.y = -0.3;
      const warn = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 1.15, radius * 1.38, 24),
        new THREE3.MeshBasicMaterial({ color: 15680580, transparent: true, opacity: 0.85, side: THREE3.DoubleSide })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = -0.82;
      grp2.add(inst, warn);
      return grp2;
    }
    if (kind === "giant_train" && this.propTemplates.train_giant) {
      const grp2 = new THREE3.Group();
      const inst = this.propTemplates.train_giant.clone(true);
      inst.position.y = -0.8;
      const warn = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 1.05, radius * 1.28, 28),
        new THREE3.MeshBasicMaterial({ color: 15680580, transparent: true, opacity: 0.9, side: THREE3.DoubleSide })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = -0.95;
      grp2.add(inst, warn);
      return grp2;
    }
    if (kind === "water_wave") {
      const grp2 = new THREE3.Group();
      const wave = new THREE3.Mesh(
        new THREE3.PlaneGeometry(radius * 2.4, radius * 1.35),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxSlash,
          color: 3718648,
          transparent: true,
          opacity: 0.94,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      wave.rotation.x = -Math.PI / 2;
      grp2.add(wave);
      return grp2;
    }
    if ((kind === "train_mini" || kind === "train_express") && this.weaponTemplates.railway) {
      const inst = this.weaponTemplates.railway.clone(true);
      inst.scale.setScalar(kind === "train_express" ? 2.4 : 1.35);
      const rel = inst.getObjectByName("ReleaseGroup");
      if (rel) rel.visible = true;
      return inst;
    }
    if (kind === "ink") {
      const grp2 = new THREE3.Group();
      const drop = new THREE3.Mesh(
        new THREE3.IcosahedronGeometry(radius, 1),
        new THREE3.MeshToonMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.55,
          gradientMap: this.tex.toonGradient
        })
      );
      const splash = new THREE3.Sprite(
        new THREE3.SpriteMaterial({
          map: this.tex.vfxInkSplash,
          color,
          transparent: true,
          opacity: 0.85,
          blending: THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      splash.scale.setScalar(radius * 3);
      grp2.add(drop, splash);
      return grp2;
    }
    if (kind === "unknown_beam") {
      const grp2 = new THREE3.Group();
      const core2 = new THREE3.Mesh(
        new THREE3.CylinderGeometry(radius * 0.45, radius * 0.45, radius * 4.4, 8),
        new THREE3.MeshBasicMaterial({ color: 1836556 })
      );
      core2.rotation.x = Math.PI / 2;
      const aura = new THREE3.Mesh(
        new THREE3.CylinderGeometry(radius * 0.88, radius * 0.88, radius * 4.8, 8),
        new THREE3.MeshBasicMaterial({ color: 14427686, transparent: true, opacity: 0.72, blending: THREE3.AdditiveBlending })
      );
      aura.rotation.x = Math.PI / 2;
      const wire = new THREE3.Mesh(
        new THREE3.OctahedronGeometry(radius * 1.1, 0),
        new THREE3.MeshBasicMaterial({ color: 16719682, wireframe: true })
      );
      grp2.add(core2, aura, wire);
      return grp2;
    }
    if (kind === "null_shot") {
      const grp2 = new THREE3.Group();
      const bolt = new THREE3.Mesh(
        new THREE3.ConeGeometry(radius * 0.75, radius * 3.4, 6),
        new THREE3.MeshBasicMaterial({ color: 16777215 })
      );
      bolt.rotation.x = Math.PI / 2;
      grp2.add(bolt);
      if (cracked) {
        const crack = new THREE3.Mesh(
          new THREE3.ConeGeometry(radius * 0.88, radius * 3.6, 6),
          new THREE3.MeshBasicMaterial({ color: 988970, wireframe: true })
        );
        crack.rotation.x = Math.PI / 2;
        grp2.add(crack);
      }
      return grp2;
    }
    if (kind === "prism_beam") {
      const grp2 = new THREE3.Group();
      const beam = new THREE3.Mesh(
        new THREE3.BoxGeometry(radius * 0.55, radius * 0.55, radius * 4.6),
        new THREE3.MeshBasicMaterial({ color: 16317180 })
      );
      const shard = new THREE3.Mesh(
        new THREE3.OctahedronGeometry(radius * 1.05, 0),
        new THREE3.MeshBasicMaterial({ color, transparent: true, opacity: 0.88 })
      );
      grp2.add(beam, shard);
      return grp2;
    }
    if (kind === "code_shot" || kind === "code_pierce" || kind === "code_mini") {
      const grp2 = new THREE3.Group();
      const isPierce = kind === "code_pierce";
      const core2 = new THREE3.Mesh(
        new THREE3.BoxGeometry(radius * (isPierce ? 0.9 : 1), radius * (isPierce ? 0.9 : 1), radius * (isPierce ? 3.8 : 1.8)),
        new THREE3.MeshBasicMaterial({ color })
      );
      const wire = new THREE3.Mesh(
        new THREE3.BoxGeometry(radius * (isPierce ? 1.25 : 1.35), radius * (isPierce ? 1.25 : 1.35), radius * (isPierce ? 4.1 : 2.1)),
        new THREE3.MeshBasicMaterial({ color: isPierce ? 10741301 : 3718648, wireframe: true })
      );
      const glyph = new THREE3.Sprite(
        new THREE3.SpriteMaterial({
          map: this.tex.vfxDigitalNoise,
          color: isPierce ? 3718648 : 10741301,
          transparent: true,
          opacity: 0.9,
          blending: THREE3.AdditiveBlending,
          depthWrite: false
        })
      );
      glyph.scale.setScalar(radius * (isPierce ? 3.4 : 2.5));
      grp2.add(core2, wire, glyph);
      return grp2;
    }
    if (kind === "cut_ground" || kind === "cut_rock") {
      const grp2 = new THREE3.Group();
      const isRock = kind === "cut_rock";
      const slab = new THREE3.Mesh(
        isRock ? new THREE3.DodecahedronGeometry(radius * 0.95, 0) : new THREE3.BoxGeometry(radius * 2.2, 0.35, radius * 1.5),
        new THREE3.MeshToonMaterial({
          map: isRock ? this.tex.concreteWall : this.tex.asphalt,
          color: isRock ? 9741240 : 6583435,
          emissive: 11032055,
          emissiveIntensity: 0.35,
          gradientMap: this.tex.toonGradient
        })
      );
      const frame = new THREE3.LineSegments(
        new THREE3.EdgesGeometry(isRock ? new THREE3.BoxGeometry(radius * 1.9, radius * 1.9, radius * 1.9) : new THREE3.BoxGeometry(radius * 2.3, 0.44, radius * 1.6)),
        new THREE3.LineBasicMaterial({ color: isRock ? 16007006 : 12616956 })
      );
      grp2.add(slab, frame);
      return grp2;
    }
    if (kind === "like_homing") {
      const grp2 = new THREE3.Group();
      const core2 = new THREE3.Mesh(
        new THREE3.OctahedronGeometry(radius * 1.15, 0),
        new THREE3.MeshBasicMaterial({ color: 16007006 })
      );
      const ring = new THREE3.Mesh(
        new THREE3.TorusGeometry(radius * 1.3, 0.06, 6, 14),
        new THREE3.MeshBasicMaterial({ color: 16622767 })
      );
      grp2.add(core2, ring);
      return grp2;
    }
    if (kind === "comment_pierce") {
      const grp2 = new THREE3.Group();
      const bubble = new THREE3.Mesh(
        new THREE3.BoxGeometry(radius * 1.4, radius * 0.85, radius * 3.2),
        new THREE3.MeshBasicMaterial({ color: 16317180 })
      );
      const border = new THREE3.LineSegments(
        new THREE3.EdgesGeometry(new THREE3.BoxGeometry(radius * 1.5, radius * 0.95, radius * 3.3)),
        new THREE3.LineBasicMaterial({ color: 11032055 })
      );
      grp2.add(bubble, border);
      return grp2;
    }
    if (kind === "cat_feint") {
      const grp2 = new THREE3.Group();
      const mat = new THREE3.MeshBasicMaterial({ color: 9684477, transparent: true, opacity: 0.85 });
      const earMat = new THREE3.MeshBasicMaterial({ color: 16708551, transparent: true, opacity: 0.92 });
      const body = new THREE3.Mesh(new THREE3.SphereGeometry(radius * 0.85, 10, 8), mat);
      body.scale.set(0.9, 0.8, 1.45);
      const earL = new THREE3.Mesh(new THREE3.ConeGeometry(radius * 0.28, radius * 0.55, 4), earMat);
      earL.position.set(-radius * 0.35, radius * 0.72, radius * 0.35);
      const earR = earL.clone();
      earR.position.x = radius * 0.35;
      const tail = new THREE3.Mesh(new THREE3.CylinderGeometry(0.06, 0.09, radius * 1.6, 6), earMat);
      tail.position.set(0, radius * 0.35, -radius * 1.15);
      tail.rotation.x = -0.7;
      grp2.add(body, earL, earR, tail);
      return grp2;
    }
    if (kind === "cat_claw_wave") {
      const grp2 = new THREE3.Group();
      const cMat = new THREE3.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
      for (const ox of [-0.36, 0, 0.36]) {
        const claw = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.08, radius * 2.2), cMat);
        claw.position.set(ox, 0, 0);
        grp2.add(claw);
      }
      return grp2;
    }
    const grp = new THREE3.Group();
    const core = new THREE3.Mesh(
      new THREE3.OctahedronGeometry(radius * 1.1, 0),
      new THREE3.MeshBasicMaterial({ color })
    );
    const halo = new THREE3.Sprite(
      new THREE3.SpriteMaterial({
        map: this.tex.vfxDigitalNoise,
        color: 10741301,
        transparent: true,
        opacity: 0.85,
        blending: THREE3.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.scale.setScalar(radius * 2.8);
    grp.add(core, halo);
    return grp;
  }
  createZoneMesh(z) {
    const { kind, radius, color } = z;
    const grp = new THREE3.Group();
    if (kind === "anim_world") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 32),
        new THREE3.MeshBasicMaterial({ color: 16710888, transparent: true, opacity: 0.16, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.9, radius, 32),
        new THREE3.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.85, side: THREE3.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      grp.add(floor, ring);
      return grp;
    }
    if (kind === "anim_sfx_word") {
      const burst = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.4, radius, 12),
        new THREE3.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.92, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      burst.rotation.x = -Math.PI / 2;
      burst.position.y = 0.25;
      grp.add(burst);
      return grp;
    }
    if (kind === "music_climax_ring") {
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.82, radius, 36),
        new THREE3.MeshBasicMaterial({ color: 2282478, transparent: true, opacity: 0.85, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(ring);
      return grp;
    }
    if (kind === "music_stage") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 36),
        new THREE3.MeshBasicMaterial({ color: 11032055, transparent: true, opacity: 0.22, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.9, radius, 36),
        new THREE3.MeshBasicMaterial({ color: 2282478, transparent: true, opacity: 0.88, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      grp.add(floor, ring);
      const spkMat = new THREE3.MeshToonMaterial({ color: 1973067, emissive: 2282478, emissiveIntensity: 0.4, gradientMap: this.tex.toonGradient });
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        const spk = new THREE3.Mesh(new THREE3.BoxGeometry(0.9, 1.8, 0.7), spkMat);
        spk.position.set(Math.cos(a) * (radius * 0.82), 0.9, Math.sin(a) * (radius * 0.82));
        spk.lookAt(0, 0.9, 0);
        grp.add(spk);
      }
      return grp;
    }
    if (kind === "const_shelter") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 24),
        new THREE3.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.24, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const dome = new THREE3.Mesh(
        new THREE3.SphereGeometry(radius, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
        new THREE3.MeshBasicMaterial({ color: 16347926, wireframe: true, transparent: true, opacity: 0.55, depthWrite: false })
      );
      grp.add(floor, dome);
      return grp;
    }
    if (kind === "bowler_my_lane") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 36),
        new THREE3.MeshBasicMaterial({ color: 3018770, transparent: true, opacity: 0.45, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const bumper = new THREE3.Mesh(
        new THREE3.TorusGeometry(radius, 0.18, 10, 40),
        new THREE3.MeshBasicMaterial({ color: 16347926 })
      );
      bumper.rotation.x = Math.PI / 2;
      bumper.position.y = 0.25;
      const laneBoard = new THREE3.Mesh(
        new THREE3.PlaneGeometry(3.2, radius * 1.85),
        new THREE3.MeshBasicMaterial({ color: 16096779, transparent: true, opacity: 0.28, side: THREE3.DoubleSide, depthWrite: false })
      );
      laneBoard.rotation.x = -Math.PI / 2;
      laneBoard.position.y = 0.03;
      const neonRim = new THREE3.Mesh(
        new THREE3.RingGeometry(radius - 0.25, radius, 36),
        new THREE3.MeshBasicMaterial({ color: 15680580, transparent: true, opacity: 0.85, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      neonRim.rotation.x = -Math.PI / 2;
      neonRim.position.y = 0.05;
      grp.add(floor, bumper, laneBoard, neonRim);
      return grp;
    }
    if (kind === "bowler_ult_lane") {
      const laneW = z.width ?? 2.2;
      const laneD = z.depth ?? 22;
      const lane = new THREE3.Mesh(
        new THREE3.PlaneGeometry(laneW, laneD),
        new THREE3.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.36, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      lane.rotation.x = -Math.PI / 2;
      lane.position.z = laneD * 0.42;
      const edgeL = new THREE3.Mesh(new THREE3.BoxGeometry(0.14, 0.14, laneD), new THREE3.MeshBasicMaterial({ color: 16436245 }));
      edgeL.position.set(-laneW * 0.5, 0.08, laneD * 0.42);
      const edgeR = edgeL.clone();
      edgeR.position.x = laneW * 0.5;
      grp.add(lane, edgeL, edgeR);
      return grp;
    }
    if (kind === "chronos_time_stop") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 32),
        new THREE3.MeshBasicMaterial({ color: 1332013, transparent: true, opacity: 0.34, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius - 0.22, radius, 32),
        new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.92, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      ring.name = "DomainBorder";
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        const tick = new THREE3.Mesh(new THREE3.BoxGeometry(0.12, 0.06, 0.42), new THREE3.MeshBasicMaterial({ color: 16707722 }));
        tick.position.set(Math.sin(a) * (radius - 0.45), 0.05, Math.cos(a) * (radius - 0.45));
        tick.rotation.y = a;
        grp.add(tick);
      }
      grp.add(floor, ring);
      return grp;
    }
    if (kind === "chronos_clock_break") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 40),
        new THREE3.MeshBasicMaterial({ color: 993566, transparent: true, opacity: 0.42, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const rim = new THREE3.Mesh(
        new THREE3.RingGeometry(radius - 0.3, radius, 40),
        new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.95, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.04;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        const tick = new THREE3.Mesh(new THREE3.BoxGeometry(0.18, 0.08, 0.65), new THREE3.MeshBasicMaterial({ color: 16436245 }));
        tick.position.set(Math.sin(a) * (radius - 0.65), 0.06, Math.cos(a) * (radius - 0.65));
        tick.rotation.y = a;
        grp.add(tick);
      }
      const makeHand = (name, len, width, col, yOff) => {
        const pivot = new THREE3.Group();
        pivot.name = name;
        const blade = new THREE3.Mesh(new THREE3.BoxGeometry(len, 0.14, width), new THREE3.MeshBasicMaterial({ color: col }));
        blade.position.set(len * 0.5, yOff, 0);
        pivot.add(blade);
        return pivot;
      };
      const hourHand = makeHand("ClockHourHand", 4.5, 0.55, 15381256, 0.22);
      const minuteHand = makeHand("ClockMinuteHand", 5.5, 0.36, 16707722, 0.34);
      const secondHand = makeHand("ClockSecondHand", 6, 0.18, 2278750, 0.44);
      const hub = new THREE3.Mesh(new THREE3.CylinderGeometry(0.42, 0.48, 0.52, 16), new THREE3.MeshBasicMaterial({ color: 15381256 }));
      hub.position.y = 0.28;
      grp.add(floor, rim, hourHand, minuteHand, secondHand, hub);
      return grp;
    }
    if (kind === "chronos_time_dominion") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 36),
        new THREE3.MeshBasicMaterial({ color: 1332013, transparent: true, opacity: 0.32, side: THREE3.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const outer = new THREE3.Mesh(
        new THREE3.RingGeometry(radius - 0.25, radius, 36),
        new THREE3.MeshBasicMaterial({ color: 15381256, transparent: true, opacity: 0.88, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.04;
      outer.name = "DominionGearOuter";
      const inner = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.48, radius * 0.58, 12),
        new THREE3.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.72, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.06;
      inner.name = "DominionGearInner";
      grp.add(floor, outer, inner);
      return grp;
    }
    if (kind === "chronos_midnight_bell") {
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.75, radius, 32),
        new THREE3.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.9, side: THREE3.DoubleSide, depthWrite: false, blending: THREE3.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      grp.add(ring);
      return grp;
    }
    if (kind === "cattia_purr_zone") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 32),
        new THREE3.MeshBasicMaterial({
          color: 16708551,
          transparent: true,
          opacity: 0.28,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.88, radius, 32),
        new THREE3.MeshBasicMaterial({
          color: 9684477,
          transparent: true,
          opacity: 0.78,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      const dome = new THREE3.Mesh(
        new THREE3.SphereGeometry(radius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
        new THREE3.MeshBasicMaterial({
          color: 14742270,
          transparent: true,
          opacity: 0.14,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      grp.add(floor, ring, dome);
      return grp;
    }
    if (kind === "cattia_second_cat") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 36),
        new THREE3.MeshBasicMaterial({
          color: 9684477,
          transparent: true,
          opacity: 0.26,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.PlaneGeometry(radius * 2.08, radius * 2.08),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 16708551,
          transparent: true,
          opacity: 0.82,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      const pawMat = new THREE3.MeshBasicMaterial({ color: 16708551, transparent: true, opacity: 0.45, side: THREE3.DoubleSide, depthWrite: false });
      const mainPad = new THREE3.Mesh(new THREE3.CircleGeometry(1.1, 18), pawMat);
      mainPad.rotation.x = -Math.PI / 2;
      mainPad.position.set(0, 0.03, 0.35);
      grp.add(mainPad);
      for (const [px, pz] of [[-1.1, -0.75], [-0.4, -1.25], [0.4, -1.25], [1.1, -0.75]]) {
        const toe = new THREE3.Mesh(new THREE3.CircleGeometry(0.42, 14), pawMat);
        toe.rotation.x = -Math.PI / 2;
        toe.position.set(px, 0.03, pz);
        grp.add(toe);
      }
      const creamToon = new THREE3.MeshToonMaterial({ color: 16708551, gradientMap: this.tex.toonGradient });
      const blueToon = new THREE3.MeshToonMaterial({ color: 9684477, gradientMap: this.tex.toonGradient });
      const whiteToon = new THREE3.MeshToonMaterial({ color: 16317180, gradientMap: this.tex.toonGradient });
      const goldToon = new THREE3.MeshToonMaterial({ color: 16436245, emissive: 16436245, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient });
      const cush1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.75, 0.82, 0.28, 16), creamToon);
      cush1.position.set(-2.9, 0.14, 1.8);
      const cush2 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.68, 0.74, 0.24, 16), blueToon);
      cush2.position.set(2.8, 0.12, 1.9);
      const yarn1 = new THREE3.Mesh(new THREE3.SphereGeometry(0.36, 12, 10), blueToon);
      yarn1.position.set(-2.2, 0.36, -2.5);
      const yarn2 = new THREE3.Mesh(new THREE3.SphereGeometry(0.28, 12, 10), creamToon);
      yarn2.position.set(-1.5, 0.28, -2.8);
      const bell = new THREE3.Mesh(new THREE3.SphereGeometry(0.32, 12, 10), goldToon);
      bell.position.set(2.4, 0.32, -2.6);
      const towerBase = new THREE3.Mesh(new THREE3.BoxGeometry(1.4, 0.16, 1.4), creamToon);
      towerBase.position.set(3.2, 0.08, -1.6);
      const post1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.14, 0.14, 1.65, 10), whiteToon);
      post1.position.set(3.2, 0.9, -1.6);
      const perch1 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.65, 0.65, 0.14, 14), blueToon);
      perch1.position.set(3.2, 1.72, -1.6);
      const post2 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.11, 0.11, 0.95, 10), whiteToon);
      post2.position.set(3.45, 2.2, -1.45);
      const perch2 = new THREE3.Mesh(new THREE3.CylinderGeometry(0.5, 0.5, 0.14, 14), creamToon);
      perch2.position.set(3.45, 2.7, -1.45);
      grp.add(floor, border2, cush1, cush2, yarn1, yarn2, bell, towerBase, post1, perch1, post2, perch2);
      return grp;
    }
    if (kind === "editor_cut_zone") {
      const w = z.width ?? 3.4;
      const d = z.depth ?? 5;
      const fill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(w, d),
        new THREE3.MeshBasicMaterial({
          color: 988970,
          transparent: true,
          opacity: 0.48,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      fill.rotation.x = -Math.PI / 2;
      const edges = new THREE3.LineSegments(
        new THREE3.EdgesGeometry(new THREE3.BoxGeometry(w, 0.25, d)),
        new THREE3.LineBasicMaterial({ color: z.phase > 0 ? 16007006 : 11032055 })
      );
      edges.position.y = 0.14;
      const mMat = new THREE3.MeshBasicMaterial({ color: 16007006 });
      for (const [cx, cz] of [[-w * 0.5, -d * 0.5], [w * 0.5, -d * 0.5], [-w * 0.5, d * 0.5], [w * 0.5, d * 0.5]]) {
        const mk = new THREE3.Mesh(new THREE3.BoxGeometry(0.22, 0.45, 0.22), mMat);
        mk.position.set(cx, 0.24, cz);
        grp.add(mk);
      }
      grp.add(fill, edges);
      return grp;
    }
    if (kind === "editor_studio") {
      const floor = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 36),
        new THREE3.MeshBasicMaterial({
          color: 3018853,
          transparent: true,
          opacity: 0.48,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const warmRug = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius * 0.65, 28),
        new THREE3.MeshBasicMaterial({
          color: 16096779,
          transparent: true,
          opacity: 0.18,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      warmRug.rotation.x = -Math.PI / 2;
      warmRug.position.y = 0.02;
      const border2 = new THREE3.Mesh(
        new THREE3.PlaneGeometry(radius * 2.08, radius * 2.08),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 11032055,
          transparent: true,
          opacity: 0.85,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      const deskMat = new THREE3.MeshToonMaterial({ color: 1976635, gradientMap: this.tex.toonGradient });
      const deskTop = new THREE3.Mesh(new THREE3.BoxGeometry(2.4, 0.12, 1), deskMat);
      deskTop.position.set(0, 0.95, -3.1);
      const legL = new THREE3.Mesh(new THREE3.BoxGeometry(0.12, 0.95, 0.85), deskMat);
      legL.position.set(-1.05, 0.47, -3.1);
      const legR = legL.clone();
      legR.position.x = 1.05;
      const mon1 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.95, 0.56, 0.06),
        new THREE3.MeshBasicMaterial({ color: 12616956 })
      );
      mon1.position.set(-0.52, 1.38, -3.25);
      mon1.rotation.y = 0.15;
      const mon2 = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.95, 0.56, 0.06),
        new THREE3.MeshBasicMaterial({ color: 16007006 })
      );
      mon2.position.set(0.52, 1.38, -3.25);
      mon2.rotation.y = -0.15;
      const spkMat = new THREE3.MeshToonMaterial({ color: 988970, emissive: 11032055, emissiveIntensity: 0.5, gradientMap: this.tex.toonGradient });
      const spkL = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.52, 0.3), spkMat);
      spkL.position.set(-1.45, 1.25, -3.1);
      const spkR = spkL.clone();
      spkR.position.x = 1.45;
      const chairSeat = new THREE3.Mesh(new THREE3.BoxGeometry(0.7, 0.14, 0.68), deskMat);
      chairSeat.position.set(0, 0.55, -2.05);
      const chairBack = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.68, 0.95, 0.14),
        new THREE3.MeshToonMaterial({ color: 16007006, gradientMap: this.tex.toonGradient })
      );
      chairBack.position.set(0, 1.08, -1.75);
      const stand = new THREE3.Mesh(new THREE3.CylinderGeometry(0.04, 0.06, 2.2, 8), deskMat);
      stand.position.set(2.3, 1.1, -2.2);
      const ringLight = new THREE3.Mesh(
        new THREE3.TorusGeometry(0.36, 0.055, 8, 20),
        new THREE3.MeshBasicMaterial({ color: 16707722 })
      );
      ringLight.position.set(2.3, 2.35, -2.2);
      ringLight.rotation.y = -0.5;
      grp.add(floor, warmRug, border2, deskTop, legL, legR, mon1, mon2, spkL, spkR, chairSeat, chairBack, stand, ringLight);
      return grp;
    }
    if (kind === "editor_dropped_glasses") {
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.72, radius, 24),
        new THREE3.MeshBasicMaterial({
          color: 16007006,
          transparent: true,
          opacity: 0.9,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      const gMesh = this.weaponTemplates.glasses ? this.weaponTemplates.glasses.clone(true) : this.buildProceduralWeapon("glasses");
      gMesh.name = "DroppedGlassesMesh";
      gMesh.scale.setScalar(1.35);
      gMesh.position.y = 0.55;
      grp.add(border2, gMesh);
      return grp;
    }
    if (kind === "road_line") {
      const road = new THREE3.Mesh(
        new THREE3.PlaneGeometry(3.4, radius * 2),
        new THREE3.MeshBasicMaterial({
          map: this.tex.domainStop,
          transparent: true,
          opacity: 0.78,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      road.rotation.x = -Math.PI / 2;
      grp.add(road);
      return grp;
    }
    if (kind === "paint_puddle") {
      const puddle = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 24),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxInkSplash,
          color,
          transparent: true,
          opacity: 0.78,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      puddle.rotation.x = -Math.PI / 2;
      grp.add(puddle);
      return grp;
    }
    if (kind === "dream_leak") {
      const darkDisc = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 32),
        new THREE3.MeshBasicMaterial({
          color: 1836556,
          transparent: true,
          opacity: 0.52,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      darkDisc.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.PlaneGeometry(radius * 2.1, radius * 2.1),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 14427686,
          transparent: true,
          opacity: 0.92,
          side: THREE3.DoubleSide,
          depthWrite: false,
          blending: THREE3.AdditiveBlending
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      grp.add(darkDisc, border2);
      return grp;
    }
    if (kind === "click_strike") {
      const disc2 = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 24),
        new THREE3.MeshBasicMaterial({
          color: 2282478,
          transparent: true,
          opacity: 0.34,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      disc2.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.86, radius, 28),
        new THREE3.MeshBasicMaterial({
          color: 10741301,
          transparent: true,
          opacity: 0.95,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.03;
      const cursor = new THREE3.Group();
      cursor.name = "GiantCursor";
      const tip = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.42, 1.05, 4),
        new THREE3.MeshBasicMaterial({ color: 16317180 })
      );
      tip.rotation.x = Math.PI;
      tip.position.y = 0.52;
      const outline = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.48, 1.12, 4),
        new THREE3.MeshBasicMaterial({ color: 2282478, wireframe: true })
      );
      outline.rotation.x = Math.PI;
      outline.position.y = 0.52;
      cursor.add(tip, outline);
      cursor.position.y = 2;
      grp.add(disc2, border2, cursor);
      return grp;
    }
    if (kind === "click_select") {
      const w = z.width ?? 6.8;
      const d = z.depth ?? 5.6;
      const boxFill = new THREE3.Mesh(
        new THREE3.PlaneGeometry(w, d),
        new THREE3.MeshBasicMaterial({
          color: 2282478,
          transparent: true,
          opacity: 0.28,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      boxFill.rotation.x = -Math.PI / 2;
      const edges = new THREE3.LineSegments(
        new THREE3.EdgesGeometry(new THREE3.BoxGeometry(w, 0.06, d)),
        new THREE3.LineBasicMaterial({ color: 10741301 })
      );
      edges.position.y = 0.06;
      const arrow = new THREE3.Mesh(
        new THREE3.ConeGeometry(0.55, 1.3, 4),
        new THREE3.MeshBasicMaterial({ color: 10741301 })
      );
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.24, d * 0.5 + 0.85);
      grp.add(boxFill, edges, arrow);
      return grp;
    }
    if (kind === "desktop_world") {
      const disc2 = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 32),
        new THREE3.MeshBasicMaterial({
          map: this.tex.domainGame,
          color: 2282478,
          transparent: true,
          opacity: 0.36,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      disc2.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.96, radius, 40),
        new THREE3.MeshBasicMaterial({
          color: 10741301,
          transparent: true,
          opacity: 0.85,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      grp.add(disc2, border2);
      return grp;
    }
    if (kind === "bug_space") {
      const disc2 = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 28),
        new THREE3.MeshBasicMaterial({
          map: this.tex.vfxDigitalNoise,
          color: z.chaosMode === "CHAOS" ? 16007006 : 10741301,
          transparent: true,
          opacity: 0.44,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      disc2.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.92, radius, 32),
        new THREE3.MeshBasicMaterial({
          color: z.chaosMode === "CHAOS" ? 15680580 : 3718648,
          transparent: true,
          opacity: 0.92,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      const winGrp = new THREE3.Group();
      winGrp.name = "BugWindows";
      winGrp.position.y = 1.1;
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2;
        const panel = new THREE3.Mesh(
          new THREE3.BoxGeometry(0.95, 0.58, 0.04),
          new THREE3.MeshBasicMaterial({
            color: i % 2 === 0 ? 16007006 : 10741301,
            transparent: true,
            opacity: 0.72,
            wireframe: i === 1
          })
        );
        panel.position.set(Math.cos(a) * (radius * 0.65), i % 2 * 0.35, Math.sin(a) * (radius * 0.65));
        panel.rotation.y = -a;
        winGrp.add(panel);
      }
      grp.add(disc2, border2, winGrp);
      return grp;
    }
    if (kind === "prog_fall_telegraph") {
      const disc2 = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 24),
        new THREE3.MeshBasicMaterial({
          color: 16347926,
          transparent: true,
          opacity: 0.34,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      disc2.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.85, radius, 28),
        new THREE3.MeshBasicMaterial({
          color: 15680580,
          transparent: true,
          opacity: 0.95,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      const block = new THREE3.Mesh(
        new THREE3.BoxGeometry(2.1, 2.1, 2.1),
        new THREE3.MeshToonMaterial({
          map: this.tex.domainGame,
          color: 16347926,
          emissive: 15680580,
          emissiveIntensity: 0.5,
          gradientMap: this.tex.toonGradient
        })
      );
      block.name = "FallingBlock";
      block.position.y = 12;
      grp.add(disc2, border2, block);
      return grp;
    }
    if (kind === "prog_minigame_aoe") {
      const disc2 = new THREE3.Mesh(
        new THREE3.CircleGeometry(radius, 24),
        new THREE3.MeshBasicMaterial({
          map: this.tex.domainGame,
          color: 10741301,
          transparent: true,
          opacity: 0.36,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      disc2.rotation.x = -Math.PI / 2;
      const border2 = new THREE3.Mesh(
        new THREE3.RingGeometry(radius * 0.88, radius, 28),
        new THREE3.MeshBasicMaterial({
          color: 3718648,
          transparent: true,
          opacity: 0.95,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      border2.name = "DomainBorder";
      border2.rotation.x = -Math.PI / 2;
      border2.position.y = 0.04;
      grp.add(disc2, border2);
      return grp;
    }
    let domainTex = this.tex.domainDream;
    if (kind === "game_world" || kind === "prog_game_world") domainTex = this.tex.domainGame;
    else if (kind === "paint_world") domainTex = this.tex.domainPaint;
    else if (kind === "stop_field" || kind === "intersection") domainTex = this.tex.domainStop;
    else if (kind === "rain_storm") domainTex = this.tex.domainDream;
    const disc = new THREE3.Mesh(
      new THREE3.CircleGeometry(radius, 32),
      new THREE3.MeshBasicMaterial({
        map: domainTex,
        transparent: true,
        opacity: 0.76,
        side: THREE3.DoubleSide,
        depthWrite: false
      })
    );
    disc.rotation.x = -Math.PI / 2;
    const border = new THREE3.Mesh(
      new THREE3.PlaneGeometry(radius * 2.08, radius * 2.08),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color,
        transparent: true,
        opacity: 0.92,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    border.name = "DomainBorder";
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.04;
    grp.add(disc, border);
    if (kind === "rain_storm") {
      const cloud = new THREE3.Mesh(
        new THREE3.CylinderGeometry(radius * 0.72, radius * 0.85, 0.8, 16),
        new THREE3.MeshBasicMaterial({
          map: this.tex.domainDream,
          color: 6333946,
          transparent: true,
          opacity: 0.52,
          depthWrite: false
        })
      );
      cloud.position.y = 6.2;
      grp.add(cloud);
    } else if (kind === "intersection") {
      const b1 = new THREE3.Mesh(
        new THREE3.PlaneGeometry(3.4, radius * 2),
        new THREE3.MeshBasicMaterial({
          map: this.tex.domainStop,
          transparent: true,
          opacity: 0.65,
          side: THREE3.DoubleSide,
          depthWrite: false
        })
      );
      b1.rotation.x = -Math.PI / 2;
      b1.position.y = 0.05;
      const b2 = b1.clone();
      b2.rotation.z = Math.PI / 2;
      grp.add(b1, b2);
    }
    return grp;
  }
  initParticlePool() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const mat = new THREE3.SpriteMaterial({
        map: this.tex.vfxSpark,
        color: 16777215,
        transparent: true,
        opacity: 1,
        depthWrite: false
      });
      const sprite = new THREE3.Sprite(mat);
      sprite.visible = false;
      this.scene.add(sprite);
      this.particles.push({
        sprite,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpeed: 0,
        life: 0,
        maxLife: 0.3,
        scale: 0.4,
        gravity: 18
      });
    }
  }
  getWeaponTemplate(id) {
    return this.weaponTemplates[id] ?? null;
  }
  /** Build a full 3D DREAMER model with custom outfit, primary DREAM WEAPON, and floating Clone Soul for Character Select preview */
  createCharacterPreviewGroup(charId) {
    const cDef = CHARACTERS[charId];
    const wid = cDef.weapons[0];
    const wDef = WEAPONS[wid];
    const app = cDef.appearance;
    const root = new THREE3.Group();
    const rig = {
      pelvis: null,
      torso: null,
      head: null,
      armL: null,
      armR: null,
      legL: null,
      legR: null
    };
    if (this.fighterTemplate) {
      const clone = this.fighterTemplate.clone(true);
      clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
      clone.traverse((obj) => {
        if (obj.name === "Pelvis") rig.pelvis = obj;
        else if (obj.name === "TorsoPivot") rig.torso = obj;
        else if (obj.name === "HeadPivot") rig.head = obj;
        else if (obj.name === "ArmLPivot") rig.armL = obj;
        else if (obj.name === "ArmRPivot") rig.armR = obj;
        else if (obj.name === "LegLPivot") rig.legL = obj;
        else if (obj.name === "LegRPivot") rig.legR = obj;
        if (obj.isMesh && !obj.userData.isOutline) {
          const m = obj;
          const orig = m.material;
          if (!orig) return;
          const mat = orig.clone();
          if (mat.name.includes("Coat")) {
            mat.color.setHex(app.coatColor).lerp(new THREE3.Color(16777215), 0.18);
          } else if (mat.name.includes("Accent")) {
            mat.color.setHex(app.accentColor);
            mat.emissive.setHex(app.accentColor);
            mat.emissiveIntensity = 1.05;
          } else if (mat.name.includes("Hair")) {
            mat.color.setHex(app.hairColor);
          }
          m.material = mat;
        }
      });
      root.add(clone);
      this.attachCharacterOutfit(rig, root, charId);
    } else {
      const fallback = new THREE3.Mesh(
        new THREE3.CapsuleGeometry(0.42, 0.9, 6, 10),
        new THREE3.MeshToonMaterial({ color: app.coatColor, gradientMap: this.tex.toonGradient })
      );
      fallback.position.y = 0.9;
      root.add(fallback);
    }
    const weaponPivot = new THREE3.Group();
    if (charId === "programmer") {
      if (rig.armL) rig.armL.rotation.x = -0.82;
      if (rig.armR) rig.armR.rotation.x = -0.82;
      weaponPivot.position.set(0, 1.16, 0.72);
      root.add(weaponPivot);
    } else if (rig.armR) {
      rig.armR.rotation.x = -0.35;
      weaponPivot.position.set(0.08, -0.54, 0.14);
      rig.armR.add(weaponPivot);
    } else {
      weaponPivot.position.set(0.54, 0.95, 0.28);
      root.add(weaponPivot);
    }
    const wTmpl = this.weaponTemplates[wid];
    if (wTmpl) {
      const wClone = wTmpl.clone(true);
      const rel = wClone.getObjectByName("ReleaseGroup");
      if (rel) rel.visible = false;
      wClone.scale.setScalar(wid === "phone" ? 1 : wid === "railway" ? 1.12 : wid === "laptop" ? 1.05 : 0.96);
      weaponPivot.add(wClone);
    } else {
      const proc = this.buildProceduralWeapon(wid);
      const rel = proc.getObjectByName("ReleaseGroup");
      if (rel) rel.visible = false;
      weaponPivot.add(proc);
    }
    if (charId !== "null") {
      const soulOrb = new THREE3.Group();
      soulOrb.name = "PreviewSoulOrb";
      const soulBody = new THREE3.Mesh(
        new THREE3.SphereGeometry(0.24, 12, 10),
        new THREE3.MeshBasicMaterial({
          color: charId === "unknown" ? 1836556 : charId === "programmer" ? 3718648 : wDef.colorHex,
          transparent: true,
          opacity: charId === "unknown" ? 0.9 : charId === "programmer" ? 0.68 : 0.78
        })
      );
      const soulFace = new THREE3.Sprite(
        new THREE3.SpriteMaterial({
          map: this.tex.soulFaces[charId === "unknown" ? "fierce" : "happy"],
          transparent: true,
          depthWrite: false
        })
      );
      soulFace.scale.setScalar(0.4);
      soulFace.position.set(0, 0.02, 0.22);
      const soulAcc = this.buildSoulAccessory(wid);
      soulOrb.add(soulBody, soulFace, soulAcc);
      soulOrb.position.set(-0.78, 1.75, 0.08);
      root.add(soulOrb);
    }
    const ring = new THREE3.Mesh(
      new THREE3.PlaneGeometry(1.75, 1.75),
      new THREE3.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: cDef.colorHex,
        transparent: true,
        opacity: 0.7,
        side: THREE3.DoubleSide,
        depthWrite: false,
        blending: THREE3.AdditiveBlending
      })
    );
    ring.name = "PreviewPedestal";
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    root.add(ring);
    return root;
  }
  dispose() {
    window.removeEventListener("resize", this.resizeHandler);
    this.renderer.dispose();
  }
};
var WeaponPreview3D = class {
  renderer;
  scene;
  camera;
  holder = new THREE3.Group();
  currentObj = null;
  dragging = false;
  lastX = 0;
  rotY = 0.35;
  elapsed = 0;
  constructor(canvas) {
    this.renderer = new THREE3.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE3.SRGBColorSpace;
    this.renderer.setSize(260, 170, false);
    this.scene = new THREE3.Scene();
    this.camera = new THREE3.PerspectiveCamera(36, 260 / 170, 0.1, 30);
    this.camera.position.set(0, 1.32, 3.95);
    this.camera.lookAt(0, 1.05, 0);
    this.scene.add(new THREE3.HemisphereLight(14739455, 3223169, 2.05));
    const key = new THREE3.DirectionalLight(16777215, 2.4);
    key.position.set(3, 5, 4);
    this.scene.add(key);
    const rim = new THREE3.DirectionalLight(8490232, 1.1);
    rim.position.set(-3, 3, -3);
    this.scene.add(rim);
    this.scene.add(this.holder);
    canvas.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
    });
    window.addEventListener("pointermove", (e) => {
      if (!this.dragging) return;
      this.rotY += (e.clientX - this.lastX) * 0.015;
      this.lastX = e.clientX;
    });
    window.addEventListener("pointerup", () => {
      this.dragging = false;
    });
  }
  setCharacterGroup(group) {
    if (this.currentObj) {
      this.holder.remove(this.currentObj);
      this.currentObj = null;
    }
    this.currentObj = group;
    this.holder.add(group);
  }
  setWeapon(template, colorHex) {
    if (this.currentObj) {
      this.holder.remove(this.currentObj);
      this.currentObj = null;
    }
    if (template) {
      const clone = template.clone(true);
      const rel = clone.getObjectByName("ReleaseGroup");
      if (rel) rel.visible = false;
      const box = new THREE3.Box3().setFromObject(clone);
      const size = box.getSize(new THREE3.Vector3());
      const center = box.getCenter(new THREE3.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.1);
      const scale = 1.65 / maxDim;
      clone.scale.setScalar(scale);
      clone.position.set(-center.x * scale, 1 - center.y * scale, -center.z * scale);
      this.currentObj = clone;
    } else {
      this.currentObj = new THREE3.Mesh(
        new THREE3.OctahedronGeometry(0.6, 0),
        new THREE3.MeshToonMaterial({ color: colorHex })
      );
      this.currentObj.position.y = 1;
    }
    this.holder.add(this.currentObj);
  }
  render(dt) {
    this.elapsed += dt;
    if (!this.dragging) this.rotY += dt * 0.65;
    this.holder.rotation.y = this.rotY;
    this.holder.rotation.x = 0;
    if (this.currentObj) {
      const orb = this.currentObj.getObjectByName("PreviewSoulOrb");
      if (orb) orb.position.y = 1.75 + Math.sin(this.elapsed * 3.6) * 0.1;
      const ped = this.currentObj.getObjectByName("PreviewPedestal");
      if (ped) ped.rotation.z = this.elapsed * 0.6;
    }
    this.renderer.render(this.scene, this.camera);
  }
};

// src/audio/audioManager.ts
var AudioManager = class {
  ctx = null;
  masterGain = null;
  bgmGain = null;
  sfxGain = null;
  bgmTimer = null;
  bgmStep = 0;
  bgmPlaying = false;
  intensityBoost = 0;
  releaseLayerActive = false;
  settings;
  constructor(settings) {
    this.settings = { ...settings };
  }
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }
  updateSettings(settings) {
    this.settings = { ...settings };
    this.applyVolumes();
  }
  applyVolumes() {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.muted ? 0 : 1, now, 0.02);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgmVolume * 0.35, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.5, now, 0.02);
  }
  startBGM() {
    this.unlock();
    if (this.bgmPlaying || !this.ctx) return;
    this.bgmPlaying = true;
    this.bgmStep = 0;
    const stepMs = 60 / 138 / 4 * 1e3;
    this.bgmTimer = window.setInterval(() => this.tickBGM(), stepMs);
  }
  stopBGM() {
    this.bgmPlaying = false;
    this.releaseLayerActive = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
  boostIntensity() {
    this.intensityBoost = 16;
  }
  setReleaseLayer(active) {
    this.releaseLayerActive = active;
  }
  tickBGM() {
    if (!this.ctx || !this.bgmGain || this.ctx.state !== "running" || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const step = this.bgmStep % 32;
    this.bgmStep++;
    if (this.intensityBoost > 0) this.intensityBoost--;
    if (step % 4 === 0 || step === 14 || step === 30) {
      this.synthKick(now);
    }
    if (step % 8 === 4) {
      this.synthSnare(now);
    }
    if (step % 2 === 1) {
      this.synthHat(now, step % 4 === 3 ? 0.14 : 0.07);
    }
    const bassNotes = [
      82.41,
      82.41,
      0,
      82.41,
      98,
      0,
      110,
      98,
      82.41,
      82.41,
      0,
      82.41,
      123.47,
      110,
      98,
      0,
      65.41,
      65.41,
      0,
      65.41,
      73.42,
      0,
      82.41,
      73.42,
      73.42,
      73.42,
      98,
      0,
      110,
      98,
      92.5,
      0
    ];
    const bFreq = bassNotes[step];
    if (bFreq > 0) {
      this.synthBass(now, bFreq, 0.12);
    }
    const leadScale = [329.63, 392, 493.88, 587.33, 659.25, 587.33, 493.88, 392];
    if (step % 2 === 0 || this.intensityBoost > 0 || this.releaseLayerActive) {
      const note = leadScale[(step + Math.floor(this.bgmStep / 32)) % leadScale.length];
      const boosted = this.intensityBoost > 0 || this.releaseLayerActive;
      this.synthLead(now, note * (this.intensityBoost > 0 ? 1.5 : 1), 0.08, boosted ? 0.13 : 0.08);
    }
    if (this.releaseLayerActive) {
      const shimmerScale = [659.25, 783.99, 987.77, 1174.66, 1318.51, 987.77, 783.99, 659.25];
      if (step % 2 === 1) {
        const sNote = shimmerScale[(step + Math.floor(this.bgmStep / 16)) % shimmerScale.length];
        this.synthReleasePad(now, sNote, 0.11, 0.09);
      }
      if (step % 8 === 0) {
        this.synthReleasePad(now, bFreq > 0 ? bFreq * 3 : 246.94, 0.28, 0.12);
      }
    }
  }
  synthKick(t) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + 0.12);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }
  synthSnare(t) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + 0.1);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }
  synthHat(t, vol) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(6400 + Math.random() * 1400, t);
    g.gain.setValueAtTime(vol * 0.25, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + 0.035);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.04);
  }
  synthBass(t, freq, dur) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(520, t);
    filt.frequency.exponentialRampToValueAtTime(160, t + dur);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + dur);
    osc.connect(filt).connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  synthLead(t, freq, dur, vol) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + dur);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  synthReleasePad(t, freq, dur, vol) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + dur);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  // ---- Combat SFX ----
  playClick() {
    this.tone(720, 980, 0.06, "sine", 0.16);
  }
  playSwitch() {
    this.tone(420, 840, 0.1, "triangle", 0.2);
  }
  playDash() {
    this.tone(360, 120, 0.14, "sawtooth", 0.16);
  }
  playHit(isHeavy) {
    if (isHeavy) {
      this.tone(180, 48, 0.18, "sawtooth", 0.34);
      this.tone(520, 140, 0.1, "square", 0.2);
    } else {
      this.tone(260, 90, 0.09, "triangle", 0.22);
    }
  }
  playReflect() {
    this.tone(880, 1760, 0.16, "sine", 0.28);
    this.tone(1320, 1980, 0.12, "triangle", 0.18);
  }
  playParrySuccess() {
    this.tone(1046, 2093, 0.18, "sine", 0.34);
    this.tone(1568, 2637, 0.14, "triangle", 0.24);
    this.tone(523, 784, 0.1, "square", 0.14);
  }
  playParryFail() {
    this.tone(480, 140, 0.22, "sawtooth", 0.22);
    this.tone(310, 95, 0.18, "triangle", 0.18);
  }
  playReleaseActivate() {
    this.boostIntensity();
    this.tone(330, 990, 0.28, "sawtooth", 0.26);
    this.tone(495, 1320, 0.32, "triangle", 0.24);
    this.tone(660, 1760, 0.26, "sine", 0.2);
  }
  playReleaseEnd() {
    this.tone(880, 330, 0.24, "sine", 0.2);
    this.tone(660, 220, 0.22, "triangle", 0.16);
  }
  playSkill(weaponId) {
    switch (weaponId) {
      case "phone":
        this.tone(520, 1180, 0.18, "square", 0.22);
        break;
      case "umbrella":
        this.tone(440, 880, 0.2, "sine", 0.24);
        break;
      case "stopsign":
        this.tone(220, 110, 0.22, "sawtooth", 0.3);
        break;
      case "paintbrush":
        this.tone(380, 760, 0.18, "triangle", 0.24);
        break;
      case "railway":
        this.tone(587, 740, 0.24, "sawtooth", 0.22);
        break;
      case "enigma":
        this.tone(480, 960, 0.16, "triangle", 0.22);
        this.tone(720, 360, 0.14, "sine", 0.18);
        break;
      case "eraser":
        this.tone(320, 140, 0.2, "sine", 0.24);
        this.tone(640, 220, 0.16, "triangle", 0.16);
        break;
      case "handmirror":
        this.tone(780, 1560, 0.16, "sine", 0.22);
        this.tone(1170, 1980, 0.12, "triangle", 0.16);
        break;
      case "mouse":
        this.tone(920, 1480, 0.08, "square", 0.2);
        this.tone(1240, 1860, 0.08, "square", 0.18);
        break;
      case "laptop":
        this.tone(660, 1320, 0.09, "square", 0.2);
        this.tone(990, 520, 0.12, "sawtooth", 0.16);
        break;
      case "glasses":
        this.tone(740, 1480, 0.08, "sawtooth", 0.2);
        this.tone(1120, 440, 0.11, "triangle", 0.18);
        break;
      case "catheadband":
        this.playCatMeow(1.1);
        break;
      case "flipbook":
        this.playAnimFlip();
        break;
      case "headphones":
        this.playBassBoost();
        break;
      case "blocks":
        this.playBlockPlace();
        break;
      case "bowling":
        this.playBowlingRoll();
        break;
      case "pocketwatch":
        this.playClockTick(0);
        break;
    }
  }
  playBowlingRoll() {
    this.tone(125, 72, 0.24, "triangle", 0.24);
    this.tone(190, 95, 0.16, "sine", 0.16);
  }
  playPinCrash(count = 1) {
    const mult = Math.min(1.6, 1 + count * 0.08);
    this.tone(520 * mult, 220, 0.12, "triangle", 0.24);
    this.tone(860 * mult, 340, 0.09, "square", 0.16);
    this.tone(1240, 520, 0.07, "sine", 0.14);
  }
  playStrikeFanfare(isTurkey = false) {
    this.boostIntensity();
    this.tone(523.25, 659.25, 0.14, "triangle", 0.26);
    this.tone(659.25, 783.99, 0.18, "triangle", 0.24);
    this.tone(783.99, isTurkey ? 1567.98 : 1046.5, 0.28, "sine", 0.28);
  }
  playClockTick(handStep = 0) {
    const base = handStep === 0 ? 320 : handStep === 1 ? 560 : 940;
    this.tone(base, base * 1.45, 0.055, "square", 0.16);
    this.tone(base * 2, base * 0.8, 0.05, "triangle", 0.12);
  }
  playTimeStop() {
    this.tone(640, 72, 0.34, "sawtooth", 0.3);
    this.tone(320, 48, 0.38, "sine", 0.28);
  }
  playRewind() {
    this.tone(240, 960, 0.18, "triangle", 0.24);
    this.tone(360, 1440, 0.22, "sine", 0.2);
  }
  playMidnightBell() {
    this.boostIntensity();
    this.tone(440, 438, 0.45, "sine", 0.32);
    this.tone(880, 876, 0.38, "triangle", 0.22);
    this.tone(1320, 1310, 0.26, "sine", 0.16);
  }
  playAnimFlip() {
    this.tone(480, 1180, 0.08, "triangle", 0.22);
    this.tone(760, 1460, 0.09, "square", 0.14);
  }
  playAnimWord() {
    this.tone(240, 620, 0.09, "sawtooth", 0.22);
    this.tone(520, 180, 0.11, "square", 0.16);
  }
  playMusicNote(rating) {
    if (rating === "PERFECT") {
      this.tone(587.33, 1174.66, 0.12, "triangle", 0.26);
      this.tone(880, 1760, 0.14, "sine", 0.22);
    } else if (rating === "GOOD") {
      this.tone(523.25, 783.99, 0.11, "triangle", 0.22);
    } else {
      this.tone(392, 493.88, 0.09, "sine", 0.17);
    }
  }
  playBassBoost() {
    this.tone(130, 42, 0.26, "sawtooth", 0.34);
    this.tone(260, 75, 0.2, "triangle", 0.24);
  }
  playBpmSwitch(bpm) {
    const f = bpm === 180 ? 880 : bpm === 90 ? 330 : 550;
    this.tone(f * 0.75, f, 0.12, "square", 0.2);
    this.tone(f, f * 1.25, 0.12, "triangle", 0.16);
  }
  playBlockPlace() {
    this.tone(340, 520, 0.07, "square", 0.22);
    this.tone(520, 680, 0.06, "triangle", 0.18);
  }
  playBlockBuild() {
    this.tone(260, 520, 0.12, "square", 0.24);
    this.tone(520, 780, 0.14, "triangle", 0.22);
    this.tone(780, 1040, 0.16, "sine", 0.2);
  }
  playCatMeow(pitch = 1) {
    const p = Math.max(0.65, Math.min(1.6, pitch));
    this.tone(620 * p, 980 * p, 0.11, "sine", 0.22);
    this.tone(940 * p, 540 * p, 0.16, "triangle", 0.18);
  }
  playCatPurr() {
    this.tone(92, 78, 0.28, "sine", 0.22);
    this.tone(138, 118, 0.24, "triangle", 0.15);
    this.tone(520, 680, 0.14, "sine", 0.12);
  }
  playCatScratch(step = 0) {
    const base = 420 + step * 110;
    this.tone(base, base * 1.9, 0.065, "sawtooth", 0.16);
    this.tone(base * 1.4, base * 0.55, 0.07, "triangle", 0.14);
  }
  playPitchSlash(pitchMult) {
    const mult = Math.max(0.8, Math.min(2.2, pitchMult));
    this.tone(360 * mult, 780 * mult, 0.075 / Math.sqrt(mult), "sawtooth", 0.18);
    this.tone(540 * mult, 220 * mult, 0.06 / Math.sqrt(mult), "triangle", 0.14);
  }
  playUploadSfx() {
    this.boostIntensity();
    this.tone(523.25, 1046.5, 0.14, "triangle", 0.22);
    this.tone(783.99, 1567.98, 0.22, "sine", 0.22);
  }
  playGameStart() {
    this.boostIntensity();
    this.tone(523.25, 523.25, 0.09, "square", 0.22);
    this.tone(659.25, 783.99, 0.16, "square", 0.22);
    this.tone(1046.5, 1318.5, 0.26, "triangle", 0.24);
  }
  playGameOver() {
    this.tone(440, 220, 0.22, "square", 0.2);
    this.tone(330, 146.8, 0.34, "sawtooth", 0.18);
  }
  playUpdateToast() {
    this.tone(587.33, 880, 0.11, "sine", 0.2);
    this.tone(880, 1174.66, 0.16, "triangle", 0.18);
  }
  playUlt() {
    this.boostIntensity();
    this.tone(220, 880, 0.45, "sawtooth", 0.34);
    this.tone(440, 1320, 0.38, "square", 0.22);
  }
  playKO() {
    this.tone(320, 62, 0.36, "sawtooth", 0.36);
    this.tone(640, 960, 0.22, "triangle", 0.2);
  }
  playPickup() {
    this.tone(587, 1174, 0.16, "sine", 0.24);
  }
  playResonanceStart() {
    this.tone(440, 880, 0.18, "square", 0.22);
    this.tone(554, 1108, 0.26, "sawtooth", 0.18);
    this.tone(659, 1318, 0.34, "triangle", 0.24);
  }
  playResonanceEdit() {
    this.tone(740, 1280, 0.1, "triangle", 0.16);
  }
  tone(startHz, endHz, dur, type, vol) {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== "running" || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(1e-3, now + dur);
    osc.connect(g).connect(this.sfxGain);
    osc.start(tOrNow(now));
    osc.stop(now + dur + 0.02);
  }
};
function tOrNow(now) {
  return now;
}

// src/ui/portraits.ts
function renderCharacterPortraitSVG(charId, compact = false) {
  const sizeClass = compact ? "portrait-svg portrait-svg-compact" : "portrait-svg portrait-svg-full";
  switch (charId) {
    case "rei":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="REI portrait">
          <defs>
            <linearGradient id="bg-rei" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b152a"/>
              <stop offset="100%" stop-color="#172b52"/>
            </linearGradient>
            <linearGradient id="glow-rei" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-rei)"/>
          <path d="M0 150 L180 110 L180 200 L0 200 Z" fill="url(#glow-rei)"/>
          <!-- Cyber grid lines -->
          <g stroke="#38bdf8" stroke-opacity="0.16" stroke-width="1">
            <line x1="0" y1="40" x2="180" y2="40"/>
            <line x1="0" y1="80" x2="180" y2="80"/>
            <line x1="45" y1="0" x2="45" y2="200"/>
            <line x1="135" y1="0" x2="135" y2="200"/>
          </g>
          <!-- Hoodie shoulders & collar -->
          <path d="M24 200 C30 148, 52 132, 90 132 C128 132, 150 148, 156 200 Z" fill="#162038" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M56 138 L90 166 L124 138 L114 126 L66 126 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <path d="M74 160 L90 198 L106 160" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="22" rx="8" fill="#f5d5c0"/>
          <ellipse cx="90" cy="84" rx="33" ry="38" fill="#fbe2cf" stroke="#0f172a" stroke-width="2"/>
          <!-- Sharp dark hair -->
          <path d="M54 84 C52 44, 72 34, 92 34 C114 34, 130 48, 127 84 C121 68, 110 62, 98 62 L92 76 L84 62 C70 64, 62 72, 54 84 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Cyber headset & glowing cyan visor -->
          <path d="M54 78 C54 44, 126 44, 126 78" fill="none" stroke="#38bdf8" stroke-width="4"/>
          <rect x="49" y="72" width="11" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <rect x="120" y="72" width="11" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <!-- Cool eyes -->
          <path d="M68 85 L82 83 L80 90 L70 90 Z" fill="#0f172a"/>
          <circle cx="76" cy="86" r="2.2" fill="#38bdf8"/>
          <path d="M112 85 L98 83 L100 90 L110 90 Z" fill="#0f172a"/>
          <circle cx="104" cy="86" r="2.2" fill="#38bdf8"/>
          <!-- Subtle smirk -->
          <path d="M84 104 Q91 107 97 103" fill="none" stroke="#7c5a4a" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Pico -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#38bdf8" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
            <rect x="-15" y="-14" width="6" height="6" fill="#a3e635"/>
            <rect x="10" y="-12" width="5" height="5" fill="#7dd3fc"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "shigure":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SHIGURE portrait">
          <defs>
            <linearGradient id="bg-shigure" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0d1b34"/>
              <stop offset="100%" stop-color="#1e3a5f"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-shigure)"/>
          <!-- Diagonal rain streaks -->
          <g stroke="#93c5fd" stroke-opacity="0.25" stroke-width="1.5">
            <line x1="28" y1="12" x2="14" y2="62"/>
            <line x1="72" y1="6" x2="58" y2="54"/>
            <line x1="152" y1="18" x2="138" y2="68"/>
            <line x1="168" y1="78" x2="154" y2="128"/>
          </g>
          <!-- Long raincoat & high collar capelet -->
          <path d="M22 200 C30 144, 54 128, 90 128 C126 128, 150 144, 158 200 Z" fill="#1c3152" stroke="#60a5fa" stroke-width="2.5"/>
          <path d="M44 138 L90 162 L136 138 L124 122 L56 122 Z" fill="#274066" stroke="#93c5fd" stroke-width="2"/>
          <line x1="90" y1="162" x2="90" y2="200" stroke="#60a5fa" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="84" rx="32" ry="37" fill="#fce4d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Silver-blue calm bob hair -->
          <path d="M52 108 C48 52, 66 34, 90 34 C114 34, 132 52, 128 108 L120 96 C120 68, 110 60, 96 62 L88 74 L80 60 C68 62, 60 72, 60 96 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
          <!-- Raindrop hairpin -->
          <path d="M114 60 C118 66, 118 72, 114 72 C110 72, 110 66, 114 60 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>
          <!-- Calm gentle eyes -->
          <path d="M68 86 Q75 81 82 86" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="75" cy="88" r="2.6" fill="#2563eb"/>
          <path d="M98 86 Q105 81 112 86" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="105" cy="88" r="2.6" fill="#2563eb"/>
          <path d="M86 104 Q90 106 94 104" fill="none" stroke="#8c6858" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Ame -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#60a5fa" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#60a5fa" stroke="#e0f2fe" stroke-width="1.5"/>
            <path d="M-14 -8 C-11 -3, -11 1, -14 1 C-17 1, -17 -3, -14 -8 Z" fill="#bae6fd"/>
            <path d="M-4 -1 Q-2 -3 0 -1 M2 -1 Q4 -3 6 -1" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "signal":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SIGNAL portrait">
          <defs>
            <linearGradient id="bg-signal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#220d17"/>
              <stop offset="100%" stop-color="#451629"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-signal)"/>
          <!-- Caution hazard stripes -->
          <g fill="#facc15" fill-opacity="0.14">
            <polygon points="0,165 30,165 10,200 -20,200"/>
            <polygon points="50,165 80,165 60,200 30,200"/>
            <polygon points="100,165 130,165 110,200 80,200"/>
            <polygon points="150,165 180,165 160,200 130,200"/>
          </g>
          <!-- Broad shoulders & Traffic safety vest -->
          <path d="M16 200 C24 142, 48 128, 90 128 C132 128, 156 142, 164 200 Z" fill="#3b1724" stroke="#f43f5e" stroke-width="2.5"/>
          <!-- Reflective neon yellow X straps -->
          <path d="M52 134 L126 198 M128 134 L54 198" stroke="#facc15" stroke-width="8" stroke-opacity="0.9"/>
          <rect x="26" y="138" width="22" height="14" rx="4" fill="#f43f5e"/>
          <rect x="132" y="138" width="22" height="14" rx="4" fill="#f43f5e"/>
          <!-- Neck & Head -->
          <rect x="77" y="114" width="26" height="20" rx="6" fill="#f0c8ae"/>
          <ellipse cx="90" cy="86" rx="33" ry="36" fill="#f8d8c2" stroke="#0f172a" stroke-width="2"/>
          <!-- Peaked traffic warden cap -->
          <path d="M50 64 C54 38, 126 38, 130 64 Z" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/>
          <path d="M46 64 Q90 54 134 64 L128 72 Q90 64 52 72 Z" fill="#0f172a" stroke="#facc15" stroke-width="1.5"/>
          <polygon points="90,46 98,58 82,58" fill="#f43f5e" stroke="#fff" stroke-width="1.2"/>
          <!-- Determined eyes -->
          <path d="M66 84 L82 86" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          <circle cx="75" cy="90" r="2.6" fill="#e11d48"/>
          <path d="M114 84 L98 86" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          <circle cx="105" cy="90" r="2.6" fill="#e11d48"/>
          <line x1="82" y1="106" x2="98" y2="106" stroke="#7c5a4a" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Tomaru -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#f43f5e" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.5"/>
            <polygon points="0,-20 8,-8 -8,-8" fill="#f43f5e" stroke="#fff" stroke-width="1.2"/>
            <line x1="-5" y1="-2" x2="-1" y2="0" stroke="#0f172a" stroke-width="1.6"/>
            <line x1="5" y1="-2" x2="1" y2="0" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M-3 5 L3 5" stroke="#0f172a" stroke-width="1.5"/>
          </g>
        </svg>
      `;
    case "iroha":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="IROHA portrait">
          <defs>
            <linearGradient id="bg-iroha" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1f1038"/>
              <stop offset="100%" stop-color="#3b1764"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-iroha)"/>
          <!-- Colorful paint splashes -->
          <circle cx="28" cy="44" r="14" fill="#f472b6" fill-opacity="0.25"/>
          <circle cx="152" cy="148" r="18" fill="#38bdf8" fill-opacity="0.24"/>
          <circle cx="32" cy="156" r="10" fill="#fbbf24" fill-opacity="0.28"/>
          <!-- Painter smock & colorful scarf -->
          <path d="M28 200 C34 148, 56 134, 90 134 C124 134, 146 148, 152 200 Z" fill="#2e154c" stroke="#c084fc" stroke-width="2.5"/>
          <path d="M52 136 Q90 156 128 136 L122 152 Q90 168 58 152 Z" fill="#f472b6" stroke="#fde047" stroke-width="2"/>
          <path d="M110 148 L126 196 L108 196 L98 156 Z" fill="#38bdf8"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="8" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="31" ry="35" fill="#fde7d7" stroke="#0f172a" stroke-width="2"/>
          <!-- Playful purple hair -->
          <path d="M54 96 C50 56, 68 42, 90 42 C112 42, 130 56, 126 96 C120 74, 108 66, 94 68 L84 78 L76 66 C66 68, 58 78, 54 96 Z" fill="#4c1d95" stroke="#1e1b4b" stroke-width="2"/>
          <!-- Tilted Artist Beret -->
          <path d="M46 60 C46 32, 118 24, 134 52 C112 48, 72 52, 46 60 Z" fill="#c084fc" stroke="#f5d0fe" stroke-width="2"/>
          <circle cx="88" cy="30" r="4.5" fill="#f472b6"/>
          <!-- Bright expressive eyes -->
          <circle cx="75" cy="88" r="4" fill="#7e22ce"/>
          <circle cx="76.5" cy="86.5" r="1.4" fill="#fff"/>
          <circle cx="105" cy="88" r="4" fill="#0ea5e9"/>
          <circle cx="106.5" cy="86.5" r="1.4" fill="#fff"/>
          <!-- Cheerful grin -->
          <path d="M82 102 Q90 110 98 102" fill="none" stroke="#8c5a4c" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Palette -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#c084fc" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.5"/>
            <circle cx="-13" cy="-8" r="3.2" fill="#f43f5e"/>
            <circle cx="13" cy="-8" r="3.2" fill="#fbbf24"/>
            <circle cx="0" cy="-15" r="3.2" fill="#38bdf8"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "rail":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="RAIL portrait">
          <defs>
            <linearGradient id="bg-rail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#17192d"/>
              <stop offset="100%" stop-color="#312416"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-rail)"/>
          <!-- Speed rail perspective lines -->
          <g stroke="#fbbf24" stroke-opacity="0.2" stroke-width="2">
            <line x1="0" y1="185" x2="180" y2="115"/>
            <line x1="0" y1="196" x2="180" y2="132"/>
          </g>
          <!-- Conductor jacket & golden epaulettes -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#1e2238" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="34" y="136" width="22" height="9" rx="3" fill="#fbbf24"/>
          <rect x="124" y="136" width="22" height="9" rx="3" fill="#fbbf24"/>
          <!-- Conductor golden scarf -->
          <path d="M60 134 Q90 154 120 134 L114 148 Q90 164 66 148 Z" fill="#d97706" stroke="#fde047" stroke-width="1.8"/>
          <circle cx="78" cy="168" r="3" fill="#fbbf24"/>
          <circle cx="102" cy="168" r="3" fill="#fbbf24"/>
          <circle cx="78" cy="184" r="3" fill="#fbbf24"/>
          <circle cx="102" cy="184" r="3" fill="#fbbf24"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f5d4be"/>
          <ellipse cx="90" cy="86" rx="31" ry="36" fill="#fbe1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Sharp dark navy hair -->
          <path d="M56 88 C54 58, 70 46, 90 46 C110 46, 126 58, 124 88 C118 72, 108 66, 96 68 L90 78 L84 68 C72 68, 62 74, 56 88 Z" fill="#1e1b4b"/>
          <!-- Conductor Peaked Cap with gold trim -->
          <path d="M48 62 C52 34, 128 34, 132 62 Z" fill="#1e2238" stroke="#fbbf24" stroke-width="2"/>
          <rect x="52" y="54" width="76" height="7" fill="#fbbf24"/>
          <path d="M46 62 Q90 54 134 62 L126 70 Q90 62 54 70 Z" fill="#0f172a"/>
          <circle cx="90" cy="47" r="5" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
          <!-- Focused amber eyes -->
          <path d="M68 85 L82 86" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="75" cy="90" r="2.6" fill="#d97706"/>
          <path d="M112 85 L98 86" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="105" cy="90" r="2.6" fill="#d97706"/>
          <path d="M84 105 Q90 107 96 104" fill="none" stroke="#7c5a4a" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Dia -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#fbbf24" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.5"/>
            <ellipse cx="0" cy="-14" rx="8" ry="3" fill="none" stroke="#fde047" stroke-width="2"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "unknown":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="UNKNOWN portrait">
          <defs>
            <linearGradient id="bg-unknown" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b1224"/>
              <stop offset="58%" stop-color="#14192e"/>
              <stop offset="100%" stop-color="#2a0912"/>
            </linearGradient>
            <linearGradient id="leak-unknown" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>
              <stop offset="55%" stop-color="#991b1b" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#dc2626" stop-opacity="0.15"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-unknown)"/>
          <path d="M0 155 Q70 115 180 135 L180 200 L0 200 Z" fill="url(#leak-unknown)"/>
          <!-- Irregular leaking crimson-black soul wisps & blue fantasy sparks -->
          <g fill="none" stroke-linecap="round">
            <path d="M36 168 Q18 130 34 96 Q42 74 28 54" stroke="#991b1b" stroke-width="4" stroke-opacity="0.65"/>
            <path d="M36 168 Q22 132 36 98" stroke="#ef4444" stroke-width="1.5" stroke-opacity="0.75"/>
            <path d="M148 176 Q164 140 144 108" stroke="#991b1b" stroke-width="3.5" stroke-opacity="0.6"/>
            <circle cx="28" cy="128" r="3" fill="#3b82f6" fill-opacity="0.75"/>
            <circle cx="48" cy="144" r="2.2" fill="#ef4444" fill-opacity="0.8"/>
          </g>
          <!-- Ordinary boy casual hoodie -->
          <path d="M24 200 C30 148, 52 132, 90 132 C128 132, 150 148, 156 200 Z" fill="#334155" stroke="#64748b" stroke-width="2.2"/>
          <!-- Hoodie collar & drawstrings -->
          <path d="M58 136 Q90 156 122 136 L114 124 Q90 136 66 124 Z" fill="#1e293b" stroke="#3b82f6" stroke-width="1.6"/>
          <line x1="78" y1="146" x2="76" y2="178" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="102" y1="146" x2="104" y2="176" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f3d5c0"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fae1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Messy dark hair -->
          <path d="M54 90 C50 48, 68 32, 92 32 C114 32, 130 48, 127 90 C121 72, 110 64, 98 66 L90 79 L82 64 C70 66, 61 74, 54 90 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Slightly tired eyes (blue glow + subtle fatigue line) -->
          <path d="M67 84 L82 85" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="75" cy="89" r="2.7" fill="#3b82f6"/>
          <path d="M70 94 Q75 96 80 94" fill="none" stroke="#94a3b8" stroke-width="1.1"/>
          <path d="M98 85 L113 84" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="105" cy="89" r="2.7" fill="#3b82f6"/>
          <path d="M100 94 Q105 96 110 94" fill="none" stroke="#94a3b8" stroke-width="1.1"/>
          <!-- Tired neutral/sighing mouth -->
          <path d="M84 105 Q90 103 96 106" fill="none" stroke="#7c5a4a" stroke-width="1.9" stroke-linecap="round"/>
          <!-- Leaking crimson-black Rogue Soul -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#7f1d1d" fill-opacity="0.45"/>
            <circle cx="0" cy="0" r="12" fill="#1c060c" stroke="#ef4444" stroke-width="2"/>
            <path d="M-9 -8 L-14 -16 L-4 -11 M9 -8 L14 -16 L4 -11" fill="#991b1b" stroke="#ef4444" stroke-width="1.2"/>
            <path d="M-6 -2 L-1 1 L-5 2 Z" fill="#ef4444"/>
            <path d="M6 -2 L1 1 L5 2 Z" fill="#ef4444"/>
            <path d="M-5 5 Q0 9 5 5" fill="none" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "null":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="NULL portrait">
          <defs>
            <linearGradient id="bg-null" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#090b10"/>
              <stop offset="100%" stop-color="#1e2430"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-null)"/>
          <!-- Pure white geometric imagination lines (NO clone soul) -->
          <g stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5" fill="none">
            <circle cx="90" cy="84" r="58"/>
            <line x1="24" y1="150" x2="156" y2="20"/>
          </g>
          <!-- Simple monochrome black & white coat -->
          <path d="M24 200 C30 144, 52 130, 90 130 C128 130, 150 144, 156 200 Z" fill="#0f172a" stroke="#f8fafc" stroke-width="2.4"/>
          <path d="M64 134 L90 176 L116 134 L108 122 L72 122 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f3e5dc"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#faf0e8" stroke="#0f172a" stroke-width="2"/>
          <!-- Clean monochrome silver-white hair -->
          <path d="M54 96 C52 50, 68 34, 90 34 C112 34, 128 50, 126 96 C120 74, 110 64, 96 64 L90 76 L82 64 C68 66, 60 76, 54 96 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>
          <!-- Cool monochrome eyes -->
          <line x1="68" y1="84" x2="82" y2="84" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="75" cy="88" r="2.7" fill="#334155"/>
          <line x1="98" y1="84" x2="112" y2="84" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="105" cy="88" r="2.7" fill="#334155"/>
          <line x1="85" y1="104" x2="95" y2="104" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Pure white manifestation spark (no soul!) -->
          <g transform="translate(144, 42)" opacity="0.85">
            <polygon points="0,-13 4,-4 13,0 4,4 0,13 -4,4 -13,0 -4,-4" fill="#ffffff" fill-opacity="0.85"/>
          </g>
        </svg>
      `;
    case "mirror":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="MIRROR portrait">
          <defs>
            <linearGradient id="bg-mirror" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b1018"/>
              <stop offset="50%" stop-color="#1e293b"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-mirror)"/>
          <!-- Symmetric glass shards & center mirror axis -->
          <line x1="90" y1="0" x2="90" y2="200" stroke="#e2e8f0" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="4 4"/>
          <g fill="#f8fafc" fill-opacity="0.24">
            <polygon points="18,26 42,46 24,66"/>
            <polygon points="162,26 138,46 156,66"/>
            <polygon points="22,138 46,162 20,178"/>
            <polygon points="158,138 134,162 160,178"/>
          </g>
          <!-- Symmetrical silver-white-black jacket -->
          <path d="M22 200 C30 144, 52 130, 90 130 C128 130, 150 144, 158 200 Z" fill="#0f172a" stroke="#e2e8f0" stroke-width="2.5"/>
          <path d="M90 130 L158 200 L90 200 Z" fill="#1e293b"/>
          <path d="M52 134 L90 174 L128 134 L116 122 L64 122 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f7dfd0"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fdebe0" stroke="#0f172a" stroke-width="2"/>
          <!-- Symmetrical silver-white hair -->
          <path d="M52 104 C48 50, 66 32, 90 32 C114 32, 132 50, 128 104 C120 76, 110 64, 96 64 L90 78 L84 64 C70 64, 60 76, 52 104 Z" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
          <!-- Confident silver-blue eyes -->
          <circle cx="75" cy="87" r="3.4" fill="#38bdf8"/>
          <circle cx="76" cy="85.8" r="1.2" fill="#fff"/>
          <circle cx="105" cy="87" r="3.4" fill="#38bdf8"/>
          <circle cx="106" cy="85.8" r="1.2" fill="#fff"/>
          <path d="M84 104 Q90 109 96 104" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Kagami (same smug expression) -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#e2e8f0" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.8"/>
            <polygon points="0,-20 6,-11 0,-5 -6,-11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
            <circle cx="-3.5" cy="-1" r="1.4" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.4" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "click":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CLICK portrait">
          <defs>
            <linearGradient id="bg-click" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#07131a"/>
              <stop offset="100%" stop-color="#0d2624"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-click)"/>
          <!-- Cyan & lime-green drag-select dashed rectangle -->
          <rect x="16" y="18" width="148" height="164" fill="none" stroke="#22d3ee" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="7 5"/>
          <rect x="24" y="26" width="44" height="28" fill="#a3e635" fill-opacity="0.14" stroke="#a3e635" stroke-opacity="0.45" stroke-width="1.2"/>
          <!-- Black jacket with cyan & lime-green electronic trim -->
          <path d="M22 200 C30 144, 52 130, 90 130 C128 130, 150 144, 158 200 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2.5"/>
          <path d="M56 134 L90 172 L124 134 L112 122 L68 122 Z" fill="#1e293b" stroke="#a3e635" stroke-width="2"/>
          <line x1="90" y1="172" x2="90" y2="200" stroke="#22d3ee" stroke-width="2.2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Spiky dark hair -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 72 L106 62 L94 74 L84 58 L70 68 Z" fill="#1e293b" stroke="#090d16" stroke-width="2"/>
          <!-- Cyan/lime electronic cursor visor band -->
          <rect x="54" y="60" width="72" height="10" rx="4" fill="#0f172a" stroke="#22d3ee" stroke-width="1.8"/>
          <polygon points="86,62 96,65 89,69" fill="#a3e635"/>
          <!-- Sharp cyan/lime eyes -->
          <circle cx="75" cy="88" r="3.6" fill="#06b6d4"/>
          <circle cx="76.5" cy="86.5" r="1.3" fill="#fff"/>
          <circle cx="105" cy="88" r="3.6" fill="#84cc16"/>
          <circle cx="106.5" cy="86.5" r="1.3" fill="#fff"/>
          <path d="M82 103 Q90 109 98 103" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Pointer (cyan & lime cursor) -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#22d3ee" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11" fill="#0f172a" stroke="#a3e635" stroke-width="2"/>
            <polygon points="-4,-22 8,-10 1,-10 4,-4 0,-3 -3,-9 -6,-6" fill="#a3e635" stroke="#ffffff" stroke-width="1.2"/>
            <circle cx="-3.5" cy="-1" r="1.4" fill="#22d3ee"/>
            <circle cx="3.5" cy="-1" r="1.4" fill="#22d3ee"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#a3e635" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "programmer":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="NORMAL PROGRAMMER portrait">
          <defs>
            <linearGradient id="bg-prog" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#070d16"/>
              <stop offset="55%" stop-color="#0f1d28"/>
              <stop offset="100%" stop-color="#13261b"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-prog)"/>
          <!-- Floating terminal code lines -->
          <g fill="#a3e635" fill-opacity="0.22" font-family="monospace" font-size="10">
            <text x="10" y="28">&gt; hello_world()</text>
            <text x="12" y="172">{ bug: true }</text>
            <text x="108" y="186">v2.0.0</text>
          </g>
          <g stroke="#38bdf8" stroke-opacity="0.2" stroke-width="1.2">
            <rect x="12" y="120" width="38" height="24" fill="none"/>
            <line x1="16" y1="128" x2="44" y2="128"/>
            <line x1="16" y1="135" x2="36" y2="135"/>
          </g>
          <!-- Black hoodie with lime-green & cyan trim -->
          <path d="M22 200 C28 146, 52 130, 90 130 C128 130, 152 146, 158 200 Z" fill="#111827" stroke="#a3e635" stroke-width="2.5"/>
          <path d="M56 134 Q90 156 124 134 L116 122 Q90 136 64 122 Z" fill="#1f2937" stroke="#38bdf8" stroke-width="2"/>
          <line x1="78" y1="146" x2="76" y2="178" stroke="#a3e635" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="102" y1="146" x2="104" y2="178" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f7d9c4"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d3" stroke="#0f172a" stroke-width="2"/>
          <!-- Messy energetic dark hair -->
          <path d="M52 92 C48 48, 66 32, 92 32 C116 32, 134 48, 128 92 L118 70 L105 60 L92 75 L80 58 L66 70 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Over-ear headphones (black with lime & cyan LED rings) -->
          <path d="M53 80 C53 38, 127 38, 127 80" fill="none" stroke="#111827" stroke-width="6"/>
          <path d="M53 80 C53 38, 127 38, 127 80" fill="none" stroke="#a3e635" stroke-width="2"/>
          <rect x="47" y="72" width="12" height="24" rx="5" fill="#111827" stroke="#38bdf8" stroke-width="2"/>
          <rect x="121" y="72" width="12" height="24" rx="5" fill="#111827" stroke="#a3e635" stroke-width="2"/>
          <!-- Cheerful carefree middle-schooler eyes & big grin -->
          <circle cx="75" cy="87" r="3.8" fill="#111827"/>
          <circle cx="76.4" cy="85.4" r="1.4" fill="#a3e635"/>
          <circle cx="105" cy="87" r="3.8" fill="#111827"/>
          <circle cx="106.4" cy="85.4" r="1.4" fill="#38bdf8"/>
          <path d="M80 102 Q90 112 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Lint (translucent cyan body, dark-rimmed glasses, debug window) -->
          <g transform="translate(143, 44)">
            <circle cx="0" cy="0" r="17" fill="#38bdf8" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11.5" fill="#38bdf8" fill-opacity="0.78" stroke="#e0f2fe" stroke-width="1.5"/>
            <!-- Strict glasses on the soul -->
            <rect x="-8.5" y="-4" width="7" height="5" rx="1" fill="#0f172a" fill-opacity="0.35" stroke="#0f172a" stroke-width="1.5"/>
            <rect x="1.5" y="-4" width="7" height="5" rx="1" fill="#0f172a" fill-opacity="0.35" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="-1.5" y1="-1.5" x2="1.5" y2="-1.5" stroke="#0f172a" stroke-width="1.4"/>
            <!-- Calm strict mouth -->
            <line x1="-3" y1="5" x2="3" y2="5" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
            <!-- Mini floating debug window -->
            <rect x="-20" y="-19" width="16" height="10" rx="1.5" fill="#0f172a" stroke="#a3e635" stroke-width="1.2"/>
            <line x1="-17" y1="-14" x2="-7" y2="-14" stroke="#38bdf8" stroke-width="1.2"/>
          </g>
        </svg>
      `;
    case "editor":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="EDITOR portrait">
          <defs>
            <linearGradient id="bg-editor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140924"/>
              <stop offset="55%" stop-color="#271042"/>
              <stop offset="100%" stop-color="#361227"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-editor)"/>
          <!-- Video editing timeline tracks & playhead in backdrop -->
          <g opacity="0.28">
            <rect x="8" y="148" width="54" height="8" rx="2" fill="#a855f7"/>
            <rect x="68" y="148" width="42" height="8" rx="2" fill="#ef4444"/>
            <rect x="116" y="148" width="56" height="8" rx="2" fill="#f8fafc"/>
            <rect x="16" y="162" width="76" height="7" rx="2" fill="#c084fc"/>
            <rect x="98" y="162" width="66" height="7" rx="2" fill="#fb7185"/>
            <line x1="90" y1="138" x2="90" y2="180" stroke="#ef4444" stroke-width="2"/>
            <polygon points="85,138 95,138 90,145" fill="#ef4444"/>
          </g>
          <!-- Red, white, and purple casual video creator jacket -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#3b1254" stroke="#a855f7" stroke-width="2.5"/>
          <path d="M54 134 L90 174 L126 134 L116 122 L64 122 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2"/>
          <path d="M26 176 L58 146 L52 200 L22 200 Z" fill="#ef4444" fill-opacity="0.88"/>
          <path d="M154 176 L122 146 L128 200 L158 200 Z" fill="#ef4444" fill-opacity="0.88"/>
          <!-- Small action camera clipped near chest/shoulder -->
          <rect x="122" y="158" width="18" height="13" rx="3" fill="#0f172a" stroke="#f8fafc" stroke-width="1.5"/>
          <circle cx="131" cy="164.5" r="3.5" fill="#a855f7" stroke="#ef4444" stroke-width="1.2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Bright casual dark hair with purple highlight -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 70 L106 60 L92 74 L80 58 L66 70 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <path d="M68 46 Q90 36 112 48" fill="none" stroke="#a855f7" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Signature Black-Rimmed Glasses with glowing editing UI reflected on lenses! -->
          <g>
            <rect x="61" y="77" width="24" height="16" rx="3" fill="#1e1b4b" fill-opacity="0.28" stroke="#0b0f1e" stroke-width="3.2"/>
            <rect x="95" y="77" width="24" height="16" rx="3" fill="#1e1b4b" fill-opacity="0.28" stroke="#0b0f1e" stroke-width="3.2"/>
            <line x1="85" y1="84" x2="95" y2="84" stroke="#0b0f1e" stroke-width="3"/>
            <line x1="65" y1="82" x2="77" y2="82" stroke="#c084fc" stroke-width="1.5"/>
            <line x1="65" y1="87" x2="73" y2="87" stroke="#ef4444" stroke-width="1.5"/>
            <line x1="99" y1="82" x2="113" y2="82" stroke="#c084fc" stroke-width="1.5"/>
            <line x1="99" y1="87" x2="109" y2="87" stroke="#f8fafc" stroke-width="1.5"/>
          </g>
          <!-- Cheerful creator grin -->
          <path d="M81 103 Q90 112 99 103" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Telop (translucent purple spirit + orbiting timeline strip) -->
          <g transform="translate(143, 44)">
            <circle cx="0" cy="0" r="17" fill="#a855f7" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11.5" fill="#a855f7" fill-opacity="0.78" stroke="#f3e8ff" stroke-width="1.5"/>
            <!-- Mini floating timeline bar above soul -->
            <rect x="-18" y="-19" width="36" height="7" rx="2" fill="#0f172a" stroke="#c084fc" stroke-width="1.2"/>
            <rect x="-15" y="-17.5" width="11" height="4" fill="#ef4444"/>
            <rect x="-2" y="-17.5" width="15" height="4" fill="#a855f7"/>
            <line x1="2" y1="-21" x2="2" y2="-10" stroke="#f8fafc" stroke-width="1.4"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <line x1="-3" y1="4.5" x2="3" y2="4.5" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "cattia":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CATTIA portrait">
          <defs>
            <linearGradient id="bg-cattia" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#172540"/>
              <stop offset="55%" stop-color="#28466e"/>
              <stop offset="100%" stop-color="#4d6f96"/>
            </linearGradient>
            <radialGradient id="glow-cattia" cx="0.5" cy="0.45" r="0.6">
              <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#93c5fd" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-cattia)"/>
          <rect width="180" height="200" fill="url(#glow-cattia)"/>
          <!-- Soft floating paw prints in background -->
          <g fill="#fef3c7" fill-opacity="0.18">
            <circle cx="28" cy="44" r="7"/>
            <circle cx="20" cy="34" r="3"/>
            <circle cx="28" cy="31" r="3"/>
            <circle cx="36" cy="34" r="3"/>
            <circle cx="152" cy="142" r="8"/>
            <circle cx="143" cy="131" r="3.2"/>
            <circle cx="152" cy="128" r="3.2"/>
            <circle cx="161" cy="131" r="3.2"/>
          </g>
          <!-- White & pale-blue cardigan outfit with cream bow -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#f8fafc" stroke="#93c5fd" stroke-width="2.5"/>
          <path d="M56 136 L90 172 L124 136 L114 124 L66 124 Z" fill="#93c5fd" stroke="#e0f2fe" stroke-width="2"/>
          <path d="M78 146 L90 156 L102 146 L96 158 L90 154 L84 158 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>
          <circle cx="90" cy="154" r="3.2" fill="#facc15"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="19" rx="7" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="31" ry="34" fill="#fee9d8" stroke="#1e293b" stroke-width="2"/>
          <!-- Soft cream-blonde bob hair with pale-blue sheen -->
          <path d="M51 110 C47 56, 64 34, 90 34 C116 34, 133 56, 129 110 L118 98 C120 70, 110 58, 96 62 L88 73 L80 60 C68 62, 60 72, 62 98 Z" fill="#fef3c7" stroke="#64748b" stroke-width="2"/>
          <!-- DREAM WEAPON: Cat-Ear Headband (white arch, cream ears, pale-blue inner ears, golden bell) -->
          <path d="M56 64 C60 36, 120 36, 124 64" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
          <polygon points="56,56 50,24 76,42" fill="#fef3c7" stroke="#93c5fd" stroke-width="2"/>
          <polygon points="58,50 55,32 71,43" fill="#93c5fd"/>
          <polygon points="124,56 130,24 104,42" fill="#fef3c7" stroke="#93c5fd" stroke-width="2"/>
          <polygon points="122,50 125,32 109,43" fill="#93c5fd"/>
          <circle cx="118" cy="48" r="4.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/>
          <!-- Warm gentle cat-like bright eyes -->
          <ellipse cx="75" cy="87" rx="5.2" ry="6" fill="#1e3a8a"/>
          <circle cx="76.5" cy="85" r="2.2" fill="#bae6fd"/>
          <circle cx="73.5" cy="89" r="1.2" fill="#ffffff"/>
          <ellipse cx="105" cy="87" rx="5.2" ry="6" fill="#1e3a8a"/>
          <circle cx="106.5" cy="85" r="2.2" fill="#bae6fd"/>
          <circle cx="103.5" cy="89" r="1.2" fill="#ffffff"/>
          <!-- Cute cat-smile (:3) -->
          <path d="M83 102 Q86.5 106 90 102 Q93.5 106 97 102" fill="none" stroke="#8c6858" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Cat Clone Soul: Luna (translucent glowing pale-blue & white kitten!) -->
          <g transform="translate(145, 48)">
            <circle cx="0" cy="2" r="18" fill="#93c5fd" fill-opacity="0.32"/>
            <!-- Kitten tail -->
            <path d="M10 8 Q20 2 17 -8" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
            <!-- Kitten ears -->
            <polygon points="-10,-6 -12,-18 -2,-11" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.3"/>
            <polygon points="10,-6 12,-18 2,-11" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.3"/>
            <!-- Kitten head/body -->
            <ellipse cx="0" cy="1" rx="12.5" ry="10.5" fill="#bae6fd" fill-opacity="0.88" stroke="#ffffff" stroke-width="1.6"/>
            <circle cx="-4" cy="-1" r="1.7" fill="#1e3a8a"/>
            <circle cx="4" cy="-1" r="1.7" fill="#1e3a8a"/>
            <path d="M-3 3 Q0 5.5 3 3" fill="none" stroke="#1e3a8a" stroke-width="1.3" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "animation":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="ANIMATION portrait">
          <defs>
            <linearGradient id="bg-anim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#18181b"/>
              <stop offset="60%" stop-color="#27272a"/>
              <stop offset="100%" stop-color="#422006"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-anim)"/>
          <!-- Manga speed lines & cel frame corners -->
          <g stroke="#facc15" stroke-opacity="0.25" stroke-width="1.5">
            <line x1="0" y1="0" x2="54" y2="56"/>
            <line x1="180" y1="0" x2="126" y2="56"/>
            <line x1="0" y1="185" x2="48" y2="140"/>
            <line x1="180" y1="185" x2="132" y2="140"/>
            <rect x="10" y="10" width="160" height="180" fill="none" stroke-dasharray="10 6"/>
          </g>
          <!-- Yellow & Black casual hoodie jacket + pocket pencil & flipbook -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#18181b" stroke="#facc15" stroke-width="2.6"/>
          <path d="M54 134 L90 174 L126 134 L116 122 L64 122 Z" fill="#facc15" stroke="#09090b" stroke-width="2"/>
          <!-- Pocket flipbook & pencil -->
          <rect x="116" y="160" width="22" height="24" rx="2" fill="#fefce8" stroke="#18181b" stroke-width="1.6"/>
          <line x1="138" y1="150" x2="146" y2="180" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d4" stroke="#09090b" stroke-width="2.2"/>
          <!-- Energetic spiky black hair with yellow streak -->
          <path d="M50 92 C46 46, 66 30, 92 30 C116 30, 134 46, 130 92 L118 68 L104 58 L92 74 L80 56 L64 68 Z" fill="#18181b" stroke="#09090b" stroke-width="2"/>
          <path d="M68 42 Q88 34 106 46" fill="none" stroke="#facc15" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Bright expressive eyes & wide grin -->
          <circle cx="75" cy="87" r="4" fill="#18181b"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#facc15"/>
          <circle cx="105" cy="87" r="4" fill="#18181b"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#facc15"/>
          <path d="M80 102 Q90 113 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Koma (cel-frame animator spirit) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="17" fill="#facc15" fill-opacity="0.32"/>
            <rect x="-15" y="-17" width="30" height="22" rx="2" fill="#fefce8" stroke="#18181b" stroke-width="1.5" transform="rotate(-8)"/>
            <circle cx="0" cy="1" r="11" fill="#facc15" stroke="#18181b" stroke-width="1.6"/>
            <circle cx="-3.5" cy="0" r="1.5" fill="#18181b"/>
            <circle cx="3.5" cy="0" r="1.5" fill="#18181b"/>
            <path d="M-3 4.5 Q0 7 3 4.5" fill="none" stroke="#18181b" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "musician":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="MUSICIAN portrait">
          <defs>
            <linearGradient id="bg-music" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f0a1e"/>
              <stop offset="55%" stop-color="#241247"/>
              <stop offset="100%" stop-color="#0b2a3c"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-music)"/>
          <!-- Equalizer bars & sound wave -->
          <g fill="#22d3ee" fill-opacity="0.22">
            <rect x="14" y="150" width="8" height="36" rx="2"/>
            <rect x="26" y="136" width="8" height="50" rx="2"/>
            <rect x="38" y="158" width="8" height="28" rx="2"/>
            <rect x="134" y="146" width="8" height="40" rx="2"/>
            <rect x="146" y="132" width="8" height="54" rx="2"/>
            <rect x="158" y="154" width="8" height="32" rx="2"/>
          </g>
          <!-- Purple, Cyan & Black street jacket -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#1e1b4b" stroke="#a855f7" stroke-width="2.5"/>
          <path d="M56 136 L90 172 L124 136 L114 124 L66 124 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/>
          <path d="M72 158 L90 196 L108 158" fill="none" stroke="#a855f7" stroke-width="2.4"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="19" rx="7" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="30" ry="34" fill="#fee9d8" stroke="#0f172a" stroke-width="2"/>
          <!-- Stylish purple-indigo bob hair with cyan tips -->
          <path d="M50 112 C46 56, 64 34, 90 34 C116 34, 134 56, 130 112 L118 98 C120 70, 110 60, 96 62 L88 74 L80 60 C68 62, 60 72, 62 98 Z" fill="#312e81" stroke="#0f172a" stroke-width="2"/>
          <!-- DREAM WEAPON: Large Studio Headphones -->
          <path d="M50 82 C50 32, 130 32, 130 82" fill="none" stroke="#0f172a" stroke-width="7"/>
          <path d="M50 82 C50 32, 130 32, 130 82" fill="none" stroke="#22d3ee" stroke-width="2.2"/>
          <rect x="42" y="72" width="15" height="28" rx="6" fill="#a855f7" stroke="#22d3ee" stroke-width="2"/>
          <rect x="123" y="72" width="15" height="28" rx="6" fill="#a855f7" stroke="#22d3ee" stroke-width="2"/>
          <!-- Lively cyan-purple eyes -->
          <circle cx="75" cy="88" r="4.2" fill="#7e22ce"/>
          <circle cx="76.5" cy="86.3" r="1.6" fill="#22d3ee"/>
          <circle cx="105" cy="88" r="4.2" fill="#7e22ce"/>
          <circle cx="106.5" cy="86.3" r="1.6" fill="#22d3ee"/>
          <path d="M83 103 Q90 110 97 103" fill="none" stroke="#8c6858" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Beat (musical composer spirit + eighth note) -->
          <g transform="translate(145, 44)">
            <circle cx="0" cy="0" r="17" fill="#22d3ee" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11" fill="#a855f7" stroke="#22d3ee" stroke-width="1.8"/>
            <text x="-15" y="-12" fill="#22d3ee" font-size="14" font-weight="bold">\u266A</text>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#fff"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#fff"/>
            <path d="M-3 4 Q0 6.5 3 4" fill="none" stroke="#22d3ee" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "construction":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CONSTRUCTION portrait">
          <defs>
            <linearGradient id="bg-const" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1c1108"/>
              <stop offset="55%" stop-color="#3b1d09"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-const)"/>
          <!-- Blueprint grid & stacked toy blocks in backdrop -->
          <g stroke="#facc15" stroke-opacity="0.2" stroke-width="1">
            <line x1="0" y1="45" x2="180" y2="45"/>
            <line x1="0" y1="90" x2="180" y2="90"/>
            <line x1="45" y1="0" x2="45" y2="200"/>
            <line x1="135" y1="0" x2="135" y2="200"/>
          </g>
          <!-- Orange & Yellow workwear overalls -->
          <path d="M18 200 C24 142, 48 128, 90 128 C132 128, 156 142, 162 200 Z" fill="#ea580c" stroke="#facc15" stroke-width="2.5"/>
          <rect x="60" y="138" width="14" height="62" fill="#facc15"/>
          <rect x="106" y="138" width="14" height="62" fill="#facc15"/>
          <rect x="66" y="156" width="48" height="32" rx="4" fill="#c2410c" stroke="#facc15" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="20" rx="7" fill="#f4d1ba"/>
          <ellipse cx="90" cy="86" rx="32" ry="35" fill="#fbe0cb" stroke="#0f172a" stroke-width="2"/>
          <!-- Short dark hair + Yellow Builder Cap -->
          <path d="M54 88 C52 54, 70 42, 90 42 C110 42, 128 54, 126 88 L118 70 L62 70 Z" fill="#334155"/>
          <path d="M48 64 C52 34, 128 34, 132 64 Z" fill="#facc15" stroke="#ea580c" stroke-width="2.2"/>
          <rect x="44" y="60" width="92" height="8" rx="3" fill="#f97316" stroke="#1e293b" stroke-width="1.5"/>
          <!-- Confident bright eyes & grin -->
          <circle cx="75" cy="88" r="3.8" fill="#1e293b"/>
          <circle cx="76.4" cy="86.4" r="1.4" fill="#facc15"/>
          <circle cx="105" cy="88" r="3.8" fill="#1e293b"/>
          <circle cx="106.4" cy="86.4" r="1.4" fill="#facc15"/>
          <path d="M81 103 Q90 112 99 103" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Tateru (architect spirit with mini safety helmet) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="17" fill="#f97316" fill-opacity="0.32"/>
            <circle cx="0" cy="2" r="11" fill="#fb923c" stroke="#fef08a" stroke-width="1.6"/>
            <path d="M-12 -5 C-10 -16, 10 -16, 12 -5 Z" fill="#facc15" stroke="#ea580c" stroke-width="1.4"/>
            <line x1="-14" y1="-5" x2="14" y2="-5" stroke="#ea580c" stroke-width="2"/>
            <circle cx="-3.5" cy="1" r="1.5" fill="#1e293b"/>
            <circle cx="3.5" cy="1" r="1.5" fill="#1e293b"/>
            <line x1="-3" y1="6" x2="3" y2="6" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "bowler":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="BOWLER portrait">
          <defs>
            <linearGradient id="bg-bowler" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#18090b"/>
              <stop offset="55%" stop-color="#2e1012"/>
              <stop offset="100%" stop-color="#431407"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-bowler)"/>
          <!-- Neon bowling lane stripes & pins in backdrop -->
          <g stroke="#f97316" stroke-opacity="0.24" stroke-width="2">
            <line x1="20" y1="200" x2="62" y2="90"/>
            <line x1="160" y1="200" x2="118" y2="90"/>
            <polygon points="90,18 98,34 82,34" fill="#ef4444" fill-opacity="0.28" stroke="none"/>
          </g>
          <!-- Sporty red & black bowling shirt with orange racing stripe -->
          <path d="M18 200 C24 142, 48 128, 90 128 C132 128, 156 142, 162 200 Z" fill="#18181b" stroke="#ef4444" stroke-width="2.6"/>
          <path d="M54 134 L90 172 L126 134 L114 122 L66 122 Z" fill="#dc2626" stroke="#f97316" stroke-width="2"/>
          <rect x="44" y="142" width="14" height="58" fill="#ef4444" fill-opacity="0.9"/>
          <rect x="122" y="142" width="14" height="58" fill="#ef4444" fill-opacity="0.9"/>
          <line x1="90" y1="172" x2="90" y2="200" stroke="#f97316" stroke-width="2.4"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="20" rx="7" fill="#f5d2bc"/>
          <ellipse cx="90" cy="85" rx="32" ry="35" fill="#fde1ce" stroke="#0f172a" stroke-width="2.2"/>
          <!-- Energetic spiky dark hair with crimson-orange sporty headband -->
          <path d="M52 92 C48 48, 66 30, 92 30 C116 30, 134 48, 128 92 L118 68 L104 58 L92 73 L80 56 L66 68 Z" fill="#18181b" stroke="#09090b" stroke-width="2"/>
          <rect x="54" y="57" width="72" height="9" rx="4" fill="#ef4444" stroke="#f97316" stroke-width="1.6"/>
          <!-- Fired-up amber/red eyes & confident grin -->
          <circle cx="75" cy="87" r="4" fill="#18181b"/>
          <circle cx="76.5" cy="85.2" r="1.6" fill="#f97316"/>
          <circle cx="105" cy="87" r="4" fill="#18181b"/>
          <circle cx="106.5" cy="85.2" r="1.6" fill="#f97316"/>
          <path d="M80 102 Q90 113 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Mini crimson bowling ball held near shoulder -->
          <g transform="translate(36, 158)">
            <circle cx="0" cy="0" r="17" fill="#dc2626" stroke="#18181b" stroke-width="2"/>
            <circle cx="-4" cy="-5" r="2.2" fill="#18181b"/>
            <circle cx="4" cy="-5" r="2.2" fill="#18181b"/>
            <circle cx="0" cy="2" r="2.4" fill="#18181b"/>
          </g>
          <!-- Floating Clone Soul: Pro Bowler Spirit (translucent orange) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#f97316" fill-opacity="0.34"/>
            <circle cx="0" cy="0" r="11.5" fill="#fb923c" fill-opacity="0.82" stroke="#fed7aa" stroke-width="1.6"/>
            <path d="M-9 -6 L9 -6" stroke="#18181b" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="-3.5" cy="-1" r="1.6" fill="#18181b"/>
            <circle cx="3.5" cy="-1" r="1.6" fill="#18181b"/>
            <path d="M-3 5 L3 5" stroke="#18181b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    case "chronos":
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CHRONOS portrait">
          <defs>
            <linearGradient id="bg-chronos" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071510"/>
              <stop offset="55%" stop-color="#0f291e"/>
              <stop offset="100%" stop-color="#2c2208"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-chronos)"/>
          <!-- Giant golden clock face silhouette behind head -->
          <g stroke="#eab308" stroke-opacity="0.28" fill="none">
            <circle cx="90" cy="86" r="64" stroke-width="2.5"/>
            <circle cx="90" cy="86" r="54" stroke-width="1.2" stroke-dasharray="5 7"/>
            <line x1="90" y1="86" x2="90" y2="36" stroke-width="2.2"/>
            <line x1="90" y1="86" x2="128" y2="66" stroke-width="1.6"/>
          </g>
          <!-- Deep-green & black coat with golden pocket-watch chain -->
          <path d="M20 200 C26 144, 50 130, 90 130 C130 130, 154 144, 160 200 Z" fill="#14532d" stroke="#eab308" stroke-width="2.5"/>
          <path d="M56 134 L90 174 L124 134 L114 122 L66 122 Z" fill="#18181b" stroke="#facc15" stroke-width="2"/>
          <!-- Golden pocket watch chain draped across chest -->
          <path d="M56 156 Q90 180 124 156" fill="none" stroke="#eab308" stroke-width="2.4" stroke-dasharray="4 3"/>
          <circle cx="126" cy="162" r="9" fill="#eab308" stroke="#fef08a" stroke-width="1.6"/>
          <circle cx="126" cy="162" r="6" fill="#fef9c3"/>
          <line x1="126" y1="162" x2="126" y2="158" stroke="#18181b" stroke-width="1.2"/>
          <line x1="126" y1="162" x2="130" y2="162" stroke="#18181b" stroke-width="1.2"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f5d5c0"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde4d2" stroke="#0f172a" stroke-width="2"/>
          <!-- Slightly tousled dark-green/black hair -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 70 L106 60 L92 75 L80 60 L66 72 Z" fill="#14291d" stroke="#090d0b" stroke-width="2"/>
          <!-- Relaxed bright golden eyes & easygoing smile -->
          <circle cx="75" cy="87" r="3.8" fill="#14532d"/>
          <circle cx="76.5" cy="85.5" r="1.5" fill="#facc15"/>
          <circle cx="105" cy="87" r="3.8" fill="#14532d"/>
          <circle cx="106.5" cy="85.5" r="1.5" fill="#facc15"/>
          <path d="M82 103 Q90 110 98 103" fill="none" stroke="#7c5a4a" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Clockmaker Spirit (translucent gold with floating gear) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#eab308" fill-opacity="0.32"/>
            <circle cx="-13" cy="-12" r="5" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="2 2"/>
            <circle cx="0" cy="0" r="11.5" fill="#facc15" fill-opacity="0.82" stroke="#fef9c3" stroke-width="1.6"/>
            <rect x="-7" y="-3" width="5.5" height="4" rx="1" fill="none" stroke="#18181b" stroke-width="1.2"/>
            <rect x="1.5" y="-3" width="5.5" height="4" rx="1" fill="none" stroke="#18181b" stroke-width="1.2"/>
            <line x1="-3" y1="5" x2="3" y2="5" stroke="#18181b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;
  }
}

// src/ui/uiManager.ts
var MODE_LABELS = {
  soul_battle: { title: "SOUL BATTLE", sub: "8\u4EBA\u4E71\u95D8\u30FB5\u5206\u9593KO\u7AF6\u4E89" },
  team_battle: { title: "TEAM BATTLE", sub: "4\u5BFE4\u30C1\u30FC\u30E0\u6226\u30FB\u7279\u6B8A\u5171\u9CF4\u5BFE\u5FDC" },
  duel: { title: "DUEL", sub: "1\u5BFE1\u30FB\u30BF\u30A4\u30DE\u30F3\u6C7A\u95D8" },
  sandbox: { title: "SANDBOX", sub: "\u4F55\u3067\u3082\u3042\u308A\u30FBCPU\u53EC\u559A\uFF06\u81EA\u7531\u5B9F\u9A13\u5834" }
};
var DIFF_LABELS = {
  easy: "EASY",
  normal: "NORMAL",
  hard: "HARD",
  expert: "EXPERT"
};
var UIManager = class {
  root;
  cb;
  save;
  previewCharId = "rei";
  lobbyBanterIdx = 0;
  settingsOpen = false;
  paused = false;
  sandboxCollapsed = false;
  quoteTimeout = null;
  cutInTimeout = null;
  updateToastTimeout = null;
  progBannerTimeout = null;
  uploadCardTimeout = null;
  // Cached HUD nodes for 60fps updates without DOM thrashing
  hudTimerEl;
  hudModeEl;
  hudRankEl;
  hudFeedEl;
  hudQuoteEl;
  hudHpFill;
  hudHpText;
  hudImagFill;
  hudImagText;
  hudUltFill;
  hudUltText;
  hudSoulLabel;
  hudPassiveBadge;
  hudNullFatigueEl;
  hudProgBalanceEl;
  hudEditorStatsEl;
  hudResonanceStripEl;
  hudUpdateToastEl;
  hudProgBannerEl;
  hudUploadCardEl;
  hudHyperBadgeEl;
  hudClickMenuEl;
  hudClickMenuTimer;
  hudCreativeStripEl;
  hudConstMenuEl;
  hudConstMenuTimer;
  hudRespawnEl;
  hudRespawnNum;
  hudCutInEl;
  hudWeaponsPanel;
  hudSlots = [];
  hudCdDash;
  hudCdParry;
  hudCdRelease;
  hudReleaseName;
  hudReleaseRow;
  hudReleaseFill;
  hudReleaseText;
  hudCdQ;
  hudCdE;
  hudCdR;
  hudQName;
  hudEName;
  hudRName;
  // Sandbox HUD control panel refs
  hudSandboxPanel;
  sbCountEl;
  sbCharSelect;
  sbSpawnBtns = [];
  sbCpuListEl;
  sbLastCpuSig = "";
  sbInfImagInput;
  sbNoCdInput;
  sbInvincibleInput;
  sbAutoRespawnInput;
  previewCanvas;
  constructor(root, save, cb) {
    this.root = root;
    this.save = save;
    this.cb = cb;
    this.previewCharId = save.selectedCharacter;
    this.buildDOM();
    this.setScreen("title");
  }
  syncSave(save) {
    this.save = save;
    this.previewCharId = save.selectedCharacter;
    this.refreshTitleUI();
    this.refreshCharacterSelectUI();
    this.refreshSettingsUI();
  }
  setScreen(screen) {
    this.root.querySelector("#screen-title").style.display = screen === "title" ? "flex" : "none";
    this.root.querySelector("#screen-loadout").style.display = screen === "loadout" ? "flex" : "none";
    this.root.querySelector("#screen-hud").style.display = screen === "playing" ? "block" : "none";
    this.root.querySelector("#screen-result").style.display = screen === "gameover" ? "flex" : "none";
    if (screen !== "playing") {
      this.setPaused(false);
    } else {
      this.hudCutInEl.classList.remove("active");
      this.hudProgBannerEl.classList.remove("visible");
      this.hudUpdateToastEl.classList.remove("visible");
      this.hudUploadCardEl.classList.remove("visible");
    }
    if (screen === "loadout") {
      this.previewCharId = this.save.selectedCharacter;
      this.refreshCharacterSelectUI();
      this.cb.onPreviewCharacter(this.previewCharId);
    } else if (screen === "title") {
      this.refreshTitleUI();
    }
  }
  setPaused(paused) {
    this.paused = paused;
    this.root.querySelector("#modal-pause").style.display = paused ? "flex" : "none";
  }
  showQuote(ev) {
    const dreamerRow = ev.dreamerLine ? `<div class="quote-line"><span class="quote-speaker quote-dreamer" style="color:${ev.color}">${ev.dreamerName}</span><span class="quote-text">${ev.dreamerLine}</span></div>` : "";
    const soulRow = ev.soulLine ? `<div class="quote-line"><span class="quote-speaker quote-soul">${ev.soulName}</span><span class="quote-text">${ev.soulLine}</span></div>` : "";
    this.hudQuoteEl.innerHTML = dreamerRow + soulRow;
    this.hudQuoteEl.style.borderLeftColor = ev.color;
    this.hudQuoteEl.classList.add("visible");
    if (this.quoteTimeout) clearTimeout(this.quoteTimeout);
    this.quoteTimeout = window.setTimeout(() => {
      this.hudQuoteEl.classList.remove("visible");
    }, 4200);
  }
  showUpdateToast() {
    this.hudUpdateToastEl.innerHTML = `
      <div class="toast-title">UPDATE COMPLETE \u2014 v2.0.0</div>
      <div>\u30FB\u65B0\u3057\u3044\u653B\u6483\u30D1\u30BF\u30FC\u30F3\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F</div>
      <div>\u30FB\u6700\u9069\u5316\u6A5F\u80FD\u3092\u6539\u5584\u3057\u307E\u3057\u305F</div>
      <div class="toast-bugs">\u30FB\u65E2\u77E5\u306E\u30D0\u30B0\u304C3\u4EF6\u3042\u308A\u307E\u3059</div>
      <div class="toast-bugs">\u30FB\u4FEE\u6B63\u4E88\u5B9A\uFF1A\u672A\u5B9A</div>
    `;
    this.hudUpdateToastEl.classList.add("visible");
    if (this.updateToastTimeout) clearTimeout(this.updateToastTimeout);
    this.updateToastTimeout = window.setTimeout(() => {
      this.hudUpdateToastEl.classList.remove("visible");
    }, 4500);
  }
  showProgGameBanner(kind, fighterName) {
    const isOver = kind === "over";
    this.hudProgBannerEl.classList.toggle("is-over", isOver);
    this.hudProgBannerEl.innerHTML = isOver ? `<div class="prog-banner-main">GAME OVER</div><div class="prog-banner-sub">${fighterName} \u306E\u81EA\u4F5C\u30B2\u30FC\u30E0\u9818\u57DF\u7D42\u4E86 \u2014 \u5168\u30AE\u30DF\u30C3\u30AF\u524A\u9664</div>` : `<div class="prog-banner-main">GAME START !!</div><div class="prog-banner-sub">CHAOS BETA v0.9 // ${fighterName} \u306E\u81EA\u4F5C\u30B2\u30FC\u30E0\u8D77\u52D5</div>`;
    this.hudProgBannerEl.classList.add("visible");
    if (this.progBannerTimeout) clearTimeout(this.progBannerTimeout);
    this.progBannerTimeout = window.setTimeout(() => {
      this.hudProgBannerEl.classList.remove("visible");
    }, isOver ? 2200 : 2600);
  }
  showUploadCard(title, likes, comments, fighterName) {
    this.hudUploadCardEl.innerHTML = `
      <div class="upload-thumb">
        <span>\u25B6 UPLOAD LIVE</span>
        <span>${fighterName} CH</span>
      </div>
      <div class="upload-title">${title}</div>
      <div class="upload-meta">
        <span style="color:#fda4af">\u2665 \u3044\u3044\u306D ${likes}</span>
        <span style="color:#d8b4fe">\u{1F4AC} \u30B3\u30E1\u30F3\u30C8 ${comments}</span>
      </div>
    `;
    this.hudUploadCardEl.classList.add("visible");
    if (this.uploadCardTimeout) clearTimeout(this.uploadCardTimeout);
    this.uploadCardTimeout = window.setTimeout(() => {
      this.hudUploadCardEl.classList.remove("visible");
    }, 4400);
  }
  showResonanceBanner(progName, editorName) {
    this.showSpecialResonanceBanner("LET'S PLAY", `${progName} \xD7 ${editorName} \u2014 \u30B2\u30FC\u30E0\u5B9F\u6CC1\u30FB\u5171\u9CF4\u767A\u52D5\uFF01`, "#c084fc");
  }
  showSpecialResonanceBanner(title, subtitle, color, prefix = "SPECIAL RESONANCE") {
    this.hudProgBannerEl.classList.remove("is-over");
    this.hudProgBannerEl.innerHTML = `
      <div class="prog-banner-main" style="color:${color}">${prefix} // ${title}</div>
      <div class="prog-banner-sub">${subtitle}</div>
    `;
    this.hudProgBannerEl.classList.add("visible");
    if (this.progBannerTimeout) clearTimeout(this.progBannerTimeout);
    this.progBannerTimeout = window.setTimeout(() => {
      this.hudProgBannerEl.classList.remove("visible");
    }, 3200);
  }
  showCutIn(ev) {
    this.hudCutInEl.innerHTML = `
      <div class="cutin-stripe" style="border-color:${ev.color}; box-shadow: 0 0 28px ${ev.color}66">
        <div class="cutin-sub">DREAMER ${ev.fighterName} \xD7 \u9B42\u30FB${ev.soulName}\u3010\u7A7A\u60F3\u6B66\u5668\uFF1A${ev.weaponName}\u3011</div>
        <div class="cutin-title" style="color:${ev.color}">\u5FC5\u6BBA\u6280\uFF1A${ev.ultName}</div>
      </div>
    `;
    this.hudCutInEl.classList.add("active");
    if (this.cutInTimeout) clearTimeout(this.cutInTimeout);
    this.cutInTimeout = window.setTimeout(() => {
      this.hudCutInEl.classList.remove("active");
    }, 1850);
  }
  showResults(rankings, mode) {
    const body = this.root.querySelector("#result-list");
    const playerRank = rankings.findIndex((f) => f.isPlayer) + 1;
    const titleEl = this.root.querySelector("#result-headline");
    titleEl.textContent = playerRank === 1 ? "VICTORY // \u7B2C1\u4F4D \u5236\u5727\u5B8C\u4E86" : `BATTLE FINISHED // \u7B2C${playerRank}\u4F4D`;
    titleEl.style.color = playerRank === 1 ? "#38bdf8" : "#c084fc";
    this.root.querySelector("#result-mode-badge").textContent = `${MODE_LABELS[mode].title} \u2014 CITY CROSSING`;
    body.innerHTML = rankings.map((f, i) => {
      const w = WEAPONS[f.weaponId];
      const cDef = CHARACTERS[f.characterId];
      const playerTag = f.isPlayer ? ' <b style="color:#38bdf8">(YOU)</b>' : "";
      return `
          <div class="res-row ${f.isPlayer ? "res-row-player" : ""}">
            <span class="res-rank">#${i + 1}</span>
            <span class="res-name">${f.name}${playerTag} <small style="color:${cDef.color}">[${w.name}]</small></span>
            <span class="res-stat"><b>${f.kos}</b> KO</span>
            <span class="res-stat">${f.deaths} \u88ABKO</span>
            <span class="res-stat">${Math.round(f.damageDealt)} DMG</span>
          </div>
        `;
    }).join("");
    this.setScreen("gameover");
  }
  updateHUD(sim) {
    const p = sim.getPlayer();
    if (!p) return;
    if (sim.mode === "sandbox") {
      this.hudTimerEl.textContent = "\u221E FREE";
    } else {
      const m = Math.floor(sim.timeRemaining / 60);
      const s = Math.floor(sim.timeRemaining % 60);
      this.hudTimerEl.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    this.hudModeEl.textContent = `${MODE_LABELS[sim.mode].title} // CITY CROSSING`;
    const ranks = sim.getRankings();
    const pIdx = ranks.findIndex((f) => f.isPlayer);
    const shown = ranks.slice(0, 3);
    if (pIdx >= 3) shown.push(ranks[pIdx]);
    this.hudRankEl.innerHTML = shown.map((f) => {
      const r = ranks.indexOf(f) + 1;
      return `<span class="rank-chip ${f.isPlayer ? "rank-me" : ""}"><b>#${r}</b> ${f.name} <em>${f.kos}KO</em></span>`;
    }).join("");
    this.hudFeedEl.innerHTML = sim.killFeed.slice(0, 3).map(
      (k) => `<div class="feed-item"><b style="color:${k.color}">${k.killerName}</b> <small>[${k.weaponName}]</small> \u25B6 ${k.victimName}</div>`
    ).join("");
    const cDef = CHARACTERS[p.characterId];
    const wDef = WEAPONS[p.weaponId];
    const unknownSep = p.characterId === "unknown" && p.unknownSeparatedTimer > 0;
    const unknownPos = p.characterId === "unknown" && p.unknownPossessedTimer > 0;
    const editorNoGlasses = p.characterId === "editor" && p.editorGlassesLostTimer > 0;
    const isNull = p.characterId === "null";
    const hasMirrorClone = p.characterId === "mirror" ? sim.findBestMirrorClone(p) !== null : true;
    const hpPct = Math.max(0, Math.min(100, p.hp / p.maxHp * 100));
    this.hudHpFill.style.width = `${hpPct}%`;
    this.hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    const imagPct = Math.max(0, Math.min(100, p.imagination / p.maxImagination * 100));
    this.hudImagFill.style.width = `${imagPct}%`;
    this.hudImagText.textContent = `${Math.floor(p.imagination)} / 100`;
    if (unknownPos) {
      const posPct = Math.max(0, Math.min(100, p.unknownPossessedTimer / 30 * 100));
      this.hudUltFill.style.width = `${posPct}%`;
      this.hudUltText.textContent = `\u652F\u914D ${p.unknownPossessedTimer.toFixed(1)}s`;
      this.hudUltFill.style.background = "linear-gradient(90deg,#7f1d1d,#ef4444)";
    } else {
      const ultPct = Math.max(0, Math.min(100, p.ultGauge));
      this.hudUltFill.style.width = `${ultPct}%`;
      this.hudUltText.textContent = unknownSep || editorNoGlasses ? "\u{1F512} \u30ED\u30C3\u30AF" : ultPct >= 100 ? "READY [R]" : `${Math.floor(ultPct)}%`;
      this.hudUltFill.style.background = ultPct >= 100 ? cDef.color : "linear-gradient(90deg,#6366f1,#a855f7)";
    }
    if (isNull) {
      this.hudSoulLabel.innerHTML = `<span style="color:${cDef.color}">\u25CF</span> ${cDef.name} <small>\u7D14\u7C8B\u7A7A\u60F3\uFF08\u9B42\u306A\u3057\uFF09</small>`;
    } else {
      const dotCol = unknownPos ? "#ef4444" : cDef.color;
      this.hudSoulLabel.innerHTML = `<span style="color:${dotCol}">\u25CF</span> ${cDef.name} <small>${wDef.name} \uFF0F \u9B42\uFF1A${wDef.soul.name}</small>`;
    }
    if (p.characterId === "unknown") {
      const st = p.unknownState;
      const stateLabel = st === "SEPARATED" ? `SEPARATED (${p.unknownSeparatedTimer.toFixed(1)}s)` : st === "POSSESSED" ? p.imaginationReleased ? `POSSESSED+LEAK (${p.unknownPossessedTimer.toFixed(0)}s)` : `POSSESSED (${p.unknownPossessedTimer.toFixed(1)}s)` : st === "DREAM_LEAK" ? `DREAM LEAK (${p.releaseTimer.toFixed(1)}s)` : "NORMAL";
      const badgeCol = st === "POSSESSED" || st === "DREAM_LEAK" ? "#ef4444" : st === "SEPARATED" ? "#60a5fa" : "#94a3b8";
      this.hudPassiveBadge.textContent = `\u4E0D\u9069\u5408: ${stateLabel}`;
      this.hudPassiveBadge.classList.toggle("active", st !== "NORMAL");
      this.hudPassiveBadge.style.borderColor = badgeCol;
      this.hudPassiveBadge.style.color = badgeCol;
    } else if (isNull) {
      const formJp = p.nullForm === "blade" ? "\u5263 BLADE" : p.nullForm === "shot" ? "\u5F3E SHOT" : "\u62F3 FIST";
      this.hudPassiveBadge.textContent = `\u7A7A\u60F3\u8EE2\u63DB: ${formJp}`;
      this.hudPassiveBadge.classList.add("active");
      this.hudPassiveBadge.style.borderColor = "#e2e8f0";
      this.hudPassiveBadge.style.color = "#f8fafc";
    } else if (p.characterId === "programmer") {
      const mode = getProgBalanceMode(p.progChaos);
      const optTag = p.progOptimizeTimer > 0 ? ` / \u6700\u9069\u5316 ${p.progOptimizeTimer.toFixed(1)}s` : "";
      const modeCol = mode === "CHAOS" ? "#ef4444" : mode === "QUALITY" ? "#38bdf8" : "#a3e635";
      this.hudPassiveBadge.textContent = `${mode} MODE${optTag}`;
      this.hudPassiveBadge.classList.toggle("active", mode !== "BALANCED" || p.progOptimizeTimer > 0);
      this.hudPassiveBadge.style.borderColor = modeCol;
      this.hudPassiveBadge.style.color = modeCol;
    } else if (p.characterId === "editor") {
      if (editorNoGlasses) {
        this.hudPassiveBadge.textContent = `\u26A0 \u30E1\u30AC\u30CD\u7D1B\u5931 (${p.editorGlassesLostTimer.toFixed(1)}s)`;
        this.hudPassiveBadge.classList.add("active");
        this.hudPassiveBadge.style.borderColor = "#ef4444";
        this.hudPassiveBadge.style.color = "#fca5a5";
      } else if (p.editorInStudio) {
        this.hudPassiveBadge.textContent = "\u2605 \u7DE8\u96C6\u90E8\u5C4B\u30D0\u30D5\u767A\u52D5\u4E2D";
        this.hudPassiveBadge.classList.add("active");
        this.hudPassiveBadge.style.borderColor = "#a855f7";
        this.hudPassiveBadge.style.color = "#d8b4fe";
      } else {
        this.hudPassiveBadge.textContent = "P: \u30E1\u30AC\u30CD\u304C\u672C\u4F53";
        this.hudPassiveBadge.classList.remove("active");
        this.hudPassiveBadge.style.borderColor = "rgba(168,85,247,0.45)";
        this.hudPassiveBadge.style.color = "#d8b4fe";
      }
    } else if (p.characterId === "cattia") {
      if (p.cattiaBehindAlertTimer > 0) {
        this.hudPassiveBadge.textContent = "\u26A0 \u80CC\u5F8C\u8B66\u6212\uFF01 (\u30EB\u30CA: \u3042\u3076\u306A\u3044\uFF01)";
        this.hudPassiveBadge.classList.add("active");
        this.hudPassiveBadge.style.borderColor = "#ef4444";
        this.hudPassiveBadge.style.color = "#fecaca";
      } else if (p.cattiaInSecondCat) {
        this.hudPassiveBadge.textContent = "\u{1F43E} \u7B2C\u4E8C\u306E\u98FC\u3044\u306D\u3053 \u9818\u57DF\u5185 (+20%\u901F\u5EA6)";
        this.hudPassiveBadge.classList.add("active");
        this.hudPassiveBadge.style.borderColor = "#93c5fd";
        this.hudPassiveBadge.style.color = "#e0f2fe";
      } else if (p.cattiaPounceReadyTimer > 0) {
        this.hudPassiveBadge.textContent = "\u{1F43E} \u98DB\u3073\u3064\u304F\u6E96\u5099OK\uFF01";
        this.hudPassiveBadge.classList.add("active");
        this.hudPassiveBadge.style.borderColor = "#fef3c7";
        this.hudPassiveBadge.style.color = "#fef3c7";
      } else if (p.cattiaSoulWord) {
        this.hudPassiveBadge.textContent = `\u{1F431} \u30EB\u30CA\u300C${p.cattiaSoulWord}\u300D`;
        this.hudPassiveBadge.classList.toggle("active", p.cattiaAffectionTimer >= 4);
        this.hudPassiveBadge.style.borderColor = "#93c5fd";
        this.hudPassiveBadge.style.color = "#bae6fd";
      } else {
        this.hudPassiveBadge.textContent = "P: \u306D\u3053\u306F\u304D\u307E\u3050\u308C";
        this.hudPassiveBadge.classList.remove("active");
        this.hudPassiveBadge.style.borderColor = "rgba(147,197,253,0.45)";
        this.hudPassiveBadge.style.color = "#bae6fd";
      }
    } else if (p.characterId === "animation") {
      const tier = getAnimFrameTier(p.animFrameGauge);
      const odTag = p.animOverdriveTimer > 0 ? ` \u2605\u4F5C\u753B\u89E3\u653E ${p.animOverdriveTimer.toFixed(1)}s` : "";
      this.hudPassiveBadge.textContent = `\u4F5C\u753B\u679A\u6570: ${tier}\u30B3\u30DE${odTag}`;
      this.hudPassiveBadge.classList.toggle("active", tier === 60 || p.animOverdriveTimer > 0);
      this.hudPassiveBadge.style.borderColor = tier === 60 ? "#facc15" : "#eab308";
      this.hudPassiveBadge.style.color = tier === 60 ? "#fef08a" : "#facc15";
    } else if (p.characterId === "musician") {
      const bpmTag = p.musicBpmTimer > 0 ? `${p.musicBpm}BPM (${p.musicBpmTimer.toFixed(1)}s)` : `${p.musicBpm}BPM`;
      const stTag = p.musicInLiveStage ? " \u2605LIVE STAGE" : "";
      this.hudPassiveBadge.textContent = `JUST BEAT: ${bpmTag}${stTag}`;
      this.hudPassiveBadge.classList.toggle("active", p.musicBpm !== 120 || p.musicInLiveStage);
      this.hudPassiveBadge.style.borderColor = "#22d3ee";
      this.hudPassiveBadge.style.color = "#a5f3fc";
    } else if (p.characterId === "construction") {
      const blocks = sim.getConstBlockCount(p.id);
      const maxB = p.imaginationReleased ? 12 : 6;
      const titanTag = p.constTitanTimer > 0 ? ` \u{1F916}TITAN HP:${Math.ceil(p.constTitanHp)}` : "";
      this.hudPassiveBadge.textContent = `\u69CB\u9020\u5F37\u5316: \u30D6\u30ED\u30C3\u30AF ${blocks}/${maxB}${titanTag}`;
      this.hudPassiveBadge.classList.toggle("active", blocks >= 2 || p.constTitanTimer > 0);
      this.hudPassiveBadge.style.borderColor = "#f97316";
      this.hudPassiveBadge.style.color = "#fed7aa";
    } else if (p.characterId === "bowler") {
      const pins = sim.getBowlerPinCount(p.id);
      const bonusTag = p.bowlerNextBonus === "turkey" ? " \u2605TURKEY\u5DE8\u5927\u7403" : p.bowlerNextBonus === "strike" ? " \u2605STRIKE +30%" : "";
      this.hudPassiveBadge.textContent = `STRIKE\xD7${p.bowlerStrikeStreak} | \u30D4\u30F3:${pins}${bonusTag}`;
      this.hudPassiveBadge.classList.toggle("active", p.bowlerNextBonus !== "none" || p.bowlerInMyLane);
      this.hudPassiveBadge.style.borderColor = p.bowlerNextBonus === "turkey" ? "#facc15" : "#ef4444";
      this.hudPassiveBadge.style.color = p.bowlerNextBonus === "turkey" ? "#fef08a" : "#fca5a5";
    } else if (p.characterId === "chronos") {
      const handName = p.chronosHandStep === 0 ? "\u6642\u91DD" : p.chronosHandStep === 1 ? "\u5206\u91DD" : "\u79D2\u91DD";
      const bellTag = p.chronosClockHours >= 12 ? " \u{1F514}12\u6642\u767A\u52D5\u53EF\uFF01" : ` ${p.chronosClockHours}/12\u6642`;
      this.hudPassiveBadge.textContent = `\u6B21:${handName} | \u9418${bellTag}`;
      this.hudPassiveBadge.classList.toggle("active", p.chronosClockHours >= 12 || p.chronosInTimeDominion);
      this.hudPassiveBadge.style.borderColor = p.chronosClockHours >= 12 ? "#fef08a" : "#eab308";
      this.hudPassiveBadge.style.color = p.chronosClockHours >= 12 ? "#fef08a" : "#fde047";
    } else {
      const passiveActive = p.passiveReady || p.passiveBuffTimer > 0;
      this.hudPassiveBadge.textContent = passiveActive ? `\u2605 ${cDef.passive.name} \u767A\u52D5\u4E2D` : `P: ${cDef.passive.name}`;
      this.hudPassiveBadge.classList.toggle("active", passiveActive);
      this.hudPassiveBadge.style.borderColor = passiveActive ? cDef.color : "rgba(148,163,184,0.3)";
      this.hudPassiveBadge.style.color = passiveActive ? cDef.color : "#94a3b8";
    }
    const isUnknownPure = p.characterId === "unknown" && p.unknownPossessedTimer <= 0;
    const extras = [];
    if (!isNull && !isUnknownPure) {
      const fatPct = Math.round(getCommonFatigueMultiplier(p.normalFatigueStacks) * 100);
      if (fatPct < 100) {
        extras.push(`\u7A7A\u60F3\u75B2\u52B4 ${fatPct}%`);
      }
    }
    if (isMeleeArchetype(p.characterId) || isNull && p.nullForm !== "shot") {
      extras.push(p.deflectCooldown > 0 ? `\u5F3E\u304D ${p.deflectCooldown.toFixed(1)}s` : "\u5F3E\u304DOK");
    }
    if (extras.length > 0) {
      this.hudPassiveBadge.textContent = `${this.hudPassiveBadge.textContent} \uFF5C ${extras.join(" \u30FB ")}`;
    }
    if (isNull) {
      this.hudNullFatigueEl.style.display = "flex";
      const entries = [
        ["\u5263", Math.round(getNullFatigueMultiplier(p.nullFatigue.blade) * 100), p.nullForm === "blade"],
        ["\u5F3E", Math.round(getNullFatigueMultiplier(p.nullFatigue.shot) * 100), p.nullForm === "shot"],
        ["\u62F3", Math.round(getNullFatigueMultiplier(p.nullFatigue.fist) * 100), p.nullForm === "fist"],
        ["\u76FE", Math.round(getNullFatigueMultiplier(p.nullFatigue.shield) * 100), p.nullShieldTimer > 0],
        ["\u7FFC", Math.round(getNullFatigueMultiplier(p.nullFatigue.wing) * 100), p.nullWingTimer > 0]
      ];
      this.hudNullFatigueEl.innerHTML = entries.map(([lbl, pct, act]) => {
        const cls = `nf-pill${act ? " nf-active" : ""}${pct <= 40 ? " nf-low" : pct <= 65 ? " nf-warn" : ""}`;
        return `<span class="${cls}">${lbl}:${pct}%</span>`;
      }).join("");
    } else {
      this.hudNullFatigueEl.style.display = "none";
    }
    if (p.characterId === "programmer") {
      this.hudProgBalanceEl.style.display = "flex";
      const chaosPct = Math.round(p.progChaos);
      const qualPct = 100 - chaosPct;
      const mode = getProgBalanceMode(p.progChaos);
      this.hudProgBalanceEl.innerHTML = `
        <div class="prog-bal-head">
          <span style="color:#a3e635">CHAOS ${chaosPct}%</span>
          <span style="color:${mode === "CHAOS" ? "#ef4444" : mode === "QUALITY" ? "#38bdf8" : "#e2e8f0"}">${mode}</span>
          <span style="color:#38bdf8">QUALITY ${qualPct}%</span>
        </div>
        <div class="prog-bal-track">
          <div class="prog-bal-chaos" style="width:${chaosPct}%"></div>
          <div class="prog-bal-mid"></div>
        </div>
      `;
    } else {
      this.hudProgBalanceEl.style.display = "none";
    }
    if (p.characterId === "editor") {
      this.hudEditorStatsEl.style.display = "flex";
      const pitchMult = getEditorPitchMultiplier(p.editorPitchStep);
      const warnPill = editorNoGlasses ? `<span class="ed-pill ed-pill-warn">\u26A0 \u30E1\u30AC\u30CD\u56DE\u53CE ${p.editorGlassesLostTimer.toFixed(1)}s</span>` : "";
      this.hudEditorStatsEl.innerHTML = `
        <span class="ed-pill ed-pill-like">\u2665 \u3044\u3044\u306D ${Math.floor(p.editorLikes)}/30</span>
        <span class="ed-pill ed-pill-comm">\u{1F4AC} \u30B3\u30E1 ${Math.floor(p.editorComments)}/20</span>
        <span class="ed-pill ed-pill-pitch">\u23E9 ${pitchMult.toFixed(2)}x</span>
        ${warnPill}
      `;
      this.hudHyperBadgeEl.style.display = p.editorHyperTimer > 0 ? "block" : "none";
    } else {
      this.hudEditorStatsEl.style.display = "none";
      this.hudHyperBadgeEl.style.display = "none";
    }
    if (p.characterId === "animation") {
      this.hudCreativeStripEl.style.display = "flex";
      const tier = getAnimFrameTier(p.animFrameGauge);
      const pct = Math.round(p.animFrameGauge);
      this.hudCreativeStripEl.style.borderColor = "rgba(250, 204, 21, 0.55)";
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:#facc15">\u270F \u4F5C\u753B\u679A\u6570: ${tier}\u30B3\u30DE (${pct}%)</span>
          <span style="color:#fef08a">${tier === 60 ? "\u9AD8\u901F\u30FB\u9AD8\u6D88\u8CBB" : tier === 12 ? "\u4F4E\u6D88\u8CBB\u30FB\u4F4E\u901F" : "\u6A19\u6E96\u6027\u80FD"}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#ca8a04,#facc15);transition:width 0.08s"></div>
        </div>
      `;
    } else if (p.characterId === "musician") {
      this.hudCreativeStripEl.style.display = "flex";
      const phase = getMusicBeatPhase(sim.elapsed, p.musicBpm);
      const shifted = (phase + 0.5) % 1;
      const cursorPct = Math.round(shifted * 100);
      const sweetWidth = p.musicInLiveStage ? 40 : 24;
      const ratingCls = p.musicLastRating === "PERFECT" ? "rhythm-rating-perfect" : p.musicLastRating === "GOOD" ? "rhythm-rating-good" : "rhythm-rating-normal";
      this.hudCreativeStripEl.style.borderColor = "rgba(34, 211, 238, 0.55)";
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:#22d3ee">\u{1F3B5} JUST BEAT (${p.musicBpm} BPM)</span>
          <span class="${ratingCls}">${p.musicLastRating || "\u4E2D\u592E\u306B\u5408\u308F\u305B\u3066\u653B\u6483\uFF01"}</span>
        </div>
        <div class="rhythm-track">
          <div class="rhythm-sweet-spot" style="width:${sweetWidth}%"></div>
          <div class="rhythm-cursor" style="left:${cursorPct}%"></div>
        </div>
      `;
    } else if (p.characterId === "construction") {
      this.hudCreativeStripEl.style.display = "flex";
      const blocks = sim.getConstBlockCount(p.id);
      const maxB = p.imaginationReleased ? 12 : 6;
      this.hudCreativeStripEl.style.borderColor = "rgba(249, 115, 22, 0.55)";
      if (p.constTitanTimer > 0) {
        const tPct = Math.round(p.constTitanHp / Math.max(1, p.constTitanMaxHp) * 100);
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#facc15">\u{1F916} BLOCK TITAN \u642D\u4E57\u4E2D (${p.constTitanTimer.toFixed(1)}s)</span>
            <span style="color:#fb923c">\u8010\u4E45 ${Math.ceil(p.constTitanHp)} / ${p.constTitanMaxHp}</span>
          </div>
          <div class="prog-bal-track">
            <div style="height:100%;width:${tPct}%;background:linear-gradient(90deg,#ea580c,#facc15)"></div>
          </div>
        `;
      } else {
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fb923c">\u{1F9F1} \u30D6\u30ED\u30C3\u30AF: ${blocks}/${maxB}</span>
            <span style="color:#fde047">[E] \u7D44\u307F\u7ACB\u3066 (\u7832\u53F03/\u30B8\u30E3\u30F3\u30D72/\u76FE3)</span>
          </div>
        `;
      }
    } else if (p.characterId === "bowler") {
      this.hudCreativeStripEl.style.display = "flex";
      const pins = sim.getBowlerPinCount(p.id);
      const spinLabel = p.bowlerCurveSpin < -0.1 ? `\u25C0 \u5DE6\u30AB\u30FC\u30D6 ${Math.round(Math.abs(p.bowlerCurveSpin) * 100)}%` : p.bowlerCurveSpin > 0.1 ? `\u53F3\u30AB\u30FC\u30D6 ${Math.round(p.bowlerCurveSpin * 100)}% \u25B6` : "\u30B9\u30C8\u30EC\u30FC\u30C8";
      const bonusLabel = p.bowlerNextBonus === "turkey" ? "\u{1F525} TURKEY \u5DE8\u5927\u7403READY!" : p.bowlerNextBonus === "strike" ? "\u26A1 STRIKE \u6B21\u901A\u5E38+30%" : `\u9023\u7D9ASTRIKE: ${p.bowlerStrikeStreak}/3`;
      this.hudCreativeStripEl.style.borderColor = p.bowlerUltTimer > 0 ? "rgba(250, 204, 21, 0.85)" : "rgba(239, 68, 68, 0.6)";
      if (p.bowlerUltTimer > 0) {
        const sPct = Math.round(p.bowlerUltScore / 300 * 100);
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#facc15">\u{1F3B3} PERFECT GAME \u2014 SCORE ${p.bowlerUltScore} / 300</span>
            <span style="color:#fca5a5">\u6B8B${p.bowlerUltThrowsLeft}\u6295 (${p.bowlerUltTimer.toFixed(1)}s)</span>
          </div>
          <div class="prog-bal-track">
            <div style="height:100%;width:${sPct}%;background:linear-gradient(90deg,#ef4444,#f97316,#facc15)"></div>
          </div>
        `;
      } else {
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fca5a5">\u{1F3B3} \u6B8B\u30D4\u30F3:${pins}/10 | \u6295\u7403:${p.bowlerFrameThrow}/2</span>
            <span style="color:#fde047">${bonusLabel}</span>
          </div>
          <div class="creative-strip-row" style="font-size:11px;opacity:0.9">
            <span style="color:#fb923c">${spinLabel} (Z/C\u30FB\u30DB\u30A4\u30FC\u30EB)</span>
            <span style="color:${p.bowlerInMyLane ? "#facc15" : "#94a3b8"}">${p.bowlerInMyLane ? "\u2726 MY LANE \u53CD\u5C04\u4E2D" : ""}</span>
          </div>
        `;
      }
    } else if (p.characterId === "chronos") {
      this.hudCreativeStripEl.style.display = "flex";
      const handName = p.chronosHandStep === 0 ? "\u6642\u91DD (\u9AD8\u5A01\u529B\u30FB\u5F37KB)" : p.chronosHandStep === 1 ? "\u5206\u91DD (\u5E83\u7BC4\u56F2)" : "\u79D2\u91DD (\u9AD8\u901F\u7A81\u304D)";
      const pct = Math.round(p.chronosClockHours / 12 * 100);
      const isMidnight = p.chronosClockHours >= 12;
      this.hudCreativeStripEl.style.borderColor = isMidnight ? "rgba(254, 240, 138, 0.95)" : "rgba(234, 179, 8, 0.6)";
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:${isMidnight ? "#fef08a" : "#facc15"}">\u{1F570}\uFE0F 12\u6642\u306E\u9418: ${p.chronosClockHours}:00 ${isMidnight ? "\u2605\u9418\u767A\u52D5READY!" : ""}</span>
          <span style="color:#86efac">\u6B21: ${handName}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${pct}%;background:${isMidnight ? "linear-gradient(90deg,#facc15,#fef9c3)" : "linear-gradient(90deg,#14532d,#eab308)"}"></div>
        </div>
      `;
    } else {
      this.hudCreativeStripEl.style.display = "none";
    }
    const hasPartner = sim.hasResonancePartner(p);
    const activeRes = sim.getActiveResonanceForTeam(p.team);
    const activeSpecial = p.resonanceBuffTimer > 0 && p.resonanceKind !== null;
    if (hasPartner || activeRes || activeSpecial) {
      this.hudResonanceStripEl.style.display = "flex";
      this.hudResonanceStripEl.classList.toggle("active", activeRes !== null || activeSpecial);
      if (activeRes) {
        const spd = (activeRes.resGimmickSpeedMult ?? 1).toFixed(2);
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#c084fc">\u{1F3AC} LET'S PLAY \u5B9F\u6CC1\u4E2D</span>
          <span style="color:#a3e635">\u2665${Math.round(activeRes.resLikes ?? 0)} \u{1F4AC}${Math.round(activeRes.resComments ?? 0)}</span>
          <span style="color:#fef08a">\u30AE\u30DF\u30C3\u30AF\xD7${spd}</span>
        `;
      } else if (activeSpecial && p.resonanceKind) {
        const labels = {
          god_mad: "\u795E\u4F5C\u753BMAD",
          music_video: "\u30DF\u30E5\u30FC\u30B8\u30C3\u30AF\u30D3\u30C7\u30AA",
          sandbox_game: "\u30B5\u30F3\u30C9\u30DC\u30C3\u30AF\u30B9\u30B2\u30FC\u30E0",
          opening_op: "\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0\u6620\u50CF",
          cat_tower: "\u30AD\u30E3\u30C3\u30C8\u30BF\u30EF\u30FC",
          time_strike: "\u6642\u9593\u5DEE\u30B9\u30C8\u30E9\u30A4\u30AF",
          curve_edit: "\u8ECC\u9053\u7DE8\u96C6",
          hyper_bowling: "1024\u500D\u901F\u30DC\u30A6\u30EA\u30F3\u30B0",
          custom_alley: "\u81EA\u4F5C\u30DC\u30A6\u30EA\u30F3\u30B0\u5834",
          timeline_edit: "\u6642\u9593\u8EF8\u7DE8\u96C6",
          frame_stop: "\u30D5\u30EC\u30FC\u30E0\u505C\u6B62",
          time_rhythm: "\u6642\u9593\u3068\u30EA\u30BA\u30E0"
        };
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#facc15">\u26A1 \u5171\u9CF4\u767A\u52D5\u4E2D: ${labels[p.resonanceKind] ?? p.resonanceKind}</span>
          <span style="color:#a5f3fc">${p.resonanceBuffTimer.toFixed(1)}s</span>
        `;
      } else {
        const rg = Math.round(p.resonanceGauge);
        const readyTag = rg >= 60 ? '<span style="color:#a3e635">READY\uFF08\u5FC5\u6BBA\u6280/\u7A7A\u60F3\u89E3\u653E\u3067\u767A\u52D5\uFF09</span>' : `<span>${rg}% / 60%</span>`;
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#c084fc">\u26A1 \u7279\u6B8A\u5171\u9CF4\u30B2\u30FC\u30B8</span>
          ${readyTag}
        `;
      }
    } else {
      this.hudResonanceStripEl.style.display = "none";
    }
    if (p.characterId === "click" && p.clickMenuTimer > 0 && p.alive) {
      this.hudClickMenuEl.style.display = "block";
      this.hudClickMenuTimer.textContent = `${p.clickMenuTimer.toFixed(1)}s`;
    } else {
      this.hudClickMenuEl.style.display = "none";
    }
    if (p.characterId === "construction" && p.constMenuTimer > 0 && p.alive && p.constTitanTimer <= 0) {
      const blocks = sim.getConstBlockCount(p.id);
      const cost = getEffectiveImagCost(p, WEAPONS.blocks.combat.skill2Imagination);
      this.hudConstMenuEl.style.display = "block";
      this.hudConstMenuTimer.textContent = `\u30D6\u30ED\u30C3\u30AF:${blocks} / ${p.constMenuTimer.toFixed(1)}s`;
      this.hudConstMenuEl.querySelectorAll(".const-menu-btn").forEach((btn) => {
        const need = btn.dataset.build === "jumppad" ? 2 : 3;
        btn.disabled = blocks < need || p.imagination < cost;
      });
    } else {
      this.hudConstMenuEl.style.display = "none";
    }
    if (p.weapons.length > 1) {
      this.hudWeaponsPanel.style.display = "flex";
      for (let i = 0; i < this.hudSlots.length; i++) {
        const slotEl = this.hudSlots[i];
        const wid = p.weapons[i];
        if (!wid) {
          slotEl.style.display = "none";
          continue;
        }
        slotEl.style.display = "flex";
        const wd = WEAPONS[wid];
        slotEl.classList.toggle("active", i === p.activeSlot);
        slotEl.style.borderColor = i === p.activeSlot ? wd.color : "rgba(255,255,255,0.16)";
        slotEl.querySelector(".slot-wname").textContent = wd.name;
      }
    } else {
      this.hudWeaponsPanel.style.display = "none";
    }
    const inTitan = p.characterId === "construction" && p.constTitanTimer > 0;
    this.hudQName.textContent = unknownPos ? "\u5F37\u5316\u30FB\u7A7A\u60F3\u4E0A\u66F8\u304D" : inTitan ? "\u5730\u9762\u885D\u6483\u6CE2" : wDef.combat.skill1Name;
    this.hudEName.textContent = unknownPos ? "\u7834\u58CA\u885D\u52D5\u7A81\u9032" : inTitan ? "\u30D6\u30ED\u30C3\u30AF\u306E\u76FE" : wDef.combat.skill2Name;
    this.hudRName.textContent = wDef.combat.ultName;
    this.hudCdDash.textContent = p.dashCooldown > 0 ? `${p.dashCooldown.toFixed(1)}s` : "READY";
    this.hudCdDash.parentElement.classList.toggle("on-cd", p.dashCooldown > 0);
    const parryActive = p.universalParryTimer > 0;
    this.hudCdParry.textContent = parryActive ? "\u5C55\u958B\u4E2D!" : p.universalParryCooldown > 0 ? `${p.universalParryCooldown.toFixed(1)}s` : "READY";
    this.hudCdParry.parentElement.classList.toggle("on-cd", !parryActive && p.universalParryCooldown > 0);
    this.hudCdParry.parentElement.classList.toggle("parry-active", parryActive);
    const relChip = this.hudCdRelease.parentElement;
    if (isNull) {
      this.hudReleaseName.textContent = "\u7A7A\u60F3\u8EE2\u63DB";
      this.hudCdRelease.textContent = p.releaseCooldown > 0 ? `${p.releaseCooldown.toFixed(1)}s` : "\u5207\u66FF\u53EF";
      relChip.classList.toggle("locked", false);
      relChip.classList.toggle("on-cd", p.releaseCooldown > 0);
      relChip.classList.toggle("release-active", false);
      this.hudReleaseRow.style.display = "none";
    } else {
      this.hudReleaseName.textContent = p.characterId === "unknown" ? "\u2726 \u7A7A\u60F3\u6F0F\u51FA" : p.characterId === "programmer" ? "\u2726 \u30A2\u30C3\u30D7\u30C7\u30FC\u30C8" : p.characterId === "editor" ? "\u2726 \u7DE8\u96C6\u90E8\u5C4B" : p.characterId === "animation" ? "\u2726 \u30A2\u30CB\u30E1\u306E\u4E16\u754C" : p.characterId === "musician" ? "\u2726 LIVE STAGE" : p.characterId === "construction" ? "\u2726 \u30AF\u30EA\u30A8\u30A4\u30C6\u30A3\u30D6" : p.characterId === "bowler" ? "\u2726 MY LANE" : p.characterId === "chronos" ? "\u2726 \u6642\u306E\u652F\u914D" : "\u2726 \u7A7A\u60F3\u89E3\u653E";
      const relActive = p.imaginationReleased;
      const relLocked = unknownSep || editorNoGlasses;
      const minRelCost = p.characterId === "bowler" || p.characterId === "chronos" ? 15 : 30;
      const relReady = !relLocked && !relActive && p.releaseCooldown <= 0 && p.imagination >= minRelCost;
      this.hudCdRelease.textContent = editorNoGlasses ? "\u30E1\u30AC\u30CD\u7D1B\u5931" : unknownSep ? "\u{1F512} \u30ED\u30C3\u30AF" : relActive ? `${p.releaseTimer.toFixed(1)}s` : p.releaseCooldown > 0 ? `CD ${p.releaseCooldown.toFixed(1)}s` : p.imagination < minRelCost ? `\u7A7A\u60F3${minRelCost}+` : "READY";
      relChip.classList.toggle("locked", relLocked);
      relChip.classList.toggle("on-cd", !relActive && !relReady);
      relChip.classList.toggle("release-active", relActive);
      this.hudReleaseRow.style.display = relActive ? "grid" : "none";
      if (relActive) {
        const relPct = Math.max(0, Math.min(100, p.releaseTimer / 12 * 100));
        this.hudReleaseFill.style.width = `${relPct}%`;
        this.hudReleaseFill.style.background = p.characterId === "unknown" ? "#dc2626" : cDef.color;
        this.hudReleaseText.textContent = `${p.releaseTimer.toFixed(1)}s`;
      }
    }
    const qChip = this.hudCdQ.parentElement;
    const qLocked = unknownSep || editorNoGlasses;
    const qActive = sim.isSkill1Active(p) || p.skill1PendingCd;
    const qCost = getEffectiveImagCost(p, wDef.combat.skill1Imagination);
    const qReady = sim.canUseSkill1(p);
    this.hudCdQ.textContent = editorNoGlasses ? "\u30E1\u30AC\u30CD\u7D1B\u5931" : unknownSep ? "\u{1F512} \u30ED\u30C3\u30AF" : qActive ? "ACTIVE" : p.skill1Cooldown > 0 ? `${p.skill1Cooldown.toFixed(1)}s` : `\u7A7A\u60F3${qCost}`;
    qChip.classList.toggle("locked", qLocked);
    qChip.classList.toggle("skill-active", qActive);
    qChip.classList.toggle("on-cd", !qActive && !qReady);
    const eChip = this.hudCdE.parentElement;
    const mirrorNoClone = p.characterId === "mirror" && !hasMirrorClone;
    const eLocked = unknownSep || editorNoGlasses || mirrorNoClone;
    const eActive = sim.isSkill2Active(p) || p.skill2PendingCd;
    const eCost = unknownPos ? 20 : getEffectiveImagCost(p, wDef.combat.skill2Imagination);
    const eReady = sim.canUseSkill2(p);
    this.hudCdE.textContent = editorNoGlasses ? "\u30E1\u30AC\u30CD\u7D1B\u5931" : unknownSep ? "\u{1F512} \u30ED\u30C3\u30AF" : mirrorNoClone ? "\u93E1\u50CF\u306A\u3057" : eActive ? "ACTIVE" : p.skill2Cooldown > 0 ? `${p.skill2Cooldown.toFixed(1)}s` : `\u7A7A\u60F3${eCost}`;
    eChip.classList.toggle("locked", eLocked);
    eChip.classList.toggle("skill-active", eActive);
    eChip.classList.toggle("on-cd", !eActive && !eReady);
    const rChip = this.hudCdR.parentElement;
    const rLocked = unknownSep || editorNoGlasses;
    const rActive = sim.isUltActive(p) || p.ultPendingCd;
    const rReady = sim.canUseUlt(p);
    this.hudCdR.textContent = editorNoGlasses ? "\u30E1\u30AC\u30CD\u7D1B\u5931" : unknownSep ? "\u{1F512} \u30ED\u30C3\u30AF" : unknownPos ? `\u652F\u914D ${p.unknownPossessedTimer.toFixed(0)}s` : rActive ? "ACTIVE" : p.ultCooldown > 0 ? `CD ${p.ultCooldown.toFixed(1)}s` : rReady ? "\u767A\u52D5\u53EF\u80FD" : `${Math.floor(p.ultGauge)}%`;
    rChip.classList.toggle("locked", rLocked);
    rChip.classList.toggle("skill-active", rActive);
    rChip.classList.toggle("on-cd", !rActive && !rReady);
    rChip.classList.toggle("ult-ready", rReady);
    if (!p.alive) {
      this.hudRespawnEl.style.display = "flex";
      this.hudRespawnNum.textContent = `${Math.ceil(p.respawnTimer)}`;
    } else {
      this.hudRespawnEl.style.display = "none";
    }
    const isSandbox = sim.mode === "sandbox";
    this.hudSandboxPanel.style.display = isSandbox ? "block" : "none";
    if (isSandbox) {
      const cpuList = sim.fighters.filter((f) => !f.isPlayer);
      const cpuCount = cpuList.length;
      this.sbCountEl.textContent = `CPU ${cpuCount}/${MAX_SANDBOX_CPUS}`;
      const atCap = cpuCount >= MAX_SANDBOX_CPUS;
      for (const btn of this.sbSpawnBtns) {
        btn.disabled = atCap;
      }
      this.sbInfImagInput.checked = sim.sandboxSettings.infiniteImagination;
      this.sbNoCdInput.checked = sim.sandboxSettings.noCooldowns;
      this.sbInvincibleInput.checked = sim.sandboxSettings.playerInvincible;
      this.sbAutoRespawnInput.checked = sim.sandboxSettings.autoRespawnCpu;
      const sig = cpuList.map((c) => `${c.id}:${c.alive ? 1 : 0}`).join("|");
      if (sig !== this.sbLastCpuSig) {
        this.sbLastCpuSig = sig;
        if (cpuList.length === 0) {
          this.sbCpuListEl.innerHTML = `<div class="sb-cpu-empty">CPU\u306A\u3057\uFF08\u4E0A\u306E\u30DC\u30BF\u30F3\u304B\u3089\u53EC\u559A\uFF09</div>`;
        } else {
          this.sbCpuListEl.innerHTML = cpuList.map(
            (c) => `
                <div class="sb-cpu-row role-${c.cpuBehavior}">
                  <span class="sb-cpu-name">${c.name}${c.alive ? "" : " (KO)"}</span>
                  <button type="button" class="sb-cpu-del" data-del-id="${c.id}" title="\u3053\u306ECPU\u3092\u6D88\u53BB">\xD7</button>
                </div>
              `
          ).join("");
        }
      }
    }
  }
  buildDOM() {
    this.root.innerHTML = `
      <!-- TITLE SCREEN -->
      <section id="screen-title" class="screen-overlay screen-title">
        <div class="title-frame">
          <div class="lab-badge">DREAM WEAPON LAB // STAGE 01</div>
          <h1 class="game-title">PHANTOM VESSEL</h1>
          <div class="game-subtitle">\u7A7A\u60F3\u6B66\u5668\uFF08DREAM WEAPON\uFF09\xD7 DREAMER 3D\u30A2\u30AF\u30B7\u30E7\u30F3\u30D0\u30C8\u30EB</div>

          <div class="mode-selector" id="title-modes">
            <button class="mode-pill" data-mode="soul_battle">
              <strong>SOUL BATTLE</strong><span>8\u4EBA\u4E71\u95D8\u30FB5\u5206</span>
            </button>
            <button class="mode-pill" data-mode="team_battle">
              <strong>TEAM BATTLE</strong><span>4\u5BFE4\u30FB\u5171\u9CF4\u9023\u643A</span>
            </button>
            <button class="mode-pill" data-mode="duel">
              <strong>DUEL</strong><span>1\u5BFE1\u30FB\u6C7A\u95D8</span>
            </button>
            <button class="mode-pill" data-mode="sandbox">
              <strong>SANDBOX</strong><span>\u4F55\u3067\u3082\u3042\u308A\u30FB\u81EA\u7531\u5B9F\u9A13\u5834</span>
            </button>
          </div>

          <div class="title-dreamer-card" id="title-loadout-strip"></div>

          <div class="title-actions">
            <button id="btn-start" class="btn-primary" aria-label="Start" data-testid="start-button">\u30D0\u30C8\u30EB\u958B\u59CB / START</button>
            <button id="btn-loadout" class="btn-secondary">\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u9078\u629E / DREAMER</button>
            <button id="btn-settings" class="btn-secondary">\u8A2D\u5B9A</button>
          </div>

          <div class="title-controls-hint">
            <span><b>WASD</b> \u79FB\u52D5</span>
            <span><b>\u5DE6\u30AF\u30EA\u30C3\u30AF</b> \u653B\u6483(\u9577\u62BC\u3057\u30C1\u30E3\u30FC\u30B8)</span>
            <span><b>\u53F3\u30AF\u30EA\u30C3\u30AF</b> \u30D1\u30EA\u30A3</span>
            <span><b>F</b> \u7A7A\u60F3\u89E3\u653E</span>
            <span><b>Space</b> \u56DE\u907F</span>
            <span><b>Q / E</b> \u30B9\u30AD\u30EB</span>
            <span><b>R</b> \u5FC5\u6BBA\u6280</span>
            <span><b>Shift+\u653B\u6483/\u30B9\u30AD\u30EB</b> \u30AA\u30FC\u30C8\u30A8\u30A4\u30E0</span>
          </div>
        </div>
      </section>

      <!-- CHARACTER SELECT (DREAMER SELECT) SCREEN -->
      <section id="screen-loadout" class="screen-overlay screen-loadout">
        <div class="loadout-panel char-select-panel">
          <div class="panel-header">
            <div>
              <div class="lab-badge">DREAMER ROSTER // \u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u9078\u629E</div>
              <h2>DREAMER SELECT \u2014 \u7A7A\u60F3\u6B66\u5668\u3068\u9B42\u306E\u5171\u9CF4</h2>
            </div>
            <button id="btn-loadout-back" class="btn-secondary">\u30BF\u30A4\u30C8\u30EB\u3078\u623B\u308B</button>
          </div>

          <div class="char-select-body">
            <div class="char-list" id="weapon-cards"></div>
            <div class="char-inspector">
              <div class="char-visual-row">
                <div class="char-portrait-frame" id="char-portrait-box"></div>
                <div class="preview-box char-preview-box">
                  <canvas id="weapon-preview-canvas" width="280" height="230"></canvas>
                  <div class="preview-hint">\u30C9\u30E9\u30C3\u30B0\u30673D\u30E2\u30C7\u30EB\u56DE\u8EE2</div>
                </div>
              </div>
              <div class="inspector-info" id="inspector-info"></div>
              <div class="char-select-actions">
                <button id="btn-try-sandbox" class="btn-secondary btn-sandbox-try">\u81EA\u7531\u5B9F\u9A13\u5834\uFF08SANDBOX\uFF09\u3067\u8A66\u3059</button>
                <button id="btn-deploy-char" class="btn-primary btn-deploy">\u3053\u306E\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u3067\u51FA\u6483</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- BATTLE HUD -->
      <section id="screen-hud" class="screen-hud">
        <div class="hud-top">
          <div class="hud-top-left">
            <div id="hud-feed" class="hud-feed"></div>
            <div id="hud-quote" class="hud-quote"></div>
          </div>
          <div class="hud-top-center">
            <div id="hud-mode" class="hud-mode">SOUL BATTLE</div>
            <div id="hud-timer" class="hud-timer">05:00</div>
            <div id="hud-ranks" class="hud-ranks"></div>
          </div>
          <div class="hud-top-right">
            <div class="hud-top-right-btns">
              <button type="button" id="btn-hud-autoaim" class="hud-icon-btn hud-autoaim-btn" title="PC\u30AA\u30FC\u30C8\u30A8\u30A4\u30E0\u5207\u66FF\uFF08OFF\u6642\u3082Shift+\u653B\u6483/\u30B9\u30AD\u30EB\u3067\u4E00\u6642\u767A\u52D5\uFF09">\u{1F3AF} \u30AA\u30FC\u30C8\u30A8\u30A4\u30E0: OFF</button>
              <button id="btn-hud-pause" class="hud-icon-btn">\u30E1\u30CB\u30E5\u30FC / \u8A2D\u5B9A</button>
            </div>
            <div id="hud-sandbox-panel" class="hud-sandbox-panel" style="display:none">
              <div class="sb-header">
                <div class="sb-title-wrap">
                  <span class="sb-title">\u{1F9EA} \u5B9F\u9A13\u5834\u30D1\u30CD\u30EB</span>
                  <span id="sb-count" class="sb-count">CPU 0/${MAX_SANDBOX_CPUS}</span>
                </div>
                <button type="button" id="sb-btn-collapse" class="sb-collapse-btn">\u25B2 \u7573\u3080</button>
              </div>
              <div class="sb-body">
                <div class="sb-section">
                  <div class="sb-section-label">CPU\u53EC\u559A\uFF08\u4F55\u3067\u3082\u3042\u308A\uFF09</div>
                  <select id="sb-char-select" class="sb-char-select">
                    <option value="random">\u30AD\u30E3\u30E9\uFF1A\u30E9\u30F3\u30C0\u30E0</option>
                    ${CHARACTER_LIST.map((cid) => `<option value="${cid}">${CHARACTERS[cid].name}\uFF08${CHARACTERS[cid].jpName}\uFF09</option>`).join("")}
                  </select>
                  <div class="sb-spawn-col">
                    <button type="button" class="sb-btn sb-btn-passive" data-spawn="passive">
                      <span>\uFF0B \u653B\u6483\u306A\u3057CPU</span><small>\u4E0D\u52D5\u30FB\u7DF4\u7FD2\u7528</small>
                    </button>
                    <button type="button" class="sb-btn sb-btn-stationary" data-spawn="stationary_attack">
                      <span>\uFF0B \u79FB\u52D5\u306A\u3057\u653B\u6483CPU</span><small>\u56FA\u5B9A\u7832\u53F0\u30FB\u30D1\u30EA\u30A3\u7528</small>
                    </button>
                    <button type="button" class="sb-btn sb-btn-mobile" data-spawn="mobile_attack">
                      <span>\uFF0B \u79FB\u52D5\u3059\u308B\u653B\u6483CPU</span><small>\u901A\u5E38\u6226\u95D8AI</small>
                    </button>
                  </div>
                  <div class="sb-action-row">
                    <button type="button" id="sb-btn-ult" class="sb-btn sb-btn-ult">\u26A1 \u5FC5\u6BBA\u6280MAX</button>
                    <button type="button" id="sb-btn-clear" class="sb-btn sb-btn-clear">\u{1F5D1} CPU\u5168\u6D88\u53BB</button>
                  </div>
                </div>
                <div class="sb-section">
                  <div class="sb-section-label">\u4F55\u3067\u3082\u3042\u308A\u8A2D\u5B9A</div>
                  <div class="sb-toggles">
                    <label class="sb-toggle"><input type="checkbox" id="sb-inf-imag" checked /><span>\u7121\u9650\u7A7A\u60F3\u529B</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-no-cd" /><span>CD\u306A\u3057</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-invincible" /><span>\u30D7\u30EC\u30A4\u30E4\u30FC\u7121\u6575</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-auto-respawn" checked /><span>CPU\u81EA\u52D5\u5FA9\u6D3B</span></label>
                  </div>
                </div>
                <div class="sb-section">
                  <div class="sb-section-label">\u53EC\u559A\u4E2DCPU\uFF08\u500B\u5225\u6D88\u53BB\uFF09</div>
                  <div id="sb-cpu-list" class="sb-cpu-list"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="hud-cutin" class="hud-cutin"></div>
        <div id="hud-update-toast" class="hud-update-toast"></div>
        <div id="hud-prog-banner" class="hud-prog-banner"></div>
        <div id="hud-upload-card" class="hud-upload-card"></div>
        <div id="hud-hyper-badge" class="hud-hyper-badge" style="display:none">\u23E9 \xD71024</div>

        <div id="hud-click-menu" class="hud-click-menu" style="display:none">
          <div class="click-menu-head"><span>RIGHT-CLICK MENU</span><span id="hud-click-menu-timer">2.0s</span></div>
          <div class="click-menu-list">
            <button type="button" class="click-menu-btn" data-choice="move"><span>MOVE\uFF08\u77AC\u9593\u79FB\u52D5\uFF09</span><small>[1]</small></button>
            <button type="button" class="click-menu-btn" data-choice="protect"><span>PROTECT\uFF08\u30B7\u30FC\u30EB\u30C9\uFF09</span><small>[2]</small></button>
            <button type="button" class="click-menu-btn" data-choice="attack"><span>ATTACK\uFF08\u5468\u56F2\u653B\u6483\uFF09</span><small>[3]</small></button>
          </div>
        </div>

        <div id="hud-const-menu" class="hud-const-menu" style="display:none">
          <div class="const-menu-head"><span>\u{1F9F1} \u7D44\u307F\u7ACB\u3066\u30E1\u30CB\u30E5\u30FC</span><span id="hud-const-menu-timer">\u30D6\u30ED\u30C3\u30AF:0</span></div>
          <div class="const-menu-list">
            <button type="button" class="const-menu-btn" data-build="turret"><span>\u7832\u53F0\uFF08\u81EA\u52D5\u5C04\u6483\u30FB3\u500B\uFF09</span><small>[1]</small></button>
            <button type="button" class="const-menu-btn" data-build="jumppad"><span>\u30B8\u30E3\u30F3\u30D7\u53F0\uFF08\u969C\u5BB3\u7269\u8D8A\u3048\u30FB2\u500B\uFF09</span><small>[2]</small></button>
            <button type="button" class="const-menu-btn" data-build="shelter"><span>\u9632\u5FA1\u30B7\u30A7\u30EB\u30BF\u30FC\uFF08\u88AB\u30C0\u30E1\u6E1B\u30FB3\u500B\uFF09</span><small>[3]</small></button>
          </div>
        </div>

        <div id="hud-respawn" class="hud-respawn" style="display:none">
          <div class="respawn-card">
            <div class="respawn-label">K.O. // \u7A7A\u60F3\u518D\u69CB\u7BC9\u4E2D</div>
            <div class="respawn-count"><span id="hud-respawn-num">5</span>\u79D2\u5F8C\u306B\u5FA9\u5E30</div>
          </div>
        </div>

        <div class="hud-bottom">
          <div class="hud-bars-panel">
            <div class="hud-soul-row">
              <span id="hud-soul-label" class="hud-soul-label">REI</span>
              <span id="hud-passive-badge" class="hud-passive-badge">P: \u30B3\u30F3\u30DC\u30AF\u30ED\u30C3\u30AF</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">HP</span>
              <div class="bar-track"><div id="hud-hp-fill" class="bar-fill bar-hp"></div></div>
              <span id="hud-hp-text" class="bar-val">120 / 120</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">\u7A7A\u60F3\u529B</span>
              <div class="bar-track"><div id="hud-imag-fill" class="bar-fill bar-imag"></div></div>
              <span id="hud-imag-text" class="bar-val">100 / 100</span>
            </div>
            <div class="bar-row" id="hud-release-row" style="display:none">
              <span class="bar-tag" style="color:#c084fc">\u89E3\u653E\u4E2D</span>
              <div class="bar-track"><div id="hud-release-fill" class="bar-fill bar-release"></div></div>
              <span id="hud-release-text" class="bar-val">12.0s</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">\u5FC5\u6BBA\u6280</span>
              <div class="bar-track"><div id="hud-ult-fill" class="bar-fill bar-ult"></div></div>
              <span id="hud-ult-text" class="bar-val">0%</span>
            </div>
            <div id="hud-null-fatigue" class="hud-null-fatigue" style="display:none"></div>
            <div id="hud-prog-balance" class="hud-prog-balance" style="display:none"></div>
            <div id="hud-editor-stats" class="hud-editor-stats" style="display:none"></div>
            <div id="hud-creative-strip" class="hud-creative-strip" style="display:none"></div>
            <div id="hud-resonance-strip" class="hud-resonance-strip" style="display:none"></div>
          </div>

          <div class="hud-skills-panel">
            <div class="skill-chip">
              <span class="skill-key">Space</span>
              <span class="skill-name">\u56DE\u907F</span>
              <span id="hud-cd-dash" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">\u53F3\u30AF\u30EA\u30C3\u30AF</span>
              <span class="skill-name">\u30D1\u30EA\u30A3</span>
              <span id="hud-cd-parry" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">F</span>
              <span id="hud-release-name" class="skill-name">\u2726 \u7A7A\u60F3\u89E3\u653E</span>
              <span id="hud-cd-release" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">Q</span>
              <span id="hud-q-name" class="skill-name">\u30B9\u30AD\u30EB1</span>
              <span id="hud-cd-q" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">E</span>
              <span id="hud-e-name" class="skill-name">\u30B9\u30AD\u30EB2</span>
              <span id="hud-cd-e" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip skill-chip-ult">
              <span class="skill-key">R</span>
              <span id="hud-r-name" class="skill-name">\u5FC5\u6BBA\u6280</span>
              <span id="hud-cd-r" class="skill-cd">0%</span>
            </div>
          </div>

          <div class="hud-weapons-panel" id="hud-weapon-slots" style="display:none">
            <button class="weapon-slot-btn" data-slot="0"><span class="slot-num">1</span><span class="slot-wname"></span></button>
            <button class="weapon-slot-btn" data-slot="1"><span class="slot-num">2</span><span class="slot-wname"></span></button>
            <button class="weapon-slot-btn" data-slot="2"><span class="slot-num">3</span><span class="slot-wname"></span></button>
          </div>
        </div>
      </section>

      <!-- RESULT SCREEN -->
      <section id="screen-result" class="screen-overlay screen-result">
        <div class="result-panel">
          <div id="result-mode-badge" class="lab-badge">SOUL BATTLE \u2014 CITY CROSSING</div>
          <h2 id="result-headline">BATTLE FINISHED</h2>
          <div id="result-list" class="result-list"></div>
          <div class="result-actions">
            <button id="btn-rematch" class="btn-primary">\u3082\u3046\u4E00\u5EA6\u6226\u3046</button>
            <button id="btn-result-title" class="btn-secondary">\u30BF\u30A4\u30C8\u30EB\u3078\u623B\u308B</button>
          </div>
        </div>
      </section>

      <!-- PAUSE MODAL -->
      <div id="modal-pause" class="modal-backdrop" style="display:none">
        <div class="modal-card">
          <h3>\u4E00\u6642\u505C\u6B62 // PAUSE</h3>
          <div class="modal-btns">
            <button id="btn-resume" class="btn-primary">\u6226\u95D8\u306B\u623B\u308B</button>
            <button id="btn-pause-settings" class="btn-secondary">\u8A2D\u5B9A\u3092\u958B\u304F</button>
            <button id="btn-pause-title" class="btn-secondary">\u30BF\u30A4\u30C8\u30EB\u3078\u623B\u308B</button>
          </div>
        </div>
      </div>

      <!-- SETTINGS MODAL -->
      <div id="modal-settings" class="modal-backdrop" style="display:none">
        <div class="modal-card modal-settings-card">
          <div class="panel-header">
            <h3>\u30B7\u30B9\u30C6\u30E0\u8A2D\u5B9A // SETTINGS</h3>
            <button id="btn-settings-close" class="btn-secondary">\u9589\u3058\u308B</button>
          </div>
          <div class="settings-grid">
            <label class="set-row">
              <span>\u30B0\u30E9\u30D5\u30A3\u30C3\u30AF\u54C1\u8CEA\u30D7\u30EA\u30BB\u30C3\u30C8</span>
              <select id="set-preset">
                <option value="low">LOW (30FPS\u8EFD\u91CF\u30FBiPad\u7701\u96FB\u529B)</option>
                <option value="medium">MEDIUM (60FPS\u30FB\u6A19\u6E96)</option>
                <option value="high">HIGH (60FPS\u30FB\u9AD8\u753B\u8CEA)</option>
              </select>
            </label>
            <label class="set-row">
              <span>30FPS\u63CF\u753B\u30AD\u30E3\u30C3\u30D7\uFF08\u7269\u7406\u30FB\u5224\u5B9A\u306F60Hz\u56FA\u5B9A\uFF09</span>
              <input type="checkbox" id="set-fps30" />
            </label>
            <label class="set-row">
              <span>CPU\u96E3\u6613\u5EA6</span>
              <select id="set-diff">
                <option value="easy">EASY</option>
                <option value="normal">NORMAL</option>
                <option value="hard">HARD</option>
                <option value="expert">EXPERT</option>
              </select>
            </label>
            <label class="set-row">
              <span>BGM\u97F3\u91CF</span>
              <input type="range" id="set-bgm" min="0" max="1" step="0.05" />
            </label>
            <label class="set-row">
              <span>\u52B9\u679C\u97F3(SFX)\u97F3\u91CF</span>
              <input type="range" id="set-sfx" min="0" max="1" step="0.05" />
            </label>
            <label class="set-row">
              <span>\u30DF\u30E5\u30FC\u30C8</span>
              <input type="checkbox" id="set-mute" />
            </label>
            <label class="set-row">
              <span>\u30BF\u30C3\u30C1\u64CD\u4F5CUI\u8868\u793A</span>
              <select id="set-touch">
                <option value="auto">\u81EA\u52D5\u691C\u51FA</option>
                <option value="on">\u5E38\u6642\u8868\u793A</option>
                <option value="off">\u975E\u8868\u793A</option>
              </select>
            </label>
            <label class="set-row">
              <span>PC\u30AA\u30FC\u30C8\u30A8\u30A4\u30E0\uFF08\u30AF\u30A4\u30C3\u30AF\u30D5\u30A1\u30A4\u30A2\uFF09\u203BOFF\u6642\u3082Shift\u3067\u767A\u52D5</span>
              <input type="checkbox" id="set-autoaim" />
            </label>
          </div>
        </div>
      </div>
    `;
    this.hudTimerEl = this.root.querySelector("#hud-timer");
    this.hudModeEl = this.root.querySelector("#hud-mode");
    this.hudRankEl = this.root.querySelector("#hud-ranks");
    this.hudFeedEl = this.root.querySelector("#hud-feed");
    this.hudQuoteEl = this.root.querySelector("#hud-quote");
    this.hudHpFill = this.root.querySelector("#hud-hp-fill");
    this.hudHpText = this.root.querySelector("#hud-hp-text");
    this.hudImagFill = this.root.querySelector("#hud-imag-fill");
    this.hudImagText = this.root.querySelector("#hud-imag-text");
    this.hudReleaseRow = this.root.querySelector("#hud-release-row");
    this.hudReleaseFill = this.root.querySelector("#hud-release-fill");
    this.hudReleaseText = this.root.querySelector("#hud-release-text");
    this.hudUltFill = this.root.querySelector("#hud-ult-fill");
    this.hudUltText = this.root.querySelector("#hud-ult-text");
    this.hudSoulLabel = this.root.querySelector("#hud-soul-label");
    this.hudPassiveBadge = this.root.querySelector("#hud-passive-badge");
    this.hudNullFatigueEl = this.root.querySelector("#hud-null-fatigue");
    this.hudProgBalanceEl = this.root.querySelector("#hud-prog-balance");
    this.hudEditorStatsEl = this.root.querySelector("#hud-editor-stats");
    this.hudResonanceStripEl = this.root.querySelector("#hud-resonance-strip");
    this.hudUpdateToastEl = this.root.querySelector("#hud-update-toast");
    this.hudProgBannerEl = this.root.querySelector("#hud-prog-banner");
    this.hudUploadCardEl = this.root.querySelector("#hud-upload-card");
    this.hudHyperBadgeEl = this.root.querySelector("#hud-hyper-badge");
    this.hudClickMenuEl = this.root.querySelector("#hud-click-menu");
    this.hudClickMenuTimer = this.root.querySelector("#hud-click-menu-timer");
    this.hudCreativeStripEl = this.root.querySelector("#hud-creative-strip");
    this.hudConstMenuEl = this.root.querySelector("#hud-const-menu");
    this.hudConstMenuTimer = this.root.querySelector("#hud-const-menu-timer");
    this.hudRespawnEl = this.root.querySelector("#hud-respawn");
    this.hudRespawnNum = this.root.querySelector("#hud-respawn-num");
    this.hudCutInEl = this.root.querySelector("#hud-cutin");
    this.hudWeaponsPanel = this.root.querySelector("#hud-weapon-slots");
    this.hudSlots = Array.from(this.root.querySelectorAll("#hud-weapon-slots .weapon-slot-btn"));
    this.hudCdDash = this.root.querySelector("#hud-cd-dash");
    this.hudCdParry = this.root.querySelector("#hud-cd-parry");
    this.hudCdRelease = this.root.querySelector("#hud-cd-release");
    this.hudReleaseName = this.root.querySelector("#hud-release-name");
    this.hudCdQ = this.root.querySelector("#hud-cd-q");
    this.hudCdE = this.root.querySelector("#hud-cd-e");
    this.hudCdR = this.root.querySelector("#hud-cd-r");
    this.hudQName = this.root.querySelector("#hud-q-name");
    this.hudEName = this.root.querySelector("#hud-e-name");
    this.hudRName = this.root.querySelector("#hud-r-name");
    this.hudSandboxPanel = this.root.querySelector("#hud-sandbox-panel");
    this.sbCountEl = this.root.querySelector("#sb-count");
    this.sbCharSelect = this.root.querySelector("#sb-char-select");
    this.sbSpawnBtns = Array.from(this.root.querySelectorAll("#hud-sandbox-panel [data-spawn]"));
    this.sbCpuListEl = this.root.querySelector("#sb-cpu-list");
    this.sbInfImagInput = this.root.querySelector("#sb-inf-imag");
    this.sbNoCdInput = this.root.querySelector("#sb-no-cd");
    this.sbInvincibleInput = this.root.querySelector("#sb-invincible");
    this.sbAutoRespawnInput = this.root.querySelector("#sb-auto-respawn");
    this.previewCanvas = this.root.querySelector("#weapon-preview-canvas");
    this.bindEvents();
    this.refreshTitleUI();
    this.refreshCharacterSelectUI();
    this.refreshSettingsUI();
  }
  bindEvents() {
    this.hudSandboxPanel.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.hudSandboxPanel.addEventListener("mousedown", (e) => e.stopPropagation());
    const collapseBtn = this.root.querySelector("#sb-btn-collapse");
    collapseBtn.addEventListener("click", () => {
      this.sandboxCollapsed = !this.sandboxCollapsed;
      this.hudSandboxPanel.classList.toggle("collapsed", this.sandboxCollapsed);
      collapseBtn.textContent = this.sandboxCollapsed ? "\u25BC \u5C55\u958B" : "\u25B2 \u7573\u3080";
    });
    this.sbSpawnBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const behavior = btn.dataset.spawn;
        const charChoice = this.sbCharSelect.value;
        if (behavior) this.cb.onSpawnSandboxCpu(behavior, charChoice);
      });
    });
    this.root.querySelector("#sb-btn-ult").addEventListener("click", () => {
      this.cb.onFillSandboxUlt();
    });
    this.root.querySelector("#sb-btn-clear").addEventListener("click", () => {
      this.cb.onClearSandboxCpus();
    });
    this.sbCpuListEl.addEventListener("click", (e) => {
      const target = e.target?.closest(".sb-cpu-del");
      const delId = target?.dataset.delId;
      if (delId) {
        this.cb.onRemoveSandboxCpu(delId);
      }
    });
    this.sbInfImagInput.addEventListener("change", () => {
      this.cb.onUpdateSandboxSettings({ infiniteImagination: this.sbInfImagInput.checked });
    });
    this.sbNoCdInput.addEventListener("change", () => {
      this.cb.onUpdateSandboxSettings({ noCooldowns: this.sbNoCdInput.checked });
    });
    this.sbInvincibleInput.addEventListener("change", () => {
      this.cb.onUpdateSandboxSettings({ playerInvincible: this.sbInvincibleInput.checked });
    });
    this.sbAutoRespawnInput.addEventListener("change", () => {
      this.cb.onUpdateSandboxSettings({ autoRespawnCpu: this.sbAutoRespawnInput.checked });
    });
    this.root.querySelectorAll("#hud-click-menu .click-menu-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const choice = btn.dataset.choice;
        if (choice) this.cb.onSelectClickMenu(choice);
      });
    });
    this.root.querySelectorAll("#hud-const-menu .const-menu-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.disabled) return;
        const choice = btn.dataset.build;
        if (choice) this.cb.onSelectConstBuild(choice);
      });
    });
    this.root.querySelectorAll("#title-modes .mode-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.save.mode = btn.dataset.mode;
        this.refreshTitleUI();
      });
    });
    this.root.querySelector("#btn-start").addEventListener("click", () => {
      this.cb.onStartMatch(this.save.mode);
    });
    this.root.querySelector("#btn-loadout").addEventListener("click", () => {
      this.cb.onOpenCharacterSelect();
    });
    this.root.querySelector("#btn-settings").addEventListener("click", () => this.toggleSettings(true));
    this.root.querySelector("#btn-loadout-back").addEventListener("click", () => this.cb.onCloseCharacterSelect());
    this.root.querySelector("#btn-try-sandbox").addEventListener("click", () => {
      this.cb.onStartMatch("sandbox");
    });
    this.root.querySelector("#btn-deploy-char").addEventListener("click", () => {
      this.cb.onStartMatch(this.save.mode);
    });
    const hudAutoAimBtn = this.root.querySelector("#btn-hud-autoaim");
    hudAutoAimBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    hudAutoAimBtn.addEventListener("mousedown", (e) => e.stopPropagation());
    hudAutoAimBtn.addEventListener("click", () => {
      const next = {
        ...this.save.settings,
        pcAutoAim: !this.save.settings.pcAutoAim
      };
      this.save.settings = next;
      this.cb.onUpdateSettings(next);
      this.refreshSettingsUI();
    });
    this.root.querySelector("#btn-hud-pause").addEventListener("click", () => this.cb.onPauseToggle());
    this.hudSlots.forEach((btn) => {
      btn.addEventListener("click", () => this.cb.onSwitchWeaponSlot(Number(btn.dataset.slot)));
    });
    this.root.querySelector("#btn-resume").addEventListener("click", () => this.cb.onPauseToggle());
    this.root.querySelector("#btn-pause-settings").addEventListener("click", () => this.toggleSettings(true));
    this.root.querySelector("#btn-pause-title").addEventListener("click", () => {
      this.setPaused(false);
      this.cb.onReturnToTitle();
    });
    this.root.querySelector("#btn-rematch").addEventListener("click", () => this.cb.onStartMatch(this.save.mode));
    this.root.querySelector("#btn-result-title").addEventListener("click", () => this.cb.onReturnToTitle());
    this.root.querySelector("#btn-settings-close").addEventListener("click", () => this.toggleSettings(false));
    const presetSel = this.root.querySelector("#set-preset");
    const fps30Input = this.root.querySelector("#set-fps30");
    presetSel.addEventListener("change", () => {
      const preset = presetSel.value;
      fps30Input.checked = preset === "low";
      readSettings();
    });
    const readSettings = () => {
      const preset = presetSel.value;
      const next = {
        qualityPreset: preset,
        fps30Mode: fps30Input.checked,
        highQuality: preset === "high",
        difficulty: this.root.querySelector("#set-diff").value,
        bgmVolume: parseFloat(this.root.querySelector("#set-bgm").value),
        sfxVolume: parseFloat(this.root.querySelector("#set-sfx").value),
        muted: this.root.querySelector("#set-mute").checked,
        touchMode: this.root.querySelector("#set-touch").value,
        pcAutoAim: this.root.querySelector("#set-autoaim").checked
      };
      this.save.settings = next;
      this.cb.onUpdateSettings(next);
      this.refreshSettingsUI();
    };
    ["#set-fps30", "#set-diff", "#set-bgm", "#set-sfx", "#set-mute", "#set-touch", "#set-autoaim"].forEach((sel) => {
      this.root.querySelector(sel).addEventListener("change", readSettings);
      this.root.querySelector(sel).addEventListener("input", readSettings);
    });
  }
  toggleSettings(open) {
    this.settingsOpen = open;
    this.root.querySelector("#modal-settings").style.display = open ? "flex" : "none";
    if (open) this.refreshSettingsUI();
  }
  refreshTitleUI() {
    this.root.querySelectorAll("#title-modes .mode-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === this.save.mode);
    });
    const cDef = CHARACTERS[this.save.selectedCharacter];
    const wDef = WEAPONS[cDef.weapons[0]];
    const banter = cDef.banter.lobby[this.lobbyBanterIdx % cDef.banter.lobby.length];
    const strip = this.root.querySelector("#title-loadout-strip");
    const isNull = cDef.id === "null";
    strip.innerHTML = `
      <div class="title-dreamer-avatar" style="border-color:${cDef.color}">
        ${renderCharacterPortraitSVG(cDef.id, true)}
      </div>
      <div class="title-dreamer-meta">
        <div class="title-dreamer-head">
          <span class="title-dreamer-name" style="color:${cDef.color}">${cDef.name} <small>${cDef.jpName}</small></span>
          <span class="strip-pill" style="border-color:${cDef.color}">\u7A7A\u60F3\u6B66\u5668\uFF1A${wDef.name}</span>
          <span class="strip-diff">CPU: ${DIFF_LABELS[this.save.settings.difficulty]}</span>
        </div>
        <div class="title-dreamer-role">${cDef.role} \uFF0F ${isNull ? "\u7D14\u7C8B\u7A7A\u60F3\uFF08\u30AF\u30ED\u30FC\u30F3\u9B42\u306A\u3057\uFF09" : `\u5BBF\u308B\u30AF\u30ED\u30FC\u30F3\u9B42\uFF1A<b>${wDef.soul.name}</b>\uFF08${wDef.soul.code}\uFF09`}</div>
        <div class="title-banter-box" style="border-left-color:${cDef.color}">
          <div><b style="color:${cDef.color}">${cDef.name}</b> ${banter.dreamerLine}</div>
          ${banter.soulLine ? `<div><b class="banter-soul-tag">\u9B42\u30FB${wDef.soul.name}</b> ${banter.soulLine}</div>` : ""}
        </div>
      </div>
    `;
  }
  refreshCharacterSelectUI() {
    const cards = this.root.querySelector("#weapon-cards");
    cards.innerHTML = CHARACTER_LIST.map((cid) => {
      const c2 = CHARACTERS[cid];
      const w2 = WEAPONS[c2.weapons[0]];
      const isSelected = cid === this.previewCharId;
      return `
        <button class="weapon-card char-card ${isSelected ? "selected" : ""}" data-cid="${cid}" style="--wcol:${c2.color}">
          <div class="char-card-thumb" style="border-color:${c2.color}">
            ${renderCharacterPortraitSVG(cid, true)}
          </div>
          <div class="char-card-text">
            <div class="wc-top">
              <span class="wc-en">${c2.codename}</span>
              ${isSelected ? `<span class="wc-badge">\u9078\u629E\u4E2D</span>` : ""}
            </div>
            <div class="wc-name">${c2.name} <small>${c2.jpName}</small></div>
            <div class="wc-role">${c2.role}</div>
            <div class="char-card-weapon" style="color:${c2.color}">\u7A7A\u60F3\u6B66\u5668\uFF1A${w2.name} \uFF0F ${cid === "null" ? "\u30AF\u30ED\u30FC\u30F3\u9B42\u306A\u3057" : `\u9B42\uFF1A${w2.soul.name}`}</div>
          </div>
        </button>
      `;
    }).join("");
    cards.querySelectorAll(".char-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.cid;
        this.previewCharId = cid;
        this.save.selectedCharacter = cid;
        this.lobbyBanterIdx = (this.lobbyBanterIdx + 1) % CHARACTERS[cid].banter.lobby.length;
        this.cb.onSelectCharacter(cid);
        this.cb.onPreviewCharacter(cid);
        this.refreshCharacterSelectUI();
        this.refreshTitleUI();
      });
    });
    const c = CHARACTERS[this.previewCharId];
    const w = WEAPONS[c.weapons[0]];
    const banter = c.banter.lobby[this.lobbyBanterIdx % c.banter.lobby.length];
    const isNull = c.id === "null";
    const portraitBox = this.root.querySelector("#char-portrait-box");
    portraitBox.innerHTML = `
      <div class="portrait-card" style="border-color:${c.color}">
        ${renderCharacterPortraitSVG(c.id, false)}
        <div class="portrait-caption">
          <div class="portrait-name" style="color:${c.color}">${c.name} <small>${c.jpName}</small></div>
          <div class="portrait-role">${c.role}</div>
        </div>
      </div>
    `;
    const insp = this.root.querySelector("#inspector-info");
    insp.innerHTML = `
      <div class="insp-header-row">
        <div>
          <div class="insp-title" style="color:${c.color}">${c.name}\uFF08${c.jpName}\uFF09 <small>\u7A7A\u60F3\u6B66\u5668\uFF1A${w.name} [${w.enName}]</small></div>
          <div class="insp-summary">${c.summary}</div>
        </div>
      </div>

      <div class="insp-banter" style="border-left-color:${c.color}">
        <div class="insp-banter-head">
          <span>${isNull ? "DREAMER \u30BB\u30EA\u30D5" : "DREAMER \xD7 \u30AF\u30ED\u30FC\u30F3\u9B42 \u639B\u3051\u5408\u3044"}</span>
          <button type="button" id="btn-next-banter" class="btn-mini">\u5225\u306E\u4F1A\u8A71</button>
        </div>
        <div class="banter-line"><b style="color:${c.color}">${c.name}\uFF1A</b>${banter.dreamerLine}</div>
        ${banter.soulLine ? `<div class="banter-line"><b class="banter-soul-tag">\u9B42\u30FB${w.soul.name}\uFF1A</b>${banter.soulLine}</div>` : ""}
      </div>

      <div class="insp-soul">
        <div class="insp-soul-head"><b>${isNull ? "\u30AF\u30ED\u30FC\u30F3\u9B42\uFF1A\u306A\u3057\uFF08\u7D14\u7C8B\u7A7A\u60F3\uFF09" : `\u30AF\u30ED\u30FC\u30F3\u9B42\uFF1A${w.soul.name}`}</b> <small>(${w.soul.code})</small></div>
        <div class="insp-soul-grid">
          <span><b>\u6027\u683C\uFF1A</b>${w.soul.personality}</span>
          <span><b>\u8DA3\u5473\uFF1A</b>${w.soul.hobby}</span>
          <span><b>\u53E3\u7656\uFF1A</b>${w.soul.catchphrase}</span>
        </div>
        <div class="insp-affinity"><b>\u76F8\u6027\u30FB\u80CC\u666F\uFF1A</b>${c.affinityNote}</div>
      </div>

      <div class="insp-skills">
        <div class="skill-doc skill-doc-passive" style="border-left-color:${c.color}">
          <b style="color:${c.color}">[\u56FA\u6709\u30D1\u30C3\u30B7\u30D6] ${c.passive.name}</b>\uFF1A${c.passive.desc}
        </div>
        <div class="skill-doc"><b>[\u901A\u5E38 / \u30C1\u30E3\u30FC\u30B8]</b> ${c.normalDesc} \uFF0F ${c.chargeDesc}</div>
        <div class="skill-doc"><b>[\u30B9\u30AD\u30EB1 / Q] ${w.combat.skill1Name}</b>\uFF1A${w.combat.skill1Desc}</div>
        <div class="skill-doc"><b>[\u30B9\u30AD\u30EB2 / E] ${w.combat.skill2Name}</b>\uFF1A${w.combat.skill2Desc}</div>
        <div class="skill-doc"><b style="color:${c.color}">[\u5FC5\u6BBA\u6280 / R] ${w.combat.ultName}</b>\uFF1A${w.combat.ultDesc}</div>
        <div class="skill-doc"><b style="color:#c084fc">[\u7A7A\u60F3\u89E3\u653E / F]</b> ${c.releaseDesc}</div>
      </div>
    `;
    insp.querySelector("#btn-next-banter")?.addEventListener("click", () => {
      this.lobbyBanterIdx = (this.lobbyBanterIdx + 1) % c.banter.lobby.length;
      this.refreshCharacterSelectUI();
      this.refreshTitleUI();
    });
  }
  refreshSettingsUI() {
    const s = this.save.settings;
    this.root.querySelector("#set-preset").value = s.qualityPreset ?? "high";
    this.root.querySelector("#set-fps30").checked = s.fps30Mode;
    this.root.querySelector("#set-diff").value = s.difficulty;
    this.root.querySelector("#set-bgm").value = String(s.bgmVolume);
    this.root.querySelector("#set-sfx").value = String(s.sfxVolume);
    this.root.querySelector("#set-mute").checked = s.muted;
    this.root.querySelector("#set-touch").value = s.touchMode;
    const autoAimInput = this.root.querySelector("#set-autoaim");
    if (autoAimInput) autoAimInput.checked = Boolean(s.pcAutoAim);
    const hudAutoAimBtn = this.root.querySelector("#btn-hud-autoaim");
    if (hudAutoAimBtn) {
      const on = Boolean(s.pcAutoAim);
      hudAutoAimBtn.textContent = on ? "\u{1F3AF} \u30AA\u30FC\u30C8\u30A8\u30A4\u30E0: ON" : "\u{1F3AF} \u30AA\u30FC\u30C8\u30A8\u30A4\u30E0: OFF";
      hudAutoAimBtn.classList.toggle("is-on", on);
    }
  }
  isSettingsOpen() {
    return this.settingsOpen;
  }
  isPaused() {
    return this.paused;
  }
};

// src/platform.ts
var STORAGE_KEY = "phantom_vessel_save_v2";
var VALID_CHARACTERS = new Set(CHARACTER_LIST);
var DEFAULT_SETTINGS = {
  qualityPreset: "high",
  fps30Mode: false,
  highQuality: true,
  difficulty: "normal",
  bgmVolume: 0.45,
  sfxVolume: 0.65,
  muted: false,
  touchMode: "auto",
  pcAutoAim: false
};
var DEFAULT_SAVE = {
  schemaVersion: 2,
  selectedCharacter: "rei",
  mode: "soul_battle",
  settings: { ...DEFAULT_SETTINGS },
  records: {
    matchesPlayed: 0,
    wins: 0,
    totalKOs: 0,
    bestKOs: 0
  }
};
var memFallback = /* @__PURE__ */ new Map();
function sanitizeSave(raw) {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw;
  let selectedCharacter = "rei";
  if (obj.selectedCharacter && VALID_CHARACTERS.has(obj.selectedCharacter)) {
    selectedCharacter = obj.selectedCharacter;
  } else if (Array.isArray(obj.loadout) && obj.loadout[0] && obj.loadout[0] in WEAPON_TO_CHARACTER) {
    selectedCharacter = WEAPON_TO_CHARACTER[obj.loadout[0]];
  }
  const rawSettings = obj.settings && typeof obj.settings === "object" ? obj.settings : {};
  const inferredPreset = ["low", "medium", "high"].includes(String(rawSettings.qualityPreset)) ? rawSettings.qualityPreset : rawSettings.fps30Mode || rawSettings.highQuality === false ? "low" : "high";
  const settings = {
    qualityPreset: inferredPreset,
    fps30Mode: inferredPreset === "low" ? true : Boolean(rawSettings.fps30Mode),
    highQuality: inferredPreset === "high",
    difficulty: ["easy", "normal", "hard", "expert"].includes(String(rawSettings.difficulty)) ? rawSettings.difficulty : "normal",
    bgmVolume: Number.isFinite(rawSettings.bgmVolume) ? Math.max(0, Math.min(1, Number(rawSettings.bgmVolume))) : DEFAULT_SETTINGS.bgmVolume,
    sfxVolume: Number.isFinite(rawSettings.sfxVolume) ? Math.max(0, Math.min(1, Number(rawSettings.sfxVolume))) : DEFAULT_SETTINGS.sfxVolume,
    muted: Boolean(rawSettings.muted),
    touchMode: ["auto", "on", "off"].includes(String(rawSettings.touchMode)) ? rawSettings.touchMode : "auto",
    pcAutoAim: Boolean(rawSettings.pcAutoAim)
  };
  const rawRec = obj.records && typeof obj.records === "object" ? obj.records : {};
  return {
    schemaVersion: 2,
    selectedCharacter,
    mode: ["soul_battle", "team_battle", "duel", "sandbox"].includes(String(obj.mode)) ? obj.mode : "soul_battle",
    settings,
    records: {
      matchesPlayed: Number.isFinite(rawRec.matchesPlayed) ? Number(rawRec.matchesPlayed) : 0,
      wins: Number.isFinite(rawRec.wins) ? Number(rawRec.wins) : 0,
      totalKOs: Number.isFinite(rawRec.totalKOs) ? Number(rawRec.totalKOs) : 0,
      bestKOs: Number.isFinite(rawRec.bestKOs) ? Number(rawRec.bestKOs) : 0
    }
  };
}
async function loadSaveData() {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const raw = await Promise.race([
        pfStorage.get(STORAGE_KEY, void 0),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]);
      if (raw) return sanitizeSave(raw);
    } else {
      const text = tryLocalStorageGet(STORAGE_KEY) ?? memFallback.get(STORAGE_KEY);
      if (text) return sanitizeSave(JSON.parse(text));
    }
  } catch {
  }
  return structuredClone(DEFAULT_SAVE);
}
async function persistSaveData(data) {
  const clean = sanitizeSave(data);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set(STORAGE_KEY, clean);
      return;
    }
  } catch {
  }
  const serialized = JSON.stringify(clean);
  memFallback.set(STORAGE_KEY, serialized);
  tryLocalStorageSet(STORAGE_KEY, serialized);
}
function registerAutoSave(getSave) {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.onAutoSave) {
    return pfStorage.onAutoSave(() => ({ [STORAGE_KEY]: sanitizeSave(getSave()) }), {
      intervalMs: 15e3
    });
  }
  return () => {
  };
}
function tryLocalStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function tryLocalStorageSet(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
  }
}

// src/main.ts
import { OnlineClient } from "./online.js?v=17";
class PhantomVesselApp {
    online;
    sim = new BattleSimulation();
    cpu = new CpuController();
    renderer3d;
    weaponPreview;
    input;
    audio;
    ui;
    save = structuredClone(DEFAULT_SAVE);
    screen = 'title';
    paused = false;
    lastFrameMs = 0;
    accumulator = 0;
    renderAccum = 0;
    constructor() {
        const canvas = document.getElementById('game-canvas');
        const uiRoot = document.getElementById('ui-root');
        this.audio = new AudioManager(this.save.settings);
        this.renderer3d = new BattleRenderer3D(canvas, this.save.settings);
        this.input = new InputManager(canvas, (ndcX, ndcY) => this.renderer3d.raycastGround(ndcX, ndcY), () => this.togglePause(), () => this.audio.unlock(), (action) => {
            const player = this.sim.getPlayer();
            return player ? this.sim.findAutoAimTarget(player, action) : null;
        });
        this.input.setPcAutoAim(this.save.settings.pcAutoAim);
        this.ui = new UIManager(uiRoot, this.save, {
            onStartMatch: (mode) => this.startMatch(mode),
            onOpenCharacterSelect: () => {
                this.audio.playClick();
                this.screen = 'loadout';
                this.ui.setScreen('loadout');
            },
            onCloseCharacterSelect: () => {
                this.audio.playClick();
                this.screen = 'title';
                this.ui.setScreen('title');
            },
            onSelectCharacter: (charId) => {
                this.audio.playClick();
                this.save.selectedCharacter = charId;
                void persistSaveData(this.save);
            },
            onPreviewCharacter: (charId) => {
                this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(charId));
            },
            onUpdateSettings: (settings) => this.applySettings(settings),
            onPauseToggle: () => this.togglePause(),
            onReturnToTitle: () => this.returnToTitle(),
            onSwitchWeaponSlot: (slot) => this.input.triggerSwitch(slot),
            onSelectClickMenu: (choice) => this.input.triggerClickMenuChoice(choice),
            onSelectConstBuild: (choice) => this.input.triggerConstBuildChoice(choice),
            onSpawnSandboxCpu: (behavior, charChoice) => {
                this.audio.playClick();
                this.sim.spawnSandboxCpu(behavior, charChoice);
                this.updateHandleState();
            },
            onRemoveSandboxCpu: (id) => {
                this.audio.playClick();
                this.sim.removeSandboxCpu(id);
                this.updateHandleState();
            },
            onClearSandboxCpus: () => {
                this.audio.playClick();
                this.sim.clearSandboxCpus();
                this.updateHandleState();
            },
            onUpdateSandboxSettings: (partial) => {
                this.audio.playClick();
                this.sim.setSandboxSettings(partial);
                this.updateHandleState();
            },
            onFillSandboxUlt: () => {
                this.audio.playPickup();
                this.sim.fillSandboxUlt();
                this.updateHandleState();
            },
        });
        this.online = new OnlineClient(this);
        this.weaponPreview = new WeaponPreview3D(this.ui.previewCanvas);
        this.wireSimEvents();
        this.exposeWindowGame();
        // Start live demo background on City Crossing immediately
        this.sim.reset('soul_battle', this.save.selectedCharacter);
        // Load 3D GLB assets and persisted save asynchronously without blocking boot
        void this.renderer3d.loadAssets().then(() => {
            this.renderer3d.resetVisuals();
            this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(this.save.selectedCharacter));
        });
        void loadSaveData().then((loaded) => {
            this.save = loaded;
            this.applySettings(this.save.settings, false);
            this.ui.syncSave(this.save);
            this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(this.save.selectedCharacter));
            registerAutoSave(() => this.save);
        });
        this.lastFrameMs = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }
    wireSimEvents() {
        this.sim.on('hit', (ev) => {
            const attacker = this.sim.fighters.find((f) => f.id === ev.attackerId);
            this.renderer3d.spawnBurst(ev.x, ev.y, ev.z, ev.color, ev.isHeavy ? 16 : 8, ev.isHeavy ? 10 : 6.5, attacker?.weaponId, ev.isHeavy ? 'heavy' : 'light');
            if (this.screen === 'playing' && (ev.targetId === (this.online?.active ? this.online.id : 'player') || ev.attackerId === (this.online?.active ? this.online.id : 'player'))) {
                this.audio.playHit(ev.isHeavy);
            }
        });
        this.sim.on('slash', (ev) => {
            this.renderer3d.spawnSlash(ev);
        });
        this.sim.on('dash', (ev) => {
            const fighter = this.sim.fighters.find((f) => f.id === ev.fighterId);
            this.renderer3d.spawnBurst(ev.x, 0.7, ev.z, ev.color, 8, 6, fighter?.weaponId, 'light');
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playDash();
            }
        });
        this.sim.on('skill', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, ev.color, 14, 8.5, ev.weaponId, 'heavy');
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playSkill(ev.weaponId);
            }
        });
        this.sim.on('ult', (ev) => {
            const fighter = this.sim.fighters.find((f) => f.name === ev.fighterName);
            this.renderer3d.spawnBurst(ev.x, 1.2, ev.z, WEAPONS[fighter?.weaponId ?? 'phone'].colorHex, 26, 13.5, fighter?.weaponId, 'ult');
            if (this.screen === 'playing') {
                this.ui.showCutIn(ev);
                this.audio.playUlt();
            }
        });
        this.sim.on('reflect', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.1, ev.z, ev.color, 14, 10, 'umbrella', 'heavy');
            if (this.screen === 'playing')
                this.audio.playReflect();
        });
        this.sim.on('deflect', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.05, ev.z, 0x38bdf8, 12, 9.5, undefined, 'light');
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playReflect();
            }
        });
        this.sim.on('parry_success', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.15, ev.z, 0xe0f2fe, 18, 11.5, undefined, 'heavy');
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playParrySuccess();
            }
        });
        this.sim.on('parry_fail', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, 0x94a3b8, 12, 7.5, undefined, 'light');
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playParryFail();
            }
        });
        this.sim.on('release', (ev) => {
            this.renderer3d.spawnBurst(ev.x, 1.1, ev.z, ev.active ? ev.color : 0xe2e8f0, ev.active ? 22 : 14, ev.active ? 11.5 : 7.0, ev.weaponId, ev.active ? 'ult' : 'light');
            if (ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.setReleaseLayer(ev.active);
                if (this.screen === 'playing') {
                    if (ev.active)
                        this.audio.playReleaseActivate();
                    else
                        this.audio.playReleaseEnd();
                }
            }
        });
        this.sim.on('pickup', (ev) => {
            const col = ev.effect === 'heal' ? 0x34d399 : ev.effect === 'speed' ? 0x38bdf8 : 0xf97316;
            this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, col, 12, 8, 'phone', 'light');
            if (this.screen === 'playing')
                this.audio.playPickup();
        });
        this.sim.on('ko', (ev) => {
            this.renderer3d.spawnBurst(ev.victim.x, 1.2, ev.victim.z, WEAPONS[ev.weaponId].colorHex, 24, 12, ev.weaponId, 'ult');
            if (this.screen === 'playing')
                this.audio.playKO();
        });
        this.sim.on('switch', (ev) => {
            if (this.screen === 'playing' && ev.fighterId === (this.online?.active ? this.online.id : 'player')) {
                this.audio.playSwitch();
            }
        });
        this.sim.on('quote', (ev) => {
            if (this.screen === 'playing') {
                this.ui.showQuote(ev);
            }
        });
        this.sim.on('prog_update_toast', (ev) => {
            if (this.screen === 'playing' && ev.isPlayer) {
                this.ui.showUpdateToast();
                this.audio.playUpdateToast();
            }
        });
        this.sim.on('prog_game_banner', (ev) => {
            if (this.screen === 'playing') {
                this.ui.showProgGameBanner(ev.kind, ev.fighterName);
                if (ev.kind === 'start')
                    this.audio.playGameStart();
                else
                    this.audio.playGameOver();
            }
        });
        this.sim.on('editor_pitch_slash', (ev) => {
            if (this.screen === 'playing') {
                this.audio.playPitchSlash(ev.pitchMult);
            }
        });
        this.sim.on('editor_upload_card', (ev) => {
            if (this.screen === 'playing') {
                this.ui.showUploadCard(ev.title, ev.likes, ev.comments, ev.fighterName);
                this.audio.playUploadSfx();
            }
        });
        this.sim.on('cattia_sfx', (ev) => {
            if (this.screen !== 'playing')
                return;
            if (ev.kind === 'meow')
                this.audio.playCatMeow(ev.pitch ?? 1.0);
            else if (ev.kind === 'purr')
                this.audio.playCatPurr();
            else
                this.audio.playCatScratch(ev.step ?? 0);
        });
        this.sim.on('lets_play_resonance', (ev) => {
            if (this.screen !== 'playing')
                return;
            if (ev.phase === 'start') {
                this.ui.showResonanceBanner(ev.progName, ev.editorName);
                this.audio.playResonanceStart();
            }
            else if (ev.phase === 'edit') {
                this.audio.playResonanceEdit();
            }
            else if (ev.phase === 'upload') {
                this.ui.showUploadCard(ev.title ?? '【神ゲー検証】新作ベータ版のバグ集まとめwww', ev.likes ?? 4, ev.comments ?? 3, `${ev.progName} × ${ev.editorName}`);
                this.audio.playUploadSfx();
            }
        });
        this.sim.on('creative_sfx', (ev) => {
            if (this.screen !== 'playing' || !ev.isPlayer)
                return;
            if (ev.kind === 'anim_flip')
                this.audio.playAnimFlip();
            else if (ev.kind === 'anim_word')
                this.audio.playAnimWord();
            else if (ev.kind === 'music_note')
                this.audio.playMusicNote(ev.rating ?? 'NORMAL');
            else if (ev.kind === 'bass_boost')
                this.audio.playBassBoost();
            else if (ev.kind === 'bpm_switch')
                this.audio.playBpmSwitch(ev.bpm ?? 120);
            else if (ev.kind === 'block_place')
                this.audio.playBlockPlace();
            else if (ev.kind === 'block_build')
                this.audio.playBlockBuild();
        });
        this.sim.on('special_resonance', (ev) => {
            if (this.screen !== 'playing')
                return;
            this.ui.showSpecialResonanceBanner(ev.title, ev.subtitle, ev.color);
            this.audio.playResonanceStart();
        });
        this.sim.on('time_strike_sfx', (ev) => {
            if (this.screen !== 'playing' || !ev.isPlayer)
                return;
            if (ev.kind === 'bowling_roll')
                this.audio.playBowlingRoll();
            else if (ev.kind === 'pin_crash')
                this.audio.playPinCrash(ev.count ?? 1);
            else if (ev.kind === 'strike')
                this.audio.playStrikeFanfare(false);
            else if (ev.kind === 'turkey')
                this.audio.playStrikeFanfare(true);
            else if (ev.kind === 'clock_tick')
                this.audio.playClockTick(ev.handStep ?? 0);
            else if (ev.kind === 'time_stop')
                this.audio.playTimeStop();
            else if (ev.kind === 'rewind')
                this.audio.playRewind();
            else if (ev.kind === 'midnight_bell')
                this.audio.playMidnightBell();
        });
        this.sim.on('bowler_banner', (ev) => {
            if (this.screen !== 'playing' || !ev.isPlayer)
                return;
            this.ui.showSpecialResonanceBanner(ev.text, ev.sub, ev.color, 'BOWLER');
        });
        this.sim.on('gameover', (ev) => {
            this.screen = 'gameover';
            this.audio.setReleaseLayer(false);
            this.input.setTouchVisibility(false, this.save.settings.touchMode);
            const player = this.sim.getPlayer();
            const playerRank = ev.rankings.findIndex((f) => f.isPlayer) + 1;
            if (player) {
                this.save.records.matchesPlayed++;
                if (playerRank === 1)
                    this.save.records.wins++;
                this.save.records.totalKOs += player.kos;
                this.save.records.bestKOs = Math.max(this.save.records.bestKOs, player.kos);
                void persistSaveData(this.save);
            }
            this.ui.showResults(ev.rankings, this.sim.mode);
            this.updateHandleState();
        });
    }
    startMatch(mode = this.save.mode) {
        if (this.online?.active && !this.online.starting)
            this.online.close();
        this.audio.unlock();
        this.audio.playClick();
        this.audio.startBGM();
        this.audio.setReleaseLayer(false);
        this.save.mode = mode;
        void persistSaveData(this.save);
        this.paused = false;
        this.screen = 'playing';
        this.cpu.difficulty = this.save.settings.difficulty;
        this.cpu.reset();
        this.sim.reset(mode, this.save.selectedCharacter);
        this.renderer3d.resetVisuals();
        this.input.clearState();
        this.ui.setScreen('playing');
        this.ui.updateHUD(this.sim);
        this.input.setTouchVisibility(true, this.save.settings.touchMode);
        this.updateHandleState();
    }
    selectCharacter(charId) {
        this.save.selectedCharacter = charId;
        void persistSaveData(this.save);
        this.ui.syncSave(this.save);
        this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(charId));
        if (this.screen === 'playing') {
            this.startMatch(this.sim.mode);
        }
        else {
            this.sim.reset('soul_battle', this.save.selectedCharacter);
            this.renderer3d.resetVisuals();
        }
        this.updateHandleState();
    }
    returnToTitle() {
        this.online?.close();
        this.audio.playClick();
        this.audio.setReleaseLayer(false);
        this.paused = false;
        this.screen = 'title';
        this.input.setTouchVisibility(false, this.save.settings.touchMode);
        this.sim.reset('soul_battle', this.save.selectedCharacter);
        this.renderer3d.resetVisuals();
        this.ui.setScreen('title');
        this.updateHandleState();
    }
    togglePause() {
        if (this.screen !== 'playing')
            return;
        this.paused = !this.paused;
        this.ui.setPaused(this.paused);
        this.input.setTouchVisibility(!this.paused, this.save.settings.touchMode);
    }
    applySettings(settings, persist = true) {
        this.save.settings = { ...settings };
        this.cpu.difficulty = settings.difficulty;
        this.audio.updateSettings(settings);
        this.renderer3d.applySettings(settings);
        this.input.setPcAutoAim(Boolean(settings.pcAutoAim));
        this.input.setTouchVisibility(this.screen === 'playing' && !this.paused, settings.touchMode);
        if (persist)
            void persistSaveData(this.save);
        this.updateHandleState();
    }
    stepSimulationOnce() {
        if (this.online?.active)
            return;
        const inputs = new Map();
        for (const f of this.sim.fighters) {
            if (f.isPlayer && this.screen === 'playing') {
                inputs.set(f.id, this.input.sampleInput(f.x, f.z, f.facingX, f.facingZ));
            }
            else {
                inputs.set(f.id, this.cpu.computeInput(this.sim, f, FIXED_DT));
            }
        }
        this.sim.step(FIXED_DT, inputs);
        this.updateHandleState();
    }
    hudAt = 0;
    lastDrawMs = 0;
    loop(_rafTime) {
        requestAnimationFrame(t => this.loop(t));
        const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - this.lastFrameMs) / 1000));
        this.lastFrameMs = now;
        const playing = this.screen === 'playing', title = this.screen === 'title', online = this.online?.active;
        if (document.hidden) {
            this.accumulator = 0;
            this.renderAccum = 0;
            return;
        }
        if (online && playing) {
            this.online.step();
            this.accumulator = 0;
        }
        else if (playing && !this.paused) {
            this.accumulator += dt;
            let steps = 0;
            while (this.accumulator >= FIXED_DT && steps < 6) {
                this.stepSimulationOnce();
                this.accumulator -= FIXED_DT;
                steps++;
            }
            if (steps >= 6)
                this.accumulator = 0;
        }
        else
            this.accumulator = 0;
        if ((title && !this.online.panel.hidden) || this.screen === 'gameover')
            return;
        const period = title ? 1 / 15 : (!playing || this.save.settings.fps30Mode || this.save.settings.qualityPreset === 'low') ? 1 / 30 : 1 / 60;
        this.renderAccum += dt;
        if (this.renderAccum < period - .001)
            return;
        const renderDt = Math.min(.1, this.lastDrawMs ? (now - this.lastDrawMs) / 1000 : this.renderAccum);
        this.lastDrawMs = now;
        this.renderAccum = Math.max(0, Math.min(period, this.renderAccum - period));
        if (this.screen === 'loadout') {
            this.weaponPreview.render(renderDt);
            return;
        }
        const player = this.sim.getPlayer(), aimPreview = playing && !this.paused ? this.input.getAimPreview(player) : undefined;
        const draw = () => this.renderer3d.syncAndRender(this.sim, renderDt, !playing, aimPreview);
        if (online)
            this.online.render(this.sim, renderDt, draw);
        else
            draw();
        if (playing && now - this.hudAt >= 80) {
            this.hudAt = now;
            this.ui.updateHUD(this.sim);
            this.input.updateTouchHUD(player, this.sim);
            this.updateHandleState();
        }
    }
    predictedMoveSpeed(f) {
        return 9.2 * WEAPONS[f.weaponId].combat.moveSpeedMult * (isMeleeArchetype(f.characterId) ? MELEE_SPEED_MULT : 1);
    }
    exposeWindowGame() {
        const handle = {
            state: {
                screen: this.screen,
                mode: this.sim.mode,
                score: 0,
                lives: 1,
                timeRemaining: this.sim.timeRemaining,
                qualityPreset: this.save.settings.qualityPreset,
                autoAimEnabled: this.save.settings.pcAutoAim,
                player: {
                    characterId: this.save.selectedCharacter,
                    x: 0,
                    y: 0,
                    z: 0,
                    hp: 120,
                    maxHp: 120,
                    imagination: 100,
                    ultGauge: 0,
                    weaponId: 'phone',
                    imaginationReleased: false,
                    releaseTimer: 0,
                    releaseCooldown: 0,
                    universalParryTimer: 0,
                    universalParryCooldown: 0,
                    attackCooldown: 0,
                    normalFatigueMult: 1.0,
                    deflectCooldown: 0,
                    passiveActive: false,
                    hitStopTimer: 0,
                    unknownState: 'NORMAL',
                    unknownSeparatedTimer: 0,
                    unknownPossessedTimer: 0,
                    skill1Cooldown: 0,
                    skill2Cooldown: 0,
                    ultCooldown: 0,
                    skill1Active: false,
                    skill2Active: false,
                    ultActive: false,
                    unknownSoulHp: null,
                    nullForm: 'blade',
                    clickMenuTimer: 0,
                    progChaos: 50,
                    progMode: 'BALANCED',
                    progOptimizeTimer: 0,
                    editorLikes: 0,
                    editorComments: 0,
                    editorPitchMult: 1.0,
                    editorGlassesLost: false,
                    editorInStudio: false,
                    animFrameTier: 24,
                    animOverdriveTimer: 0,
                    musicBpm: 120,
                    musicLastRating: '',
                    musicClimaxTimer: 0,
                    constBlockCount: 0,
                    constMenuTimer: 0,
                    constTitanTimer: 0,
                    constTitanHp: 0,
                    bowlerPinsStanding: 0,
                    bowlerFrameThrow: 0,
                    bowlerStrikeStreak: 0,
                    bowlerNextBonus: 'none',
                    bowlerUltScore: 0,
                    bowlerInMyLane: false,
                    bowlerCurveSpin: 0.45,
                    chronosHandStep: 0,
                    chronosClockHours: 0,
                    chronosTimeStopTimer: 0,
                    chronosInTimeDominion: false,
                    team: 0,
                    resonanceGauge: 0,
                    resonanceActive: false,
                    resonanceKind: null,
                    resonanceLikes: 0,
                    resonanceComments: 0,
                    resonanceGimmickSpeed: 1.0,
                    kos: 0,
                    deaths: 0,
                    alive: true,
                },
                fighterCount: 8,
                activeProjectiles: 0,
                activeZones: 0,
                sandbox: {
                    infiniteImagination: true,
                    noCooldowns: false,
                    playerInvincible: false,
                    autoRespawnCpu: true,
                },
                cpus: [],
            },
            sim: (seconds) => {
                const steps = Math.max(1, Math.round(seconds / FIXED_DT));
                for (let i = 0; i < steps; i++) {
                    this.stepSimulationOnce();
                }
            },
            pause: () => {
                this.paused = true;
                this.ui.setPaused(true);
            },
            resume: () => {
                this.paused = false;
                this.ui.setPaused(false);
            },
            startMatch: (mode) => this.startMatch(mode),
            selectCharacter: (charId) => this.selectCharacter(charId),
            selectWeapon: (slot) => this.input.triggerSwitch(slot),
            setTouchMode: (mode) => {
                this.save.settings.touchMode = mode;
                this.input.setTouchVisibility(this.screen === 'playing' && !this.paused, mode);
            },
            setAutoAim: (enabled) => {
                this.applySettings({
                    ...this.save.settings,
                    pcAutoAim: Boolean(enabled),
                });
                this.ui.syncSave(this.save);
            },
            setQualityPreset: (preset) => {
                this.applySettings({
                    ...this.save.settings,
                    qualityPreset: preset,
                    fps30Mode: preset === 'low',
                    highQuality: preset === 'high',
                });
            },
            toggleRelease: () => this.input.triggerReleaseToggle(),
            triggerParry: () => this.input.triggerParry(),
            spawnSandboxCpu: (behavior, charId = 'random') => {
                const created = this.sim.spawnSandboxCpu(behavior, charId);
                this.updateHandleState();
                return created !== null;
            },
            removeSandboxCpu: (id) => {
                const ok = this.sim.removeSandboxCpu(id);
                this.updateHandleState();
                return ok;
            },
            clearSandboxCpus: () => {
                this.sim.clearSandboxCpus();
                this.updateHandleState();
            },
            setSandboxSettings: (partial) => {
                this.sim.setSandboxSettings(partial);
                this.updateHandleState();
            },
            fillSandboxUlt: () => {
                this.sim.fillSandboxUlt();
                this.updateHandleState();
            },
        };
        window.game = handle;
    }
    updateHandleState() {
        const h = window.game;
        const p = this.sim.getPlayer();
        if (!h || !p)
            return;
        h.state.screen = this.screen;
        h.state.mode = this.sim.mode;
        h.state.score = p.kos;
        h.state.lives = p.alive ? 1 : 0;
        h.state.timeRemaining = Math.round(this.sim.timeRemaining * 10) / 10;
        h.state.qualityPreset = this.save.settings.qualityPreset;
        h.state.autoAimEnabled = this.save.settings.pcAutoAim;
        h.state.player.characterId = p.characterId;
        h.state.player.x = Math.round(p.x * 100) / 100;
        h.state.player.y = Math.round(p.y * 100) / 100;
        h.state.player.z = Math.round(p.z * 100) / 100;
        h.state.player.hp = Math.round(p.hp);
        h.state.player.maxHp = p.maxHp;
        h.state.player.imagination = Math.round(p.imagination);
        h.state.player.ultGauge = Math.round(p.ultGauge);
        h.state.player.weaponId = p.weaponId;
        h.state.player.imaginationReleased = p.imaginationReleased;
        h.state.player.releaseTimer = Math.round(p.releaseTimer * 10) / 10;
        h.state.player.releaseCooldown = Math.round(p.releaseCooldown * 10) / 10;
        h.state.player.universalParryTimer = Math.round(p.universalParryTimer * 100) / 100;
        h.state.player.universalParryCooldown = Math.round(p.universalParryCooldown * 10) / 10;
        h.state.player.attackCooldown = Math.round(p.attackCooldown * 100) / 100;
        h.state.player.normalFatigueMult =
            p.characterId === 'null' || (p.characterId === 'unknown' && p.unknownPossessedTimer <= 0)
                ? 1.0
                : getCommonFatigueMultiplier(p.normalFatigueStacks);
        h.state.player.deflectCooldown = Math.round(p.deflectCooldown * 100) / 100;
        h.state.player.passiveActive = p.passiveReady || p.passiveBuffTimer > 0;
        h.state.player.hitStopTimer = Math.round(p.hitStopTimer * 1000) / 1000;
        h.state.player.unknownState = p.unknownState;
        h.state.player.unknownSeparatedTimer = Math.round(p.unknownSeparatedTimer * 10) / 10;
        h.state.player.unknownPossessedTimer = Math.round(p.unknownPossessedTimer * 10) / 10;
        h.state.player.skill1Cooldown = Math.round(p.skill1Cooldown * 10) / 10;
        h.state.player.skill2Cooldown = Math.round(p.skill2Cooldown * 10) / 10;
        h.state.player.ultCooldown = Math.round(p.ultCooldown * 10) / 10;
        h.state.player.skill1Active = this.sim.isSkill1Active(p) || p.skill1PendingCd;
        h.state.player.skill2Active = this.sim.isSkill2Active(p) || p.skill2PendingCd;
        h.state.player.ultActive = this.sim.isUltActive(p) || p.ultPendingCd;
        const playerSoul = this.sim.summons.find((s) => s.ownerId === p.id && s.kind === 'unknown_soul');
        h.state.player.unknownSoulHp = playerSoul ? Math.max(0, Math.round(playerSoul.hp)) : null;
        h.state.player.nullForm = p.nullForm;
        h.state.player.clickMenuTimer = Math.round(p.clickMenuTimer * 10) / 10;
        h.state.player.progChaos = Math.round(p.progChaos);
        h.state.player.progMode = getProgBalanceMode(p.progChaos);
        h.state.player.progOptimizeTimer = Math.round(p.progOptimizeTimer * 10) / 10;
        h.state.player.editorLikes = Math.floor(p.editorLikes);
        h.state.player.editorComments = Math.floor(p.editorComments);
        h.state.player.editorPitchMult = getEditorPitchMultiplier(p.editorPitchStep);
        h.state.player.editorGlassesLost = p.editorGlassesLostTimer > 0;
        h.state.player.editorInStudio = p.editorInStudio;
        h.state.player.animFrameTier = getAnimFrameTier(p.animFrameGauge);
        h.state.player.animOverdriveTimer = Math.round(p.animOverdriveTimer * 10) / 10;
        h.state.player.musicBpm = p.musicBpm;
        h.state.player.musicLastRating = p.musicLastRating;
        h.state.player.musicClimaxTimer = Math.round(p.musicClimaxTimer * 10) / 10;
        h.state.player.constBlockCount = this.sim.getConstBlockCount(p.id);
        h.state.player.constMenuTimer = Math.round(p.constMenuTimer * 10) / 10;
        h.state.player.constTitanTimer = Math.round(p.constTitanTimer * 10) / 10;
        h.state.player.constTitanHp = Math.round(p.constTitanHp);
        h.state.player.bowlerPinsStanding = this.sim.getBowlerPinCount(p.id);
        h.state.player.bowlerFrameThrow = p.bowlerFrameThrow;
        h.state.player.bowlerStrikeStreak = p.bowlerStrikeStreak;
        h.state.player.bowlerNextBonus = p.bowlerNextBonus;
        h.state.player.bowlerUltScore = p.bowlerUltScore;
        h.state.player.bowlerInMyLane = p.bowlerInMyLane;
        h.state.player.bowlerCurveSpin = Math.round(p.bowlerCurveSpin * 100) / 100;
        h.state.player.chronosHandStep = p.chronosHandStep;
        h.state.player.chronosClockHours = p.chronosClockHours;
        h.state.player.chronosTimeStopTimer = Math.round(p.chronosTimeStopTimer * 10) / 10;
        h.state.player.chronosInTimeDominion = p.chronosInTimeDominion;
        h.state.player.team = p.team;
        h.state.player.resonanceGauge = Math.round(p.resonanceGauge);
        const resZone = this.sim.getActiveResonanceForTeam(p.team);
        h.state.player.resonanceActive = resZone !== null || p.resonanceBuffTimer > 0;
        h.state.player.resonanceKind = p.resonanceKind ?? (resZone ? 'lets_play' : null);
        h.state.player.resonanceLikes = resZone ? Math.round(resZone.resLikes ?? 0) : 0;
        h.state.player.resonanceComments = resZone ? Math.round(resZone.resComments ?? 0) : 0;
        h.state.player.resonanceGimmickSpeed = resZone ? (resZone.resGimmickSpeedMult ?? 1.0) : 1.0;
        h.state.player.kos = p.kos;
        h.state.player.deaths = p.deaths;
        h.state.player.alive = p.alive;
        h.state.fighterCount = this.sim.fighters.length;
        h.state.activeProjectiles = this.sim.projectiles.length;
        h.state.activeZones = this.sim.zones.length;
        h.state.sandbox = { ...this.sim.sandboxSettings };
        h.state.cpus = this.sim.fighters
            .filter((f) => !f.isPlayer)
            .map((f) => ({
            id: f.id,
            name: f.name,
            characterId: f.characterId,
            cpuBehavior: f.cpuBehavior,
            x: Math.round(f.x * 100) / 100,
            z: Math.round(f.z * 100) / 100,
            hp: Math.round(f.hp),
            alive: f.alive,
        }));
    }
}
new PhantomVesselApp();
