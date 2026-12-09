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
var WEAPON_LIST = ["phone", "umbrella", "stopsign", "paintbrush", "railway", "enigma", "eraser", "handmirror", "mouse", "laptop", "glasses", "catheadband", "flipbook", "headphones", "blocks", "bowling", "pocketwatch", "fishbowl"];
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
    stats: { range: 4, power: 3, mobility: 4, control: 5 },
    combat: {
      preferredRange: 8.5,
      moveSpeedMult: 1.05,
      normalCooldown: 0.32,
      normalDamage: 13,
      normalImagination: 3,
      chargeTime: 0.45,
      chargeDamage: 22,
      chargeImagination: 12,
      skill1Name: "\u53F3\u30AF\u30EA\u30C3\u30AF",
      skill1Desc: "\u79FB\u52D5\u3092\u59A8\u3052\u306A\u3044\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u30E1\u30CB\u30E5\u30FC\u30923\u79D2\u9593\u8868\u793A\uFF08\u30AD\u30E3\u30F3\u30BB\u30EB\u6642\u306FCT\u30FB\u7A7A\u60F3\u672A\u6D88\u8CBB\uFF09\u3002\u6575: DRAG/COPY/CUT\u3001\u81EA\u5206: UNDO/PROTECT/REFRESH\u3001\u5730\u5F62: COPY/MOVE/PASTE\u3002CD10\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill1Cooldown: 10,
      skill1Imagination: 20,
      skill2Name: "Ctrl+V \u2014 PASTE",
      skill2Desc: "\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306E\u9078\u629E\u30B9\u30ED\u30C3\u30C8\u3092\u6D88\u8CBB\u3057\u3066\u30DA\u30FC\u30B9\u30C8\uFF01\u30B3\u30D4\u30FC\u653B\u6483(60%\u5A01\u529B)\u30FB\u969C\u5BB3\u7269(8\u79D2)\u30FB\u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u518D\u73FE\uFF08\u7A7A\u306A\u3089\u5DE8\u5927\u30AB\u30FC\u30BD\u30EB\u5F3E\uFF09\u3002\u6700\u5927\u540C\u6642\u8A2D\u7F6E3\u500B\u3002CD7\u79D2\u30FB\u7A7A\u60F315\u3002",
      skill2Cooldown: 7,
      skill2Imagination: 15,
      ultName: "TASK MANAGER \u2014 \u30BF\u30B9\u30AF\u7D42\u4E86",
      ultDesc: "\u6307\u5B9A\u7BC4\u56F2(\u6700\u59273\u4F53)\u3078\u30BF\u30B9\u30AF\u30DE\u30CD\u30FC\u30B8\u30E3\u30FC\u3092\u8D77\u52D5(\u6700\u59273\u79D2)\u3002ATTACK.exe / SKILL.exe / DASH.exe(\u54042\u79D2\u5C01\u5370) \u307E\u305F\u306F SUMMON.exe(\u901A\u5E38\u53EC\u559A\u6700\u59272\u4F53\u6D88\u53BB)\u3092\u5B9F\u884C\uFF01CD35\u79D2\u3002",
      ultCooldown: 35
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
      skill1Desc: "\u6307\u5B9A\u65B9\u5411\u3078\u732B\u306E\u5E7B\u5F71\u3092\u8D70\u3089\u305B\u308B\uFF08\u5C04\u7A0B12m\u30FB\u547D\u4E2D15\u30C0\u30E1\uFF0B\u507D\u6B8B\u50CF1.5\u79D2\uFF09\u3002\u767A\u52D5\u5F8C2\u79D2\u4EE5\u5185\u306B\u518D\u4F7F\u7528\u3067\u5E7B\u5F71\u306E\u4F4D\u7F6E\u3078\u98DB\u3073\u3064\u304D\u3001\u76F4\u5F8C\u306E\u901A\u5E38\u653B\u6483\u304C3\u9023\u6483\u76EE\u304B\u3089\u59CB\u307E\u308B\uFF08\u63A5\u8FD1\u30FB\u9003\u8D70\u4E21\u7528\uFF09\u3002CD12\u79D2\u30FB\u7A7A\u60F320\u3002",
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
  },
  fishbowl: {
    id: "fishbowl",
    name: "\u5C0F\u3055\u306A\u91D1\u9B5A\u9262",
    enName: "LITTLE FISHBOWL",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u6C34\u6D41\u64CD\u4F5C\u30FB\u9B5A\u7FA4\u53EC\u559A",
    summary: "\u900F\u660E\u306A\u91D1\u9B5A\u9262\u306B\u7A7A\u60F3\u306E\u9B5A\u3092\u6E9C\u3081\u3066\u9B5A\u7FA4\u3068\u3057\u3066\u653E\u3061\u3001\u6C34\u6D41\u3067\u5473\u65B9\u3092\u52A0\u901F\uFF06\u6575\u3092\u62BC\u3057\u6D41\u3059\u3002\u7A7A\u4E2D\u6C34\u65CF\u9928\u3067\u306F6\u7A2E\u306E\u6D77\u306E\u751F\u304D\u7269\u3092\u81EA\u5728\u306B\u53EC\u559A\u3002",
    color: "#38bdf8",
    colorHex: 3718648,
    accentHex: 16486972,
    modelPath: "",
    soul: {
      id: "soul_018",
      code: "CLONE-018",
      name: "\u30D5\u30A3\u30F3",
      personality: "\u597D\u5947\u5FC3\u65FA\u76DB\u3067\u4EBA\u61D0\u3063\u3053\u3044\u3001\u5B99\u3092\u6CF3\u3050\u5C0F\u3055\u306A\u534A\u900F\u660E\u306E\u91D1\u9B5A\u306E\u30AF\u30ED\u30FC\u30F3\u9B42\u3002\u6CE1\u3068\u97F3\u3067\u611F\u60C5\u3092\u8868\u73FE\u3059\u308B",
      hobby: "\u6CE1\u30EA\u30F3\u30B0\u4F5C\u308A\u3068\u6C34\u6D41\u30B5\u30FC\u30D5\u30A3\u30F3",
      favorite: "\u304D\u3089\u304D\u3089\u3057\u305F\u6C34\u3057\u3076\u304D\u3068\u305F\u304F\u3055\u3093\u306E\u4EF2\u9593\u9B5A",
      dislike: "\u4E7E\u3044\u305F\u5730\u9762\u3068\u6025\u306A\u6C34\u3057\u3076\u304D\u5207\u308C",
      catchphrase: "\u300C\u3077\u304F\u3077\u304F\uFF01\uFF08\u3044\u3063\u3057\u3087\u306B\u304A\u3088\u3054\u3046\uFF01\uFF09\u300D",
      quotes: {
        start: ["\u300C\u3077\u304F\u3077\u304F\uFF01\uFF08\u3057\u3085\u3063\u3071\u3064\uFF01\uFF09\u300D", "\u300C\u3077\u304F\u3063\u266A\uFF08\u304A\u3088\u3050\u3088\uFF01\uFF09\u300D"],
        skill: ["\u300C\u3077\u304F\u3077\u304F\u3063\uFF01\uFF08\u304E\u3087\u3050\u3093\uFF01\uFF09\u300D", "\u300C\u3077\u304F\u301C\u266A\uFF08\u3059\u3044\u308A\u3085\u3046\uFF01\uFF09\u300D"],
        ult: ["\u300C\u3077\u304F\u3045\u3045\u3063\uFF01\uFF01\uFF08\u30AF\u30B8\u30E9\u3055\u3093\uFF01\uFF09\u300D"],
        ko: ["\u300C\u3077\u304F\u3077\u304F\u266A\uFF08\u3084\u3063\u305F\u306D\uFF01\uFF09\u300D", "\u300C\u3077\u304F\u3063\u266A\uFF08\u304D\u3089\u304D\u3089\uFF01\uFF09\u300D"],
        defeated: ["\u300C\u3077\u304F\u2026\u2026\uFF08\u3059\u3050\u3082\u3069\u308B\u3088\uFF09\u300D"],
        release: ["\u300C\u3077\u304F\u3077\u304F\u3077\u304F\u3063\uFF01\uFF08\u7A7A\u4E2D\u6C34\u65CF\u9928\uFF01\uFF09\u300D"],
        revert: ["\u300C\u3077\u304F\u301C\uFF08\u3072\u3068\u3084\u3059\u307F\uFF09\u300D"]
      }
    },
    stats: { range: 4, power: 3, mobility: 4, control: 5 },
    combat: {
      preferredRange: 8.5,
      moveSpeedMult: 1.03,
      normalCooldown: 0.4,
      normalDamage: 11,
      normalImagination: 3,
      chargeTime: 0.55,
      chargeDamage: 23,
      chargeImagination: 13,
      skill1Name: "\u9B5A\u7FA4 \u2014 FISH SCHOOL",
      skill1Desc: "\u6E9C\u3081\u305F\u7A7A\u60F3\u9B5A\u3092\u653E\u3061\u6575\u3092\u7DE9\u3084\u304B\u306B\u8FFD\u5C3E\u653B\u6483\uFF081\u53397\u30C0\u30E1\u30FB\u6700\u59274\u79D2/12m\u30FB\u8FCE\u6483\u53EF\uFF09\u30020\u5339\u306A\u3089\u5C0F\u578B\u6C34\u5F3E\u3002\u7A7A\u4E2D\u6C34\u65CF\u9928\u4E2D\u306F\u9078\u629E\u3057\u305F6\u7A2E\u306E\u751F\u304D\u7269\u3092\u53EC\u559A\uFF01CD10\u79D2\u30FB\u7A7A\u60F320\u3002",
      skill1Cooldown: 10,
      skill1Imagination: 20,
      skill2Name: "\u6C34\u6D41 \u2014 WATER STREAM",
      skill2Desc: "6\u79D2\u9593\u300112m\xD73m\u306E\u6C34\u6D41\u3092\u751F\u6210\u3002\u81EA\u5206\u30FB\u5473\u65B9\u306F\u79FB\u52D5+30%\u3001\u7A7A\u60F3\u9B5A\u306F+40%\u52A0\u901F\u3001\u6575\u306F\u6C34\u6D41\u65B9\u5411\u3078\u7DE9\u3084\u304B\u306B\u62BC\u3057\u6D41\u3055\u308C\u308B\uFF08\u76F4\u30C0\u30E1\u306A\u3057\u30FB\u58C1\u629C\u3051\u4E0D\u53EF\uFF09\u3002CD13\u79D2\u30FB\u7A7A\u60F325\u3002",
      skill2Cooldown: 13,
      skill2Imagination: 25,
      ultName: "\u6DF1\u6D77\u304B\u3089\u306E\u8A2A\u554F\u8005 \u2014 OCEAN GIANT",
      ultDesc: "0.8\u79D2\u306E\u9032\u8DEF\u4E88\u5146\u306E\u5F8C\u3001\u5DE8\u5927\u306A\u534A\u900F\u660E\u30AF\u30B8\u30E9\u304C25m(\u5E455m)\u3092\u6A2A\u65AD\u305765\u30C0\u30E1\uFF06\u5927\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\uFF08\u65751\u4F53\u306B\u3064\u304D\u6700\u59271\u30D2\u30C3\u30C8\uFF09\uFF01\u901A\u904E\u5F8C\u306B8\u79D2\u9593\u306E\u6C34\u6D41\u3092\u6B8B\u3059\u3002CD35\u79D2\u3002",
      ultCooldown: 35
    }
  }
};

// src/data/characters.ts
var CHARACTER_LIST = ["rei", "shigure", "signal", "iroha", "rail", "unknown", "null", "mirror", "click", "programmer", "editor", "cattia", "animation", "musician", "construction", "bowler", "chronos", "aquarium"];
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
  pocketwatch: "chronos",
  fishbowl: "aquarium"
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
    role: "\u4E2D\u8DDD\u96E2\u30FB\u30B3\u30D4\u30FC\u30FB\u4F4D\u7F6E\u64CD\u4F5C\u30FB\u6226\u5834\u5236\u5FA1",
    summary: "\u30EF\u30A4\u30E4\u30EC\u30B9\u30DE\u30A6\u30B9\u3067\u6226\u5834\u305D\u306E\u3082\u306E\u3092UI\u306E\u3088\u3046\u306B\u64CD\u308B\u30C6\u30AF\u30CB\u30B7\u30E3\u30F3\u3002\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u3088\u308B\u653B\u6483\u30FB\u969C\u5BB3\u7269\u30B3\u30D4\u30FC\uFF06\u30DA\u30FC\u30B9\u30C8\u3001\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3001\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u4E16\u754C2.0\u3001\u30BF\u30B9\u30AF\u30DE\u30CD\u30FC\u30B8\u30E3\u30FC\u3067\u76E4\u9762\u3092\u5B8C\u5168\u5236\u5727\u3059\u308B\u3002",
    personality: "\u624B\u5148\u304C\u5668\u7528\u3067\u5408\u7406\u7684\u306A\u64CD\u4F5C\u30AA\u30BF\u30AF\u3002\u9B42\u304C\u52DD\u624B\u306B\u30AB\u30FC\u30BD\u30EB\u3092\u52D5\u304B\u3059\u305F\u3073\u306B\u8A00\u3044\u5408\u3044\u306B\u306A\u308B\u3002",
    affinityNote: "\u30EF\u30A4\u30E4\u30EC\u30B9\u30DE\u30A6\u30B9\u306B\u5BBF\u308B\u9B42\u300C\u30DD\u30A4\u30F3\u30BF\u300D\u3068\u306F\u64CD\u4F5C\u6A29\u3092\u5DE1\u3063\u3066\u3044\u3064\u3082\u53E3\u55A7\u5629\u3002\u3068\u306F\u3044\u3048\u76E4\u9762\u5236\u5FA1\u306E\u30B3\u30F3\u30D3\u30CD\u30FC\u30B7\u30E7\u30F3\u306F\u629C\u7FA4\u3002",
    color: "#22d3ee",
    colorHex: 2282478,
    accentHex: 10741301,
    weapons: ["mouse"],
    passive: {
      name: "CLIPBOARD \uFF06 DOUBLE CLICK",
      shortTag: "\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9",
      desc: "\u3010CLIPBOARD\u3011\u30B3\u30D4\u30FC\u3057\u305F\u901A\u5E38\u653B\u6483(60%\u5A01\u529B)\u3084\u969C\u5BB3\u7269\u3092\u6700\u59273\u67A0\uFF08\u89E3\u653E\u4E2D5\u67A0\uFF09\u4FDD\u5B58\u3057Ctrl+V\u3067\u518D\u73FE\u3002\u3010DOUBLE CLICK\u30110.8\u79D2\u4EE5\u5185\u306B\u540C\u6575\u30782\u56DE\u547D\u4E2D\u3067+6\u30C0\u30E1\uFF0630%\u30B9\u30ED\u30FC(0.5\u79D2\u30FB\u5BFE\u8C61\u5225CD3\u79D2)\u3002"
    },
    normalDesc: "\u3010LEFT CLICK\u3011\u5C04\u7A0B8.5m\u30FB13\u30C0\u30E1\u30FB0.32\u79D2\u9593\u9694\u306E\u30AF\u30EA\u30C3\u30AF\u885D\u6483\u6CE2\u30020.8\u79D2\u4EE5\u5185\u306B\u9023\u7D9A\u547D\u4E2D\u3067DOUBLE CLICK\u767A\u52D5\uFF01",
    chargeDesc: "\u3010SELECT AREA\u30110.45\u79D2\u30C1\u30E3\u30FC\u30B8\u3067\u6700\u59276m\xD76m\u306E\u9078\u629E\u7BC4\u56F2\u3092\u5C55\u958B\u305722\u30C0\u30E1\uFF0B\u6700\u59273\u4F53\u30925\u79D2\u9593\u300C\u9078\u629E\u4E2D\u300D\u306B\u3059\u308B\u3002",
    releaseDesc: "\u3010DESKTOP WORLD 2.0\u301115\u79D2\u9593\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C95\u67A0\u62E1\u5F35\u30FB\u6700\u59274\u679A\u306E\u30A6\u30A3\u30F3\u30C9\u30A6\uFF06\u30BF\u30B9\u30AF\u30D0\u30FC6\u7A2E\u30A2\u30D7\u30EA\uFF08FIREWALL/ERROR.EXE/TERMINAL/RECOVERY/PORTAL/RECYCLE BIN\uFF09\u3092\u5C55\u958B\uFF01",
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
      name: "\u732B\u3068\u306E\u7D46 \uFF06 \u306D\u3053\u306F\u304D\u307E\u3050\u308C",
      shortTag: "\u7D46\u30B2\u30FC\u30B8",
      desc: "\u3010\u732B\u3068\u306E\u7D46\u30113\u9023\u6483\u6210\u529F\u30FB\u56DE\u907F\u6210\u529F\u30FB\u30B9\u30AD\u30EB\u547D\u4E2D\u3067\u30EB\u30CA\u3068\u306E\u7D46\u30B2\u30FC\u30B8\u304C\u4E0A\u6607\u3002100%\u5230\u9054\u5F8C\u306E\u6B21\u306E3\u9023\u6483\u76EE\u3067\u30EB\u30CA\u304C\u5408\u6D41\u3059\u308B\u5F37\u529B\u306A\u9023\u643A\u653B\u6483\u3092\u767A\u52D5\uFF01\u3010\u6C17\u307E\u3050\u308C\u3011\u80CC\u5F8C\u8B66\u6212\u30FB\u975E\u6226\u95D8\u6642\u7A7A\u60F3\u56DE\u5FA9\u30FB\u30C0\u30C3\u30B7\u30E5\u5F8C\u98DB\u3073\u3064\u304D\u88DC\u52A9\u3082\u5065\u5728\u3002"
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
  },
  aquarium: {
    id: "aquarium",
    name: "AQUARIUM",
    jpName: "\u30A2\u30AF\u30A2\u30EA\u30A6\u30E0",
    codename: "DREAMER-18",
    role: "\u4E2D\u8DDD\u96E2\u30FB\u6C34\u6D41\u64CD\u4F5C\u30FB\u9B5A\u7FA4\u53EC\u559A",
    summary: "\u5C0F\u3055\u306A\u91D1\u9B5A\u9262\u3092\u62B1\u3048\u305F\u6C34\u8272\u3068\u767D\u306E\u5C11\u5973\u3068\u3001\u5B99\u3092\u6CF3\u3050\u534A\u900F\u660E\u306E\u91D1\u9B5A\u9B42\u300C\u30D5\u30A3\u30F3\u300D\u3002\u91D1\u9B5A\u9262\u306B\u6E9C\u3081\u305F\u7A7A\u60F3\u9B5A\u3092\u9B5A\u7FA4\u3068\u3057\u3066\u653E\u3061\u3001\u6C34\u6D41\u5236\u5FA1\u3068\u7A7A\u4E2D\u6C34\u65CF\u9928\u30FB\u5DE8\u5927\u30AF\u30B8\u30E9\u53EC\u559A\u3067\u6226\u5834\u3092\u6D77\u306E\u5E95\u3078\u5909\u3048\u308B\u3002",
    personality: "\u7A4F\u3084\u304B\u3067\u6F84\u3093\u3060\u5FC3\u306E\u6301\u3061\u4E3B\u3002\u9B5A\u305F\u3061\u3068\u6CF3\u3050\u6642\u9593\u304C\u5927\u597D\u304D\u3067\u3001\u6226\u5834\u3067\u3082\u6C34\u306E\u6D41\u308C\u306E\u3088\u3046\u306B\u3057\u306A\u3084\u304B\u306B\u7ACB\u3061\u56DE\u308B\u3002",
    affinityNote: "\u534A\u900F\u660E\u306E\u5C0F\u3055\u306A\u91D1\u9B5A\u9B42\u300C\u30D5\u30A3\u30F3\u300D\u306F\u6CE1\u3068\u300C\u3077\u304F\u3077\u304F\uFF01\u300D\u306E\u97F3\u3067\u6C17\u6301\u3061\u3092\u8868\u73FE\u3059\u308B\u76F8\u68D2\u3002\u91D1\u9B5A\u9262\u306E\u9B5A\u304C\u5897\u3048\u308B\u305F\u3073\u306B\u5B09\u3057\u305D\u3046\u306B\u8DF3\u306D\u308B\u3002",
    color: "#38bdf8",
    colorHex: 3718648,
    accentHex: 16486972,
    weapons: ["fishbowl"],
    passive: {
      name: "\u5C0F\u3055\u306A\u6C34\u65CF\u9928 \u2014 LITTLE AQUARIUM",
      shortTag: "\u7A7A\u60F3\u9B5A\u30B9\u30BF\u30C3\u30AF",
      desc: "\u901A\u5E38\u653B\u6483\u30FB\u30C1\u30E3\u30FC\u30B8\u30FB\u30B9\u30AD\u30EB\u547D\u4E2D\u3067\u91D1\u9B5A\u9262\u306B\u7A7A\u60F3\u9B5A\u3092+1\u8FFD\u52A0\uFF08\u6700\u59275\u5339\u30FB\u7A7A\u4E2D\u6C34\u65CF\u9928\u4E2D\u306F8\u5339\u30FB\u7372\u5F97CD1\u79D2\u30FB\u53EC\u559A\u9B5A\u306E\u653B\u6483\u3067\u306F\u5897\u52A0\u3057\u306A\u3044\u30FBKO\u3067\u30EA\u30BB\u30C3\u30C8\uFF09\u3002"
    },
    normalDesc: "\u300C\u30A2\u30AF\u30A2\u30B7\u30E7\u30C3\u30C8\u300D\u4E2D\u8DDD\u96E2\u306E\u6C34\u5F3E\u3092\u767A\u5C04\uFF0811\u30C0\u30E1\u30FB0.40\u79D2\u9593\u9694\uFF09\u3002\u547D\u4E2D\u3067\u6C34\u3057\u3076\u304D\uFF06\u7A7A\u60F3\u9B5A+1\u3002",
    chargeDesc: "\u300C\u30A2\u30AF\u30A2\u30D0\u30FC\u30B9\u30C8\u300D0.55\u79D2\u30C1\u30E3\u30FC\u30B8\u3067\u7740\u5F3E\u6642\u306B\u534A\u5F842.2m\u3078\u7834\u88C2\u3059\u308B\u6C34\u7403\u3092\u767A\u5C04\uFF0823\u30C0\u30E1\u30FB\u9B5A\u30B9\u30BF\u30C3\u30AF\u672A\u6D88\u8CBB\uFF09\u3002",
    releaseDesc: "\u300C\u7A7A\u4E2D\u6C34\u65CF\u9928 \u2014 SKY AQUARIUM\u300D15\u79D2\u9593\u30FB\u534A\u5F848m\u306E\u7A7A\u4E2D\u6C34\u69FD\u3092\u5C55\u958B\uFF01\u9B5A\u4E0A\u9650\u304C8\u5339\u306B\u306A\u308A2\u79D2\u3054\u3068\u306B+1\u5339\u5897\u52A0\u30026\u7A2E\u306E\u6D77\u306E\u751F\u304D\u7269\uFF08\u91D1\u9B5A/\u30AF\u30E9\u30B2/\u30BF\u30B3/\u30B5\u30E1/\u30A4\u30EB\u30AB/\u30A8\u30A4\uFF09\u3092\u9078\u3093\u3067\u53EC\u559A\u53EF\u80FD\uFF01\u7D42\u4E86\u5F8CCD25\u79D2\u3002",
    appearance: {
      coatColor: 14742270,
      accentColor: 3718648,
      secondaryColor: 16486972,
      hairColor: 3718648,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: "aquarium_dress"
    },
    banter: {
      lobby: [
        {
          dreamerLine: "\u300C\u30D5\u30A3\u30F3\u3001\u4ECA\u65E5\u3082\u304A\u6C34\u304D\u308C\u3044\u3060\u3088\u3002\u3044\u3063\u3071\u3044\u6CF3\u3054\u3046\u306D\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\uFF01\uFF08\u308F\u30FC\u3044\uFF01\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u91D1\u9B5A\u9262\u306E\u4E2D\u3001\u307E\u3060\u4F59\u88D5\u304C\u3042\u308B\u306D\u3002\u307F\u3093\u306A\u3067\u9B5A\u7FA4\u3092\u3064\u304F\u308D\u3046\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u3063\u266A\uFF08\u3044\u3063\u3057\u3087\u306B\u3044\u304F\u3088\uFF01\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u6C34\u306E\u6D41\u308C\u306B\u4E57\u308C\u3070\u3001\u3069\u3093\u306A\u5834\u6240\u3067\u3082\u79C1\u305F\u3061\u306E\u6C34\u65CF\u9928\u306B\u306A\u308B\u3088\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\u301C\u266A\uFF08\u304D\u3089\u304D\u3089\uFF01\uFF09\u300D"
        }
      ],
      start: [
        {
          dreamerLine: "\u300C\u3055\u3042\u3001\u5C0F\u3055\u306A\u6C34\u65CF\u9928\u306E\u958B\u9928\u3060\u3088\u3002\u884C\u304F\u3088\u3001\u30D5\u30A3\u30F3\uFF01\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\uFF01\uFF08\u3057\u3085\u3063\u3071\u3064\uFF01\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u512A\u3057\u3044\u6C34\u6D41\u304B\u3089\u59CB\u3081\u308B\u306D\u3002\u9B5A\u305F\u3061\u3082\u6E96\u5099\u30AA\u30C3\u30B1\u30FC\u3060\u3088\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u3063\uFF01\uFF08\u307E\u304B\u305B\u3066\uFF01\uFF09\u300D"
        }
      ],
      skill: [
        {
          dreamerLine: "\u300C\u307F\u3093\u306A\u3001\u3044\u3063\u3066\u3089\u3063\u3057\u3083\u3044\uFF01 \u9B5A\u7FA4\u767A\u9032\uFF01\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\u3063\uFF01\uFF08\u3059\u3059\u3081\u30FC\uFF01\uFF09\u300D"
        },
        {
          dreamerLine: "\u300C\u3053\u3053\u306B\u7DBA\u9E97\u306A\u6C34\u6D41\u3092\u6577\u304F\u306D\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u301C\u266A\uFF08\u306F\u3084\u3044\u3088\uFF01\uFF09\u300D"
        }
      ],
      release: [
        {
          dreamerLine: "\u300C\u7A7A\u3092\u6D77\u306B\u5909\u3048\u308B\u3088\u2014\u2014\u7A7A\u4E2D\u6C34\u65CF\u9928\u3001\u30AA\u30FC\u30D7\u30F3\uFF01\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\u3077\u304F\u3063\uFF01\uFF01\uFF08\u304A\u304A\u304D\u306A\u6C34\u69FD\u3060\u30FC\uFF01\uFF09\u300D"
        }
      ],
      ult: [
        {
          dreamerLine: "\u300C\u6DF1\u6D77\u304B\u3089\u306E\u8A2A\u554F\u8005\u2014\u2014\u304A\u9858\u3044\u3001\u30AF\u30B8\u30E9\u3055\u3093\uFF01\u300D",
          soulLine: "\u300C\u3077\u304F\u3045\u3045\u3063\uFF01\uFF01\uFF08\u304A\u304A\u304D\u3044\u306E\u304D\u305F\u30FC\uFF01\uFF01\uFF09\u300D"
        }
      ],
      ko: [
        {
          dreamerLine: "\u300C\u304D\u308C\u3044\u306B\u6CF3\u304E\u5207\u308C\u305F\u306D\u3001\u30D5\u30A3\u30F3\u266A\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\u266A\uFF08\u3084\u3063\u305F\u306D\uFF01\uFF09\u300D"
        }
      ],
      defeated: [
        {
          dreamerLine: "\u300C\u3042\u308F\u308F\u3063\u3001\u91D1\u9B5A\u9262\u306E\u304A\u6C34\u304C\u3053\u307C\u308C\u3061\u3083\u3063\u305F\u2026\u2026\uFF01\u300D",
          soulLine: "\u300C\u3077\u304F\u2026\u2026\uFF08\u3060\u3044\u3058\u3087\u3046\u3076\u30015\u3073\u3087\u3046\u3067\u304F\u307F\u306A\u304A\u305D\u3046\uFF09\u300D"
        }
      ],
      respawn: [
        {
          dreamerLine: "\u300C\u304A\u6C34\u5165\u308C\u66FF\u3048\u5B8C\u4E86\uFF01 \u307E\u305F\u4E00\u304B\u3089\u6CF3\u3054\u3046\u306D\u3001\u30D5\u30A3\u30F3\u3002\u300D",
          soulLine: "\u300C\u3077\u304F\u3077\u304F\uFF01\uFF08\u3052\u3093\u304D\u3044\u3063\u3071\u3044\uFF01\uFF09\u300D"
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
var RANGED_NORMAL_DMG_MULT = 1;
var RANGED_NORMAL_SPEED_MULT = 1;
var RANGED_NORMAL_RANGE_MULT = 1;
var RANGED_ATTACK_SLOW_MULT = 0.85;
var RANGED_POST_ATTACK_SLOW_SEC = 0.15;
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
  return f.characterId === "rei" || f.characterId === "iroha" || f.characterId === "rail" || f.characterId === "mirror" || f.characterId === "click" || f.characterId === "programmer" || f.characterId === "musician" || f.characterId === "bowler" || f.characterId === "aquarium";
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
    case "aquarium":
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
  if (travelDist <= 2) return 0.88;
  if (travelDist >= 4) return 1;
  return 0.88 + (travelDist - 2) / 2 * 0.12;
}
function computeNormalAttackInterval(f, postComboBonus = 0) {
  if (f.characterId === "click") {
    const optMult2 = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1;
    const domSlow2 = f.chronosSlowedByDominion ? 0.85 : 1;
    return Math.max(0.24, (0.32 + postComboBonus) / (optMult2 * domSlow2));
  }
  if (f.characterId === "aquarium") {
    const optMult2 = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1;
    const domSlow2 = f.chronosSlowedByDominion ? 0.85 : 1;
    return Math.max(0.28, (0.4 + postComboBonus) / (optMult2 * domSlow2));
  }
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
      clickMenuContext: "self",
      clickMenuTargetId: null,
      clickMenuTargetX: x,
      clickMenuTargetZ: z,
      clickShieldTimer: 0,
      clickShieldHp: 0,
      clickClipboard: [],
      clickActiveSlot: 0,
      clickDoubleClickHits: {},
      clickDoubleClickCd: {},
      clickUndoHistory: [{ t: 0, x, z }],
      clickUndoSampleTimer: 0,
      clickTaskTimer: 0,
      clickTaskCenterX: x,
      clickTaskCenterZ: z,
      clickDesktopAppCd: 0,
      clickSelectedTimer: 0,
      sealAttackTimer: 0,
      sealSkillTimer: 0,
      sealDashTimer: 0,
      sealImmunityTimer: 0,
      portalTeleportCd: 0,
      lastNormalAttack: null,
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
      cattiaFeintRecastTimer: 0,
      cattiaFeintProjId: null,
      cattiaBondGauge: 0,
      cattiaBondDodgeCd: 0,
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
      aquariumFishStacks: 0,
      aquariumFishGainCd: 0,
      aquariumSkyTickTimer: 0,
      aquariumCreature: "goldfish",
      aquariumInSky: false,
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
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && (z.kind === "desktop_world" || z.kind === "click_error_exe")));
      this.walls = this.walls.filter((w2) => !(w2.ownerId === f.id && w2.isDesktopWindow));
      if (f.clickClipboard.length > 3) {
        f.clickClipboard.length = 3;
      }
      f.clickActiveSlot = Math.min(f.clickActiveSlot, 2);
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
    } else if (f.characterId === "aquarium") {
      f.releaseCooldown = 25;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "aquarium_sky"));
      this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.isReleaseSummon));
      f.aquariumFishStacks = Math.min(5, f.aquariumFishStacks);
      f.aquariumInSky = false;
      f.aquariumSkyTickTimer = 0;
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
    f.clickSelectedTimer = Math.max(0, f.clickSelectedTimer - dt);
    f.sealAttackTimer = Math.max(0, f.sealAttackTimer - dt);
    f.sealSkillTimer = Math.max(0, f.sealSkillTimer - dt);
    f.sealDashTimer = Math.max(0, f.sealDashTimer - dt);
    f.sealImmunityTimer = Math.max(0, f.sealImmunityTimer - dt);
    f.portalTeleportCd = Math.max(0, f.portalTeleportCd - dt);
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
      f.cattiaBondDodgeCd = Math.max(0, f.cattiaBondDodgeCd - dt);
      if (f.cattiaFeintRecastTimer > 0) {
        f.cattiaFeintRecastTimer = Math.max(0, f.cattiaFeintRecastTimer - dt);
        if (f.cattiaFeintRecastTimer <= 0) {
          f.cattiaFeintProjId = null;
        }
      }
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
      f.clickDesktopAppCd = Math.max(0, f.clickDesktopAppCd - dt);
      for (const k of Object.keys(f.clickDoubleClickCd)) {
        f.clickDoubleClickCd[k] -= dt;
        if (f.clickDoubleClickCd[k] <= 0) delete f.clickDoubleClickCd[k];
      }
      f.clickUndoSampleTimer += dt;
      if (f.clickUndoSampleTimer >= 0.15) {
        f.clickUndoSampleTimer = 0;
        f.clickUndoHistory.push({ t: this.elapsed, x: f.x, z: f.z });
        while (f.clickUndoHistory.length > 20 && this.elapsed - f.clickUndoHistory[0].t > 2.8) {
          f.clickUndoHistory.shift();
        }
      }
      const maxSlots = f.imaginationReleased ? 5 : 3;
      if (rawInp.clickClipboardSelect !== void 0 && rawInp.clickClipboardSelect >= 0 && rawInp.clickClipboardSelect < maxSlots) {
        f.clickActiveSlot = rawInp.clickClipboardSelect;
      }
      if (rawInp.clickDesktopApp && f.imaginationReleased && f.clickDesktopAppCd <= 0) {
        this.launchClickDesktopApp(f, rawInp.clickDesktopApp);
      }
      if (f.clickMenuTimer > 0) {
        if (rawInp.clickMenuChoice) {
          const choice = rawInp.clickMenuChoice;
          f.clickMenuTimer = 0;
          if (choice !== "cancel") {
            this.executeClickMenuChoice(f, choice);
          }
        } else {
          f.clickMenuTimer = Math.max(0, f.clickMenuTimer - dt);
        }
      }
      if (f.clickTaskTimer > 0) {
        if (rawInp.clickTaskChoice) {
          const tChoice = rawInp.clickTaskChoice;
          f.clickTaskTimer = 0;
          if (tChoice !== "cancel") {
            this.executeClickTaskChoice(f, tChoice);
          }
        } else {
          f.clickTaskTimer = Math.max(0, f.clickTaskTimer - dt);
        }
      }
    }
    if (f.characterId === "aquarium") {
      f.aquariumFishGainCd = Math.max(0, f.aquariumFishGainCd - dt);
      if (rawInp.aquariumCreatureChoice && f.imaginationReleased) {
        f.aquariumCreature = rawInp.aquariumCreatureChoice;
      }
      f.aquariumInSky = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === "aquarium_sky" && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.aquariumInSky = true;
          break;
        }
      }
      if (f.imaginationReleased && f.aquariumInSky) {
        f.aquariumSkyTickTimer += dt;
        if (f.aquariumSkyTickTimer >= 2) {
          f.aquariumSkyTickTimer = 0;
          if (f.aquariumFishStacks < 8) {
            f.aquariumFishStacks = Math.min(8, f.aquariumFishStacks + 1);
          }
        }
      } else {
        f.aquariumSkyTickTimer = 0;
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
          f.releaseTimer = 15;
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "desktop_world",
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 10,
            life: 15,
            maxLife: 15,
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
        } else if (f.characterId === "aquarium") {
          f.releaseTimer = 15;
          f.aquariumSkyTickTimer = 0;
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === "aquarium_sky"));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: "aquarium_sky",
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 8,
            life: 15,
            maxLife: 15,
            tickTimer: 0,
            phase: 0,
            color: 3718648
          });
          f.aquariumInSky = true;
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
      f.passiveReady = f.cattiaBondGauge >= 100 || f.cattiaBehindAlertTimer > 0 || f.cattiaPounceReadyTimer > 0 || f.cattiaAffectionTimer >= 4 || f.cattiaInSecondCat;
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
      let streamPushX = 0;
      let streamPushZ = 0;
      for (const lz of this.zones) {
        if (lz.kind === "music_stage") {
          const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
          if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - lz.x, f.z - lz.z) <= lz.radius) {
            buffMult *= 1.1;
          }
        } else if (lz.kind === "aquarium_stream") {
          const hw = (lz.width ?? 3) * 0.5 + f.radius * 0.5;
          const hd = (lz.depth ?? 12) * 0.5 + f.radius * 0.5;
          const relX = f.x - lz.x;
          const relZ = f.z - lz.z;
          const along = relX * lz.dirX + relZ * lz.dirZ;
          const across = -lz.dirZ * relX + lz.dirX * relZ;
          if (Math.abs(along) <= hd && Math.abs(across) <= hw) {
            const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
            if (!zOwner || zOwner.id === f.id || zOwner.team === f.team) {
              buffMult *= 1.3;
            } else {
              streamPushX += lz.dirX * 3.6;
              streamPushZ += lz.dirZ * 3.6;
            }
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
      const targetVx = mx * speed + streamPushX;
      const targetVz = mz * speed + streamPushZ;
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
      } else if (!lockedByParryRecovery && f.sealDashTimer <= 0 && inp.dashPressed && f.dashCooldown <= 0) {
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
        } else if (f.characterId === "cattia") {
          this.addCattiaBond(f, 15);
          if (f.cattiaPounceCd <= 0) {
            f.cattiaPounceReadyTimer = 1.25;
            f.cattiaSoulWord = "\u3068\u3073\u3064\u304F\uFF01";
            f.cattiaSoulWordTimer = 1;
          }
        }
        const dashCol = unknownPossessed ? 10033947 : wDef.colorHex;
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: dx, dirZ: dz, color: dashCol });
      } else if (inp.ultPressed && this.canUseUlt(f)) {
        this.executeUltimate(f);
      } else if (inp.skill1Pressed && this.canUseSkill1(f)) {
        this.executeSkill1(f);
      } else if (inp.skill2Pressed && this.canUseSkill2(f)) {
        this.executeSkill2(f);
      } else if (!lockedByParryRecovery && f.universalParryTimer <= 0 && f.sealAttackTimer <= 0) {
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
    const projKindMap = {
      phone: "digital",
      paintbrush: "ink",
      railway: "train_mini",
      eraser: "null_shot",
      handmirror: "prism_beam",
      mouse: "click_dart",
      laptop: "code_shot",
      headphones: "music_note",
      bowling: "bowling_ball",
      fishbowl: "aqua_shot"
    };
    const recKind = isRanged ? projKindMap[f.weaponId] ?? "digital" : "melee_arc";
    f.lastNormalAttack = {
      weaponId: f.weaponId,
      charId: f.characterId,
      damage: w.combat.normalDamage,
      speed: isRanged ? 24 : 0,
      range: isRanged ? 15 : 4,
      kind: recKind,
      color: w.colorHex
    };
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
        const maxCastRange = 8.5 * rangedRangeMult;
        const castRange = this.resolveCastDist(f, maxCastRange, 1.2, maxCastRange);
        const tx = this.clampArena(f.x + f.facingX * castRange);
        const tz = this.clampArena(f.z + f.facingZ * castRange);
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "click_strike",
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 1.65,
          life: 0.18,
          maxLife: 0.18,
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
        const bondCoop = step === 2 && f.cattiaBondGauge >= 100;
        if (bondCoop) {
          f.cattiaBondGauge = 0;
        }
        const inDomain = f.cattiaInSecondCat;
        const range = (step === 2 ? 4 : 3.5) + (inDomain ? 0.5 : 0) + (pounceActive ? 0.65 : 0) + (bondCoop ? 0.8 : 0);
        const arc = bondCoop ? 2.25 : step === 2 ? 2 : 1.7;
        const dmg = Math.max(4, Math.round(((step === 2 ? 17 : step === 1 ? 13 : 12) + (pounceActive ? 6 : 0)) * fatigueMult));
        const kb = bondCoop ? 11.5 : step === 2 ? 9 : 4.2;
        const clawCol = bondCoop ? 16707722 : step === 2 ? 16708551 : 9684477;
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
          bondCoop ? "heavy" : step === 2 ? "normal" : "light",
          0,
          false,
          true
        );
        this.emit("cattia_sfx", { kind: "scratch", step, isPlayer: f.isPlayer });
        if (bondCoop) {
          f.cattiaMood = "fierce";
          f.cattiaSoulWord = "\u3044\u3063\u3057\u3087\u306B\u306B\u3083\u3042\u3063\uFF01\uFF01";
          f.cattiaSoulWordTimer = 2.2;
          f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.75);
          if (f.isPlayer) this.cameraShake = Math.max(this.cameraShake, 0.18);
          this.performMeleeArc(
            f,
            range + 0.7,
            2.4,
            Math.max(12, Math.round(24 * fatigueMult)),
            12.5,
            16707722,
            true,
            `${attackId}_bond`,
            "heavy",
            0,
            false,
            false
          );
          this.spawnProjectile(
            f,
            "cat_claw_wave",
            f.facingX,
            f.facingZ,
            25,
            0.55,
            Math.max(8, Math.round(14 * fatigueMult)),
            7,
            0.48,
            true,
            true,
            16707722,
            `${attackId}_bondwave`,
            false
          );
          this.emit("cattia_sfx", { kind: "meow", pitch: 1.15, isPlayer: f.isPlayer });
        } else if (step === 2 && hitsLanded > 0) {
          this.addCattiaBond(f, 25);
        }
        if (!bondCoop && step === 2 && hitsLanded > 0 && f.cattiaPlayfulCd <= 0) {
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
      case "fishbowl": {
        const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          "aqua_shot",
          f.facingX,
          f.facingZ,
          22 * rangedSpdMult,
          0.42,
          dmg,
          5,
          0.48 * rangedRangeMult,
          false,
          true,
          3718648,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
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
      case "fishbowl": {
        this.spawnProjectile(
          f,
          "aqua_burst",
          f.facingX,
          f.facingZ,
          18.5,
          0.58,
          w.combat.chargeDamage,
          9.5,
          0.56,
          false,
          true,
          3718648,
          attackId,
          false,
          0,
          { deflectable: true }
        );
        break;
      }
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
        const castDist = this.resolveCastDist(f, 5.2, 1.5, 7.5);
        const tx = this.clampArena(f.x + f.facingX * castDist);
        const tz = this.clampArena(f.z + f.facingZ * castDist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "click_select",
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 4.2,
          width: 6,
          depth: 6,
          life: 0.22,
          maxLife: 0.22,
          tickTimer: w.combat.chargeDamage,
          phase: 1,
          color: 2282478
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
    if (f.weaponId === "catheadband") {
      const feintProj = this.getCattiaFeintProjectile(f);
      if (feintProj) {
        this.executeCattiaFeintLeap(f, feintProj);
        return;
      }
    }
    if (f.weaponId === "mouse") {
      this.openClickContextMenu(f);
      return;
    }
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    f.imagination = Math.max(0, f.imagination - getEffectiveImagCost(f, w.combat.skill1Imagination));
    const isDurationS1 = f.weaponId === "umbrella" || f.weaponId === "enigma" || f.weaponId === "eraser" || f.weaponId === "catheadband";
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
        this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === f.id && pr.kind === "cat_feint"));
        this.spawnProjectile(
          f,
          "cat_feint",
          f.facingX,
          f.facingZ,
          20,
          0.65,
          15,
          6.5,
          2.05,
          true,
          true,
          9684477,
          attackId,
          false,
          0,
          { maxPierceHits: 2, maxTravelDist: 12 }
        );
        const spawnedFeint = this.projectiles[this.projectiles.length - 1];
        f.cattiaFeintProjId = spawnedFeint ? spawnedFeint.id : null;
        f.cattiaFeintRecastTimer = spawnedFeint ? 2 : 0;
        f.cattiaSoulWord = "\u3053\u3063\u3061\u3060\u3088\u266A";
        f.cattiaSoulWordTimer = 1.8;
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
      case "fishbowl": {
        const baseAng = Math.atan2(f.facingZ, f.facingX);
        if (f.imaginationReleased) {
          const costs = {
            goldfish: 1,
            jellyfish: 2,
            octopus: 3,
            shark: 4,
            dolphin: 2,
            ray: 3
          };
          const creature = f.aquariumCreature;
          const cost = costs[creature];
          if (f.aquariumFishStacks >= cost) {
            f.aquariumFishStacks -= cost;
            if (creature === "goldfish") {
              for (const off of [-0.18, 0.18]) {
                const a = baseAng + off;
                const sx = this.clampArena(f.x + Math.cos(a) * 1.4);
                const sz = this.clampArena(f.z + Math.sin(a) * 1.4);
                this.summons.push({
                  id: `sum_${this.nextEntityId++}`,
                  ownerId: f.id,
                  kind: "aquarium_fish",
                  x: sx,
                  z: sz,
                  vx: Math.cos(a) * 12.5,
                  vz: Math.sin(a) * 12.5,
                  facingX: Math.cos(a),
                  facingZ: Math.sin(a),
                  radius: 0.45,
                  hp: 20,
                  maxHp: 20,
                  life: 4,
                  maxLife: 4,
                  color: 16486972,
                  attackCooldown: 0,
                  telegraphTimer: 0,
                  spawnX: sx,
                  spawnZ: sz,
                  isReleaseSummon: true
                });
              }
            } else if (creature === "jellyfish") {
              const dist = this.resolveCastDist(f, 6.2, 1.5, 9);
              const pt = this.findSafePoint(f.x + f.facingX * dist, f.z + f.facingZ * dist, 0.7);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: "aquarium_jellyfish",
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 0.72,
                hp: 45,
                maxHp: 45,
                life: 6,
                maxLife: 6,
                color: 8246268,
                attackCooldown: 0.25,
                telegraphTimer: 0,
                isReleaseSummon: true
              });
            } else if (creature === "octopus") {
              const dist = this.resolveCastDist(f, 5.8, 1.5, 8.5);
              const pt = this.findSafePoint(f.x + f.facingX * dist, f.z + f.facingZ * dist, 0.75);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: "aquarium_octopus",
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 0.75,
                hp: 50,
                maxHp: 50,
                life: 2.5,
                maxLife: 2.5,
                color: 16486972,
                attackCooldown: 0.15,
                telegraphTimer: 0,
                isReleaseSummon: true
              });
            } else if (creature === "shark") {
              this.spawnProjectile(
                f,
                "aqua_shark",
                f.facingX,
                f.facingZ,
                27,
                0.85,
                34,
                14.5,
                0.55,
                true,
                false,
                165063,
                attackId,
                false
              );
            } else if (creature === "dolphin") {
              const sx = this.clampArena(f.x + f.facingX * 5);
              const sz = this.clampArena(f.z + f.facingZ * 5);
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: "aquarium_stream",
                x: sx,
                z: sz,
                dirX: f.facingX,
                dirZ: f.facingZ,
                radius: 5.5,
                width: 3.2,
                depth: 10,
                life: 5,
                maxLife: 5,
                tickTimer: 0,
                phase: 0,
                color: 3718648
              });
              f.speedBuffTimer = Math.max(f.speedBuffTimer, 3);
            } else if (creature === "ray") {
              const rx = this.clampArena(f.x + f.facingX * 2.1);
              const rz = this.clampArena(f.z + f.facingZ * 2.1);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: "aquarium_ray",
                x: rx,
                z: rz,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 1.25,
                hp: 65,
                maxHp: 65,
                life: 6,
                maxLife: 6,
                color: 3718648,
                attackCooldown: 0,
                telegraphTimer: 0,
                rayBlocksLeft: 3,
                isReleaseSummon: true
              });
            }
            break;
          }
        }
        const stacks = f.aquariumFishStacks;
        if (stacks <= 0) {
          this.spawnProjectile(
            f,
            "aqua_shot",
            f.facingX,
            f.facingZ,
            23,
            0.46,
            12,
            6,
            0.52,
            false,
            true,
            3718648,
            attackId,
            false,
            0,
            { deflectable: true }
          );
        } else {
          f.aquariumFishStacks = 0;
          for (let fi = 0; fi < stacks; fi++) {
            const spread = stacks >= 5 ? (fi - (stacks - 1) * 0.5) / Math.max(1, stacks - 1) * 1.45 : stacks >= 3 ? (fi - (stacks - 1) * 0.5) / Math.max(1, stacks - 1) * 0.72 : (fi - (stacks - 1) * 0.5) * 0.28;
            const a = baseAng + spread;
            const fwd = stacks >= 5 ? 1.5 + fi % 2 * 0.65 : 1.3 + fi * 0.35;
            const sx = this.clampArena(f.x + Math.cos(a) * fwd);
            const sz = this.clampArena(f.z + Math.sin(a) * fwd);
            this.summons.push({
              id: `sum_${this.nextEntityId++}`,
              ownerId: f.id,
              kind: "aquarium_fish",
              x: sx,
              z: sz,
              vx: Math.cos(a) * 12,
              vz: Math.sin(a) * 12,
              facingX: Math.cos(a),
              facingZ: Math.sin(a),
              radius: 0.45,
              hp: 20,
              maxHp: 20,
              life: 4,
              maxLife: 4,
              color: 16486972,
              attackCooldown: 0,
              telegraphTimer: 0,
              spawnX: sx,
              spawnZ: sz
            });
          }
        }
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
    const isDurationS2 = f.weaponId === "railway" || f.weaponId === "enigma" || f.weaponId === "eraser" || f.weaponId === "laptop" || f.weaponId === "glasses" || f.weaponId === "catheadband" || f.weaponId === "headphones" || f.weaponId === "blocks" && f.constTitanTimer > 0;
    if (isDurationS2) {
      f.skill2PendingCd = true;
      f.skill2Cooldown = 0;
    } else {
      f.skill2PendingCd = false;
      f.skill2Cooldown = f.weaponId === "mouse" ? w.combat.skill2Cooldown : Math.max(MIN_SKILL_COOLDOWN, w.combat.skill2Cooldown);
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
        this.executeClickPaste(f, attackId);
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
      case "fishbowl": {
        const sx = this.clampArena(f.x + f.facingX * 6);
        const sz = this.clampArena(f.z + f.facingZ * 6);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "aquarium_stream",
          x: sx,
          z: sz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 6.5,
          width: 3,
          depth: 12,
          life: 6,
          maxLife: 6,
          tickTimer: 0,
          phase: 0,
          color: 3718648
        });
        break;
      }
    }
  }
  executeUltimate(f) {
    if (!this.canUseUlt(f)) return;
    if (f.weaponId === "mouse") {
      this.openClickTaskManager(f);
      return;
    }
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
      case "fishbowl": {
        const cx = this.clampArena(f.x + f.facingX * 11);
        const cz = this.clampArena(f.z + f.facingZ * 11);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: "aquarium_whale_telegraph",
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 12.5,
          width: 5,
          depth: 25,
          life: 0.8,
          maxLife: 0.8,
          tickTimer: 0,
          phase: 0,
          color: 165063,
          originX: f.x,
          originZ: f.z
        });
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
      if (p.lingerStopped) {
        continue;
      }
      const prevX = p.x;
      const prevZ = p.z;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      if (p.kind === "cat_feint" && p.maxTravelDist !== void 0 && p.spawnX !== void 0 && p.spawnZ !== void 0) {
        const dx = p.x - p.spawnX;
        const dz = p.z - p.spawnZ;
        const traveled = Math.hypot(dx, dz);
        if (traveled >= p.maxTravelDist) {
          const scale = p.maxTravelDist / (traveled || 1);
          p.x = this.clampArena(p.spawnX + dx * scale);
          p.z = this.clampArena(p.spawnZ + dz * scale);
          p.vx = 0;
          p.vz = 0;
          p.lingerStopped = true;
          continue;
        }
      }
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
      if (p.kind === "cat_feint" && (Math.abs(p.x) > ARENA_HALF_SIZE - 0.85 || Math.abs(p.z) > ARENA_HALF_SIZE - 0.85)) {
        p.x = this.clampArena(prevX);
        p.z = this.clampArena(prevZ);
        p.vx = 0;
        p.vz = 0;
        p.lingerStopped = true;
        continue;
      }
      if (p.kind !== "giant_train" && p.kind !== "aqua_whale" && (Math.abs(p.x) > ARENA_HALF_SIZE + 1 || Math.abs(p.z) > ARENA_HALF_SIZE + 1)) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.kind !== "giant_train" && p.kind !== "aqua_whale" && p.kind !== "car" && p.kind !== "cut_rock" && !p.isBowlerUltBall) {
        if (!this.isPointInEditorCut(p.x, p.z) && this.pointHitsStaticObstacle(p.x, p.z, p.radius * 0.6)) {
          if (p.kind === "cat_feint") {
            p.x = prevX;
            p.z = prevZ;
            p.vx = 0;
            p.vz = 0;
            p.lingerStopped = true;
            continue;
          }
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
          if (s.kind === "aquarium_ray" && s.ownerId !== p.ownerId && !p.unparryable && p.kind !== "giant_train" && p.kind !== "aqua_whale" && !p.isBowlerUltBall) {
            const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
            if (!projOwner || !sOwner || projOwner.team !== sOwner.team) {
              s.rayBlocksLeft = (s.rayBlocksLeft ?? 3) - 1;
              this.emit("reflect", { x: p.x, z: p.z, color: 3718648 });
              if (s.rayBlocksLeft <= 0) {
                this.summons.splice(si, 1);
              }
              destroyed = true;
              break;
            }
          }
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
            this.emit("slash", {
              x: f.x,
              z: f.z,
              angle: Math.atan2(p.vz, p.vx),
              radius: 2.1,
              arc: 1.9,
              color: 9684477,
              weaponId: "catheadband",
              isHeavy: false
            });
            if (owner) {
              this.emit("cattia_sfx", { kind: "scratch", step: 1, isPlayer: owner.isPlayer });
              this.addCattiaBond(owner, 20);
            }
          }
          if (landed && p.kind === "cat_claw_wave" && owner && owner.characterId === "cattia" && !p.attackId.endsWith("_bondwave")) {
            this.addCattiaBond(owner, 10);
          }
          if (landed && owner && owner.characterId === "aquarium" && (p.kind === "aqua_shot" || p.kind === "aqua_burst" || p.kind === "aqua_shark")) {
            this.addAquariumFish(owner, 1);
          }
          if (p.kind === "aqua_burst") {
            this.emit("slash", {
              x: p.x,
              z: p.z,
              angle: 0,
              radius: 2.2,
              arc: Math.PI * 2,
              color: 3718648,
              weaponId: "fishbowl",
              isHeavy: true
            });
            for (const near of this.fighters) {
              if (!near.alive || near.id === p.ownerId || near.id === f.id || owner && near.team === owner.team) continue;
              const nd = Math.hypot(near.x - p.x, near.z - p.z);
              if (nd <= 2.2 + near.radius) {
                const nl = nd || 1;
                this.applyDamage(near, owner, p.damage, (near.x - p.x) / nl * 8.5, (near.z - p.z) / nl * 8.5, 3718648, true, {
                  attackId: `${p.attackId}_aoe`,
                  hitStopTier: "normal"
                });
              }
            }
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
            if (p.kind === "cat_feint") {
              p.vx = 0;
              p.vz = 0;
              p.lingerStopped = true;
              break;
            }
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
      if (s.kind === "aquarium_fish") {
        if (s.spawnX !== void 0 && s.spawnZ !== void 0 && Math.hypot(s.x - s.spawnX, s.z - s.spawnZ) > 12) {
          this.summons.splice(i, 1);
          continue;
        }
        let nearest2 = null;
        let bestDist2 = 12;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist2) {
            bestDist2 = d;
            nearest2 = f;
          }
        }
        let spd = 12.2;
        for (const z of this.zones) {
          if (z.kind !== "aquarium_stream") continue;
          const relX = s.x - z.x;
          const relZ = s.z - z.z;
          const along = relX * z.dirX + relZ * z.dirZ;
          const across = -z.dirZ * relX + z.dirX * relZ;
          if (Math.abs(along) <= (z.depth ?? 12) * 0.5 && Math.abs(across) <= (z.width ?? 3) * 0.5) {
            spd *= 1.4;
            break;
          }
        }
        if (nearest2) {
          const curA = Math.atan2(s.facingZ, s.facingX);
          const desA = Math.atan2(nearest2.z - s.z, nearest2.x - s.x);
          let diff = desA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const maxTurn = 3.2 * dt;
          const newA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
          s.facingX = Math.cos(newA);
          s.facingZ = Math.sin(newA);
        }
        s.vx = s.facingX * spd;
        s.vz = s.facingZ * spd;
        s.x += s.vx * dt;
        s.z += s.vz * dt;
        if (Math.abs(s.x) > ARENA_HALF_SIZE - 0.5 || Math.abs(s.z) > ARENA_HALF_SIZE - 0.5 || !this.isPointInEditorCut(s.x, s.z) && this.pointHitsStaticObstacle(s.x, s.z, s.radius * 0.6) || this.pointHitsAnyEnemyWall(s.x, s.z, s.radius * 0.6, owner.id)) {
          this.summons.splice(i, 1);
          continue;
        }
        let hitEnemy = false;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          if (Math.hypot(f.x - s.x, f.z - s.z) <= f.radius + s.radius + 0.12) {
            this.applyDamage(f, owner, 7, s.facingX * 3.5, s.facingZ * 3.5, 16486972, false, {
              attackId: `afish_${s.id}`,
              hitStopTier: "light",
              noUltCharge: false
            });
            hitEnemy = true;
            break;
          }
        }
        if (hitEnemy) {
          this.summons.splice(i, 1);
        }
        continue;
      }
      if (s.kind === "aquarium_jellyfish") {
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          if (Math.hypot(f.x - s.x, f.z - s.z) <= 3.5 + f.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.45);
            f.slowFactor = Math.min(f.slowFactor, 0.7);
          }
        }
        continue;
      }
      if (s.kind === "aquarium_octopus") {
        if (s.attackCooldown <= 0) {
          s.attackCooldown = 9;
          for (const f of this.fighters) {
            if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
            const dx = s.x - f.x;
            const dz = s.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 4.5 + f.radius && d > 0.2) {
              const pull = Math.min(2.5, d - 0.6);
              const safe = this.findSafePoint(f.x + dx / d * pull, f.z + dz / d * pull, f.radius);
              f.x = safe.x;
              f.z = safe.z;
              this.resolveFighterCollisions(f, false);
              this.applyDamage(f, owner, 12, dx / d * 4.5, dz / d * 4.5, 16486972, false, {
                attackId: `aoct_${s.id}`,
                hitStopTier: "normal"
              });
            }
          }
          this.emit("slash", { x: s.x, z: s.z, angle: 0, radius: 4.4, arc: Math.PI * 2, color: 16486972, weaponId: "fishbowl", isHeavy: false });
        }
        continue;
      }
      if (s.kind === "aquarium_ray") {
        s.x = this.clampArena(owner.x + owner.facingX * 2.1);
        s.z = this.clampArena(owner.z + owner.facingZ * 2.1);
        s.facingX = owner.facingX;
        s.facingZ = owner.facingZ;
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
              const landed = this.applyDamage(target, owner, 22, dx * 10.5, dz * 10.5, 9684477, true, {
                attackId: `gcat_${s.id}_${s.dashesLeft ?? 0}_${target.id}`,
                hitStopTier: "normal",
                isMelee: true,
                noUltCharge: true
              });
              if (landed) {
                this.addCattiaBond(owner, 15);
              }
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
      if (w.isDesktopWindow && w.desktopAppKind) {
        const owner = this.fighters.find((ft) => ft.id === w.ownerId) ?? null;
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.walls.splice(i, 1);
          continue;
        }
        w.appTickTimer = Math.max(0, (w.appTickTimer ?? 0) - dt);
        if (w.desktopAppKind === "terminal" && w.appTickTimer <= 0) {
          let bestT = null;
          let bestD = 12;
          for (const cand of this.fighters) {
            if (!cand.alive || cand.id === owner.id || cand.team === owner.team) continue;
            const d = Math.hypot(cand.x - w.x, cand.z - w.z);
            if (d < bestD) {
              bestD = d;
              bestT = cand;
            }
          }
          if (bestT) {
            w.appTickTimer = 0.9;
            const dx = (bestT.x - w.x) / (bestD || 1);
            const dz = (bestT.z - w.z) / (bestD || 1);
            this.spawnProjectile(
              owner,
              "click_dart",
              dx,
              dz,
              24,
              0.38,
              10,
              4,
              0.7,
              false,
              true,
              10741301,
              `term_${this.nextAttackId++}`,
              false,
              0,
              { isCopiedAttack: true, noUltCharge: true },
              { x: w.x, z: w.z }
            );
          }
        } else if (w.desktopAppKind === "recovery") {
          for (const ally of this.fighters) {
            if (!ally.alive || ally.team !== owner.team) continue;
            if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 4.5) {
              ally.imagination = Math.min(ally.maxImagination, ally.imagination + 6 * dt);
            }
          }
        } else if (w.desktopAppKind === "portal" && w.portalPairId) {
          const partner = this.walls.find((pw) => pw.id === w.portalPairId && pw.hp > 0 && pw.life > 0);
          if (partner) {
            for (const ally of this.fighters) {
              if (!ally.alive || ally.team !== owner.team || ally.portalTeleportCd > 0) continue;
              if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 1.55) {
                const dest = this.findSafePoint(partner.x + ally.facingX * 1.35, partner.z + ally.facingZ * 1.35, ally.radius);
                ally.x = dest.x;
                ally.z = dest.z;
                ally.portalTeleportCd = 1.5;
                this.emit("dash", { fighterId: ally.id, x: dest.x, z: dest.z, dirX: ally.facingX, dirZ: ally.facingZ, color: 3718648 });
              }
            }
          }
        } else if (w.desktopAppKind === "recycle") {
          for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
            const pr = this.projectiles[pi];
            if (pr.ownerId === owner.id || pr.unparryable || pr.kind === "giant_train" || pr.isBowlerUltBall) continue;
            const pOwner = this.fighters.find((ft) => ft.id === pr.ownerId);
            if (pOwner && pOwner.team === owner.team) continue;
            if (Math.hypot(pr.x - w.x, pr.z - w.z) <= 2.8 + pr.radius) {
              this.emit("reflect", { x: pr.x, z: pr.z, color: 2282478 });
              this.projectiles.splice(pi, 1);
            }
          }
        }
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
        if (z.kind === "aquarium_whale_telegraph") {
          const wOwner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
          if (wOwner && wOwner.alive) {
            const startX = (z.originX ?? wOwner.x) - z.dirX * 1.5;
            const startZ = (z.originZ ?? wOwner.z) - z.dirZ * 1.5;
            this.projectiles.push({
              id: `proj_${this.nextEntityId++}`,
              attackId: `awhale_${this.nextAttackId++}`,
              ownerId: wOwner.id,
              weaponId: "fishbowl",
              kind: "aqua_whale",
              x: startX,
              y: 1.5,
              z: startZ,
              vx: z.dirX * 25,
              vz: z.dirZ * 25,
              radius: 2.5,
              damage: 65,
              knockback: 19,
              life: 1.05,
              maxLife: 1.05,
              pierce: true,
              reflectable: false,
              unparryable: true,
              color: 3718648,
              hitIds: /* @__PURE__ */ new Set(),
              noUltCharge: true
            });
            this.zones.push({
              id: `zone_${this.nextEntityId++}`,
              ownerId: wOwner.id,
              kind: "aquarium_stream",
              x: z.x,
              z: z.z,
              dirX: z.dirX,
              dirZ: z.dirZ,
              radius: 11.5,
              width: 4.2,
              depth: 22,
              life: 8,
              maxLife: 8,
              tickTimer: 0,
              phase: 0,
              color: 3718648
            });
            this.cameraShake = Math.max(this.cameraShake, 0.55);
          }
          this.zones.splice(i, 1);
          continue;
        }
        this.zones.splice(i, 1);
        continue;
      }
      const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
      if (z.kind === "aquarium_sky") {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === "aquarium_stream" || z.kind === "aquarium_whale_telegraph") {
        continue;
      }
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
              let doubleClickProcced = false;
              if (owner && owner.characterId === "click" && z.phase === 0) {
                const prevTs = owner.clickDoubleClickHits[f.id];
                const onCd = (owner.clickDoubleClickCd[f.id] ?? 0) > 0;
                if (prevTs !== void 0 && this.elapsed - prevTs <= 0.8 && !onCd) {
                  finalStrikeDmg += 6;
                  doubleClickProcced = true;
                  owner.clickDoubleClickCd[f.id] = 3;
                  delete owner.clickDoubleClickHits[f.id];
                } else {
                  owner.clickDoubleClickHits[f.id] = this.elapsed;
                }
              }
              const landed = this.applyDamage(
                f,
                owner,
                finalStrikeDmg,
                dx / len * 6.5,
                dz / len * 6.5,
                doubleClickProcced ? 10741301 : z.color,
                doubleClickProcced || z.phase > 0,
                {
                  attackId: strikeId,
                  hitStopTier: doubleClickProcced || z.phase > 0 ? "normal" : "light"
                }
              );
              if (landed && doubleClickProcced) {
                f.slowTimer = Math.max(f.slowTimer, 0.5);
                f.slowFactor = Math.min(f.slowFactor, 0.7);
              }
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
          const hw = (z.width ?? 6) * 0.5;
          const hd = (z.depth ?? 6) * 0.5;
          const angle = Math.atan2(z.dirX, z.dirZ);
          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);
          const selected = [];
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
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
            radius: 4.2,
            arc: Math.PI * 2,
            color: 2282478,
            weaponId: "mouse",
            isHeavy: true
          });
          const selDmg = Math.max(12, Math.round(z.tickTimer || 22));
          for (const target of selected.slice(0, 3)) {
            const landed = this.applyDamage(target, owner, selDmg, z.dirX * 8, z.dirZ * 8, 2282478, true, {
              attackId: selAtkId,
              hitStopTier: "normal"
            });
            if (landed) {
              target.clickSelectedTimer = 5;
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === "click_error_exe") {
        if (z.life <= dt * 1.1) {
          const errId = `err_${z.id}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 15680580,
            weaponId: "mouse",
            isHeavy: true
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const l = d || 1;
              this.applyDamage(f, owner, 26, dx / l * 14, dz / l * 14, 15680580, true, {
                attackId: errId,
                hitStopTier: "heavy"
              });
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === "click_task_telegraph") {
        if (z.life <= dt * 1.1) {
          const taskOpt = z.taskOption ?? "attack";
          const taskId = `task_${z.id}`;
          this.emit("slash", {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 2282478,
            weaponId: "mouse",
            isHeavy: true
          });
          if (taskOpt === "summon") {
            let erased = 0;
            for (let si = this.summons.length - 1; si >= 0 && erased < 2; si--) {
              const s = this.summons[si];
              if (!s || s.ownerId === z.ownerId) continue;
              const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
              if (owner && sOwner && sOwner.team === owner.team) continue;
              if (s.kind === "cattia_giant_cat" || s.isUltClone) continue;
              if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius + 2.5) {
                this.emit("reflect", { x: s.x, z: s.z, color: 2282478 });
                this.summons.splice(si, 1);
                erased++;
              }
            }
          } else {
            const targets = [];
            for (const f of this.fighters) {
              if (!f.alive || f.id === z.ownerId || owner && f.team === owner.team) continue;
              if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius) {
                targets.push(f);
              }
            }
            for (const target of targets.slice(0, 3)) {
              this.applyDamage(target, owner, 18, 0, 0, 2282478, true, {
                attackId: taskId,
                hitStopTier: "ult",
                unparryable: true
              });
              if (target.sealImmunityTimer <= 0) {
                if (taskOpt === "attack") target.sealAttackTimer = Math.max(target.sealAttackTimer, 2);
                else if (taskOpt === "skill") target.sealSkillTimer = Math.max(target.sealSkillTimer, 2);
                else if (taskOpt === "dash") target.sealDashTimer = Math.max(target.sealDashTimer, 2);
                target.sealImmunityTimer = 6;
              }
            }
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
    if (!target.alive) return false;
    if (target.invulnTimer > 0) {
      if (target.characterId === "cattia" && target.dashTimer > 0 && attacker && attacker.id !== target.id && attacker.team !== target.team && target.cattiaBondDodgeCd <= 0) {
        target.cattiaBondDodgeCd = 0.6;
        this.addCattiaBond(target, 20, "\u30CA\u30A4\u30B9\u304B\u3044\u3072\u266A");
      }
      return false;
    }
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
      if (target.characterId === "cattia") {
        this.addCattiaBond(target, 20, "\u30CA\u30A4\u30B9\u30D1\u30EA\u30A3\u266A");
      }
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
    victim.clickTaskTimer = 0;
    victim.clickShieldTimer = 0;
    victim.clickShieldHp = 0;
    victim.clickClipboard = [];
    victim.clickActiveSlot = 0;
    victim.clickDoubleClickHits = {};
    victim.clickDoubleClickCd = {};
    victim.clickSelectedTimer = 0;
    victim.sealAttackTimer = 0;
    victim.sealSkillTimer = 0;
    victim.sealDashTimer = 0;
    victim.sealImmunityTimer = 0;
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
    victim.cattiaFeintRecastTimer = 0;
    victim.cattiaFeintProjId = null;
    victim.cattiaBondDodgeCd = 0;
    victim.aquariumFishStacks = 0;
    victim.aquariumFishGainCd = 0;
    victim.aquariumInSky = false;
    this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === victim.id && pr.kind === "cat_feint"));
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
    this.summons = this.summons.filter(
      (s) => !(s.ownerId === victim.id && (s.kind === "unknown_soul" || s.kind === "mirror_clone" || s.kind === "prog_cpu" || s.kind === "cattia_giant_cat" || s.kind === "aquarium_fish" || s.kind === "aquarium_jellyfish" || s.kind === "aquarium_octopus" || s.kind === "aquarium_ray"))
    );
    this.zones = this.zones.filter((z) => !(z.ownerId === victim.id && (z.kind === "cattia_purr_zone" || z.kind === "cattia_second_cat" || z.kind === "aquarium_sky")));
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
  openClickContextMenu(f) {
    if (f.clickMenuTimer > 0) {
      f.clickMenuTimer = 0;
      return;
    }
    const enemy = this.findDragTarget(f, f.facingX, f.facingZ);
    const cursorX = this.clampArena(f.x + f.facingX * 5.8);
    const cursorZ = this.clampArena(f.z + f.facingZ * 5.8);
    if (enemy && enemy.team !== f.team) {
      f.clickMenuContext = "enemy";
      f.clickMenuTargetId = enemy.id;
      f.clickMenuTargetX = enemy.x;
      f.clickMenuTargetZ = enemy.z;
    } else {
      const wall = this.walls.find((w) => Math.hypot(w.x - cursorX, w.z - cursorZ) <= 3.6);
      const staticOb = CITY_CROSSING_OBSTACLES.find(
        (ob) => Math.hypot(ob.x - cursorX, ob.z - cursorZ) <= Math.max(ob.w, ob.d) * 0.5 + 2.4
      );
      if (wall) {
        f.clickMenuContext = "terrain";
        f.clickMenuTargetId = wall.id;
        f.clickMenuTargetX = wall.x;
        f.clickMenuTargetZ = wall.z;
      } else if (staticOb) {
        f.clickMenuContext = "terrain";
        f.clickMenuTargetId = `ob_${staticOb.id}`;
        f.clickMenuTargetX = staticOb.x;
        f.clickMenuTargetZ = staticOb.z;
      } else {
        f.clickMenuContext = "self";
        f.clickMenuTargetId = f.id;
        f.clickMenuTargetX = f.x;
        f.clickMenuTargetZ = f.z;
      }
    }
    f.clickMenuTimer = 3;
  }
  addClickClipboardItem(f, item) {
    const maxSlots = f.imaginationReleased ? 5 : 3;
    if (f.clickClipboard.length >= maxSlots) {
      f.clickClipboard.shift();
    }
    f.clickClipboard.push(item);
    f.clickActiveSlot = Math.max(0, f.clickClipboard.length - 1);
  }
  executeClickMenuChoice(f, choice) {
    if (choice === "cancel") return;
    const w = WEAPONS.mouse;
    const atkId = `cmenu_${this.nextAttackId++}`;
    if (choice === "paste_terrain") {
      if (this.canUseSkill2(f)) {
        this.executeSkill2(f);
      }
      return;
    }
    const cost = getEffectiveImagCost(f, w.combat.skill1Imagination);
    if (f.imagination < cost) return;
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
    f.skillGlowTimer = 0.75;
    this.emit("skill", { fighterId: f.id, weaponId: "mouse", slot: 1, x: f.x, z: f.z, color: 2282478 });
    if (choice === "drag") {
      const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ?? this.findDragTarget(f, f.facingX, f.facingZ);
      if (target && target.team !== f.team) {
        const immune = target.invulnTimer > 0 || target.rideTimer > 0 || target.nullWingTimer > 0 || target.clickShieldTimer > 0 || target.positionControlImmunityTimer > 0;
        if (!immune) {
          target.positionControlImmunityTimer = 2.5;
          const dx = f.x - target.x;
          const dz = f.z - target.z;
          const dist = Math.hypot(dx, dz) || 1;
          const pullDist = Math.min(4, Math.max(0.8, dist - 1.4));
          const rawX = target.x + dx / dist * pullDist;
          const rawZ = target.z + dz / dist * pullDist;
          const hitWall = this.pointHitsStaticObstacle(rawX, rawZ, target.radius) || this.pointHitsAnyEnemyWall(rawX, rawZ, target.radius, target.id) || Math.abs(rawX) > ARENA_HALF_SIZE - target.radius || Math.abs(rawZ) > ARENA_HALF_SIZE - target.radius;
          const dest = this.findSafePoint(rawX, rawZ, target.radius);
          target.x = dest.x;
          target.z = dest.z;
          const dmg = 10 + (hitWall ? 8 : 0);
          this.applyDamage(target, f, dmg, dx / dist * 6, dz / dist * 6, hitWall ? 16436245 : 2282478, hitWall, {
            attackId: atkId,
            hitStopTier: hitWall ? "normal" : "light"
          });
          this.emit("slash", {
            x: dest.x,
            z: dest.z,
            angle: Math.atan2(dz, dx),
            radius: 2.2,
            arc: Math.PI * 2,
            color: hitWall ? 16436245 : 10741301,
            weaponId: "mouse",
            isHeavy: hitWall
          });
        }
      }
    } else if (choice === "copy_enemy") {
      const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ?? this.findDragTarget(f, f.facingX, f.facingZ);
      const src = target?.lastNormalAttack ?? f.lastNormalAttack;
      if (target && src) {
        const wDef = WEAPONS[src.weaponId];
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: "attack",
          name: `${wDef.enName} 60%`,
          icon: src.kind === "melee_arc" ? "\u2694" : "\u26A1",
          color: src.color,
          sourceWeaponId: src.weaponId,
          sourceCharId: src.charId,
          attackDamage: Math.max(4, Math.round(src.damage * 0.6)),
          attackSpeed: src.speed || 24,
          attackRange: src.range || 14,
          attackKind: src.kind
        });
        this.emit("reflect", { x: target.x, z: target.z, color: 2282478 });
      }
    } else if (choice === "cut") {
      const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ?? this.findDragTarget(f, f.facingX, f.facingZ);
      if (target && target.team !== f.team) {
        const wasSelected = target.clickSelectedTimer > 0;
        target.clickSelectedTimer = 0;
        const dmg = 20 + (wasSelected ? 6 : 0);
        this.applyDamage(target, f, dmg, f.facingX * 9, f.facingZ * 9, 10741301, true, {
          attackId: atkId,
          hitStopTier: "normal"
        });
        this.emit("slash", {
          x: target.x,
          z: target.z,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: 2.6,
          arc: 2,
          color: 10741301,
          weaponId: "mouse",
          isHeavy: true
        });
      }
    } else if (choice === "undo") {
      let sample = f.clickUndoHistory[0];
      const targetTime = this.elapsed - 2;
      for (const h of f.clickUndoHistory) {
        if (h.t <= targetTime) sample = h;
      }
      if (sample) {
        const safe = this.findSafePoint(sample.x, sample.z, f.radius);
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 2282478 });
        f.x = safe.x;
        f.z = safe.z;
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 10741301 });
      }
    } else if (choice === "protect") {
      f.clickShieldTimer = 4;
      f.clickShieldHp = Math.max(20, Math.round(f.maxHp * 0.2));
      this.emit("reflect", { x: f.x, z: f.z, color: 2282478 });
    } else if (choice === "refresh") {
      f.imagination = Math.min(f.maxImagination, f.imagination + 15);
      f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 2);
      this.emit("pickup", { x: f.x, z: f.z, effect: "speed" });
    } else if (choice === "copy_terrain") {
      const wall = this.walls.find((wl) => wl.id === f.clickMenuTargetId);
      if (wall) {
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: wall.isDesktopWindow ? "window" : "obstacle",
          name: wall.isDesktopWindow ? "WINDOW" : "OBSTACLE",
          icon: wall.isDesktopWindow ? "\u{1FA9F}" : "\u{1F9F1}",
          color: wall.color,
          width: Math.min(4.2, wall.width),
          depth: Math.min(1.4, wall.depth),
          hp: Math.min(80, wall.maxHp),
          appKind: wall.desktopAppKind
        });
      } else {
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: "obstacle",
          name: "COVER BLOCK",
          icon: "\u{1F9F1}",
          color: 2282478,
          width: 3.4,
          depth: 1,
          hp: 65
        });
      }
      this.emit("reflect", { x: f.clickMenuTargetX, z: f.clickMenuTargetZ, color: 10741301 });
    } else if (choice === "move_terrain") {
      const wall = this.walls.find((wl) => wl.id === f.clickMenuTargetId) ?? this.walls.find((wl) => wl.ownerId === f.id && (wl.isDesktopWindow || wl.isPastedObject));
      if (wall) {
        const destX = this.clampArena(f.x + f.facingX * 5.2);
        const destZ = this.clampArena(f.z + f.facingZ * 5.2);
        if (this.isSafeDesktopWindowSpot(destX, destZ, wall.width, f.id)) {
          wall.x = destX;
          wall.z = destZ;
          wall.angle = Math.atan2(f.facingX, f.facingZ);
          this.emit("reflect", { x: destX, z: destZ, color: 2282478 });
        }
      }
    }
  }
  executeClickPaste(f, attackId) {
    const slotIdx = Math.min(f.clickActiveSlot, Math.max(0, f.clickClipboard.length - 1));
    const item = f.clickClipboard[slotIdx];
    if (!item) {
      this.spawnProjectile(
        f,
        "click_heavy",
        f.facingX,
        f.facingZ,
        24,
        0.55,
        18,
        8.5,
        0.75,
        false,
        true,
        2282478,
        attackId,
        false,
        0,
        { isCopiedAttack: true }
      );
      return;
    }
    f.clickClipboard.splice(slotIdx, 1);
    f.clickActiveSlot = Math.max(0, Math.min(f.clickActiveSlot, f.clickClipboard.length - 1));
    if (item.kind === "attack") {
      const dmg = Math.max(4, item.attackDamage ?? 10);
      if (item.attackKind === "melee_arc") {
        this.performMeleeArc(f, item.attackRange ?? 4, 1.9, dmg, 8, item.color, false, `${attackId}_paste`, "normal");
      } else {
        const pKind = item.attackKind ?? "click_dart";
        const spd = item.attackSpeed ?? 24;
        const life = Math.max(0.45, Math.min(0.9, (item.attackRange ?? 14) / Math.max(10, spd)));
        this.spawnProjectile(
          f,
          pKind,
          f.facingX,
          f.facingZ,
          spd,
          0.44,
          dmg,
          6.5,
          life,
          false,
          true,
          item.color,
          `${attackId}_paste`,
          false,
          0,
          { isCopiedAttack: true }
        );
      }
    } else if (item.kind === "obstacle" || item.kind === "window") {
      const existingPasted = this.walls.filter((wl) => wl.ownerId === f.id && wl.isPastedObject);
      if (existingPasted.length >= 3) {
        const oldestIdx = this.walls.indexOf(existingPasted[0]);
        if (oldestIdx >= 0) this.walls.splice(oldestIdx, 1);
      }
      const wx = this.clampArena(f.x + f.facingX * 4.6);
      const wz = this.clampArena(f.z + f.facingZ * 4.6);
      const safe = this.findSafePoint(wx, wz, 0.9);
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: safe.x,
        z: safe.z,
        angle: Math.atan2(f.facingX, f.facingZ),
        width: item.width ?? 3.4,
        depth: item.depth ?? 0.9,
        hp: item.hp ?? 65,
        maxHp: item.hp ?? 65,
        life: 8,
        maxLife: 8,
        color: item.color,
        isDesktopWindow: item.kind === "window",
        isPastedObject: true,
        desktopAppKind: item.appKind
      });
      this.emit("reflect", { x: safe.x, z: safe.z, color: item.color });
    }
  }
  launchClickDesktopApp(f, app) {
    if (!f.imaginationReleased || f.characterId !== "click") return;
    f.clickDesktopAppCd = 0.45;
    const curWindows = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow);
    if (app === "error") {
      const dist = this.resolveCastDist(f, 6.8, 1.5, 9.5);
      const ex = this.clampArena(f.x + f.facingX * dist);
      const ez = this.clampArena(f.z + f.facingZ * dist);
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: "click_error_exe",
        x: ex,
        z: ez,
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: 3.1,
        life: 0.6,
        maxLife: 0.6,
        tickTimer: 0,
        phase: 0,
        color: 15680580
      });
      return;
    }
    if (app === "portal") {
      while (this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length > 2) {
        const oldest = this.walls.find((w) => w.ownerId === f.id && w.isDesktopWindow);
        if (!oldest) break;
        this.walls.splice(this.walls.indexOf(oldest), 1);
      }
      const p1 = this.findSafePoint(f.x + f.facingX * 2.4, f.z + f.facingZ * 2.4, 0.8);
      const p2 = this.findSafePoint(f.x + f.facingX * 9.5, f.z + f.facingZ * 9.5, 0.8);
      const id1 = `wall_${this.nextEntityId++}`;
      const id2 = `wall_${this.nextEntityId++}`;
      const life = Math.max(2, f.releaseTimer);
      this.walls.push(
        {
          id: id1,
          ownerId: f.id,
          x: p1.x,
          z: p1.z,
          angle: Math.atan2(f.facingX, f.facingZ),
          width: 2.2,
          depth: 0.6,
          hp: 65,
          maxHp: 65,
          life,
          maxLife: 15,
          color: 3718648,
          isDesktopWindow: true,
          desktopAppKind: "portal",
          portalPairId: id2
        },
        {
          id: id2,
          ownerId: f.id,
          x: p2.x,
          z: p2.z,
          angle: Math.atan2(f.facingX, f.facingZ),
          width: 2.2,
          depth: 0.6,
          hp: 65,
          maxHp: 65,
          life,
          maxLife: 15,
          color: 3718648,
          isDesktopWindow: true,
          desktopAppKind: "portal",
          portalPairId: id1
        }
      );
      this.emit("reflect", { x: p1.x, z: p1.z, color: 3718648 });
      return;
    }
    if (curWindows.length >= 4) {
      const oldestIdx = this.walls.indexOf(curWindows[0]);
      if (oldestIdx >= 0) this.walls.splice(oldestIdx, 1);
    }
    const wx = this.clampArena(f.x + f.facingX * 4.5);
    const wz = this.clampArena(f.z + f.facingZ * 4.5);
    const safe = this.findSafePoint(wx, wz, 0.9);
    const colorMap = {
      firewall: 2282478,
      error: 15680580,
      terminal: 10741301,
      recovery: 4906624,
      portal: 3718648,
      recycle: 12616956
    };
    this.walls.push({
      id: `wall_${this.nextEntityId++}`,
      ownerId: f.id,
      x: safe.x,
      z: safe.z,
      angle: Math.atan2(f.facingX, f.facingZ),
      width: app === "firewall" ? 4.2 : 2.8,
      depth: 0.75,
      hp: app === "firewall" ? 95 : 65,
      maxHp: app === "firewall" ? 95 : 65,
      life: Math.max(2, f.releaseTimer),
      maxLife: 15,
      color: colorMap[app],
      isDesktopWindow: true,
      desktopAppKind: app,
      appTickTimer: 0.3
    });
    this.emit("reflect", { x: safe.x, z: safe.z, color: colorMap[app] });
  }
  openClickTaskManager(f) {
    if (f.clickTaskTimer > 0) {
      f.clickTaskTimer = 0;
      return;
    }
    const dist = this.resolveCastDist(f, 5.5, 1, 9);
    f.clickTaskCenterX = this.clampArena(f.x + f.facingX * dist);
    f.clickTaskCenterZ = this.clampArena(f.z + f.facingZ * dist);
    f.clickTaskTimer = 3;
  }
  executeClickTaskChoice(f, choice) {
    if (choice === "cancel") return;
    const w = WEAPONS.mouse;
    f.ultGauge = 0;
    f.ultPendingCd = false;
    f.ultCooldown = getWeaponUltCooldown("mouse");
    f.skillGlowTimer = 1.6;
    f.invulnTimer = Math.max(f.invulnTimer, 0.5);
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);
    this.cameraShake = Math.max(this.cameraShake, 0.55);
    this.emit("ult", {
      fighterName: f.name,
      soulName: w.soul.name,
      ultName: `TASK MANAGER: ${choice.toUpperCase()}.exe`,
      weaponName: w.name,
      color: w.color,
      isPlayer: f.isPlayer,
      x: f.x,
      z: f.z
    });
    this.emitBanter(f, "ult", true);
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: "click_task_telegraph",
      x: f.clickTaskCenterX,
      z: f.clickTaskCenterZ,
      dirX: f.facingX,
      dirZ: f.facingZ,
      radius: 6.5,
      life: 0.45,
      maxLife: 0.45,
      tickTimer: 0,
      phase: 0,
      color: 2282478,
      taskOption: choice
    });
  }
  spawnClickDesktopWindows(f, count) {
    const existing = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length;
    const toSpawn = Math.min(count, Math.max(0, 4 - existing));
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
        hp: 85,
        maxHp: 85,
        life: f.releaseTimer > 0 ? f.releaseTimer : 15,
        maxLife: 15,
        color: 2282478,
        isDesktopWindow: true,
        desktopAppKind: "firewall"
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
  getCattiaFeintProjectile(f) {
    if (f.characterId !== "cattia" || f.cattiaFeintRecastTimer <= 0 || !f.cattiaFeintProjId) return null;
    const p = this.projectiles.find((pr) => pr.id === f.cattiaFeintProjId && pr.ownerId === f.id && pr.kind === "cat_feint");
    return p ?? null;
  }
  canRecastCattiaFeint(f) {
    return this.getCattiaFeintProjectile(f) !== null;
  }
  addCattiaBond(f, amount, customWord) {
    if (f.characterId !== "cattia" || !f.alive || amount <= 0) return;
    const prev = f.cattiaBondGauge;
    f.cattiaBondGauge = Math.min(100, prev + amount);
    if (prev < 100 && f.cattiaBondGauge >= 100) {
      f.cattiaMood = "fierce";
      f.cattiaSoulWord = "\u304D\u305A\u306AMAX\uFF01\u3044\u3063\u3057\u3087\u306B\u3044\u3053\u3046\u266A";
      f.cattiaSoulWordTimer = 2.2;
      f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.5);
      if (f.isPlayer) this.emit("cattia_sfx", { kind: "meow", pitch: 1.45, isPlayer: true });
    } else if (customWord) {
      f.cattiaSoulWord = customWord;
      f.cattiaSoulWordTimer = 1.4;
    }
  }
  addAquariumFish(f, amount) {
    if (f.characterId !== "aquarium" || !f.alive || amount <= 0) return;
    if (f.aquariumFishGainCd > 0) return;
    const maxStacks = f.imaginationReleased ? 8 : 5;
    if (f.aquariumFishStacks >= maxStacks) return;
    f.aquariumFishStacks = Math.min(maxStacks, f.aquariumFishStacks + amount);
    f.aquariumFishGainCd = 1;
  }
  executeCattiaFeintLeap(f, feintProj) {
    const w = WEAPONS[f.weaponId];
    const startX = f.x;
    const startZ = f.z;
    const rawDx = feintProj.x - startX;
    const rawDz = feintProj.z - startZ;
    const rawDist = Math.hypot(rawDx, rawDz);
    const dirX = rawDist > 0.05 ? rawDx / rawDist : f.facingX;
    const dirZ = rawDist > 0.05 ? rawDz / rawDist : f.facingZ;
    let dest = this.findSafePoint(feintProj.x, feintProj.z, f.radius);
    if (this.pointHitsAnyEnemyWall(dest.x, dest.z, f.radius * 0.92, f.id)) {
      for (let t = 0.9; t >= 0; t -= 0.1) {
        const cx = startX + (dest.x - startX) * t;
        const cz = startZ + (dest.z - startZ) * t;
        if (!this.pointHitsAnyEnemyWall(cx, cz, f.radius * 0.92, f.id) && (this.isPointInEditorCut(cx, cz) || !this.pointHitsStaticObstacle(cx, cz, f.radius * 0.92))) {
          dest = this.findSafePoint(cx, cz, f.radius);
          break;
        }
      }
    }
    const pIdx = this.projectiles.indexOf(feintProj);
    if (pIdx >= 0) this.projectiles.splice(pIdx, 1);
    f.cattiaFeintRecastTimer = 0;
    f.cattiaFeintProjId = null;
    f.skill1PendingCd = false;
    f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
    this.emit("dash", { fighterId: f.id, x: startX, z: startZ, dirX, dirZ, color: 9684477 });
    f.x = dest.x;
    f.z = dest.z;
    this.resolveFighterCollisions(f, false);
    if (rawDist > 0.15) {
      f.facingX = dirX;
      f.facingZ = dirZ;
    }
    f.vx = dirX * 5;
    f.vz = dirZ * 5;
    f.vy = Math.max(f.vy, 5.2);
    f.invulnTimer = Math.max(f.invulnTimer, 0.15);
    f.isCharging = false;
    f.chargeTimer = 0;
    f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.65);
    f.cattiaComboStep = 2;
    f.cattiaComboResetTimer = 2.6;
    f.cattiaSoulWord = "\u3068\u3073\u3064\u304F\u3088\u3063\uFF01";
    f.cattiaSoulWordTimer = 1.6;
    this.emit("dash", { fighterId: f.id, x: f.x, z: f.z, dirX, dirZ, color: 16708551 });
    this.emit("cattia_sfx", { kind: "meow", pitch: 1.4, isPlayer: f.isPlayer });
  }
  isSkill1Active(f) {
    if (f.weaponId === "umbrella") return f.parryTimer > 0;
    if (f.weaponId === "enigma") return f.unknownCannonTimer > 0;
    if (f.weaponId === "eraser") return f.nullShieldTimer > 0;
    if (f.weaponId === "mouse") return f.clickMenuTimer > 0;
    if (f.weaponId === "catheadband") return this.canRecastCattiaFeint(f);
    return false;
  }
  isSkill2Active(f) {
    if (f.weaponId === "railway") return f.rideTimer > 0;
    if (f.weaponId === "enigma") return f.unknownSeparatedTimer > 0 || f.unknownRushTimer > 0;
    if (f.weaponId === "eraser") return f.nullWingTimer > 0;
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
    if (f.weaponId === "mouse") return f.clickTaskTimer > 0;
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
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (this.canRecastCattiaFeint(f)) return true;
    if (f.weaponId === "mouse" && f.clickMenuTimer > 0) return true;
    if (f.skill1PendingCd || this.isSkill1Active(f) || f.skill1Cooldown > 0) return false;
    if (f.characterId === "unknown" && f.unknownSeparatedTimer > 0) return false;
    if (f.characterId === "editor" && f.editorGlassesLostTimer > 0) return false;
    const cost = getEffectiveImagCost(f, WEAPONS[f.weaponId].combat.skill1Imagination);
    return f.imagination >= cost;
  }
  canUseSkill2(f) {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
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
    if (f.weaponId === "mouse" && f.clickTaskTimer > 0) return true;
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
      if (f.characterId === "click" && f.clickTaskTimer > 0) {
        const hasEnemyNormalSummon = sim.summons.some(
          (s) => s.ownerId !== f.id && s.kind !== "cattia_giant_cat" && !s.isUltClone && s.hp > 0
        );
        if (hasEnemyNormalSummon) out.clickTaskChoice = "summon";
        else if (dist < 5.5) out.clickTaskChoice = "attack";
        else if (Math.random() < 0.5) out.clickTaskChoice = "skill";
        else out.clickTaskChoice = "dash";
        return out;
      }
      if (f.characterId === "click" && f.clickMenuTimer > 0) {
        if (f.clickMenuContext === "enemy") {
          if (f.clickClipboard.length === 0) out.clickMenuChoice = "copy_enemy";
          else if (Math.random() < 0.5) out.clickMenuChoice = "cut";
          else out.clickMenuChoice = "drag";
        } else if (f.clickMenuContext === "self") {
          if (lowHp || incomingThreat) out.clickMenuChoice = "protect";
          else if (f.imagination < 45) out.clickMenuChoice = "refresh";
          else out.clickMenuChoice = "undo";
        } else {
          if (f.clickClipboard.length > 0 && Math.random() < 0.5) out.clickMenuChoice = "paste_terrain";
          else out.clickMenuChoice = "copy_terrain";
        }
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
        if (f.imaginationReleased && f.clickDesktopAppCd <= 0 && Math.random() < cfg.skillRate * 0.45) {
          if (incomingThreat || lowHp) out.clickDesktopApp = "firewall";
          else if (f.imagination < 45) out.clickDesktopApp = "recovery";
          else if (dist < 8.5) out.clickDesktopApp = Math.random() < 0.5 ? "error" : "terminal";
          else out.clickDesktopApp = "recycle";
          return out;
        }
        if (sim.canUseSkill2(f) && (f.clickClipboard.length > 0 || dist < 11.5) && Math.random() < cfg.skillRate * 0.65) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && f.clickMenuTimer <= 0 && (dist < 9.5 || lowHp) && Math.random() < cfg.skillRate * 0.6) {
          out.skill1Pressed = true;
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
        const feintProj = sim.getCattiaFeintProjectile(f);
        if (!isStationary && feintProj && sim.canUseSkill1(f)) {
          const projDistToTarget = Math.hypot(feintProj.x - target.x, feintProj.z - target.z);
          const wantEscapeLeap = lowHp && projDistToTarget > dist + 2.5;
          const wantApproachLeap = !lowHp && (projDistToTarget < dist - 2 || projDistToTarget <= 4.2 && dist > 3.2);
          if ((wantEscapeLeap || wantApproachLeap) && Math.random() < cfg.skillRate * 0.85) {
            out.skill1Pressed = true;
            return out;
          }
        }
        if (sim.canUseSkill2(f) && (f.hp < f.maxHp * 0.72 || incomingThreat) && Math.random() < cfg.skillRate * 0.75) {
          out.skill2Pressed = true;
          return out;
        }
        if (!feintProj && sim.canUseSkill1(f)) {
          if (!isStationary && lowHp && dist < 5.5 && Math.random() < cfg.skillRate * 0.65) {
            out.aimX = -dirX;
            out.aimZ = -dirZ;
            out.skill1Pressed = true;
            return out;
          }
          if (dist >= 3.2 && dist <= 11.8 && Math.random() < cfg.skillRate * 0.68) {
            out.skill1Pressed = true;
            return out;
          }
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
      } else if (f.characterId === "aquarium") {
        if (f.imaginationReleased && f.aquariumFishStacks >= 2) {
          if (incomingThreat && f.aquariumFishStacks >= 3) out.aquariumCreatureChoice = "ray";
          else if (f.aquariumFishStacks >= 4 && dist <= 11.5) out.aquariumCreatureChoice = "shark";
          else if (dist < 6.5 && f.aquariumFishStacks >= 2) out.aquariumCreatureChoice = "jellyfish";
          else out.aquariumCreatureChoice = "goldfish";
        }
        if (sim.canUseSkill2(f) && dist >= 4 && dist <= 13 && Math.random() < cfg.skillRate * 0.6) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && (f.aquariumFishStacks >= 2 || dist <= 11.5) && Math.random() < cfg.skillRate * 0.72) {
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


module.exports={BattleSimulation,CpuController,FIXED_DT,CHARACTERS,CITY_CROSSING_SPAWNS};
