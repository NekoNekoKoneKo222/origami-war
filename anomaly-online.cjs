var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// public/anomaly/src/online-server.ts
var online_server_exports = {};
__export(online_server_exports, {
  installAnomalyOnline: () => installAnomalyOnline
});
module.exports = __toCommonJS(online_server_exports);
var THREE6 = __toESM(require("three"));

// public/anomaly/src/combat.ts
var THREE4 = __toESM(require("three"));

// public/anomaly/src/data/anomalies.ts
var ANOMALIES = [
  {
    id: "A-001",
    code: "A-001",
    name: "\u7570\u5E38\u306A\u624B\u888B",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8D64\u3044\u7E2B\u88FD\u30E9\u30A4\u30F3\u304C\u5165\u3063\u305F\u53CE\u5BB9\u7528\u5F37\u5316\u30B0\u30ED\u30FC\u30D6",
    description: "\u6700\u521D\u306B\u56DE\u53CE\u3055\u308C\u305F\u6A19\u6E96\u7570\u5E38\u7269\u54C1\u3002\u5B89\u5B9A\u3057\u305F\u6253\u6483\u529B\u3068\u7D20\u76F4\u306A\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u5099\u3048\u308B\u3002",
    normalAttackName: "\u53CE\u5BB9\u638C\u5E95",
    abilityName: "\u885D\u6483\u638C\u6CE2",
    abilityDesc: "\u524D\u65B9\u306B\u9AD8\u5BC6\u5EA6\u306E\u885D\u6483\u6CE2\u3092\u653E\u3061\u3001\u4E2D\u8DDD\u96E2\u306E\u6575\u3092\u78BA\u5B9F\u306B\u5439\u304D\u98DB\u3070\u3059\u3002",
    demerit: "\u7279\u7B46\u3059\u3079\u304D\u526F\u4F5C\u7528\u306A\u3057\u3002",
    unlockDesc: "\u521D\u671F\u88C5\u5099",
    damage: 14,
    knockback: 14,
    cooldown: 4,
    attackCooldown: 0.42,
    range: 3.1,
    color: 15082543,
    accentHex: "#e6242f"
  },
  {
    id: "A-002",
    code: "A-002",
    name: "\u9006\u53CD\u5C04\u93E1",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u767D\u9280\u306E\u30D5\u30EC\u30FC\u30E0\u3092\u6301\u3064\u516B\u89D2\u5F62\u306E\u643A\u5E2F\u93E1",
    description: "\u53D7\u3051\u305F\u653B\u6483\u3084\u98DB\u3073\u9053\u5177\u3092\u653B\u6483\u5143\u3078\u53CD\u5C04\u3059\u308B\u93E1\u3002\u53CD\u5C04\u5F3E\u306F\u3055\u3089\u306B\u518D\u53CD\u5C04\u53EF\u80FD\u3002",
    normalAttackName: "\u93E1\u9762\u6253\u6483",
    abilityName: "\u9006\u4F4D\u76F8\u30EA\u30D5\u30EC\u30AF\u30C8",
    abilityDesc: "2.2\u79D2\u9593\u3001\u6B63\u9762\u304B\u3089\u306E\u653B\u6483\u3068\u30A8\u30CD\u30EB\u30AE\u30FC\u5F3E\u3092\u5A01\u529B1.25\u500D\u3067\u8DF3\u306D\u8FD4\u3059\u53CD\u5C04\u58C1\u3092\u5C55\u958B\u3059\u308B\u3002",
    demerit: "\u53CD\u5C04\u69CB\u3048\u4E2D\u306F\u79FB\u52D5\u901F\u5EA6\u304C\u4F4E\u4E0B\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 11,
    cooldown: 5.5,
    attackCooldown: 0.48,
    range: 2.9,
    color: 14283519,
    accentHex: "#8ce0ff"
  },
  {
    id: "A-003",
    code: "A-003",
    name: "\u58CA\u308C\u305F\u6642\u8A08",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u91DD\u304C\u9006\u56DE\u8EE2\u3057\u7D9A\u3051\u308B\u771F\u936E\u88FD\u61D0\u4E2D\u6642\u8A08",
    description: "\u4F7F\u7528\u8005\u306E\u5EA7\u6A19\u3068HP\u30923\u79D2\u524D\u306E\u72B6\u614B\u3078\u5F37\u5236\u5DFB\u304D\u623B\u3057\u3059\u308B\u6642\u9593\u7570\u5E38\u7269\u54C1\u3002",
    normalAttackName: "\u79D2\u91DD\u6253\u3061",
    abilityName: "\u4E09\u79D2\u9006\u884C",
    abilityDesc: "3\u79D2\u524D\u306B\u8A18\u9332\u3055\u308C\u305F\u81EA\u5206\u306E\u4F4D\u7F6E\u3068HP\u3078\u77AC\u6642\u306B\u5E30\u9084\u3059\u308B\u3002\u5834\u5916\u843D\u4E0B\u304B\u3089\u306E\u751F\u9084\u306B\u6709\u52B9\u3002",
    demerit: "3\u79D2\u524D\u306B\u5927\u30C0\u30E1\u30FC\u30B8\u3092\u53D7\u3051\u3066\u3044\u305F\u5834\u5408\u3082\u305D\u306E\u307E\u307E\u623B\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 11,
    cooldown: 8,
    attackCooldown: 0.45,
    range: 2.9,
    color: 16762967,
    accentHex: "#ffc857"
  },
  {
    id: "A-004",
    code: "A-004",
    name: "\u91CD\u3055\u3092\u5FD8\u308C\u305F\u98A8\u8239",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u7121\u91CD\u529B\u306E\u3088\u3046\u306B\u5B99\u306B\u5F35\u308A\u4ED8\u304F\u767D\u3044\u98A8\u8239",
    description: "\u63A5\u89E6\u3057\u305F\u5BFE\u8C61\u306E\u91CD\u529B\u8A8D\u8B58\u3092\u6D88\u5931\u3055\u305B\u3001\u7121\u91CD\u529B\u72B6\u614B\u3067\u6D6E\u904A\u3055\u305B\u308B\u3002",
    normalAttackName: "\u6D6E\u529B\u6253\u6483",
    abilityName: "\u8CEA\u91CF\u5FD8\u5374",
    abilityDesc: "\u524D\u65B9\u306E\u5BFE\u8C61\u306B\u7121\u91CD\u529B\u5F3E\u3092\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u91CD\u529B\u30924\u79D2\u9593\u7121\u52B9\u5316\u3059\u308B\u3002\u91CD\u529B\u306E\u77F3\u3068\u4F75\u7528\u3067\u6025\u52A0\u901F\u3002",
    demerit: "\u901A\u5E38\u653B\u6483\u306E\u76F4\u63A5\u30C0\u30E1\u30FC\u30B8\u304C\u4F4E\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 9,
    knockback: 12,
    cooldown: 6.5,
    attackCooldown: 0.46,
    range: 3,
    color: 16054266,
    accentHex: "#dfe8f2"
  },
  {
    id: "A-005",
    code: "A-005",
    name: "\u62BC\u3057\u3066\u306F\u3044\u3051\u306A\u3044\u30DC\u30BF\u30F3",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u8B66\u544A\u7E1E\u306E\u7B50\u4F53\u306B\u53CE\u3081\u3089\u308C\u305F\u5DE8\u5927\u306A\u8D64\u3044\u62BC\u3057\u30DC\u30BF\u30F3",
    description: "\u62BC\u4E0B\u3059\u308B\u305F\u3073\u306B\u4E88\u6E2C\u4E0D\u80FD\u306A\u7570\u5E38\u73FE\u8C61\u3092\u767A\u751F\u3055\u305B\u308B\u6975\u3081\u3066\u5371\u967A\u306A\u53CE\u5BB9\u7269\u3002",
    normalAttackName: "\u7B50\u4F53\u5F37\u6253",
    abilityName: "\u7570\u5E38\u8A98\u767A\u62BC\u4E0B",
    abilityDesc: "\u885D\u6483\u6CE2\u7206\u767A\u30FB\u91CD\u529B\u53CD\u8EE2\u30FB\u6C37\u7D50\u30FB\u5168\u54E1\u30E9\u30F3\u30C0\u30E0\u52A0\u901F\u30FB\u5927\u5439\u98DB\u30D0\u30FC\u30B9\u30C8\u7B49\u306E\u7570\u5E38\u73FE\u8C61\u3092\u30E9\u30F3\u30C0\u30E0\u767A\u52D5\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u304C\u5439\u304D\u98DB\u3076\u30FBHP\u6E1B\u5C11\u3059\u308B\u73FE\u8C61\u3082\u6DF7\u5728\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 13,
    cooldown: 7,
    attackCooldown: 0.5,
    range: 2.8,
    color: 16720435,
    accentHex: "#ff2233"
  },
  {
    id: "A-006",
    code: "A-006",
    name: "\u898B\u3089\u308C\u305F\u304F\u306A\u3044\u4EBA\u5F62",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u9854\u3092\u5E03\u3067\u8986\u3063\u305F\u7121\u6A5F\u8CEA\u306A\u95A2\u7BC0\u4EBA\u5F62",
    description: "\u8AB0\u306E\u8996\u754C\u306B\u3082\u5165\u3063\u3066\u3044\u306A\u3044\u9593\u306F\u9A5A\u7570\u7684\u306A\u6A5F\u52D5\u529B\u3068\u653B\u6483\u529B\u3092\u5F97\u308B\u304C\u3001\u898B\u3089\u308C\u308B\u3068\u786C\u76F4\u3059\u308B\u3002",
    normalAttackName: "\u6B7B\u89D2\u5947\u8972",
    abilityName: "\u8996\u7DDA\u906E\u65AD\u885D\u52D5",
    abilityDesc: "\u8AB0\u3082\u81EA\u5206\u3092\u898B\u3066\u3044\u306A\u3044\u9593\u3001\u901F\u5EA61.45\u500D\u30FB\u653B\u64831.6\u500D\u3002\u80FD\u529B\u767A\u52D5\u3067\u5468\u56F2\u306B\u8996\u7DDA\u652A\u4E71\u30D5\u30E9\u30C3\u30B7\u30E5\u3092\u653E\u3061\u77ED\u6642\u9593\u5F37\u5236\u89E3\u653E\u3002",
    demerit: "\u6B63\u9762\u304B\u3089\u6575\u306B\u8996\u8A8D\u3055\u308C\u308B\u3068\u79FB\u52D5\u304C\u6975\u7AEF\u306B\u920D\u5316\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 15,
    knockback: 15,
    cooldown: 6,
    attackCooldown: 0.4,
    range: 3.1,
    color: 13220008,
    accentHex: "#d8c5b2"
  },
  {
    id: "A-007",
    code: "A-007",
    name: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u8D64\u3044\u975E\u5E38\u706F\u304C\u4ED8\u3044\u305F\u5C0F\u578B\u7A7A\u9593\u30D5\u30EC\u30FC\u30E0",
    description: "2\u3064\u306E\u7A7A\u9593\u6249\u3092\u8A2D\u7F6E\u3057\u3001\u901A\u904E\u3057\u305F\u30D7\u30EC\u30A4\u30E4\u30FC\u3084\u98DB\u3073\u9053\u5177\u3092\u3082\u3046\u4E00\u65B9\u3078\u8EE2\u9001\u3059\u308B\u3002",
    normalAttackName: "\u67A0\u4F53\u6253\u6483",
    abilityName: "\u7A7A\u9593\u6249\u63A5\u7D9A",
    abilityDesc: "\u73FE\u5728\u5730\u3068\u524D\u65B912m\u5148\u306B\u63A5\u7D9A\u3055\u308C\u305F2\u3064\u306E\u8EE2\u9001\u6249\u3092\u751F\u6210\u3002\u98DB\u3073\u9053\u5177\u3082\u52A0\u901F\u3057\u306A\u304C\u3089\u8EE2\u9001\u3055\u308C\u308B\u3002",
    demerit: "\u6575\u3082\u6249\u3092\u5229\u7528\u3067\u304D\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 11,
    cooldown: 8.5,
    attackCooldown: 0.46,
    range: 2.9,
    color: 4114687,
    accentHex: "#3ec8ff"
  },
  {
    id: "A-008",
    code: "A-008",
    name: "\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8F2A\u90ED\u3060\u3051\u304C\u660E\u6EC5\u3059\u308B\u9ED2\u7070\u8272\u306E\u30EF\u30A4\u30E4\u30FC\u30AD\u30E5\u30FC\u30D6",
    description: "\u4F7F\u7528\u8005\u306E\u7269\u7406\u5F53\u305F\u308A\u5224\u5B9A\u3092\u4E00\u6642\u7684\u306B\u6D88\u5931\u3055\u305B\u3001\u3042\u3089\u3086\u308B\u653B\u6483\u3092\u3059\u308A\u629C\u3051\u308B\u3002",
    normalAttackName: "\u865A\u7121\u885D\u7A81",
    abilityName: "\u5B58\u5728\u6D88\u5931",
    abilityDesc: "1.6\u79D2\u9593\u3001\u7121\u6575\u304B\u3064\u5F53\u305F\u308A\u5224\u5B9A\u304C\u6D88\u5931\u3059\u308B\u3002\u305F\u3060\u3057\u5E8A\u5224\u5B9A\u3082\u540C\u6642\u306B\u3059\u308A\u629C\u3051\u308B\u3002",
    demerit: "\u5730\u4E0A\u767A\u52D5\u3059\u308B\u3068\u5E8A\u3092\u8CAB\u901A\u3057\u3066\u843D\u4E0B\u3059\u308B\u305F\u3081\u3001\u30B8\u30E3\u30F3\u30D7\u4E2D\u3084\u5FA9\u5E30\u76F4\u524D\u306B\u4F7F\u3046\u5FC5\u8981\u304C\u3042\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 7.5,
    attackCooldown: 0.45,
    range: 2.9,
    color: 7042957,
    accentHex: "#9aa8c2"
  },
  {
    id: "A-009",
    code: "A-009",
    name: "\u7A7A\u767D\u306E\u56F3\u9451",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u8868\u7D19\u4EE5\u5916\u3059\u3079\u3066\u767D\u7D19\u306E\u53CE\u5BB9\u8A18\u9332\u30D0\u30A4\u30F3\u30C0\u30FC",
    description: "\u6700\u5F8C\u306B\u81EA\u5206\u304C\u53D7\u3051\u305F\u7570\u5E38\u80FD\u529B\u3092\u767D\u7D19\u30DA\u30FC\u30B8\u306B\u8EE2\u5199\u3057\u3001\u305D\u306E\u307E\u307E\u767A\u52D5\u3067\u304D\u308B\u3002",
    normalAttackName: "\u30D0\u30A4\u30F3\u30C0\u30FC\u6253\u6483",
    abilityName: "\u7570\u5E38\u8EE2\u5199\u767A\u52D5",
    abilityDesc: "\u76F4\u8FD1\u306B\u81EA\u5206\u304C\u53D7\u3051\u305F\u6575\u306E\u7570\u5E38\u80FD\u529B\u3092\u30B3\u30D4\u30FC\u5B9F\u884C\u3059\u308B\uFF08\u672A\u8A18\u9332\u6642\u306F\u6A19\u6E96\u885D\u6483\u6CE2\uFF09\u3002\u58CA\u308C\u305F\u6642\u8A08\u3082\u30B3\u30D4\u30FC\u53EF\u80FD\u3002",
    demerit: "\u30B3\u30D4\u30FC\u5143\u3092\u5F97\u308B\u307E\u3067\u771F\u4FA1\u3092\u767A\u63EE\u3067\u304D\u306A\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 5.5,
    attackCooldown: 0.44,
    range: 3,
    color: 16777215,
    accentHex: "#ffffff"
  },
  {
    id: "A-010",
    code: "A-010",
    name: "\u6B69\u304F\u51B7\u8535\u5EAB",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u971C\u3092\u5439\u304D\u51FA\u3059\u5C0F\u578B\u696D\u52D9\u7528\u51B7\u5374\u30E6\u30CB\u30C3\u30C8",
    description: "\u5468\u56F2\u306E\u5E8A\u9762\u3092\u6975\u4F4E\u6E29\u3067\u51CD\u7D50\u3055\u305B\u3001\u6469\u64E6\u3092\u6975\u9650\u307E\u3067\u4F4E\u4E0B\u3055\u305B\u308B\u3002",
    normalAttackName: "\u51B7\u6C17\u30D1\u30F3\u30C1",
    abilityName: "\u5468\u56F2\u5168\u9762\u51CD\u7D50",
    abilityDesc: "\u534A\u5F847.5m\u306E\u5730\u9762\u30928\u79D2\u9593\u51CD\u7D50\u3055\u305B\u308B\u3002\u51CD\u7D50\u4E2D\u306E\u6575\u306F\u6ED1\u8D70\u3057\u3001\u78C1\u77F3\u80FD\u529B\u3068\u7D44\u3080\u3068\u8D85\u9AD8\u901F\u6ED1\u8D70\u304C\u767A\u751F\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u3082\u6C37\u4E0A\u3067\u306F\u308F\u305A\u304B\u306B\u6ED1\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 13,
    cooldown: 7,
    attackCooldown: 0.46,
    range: 3,
    color: 8118527,
    accentHex: "#7be0ff"
  },
  {
    id: "A-011",
    code: "A-011",
    name: "\u7D42\u308F\u3089\u306A\u3044\u5B9A\u898F",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u76EE\u76DB\u308A\u304C\u7121\u9650\u306B\u4F38\u3073\u7D9A\u3051\u308B\u92FC\u9244\u88FD\u76F4\u5C3A",
    description: "\u5BFE\u8C61\u3068\u306E\u8DDD\u96E2\u306B\u5FDC\u3058\u3066\u4F38\u7E2E\u3057\u3001\u9060\u3044\u307B\u3069\u5A01\u529B\u3068\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u304C\u5897\u5E45\u3055\u308C\u308B\u3002",
    normalAttackName: "\u4F38\u7E2E\u8A08\u6E2C\u6483",
    abilityName: "\u7121\u9650\u5EF6\u4F38\u6E2C\u5B9A",
    abilityDesc: "\u6700\u592718m\u307E\u3067\u4E00\u76F4\u7DDA\u306B\u4F38\u3073\u308B\u8A08\u6E2C\u30D3\u30FC\u30E0\u6253\u6483\u3002\u5BFE\u8C61\u3068\u306E\u8DDD\u96E2\u304C\u9060\u3044\u307B\u3069\u30C0\u30E1\u30FC\u30B8\u3068\u5439\u98DB\u304C\u6700\u59272.2\u500D\u306B\u5897\u52A0\u3002",
    demerit: "\u81F3\u8FD1\u8DDD\u96E2\u3067\u306F\u901A\u5E38\u3088\u308A\u5A01\u529B\u304C\u843D\u3061\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 10,
    cooldown: 5,
    attackCooldown: 0.48,
    range: 4.5,
    color: 12766166,
    accentHex: "#d5dde8"
  },
  {
    id: "A-012",
    code: "A-012",
    name: "\u900F\u660E\u306A\u5098",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8F2A\u90ED\u304C\u5C48\u6298\u3059\u308B\u5B8C\u5168\u900F\u660E\u306E\u5F37\u5316\u5098",
    description: "\u4E0A\u7A7A\u304B\u3089\u306E\u653B\u6483\u3092\u906E\u65AD\u3057\u3001\u7A7A\u4E2D\u3067\u306F\u843D\u4E0B\u901F\u5EA6\u3092\u5927\u5E45\u306B\u7DE9\u3081\u308B\u3002",
    normalAttackName: "\u5098\u7A81\u6483",
    abilityName: "\u9AD8\u7A7A\u9632\u8B77\u6ED1\u7A7A",
    abilityDesc: "4.5\u79D2\u9593\u3001\u4E0A\u7A7A\u304B\u3089\u306E\u653B\u6483\u3092\u5B8C\u5168\u7121\u52B9\u5316\u3057\u3001\u843D\u4E0B\u901F\u5EA6\u309235%\u306B\u6291\u3048\u3064\u3064\u4E0A\u6607\u6C17\u6D41\u3067\u5C0F\u30B8\u30E3\u30F3\u30D7\u3059\u308B\u3002",
    demerit: "\u6C34\u5E73\u65B9\u5411\u306E\u5439\u304D\u98DB\u3070\u3057\u306B\u306F\u5F31\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 6,
    attackCooldown: 0.44,
    range: 3.1,
    color: 11196671,
    accentHex: "#aad8ff"
  },
  {
    id: "A-013",
    code: "A-013",
    name: "\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8D64\u30E9\u30F3\u30D7\u304C\u70B9\u6EC5\u3059\u308B\u7121\u9AA8\u306A\u30A2\u30CA\u30ED\u30B0\u7121\u7DDA\u6A5F",
    description: "\u9AD8\u51FA\u529B\u306E\u30CE\u30A4\u30BA\u97F3\u6CE2\u3092\u5168\u65B9\u4F4D\u3078\u653E\u51FA\u3057\u3001\u5468\u56F2\u306E\u6575\u3092\u4E00\u6589\u306B\u5439\u304D\u98DB\u3070\u3059\u3002",
    normalAttackName: "\u30CE\u30A4\u30BA\u6253\u6483",
    abilityName: "\u5168\u65B9\u4F4D\u97F3\u6CE2\u885D\u6483",
    abilityDesc: "\u534A\u5F848m\u4EE5\u5185\u306E\u5168\u6575\u306B\u30C0\u30E1\u30FC\u30B8\u3068\u5F37\u529B\u306A\u5916\u5411\u304D\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u4E0E\u3048\u308B\u30BD\u30CB\u30C3\u30AF\u30D0\u30FC\u30B9\u30C8\u3002",
    demerit: "\u767A\u52D5\u6642\u306B\u786C\u76F4\u3068\u5927\u304D\u306A\u97F3\u3067\u4F4D\u7F6E\u304C\u9732\u898B\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 16,
    cooldown: 6.5,
    attackCooldown: 0.48,
    range: 3,
    color: 16739125,
    accentHex: "#ff6b35"
  },
  {
    id: "A-014",
    code: "A-014",
    name: "\u610F\u601D\u3092\u6301\u3064\u78C1\u77F3",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u7D05\u767D\u306B\u5857\u308A\u5206\u3051\u3089\u308C\u305F\u5927\u578B\u96FB\u78C1U\u5B57\u78C1\u77F3",
    description: "\u4F7F\u7528\u306E\u305F\u3073\u306B\u5F15\u529B\u3068\u65A5\u529B\u3092\u5207\u308A\u66FF\u3048\u3001\u5468\u56F2\u306E\u6575\u3092\u5F15\u304D\u5BC4\u305B\u308B\u304B\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    normalAttackName: "\u78C1\u529B\u6253\u6483",
    abilityName: "\u6975\u6027\u5207\u66FF\u30D1\u30EB\u30B9",
    abilityDesc: "\u534A\u5F8411m\u5185\u306E\u6575\u3092\u300C\u5F15\u304D\u5BC4\u305B\u300D\u307E\u305F\u306F\u300C\u5F37\u529B\u53CD\u767A\u300D\u3059\u308B\uFF08\u4F7F\u7528\u3054\u3068\u306B\u6975\u6027\u53CD\u8EE2\uFF09\u3002\u6C37\u4E0A\u3067\u8D85\u52A0\u901F\u3002",
    demerit: "\u5F15\u304D\u5BC4\u305B\u6642\u306B\u6575\u306E\u8FD1\u63A5\u53CD\u6483\u3092\u53D7\u3051\u308B\u5371\u967A\u304C\u3042\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 15,
    cooldown: 5.5,
    attackCooldown: 0.45,
    range: 3,
    color: 15087942,
    accentHex: "#ff5260"
  },
  {
    id: "A-015",
    code: "A-015",
    name: "\u5931\u308F\u308C\u305F\u6D88\u3057\u30B4\u30E0",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u89D2\u304C\u9ED2\u304F\u6B20\u3051\u305F\u5DE8\u5927\u306A\u4E8B\u52D9\u7528\u6D88\u3057\u30B4\u30E0",
    description: "\u6307\u5B9A\u3057\u305F\u8DB3\u5834\u3084\u30C1\u30E7\u30FC\u30AF\u5E8A\u306E\u7269\u7406\u5B58\u5728\u3092\u4E00\u6642\u7684\u306B\u62B9\u6D88\u3059\u308B\u3002",
    normalAttackName: "\u62B9\u6D88\u53E9\u304D",
    abilityName: "\u8DB3\u5834\u4E00\u6642\u6D88\u53BB",
    abilityDesc: "\u7167\u6E96\u65B9\u5411\u306B\u3042\u308B\u8DB3\u5834\u307E\u305F\u306F\u30C1\u30E7\u30FC\u30AF\u5E8A\u30925\u79D2\u9593\u6D88\u53BB\u3057\u3001\u6575\u3092\u865A\u7121\u3078\u843D\u3068\u3059\u3002",
    demerit: "\u81EA\u5206\u3082\u6D88\u3057\u305F\u8DB3\u5834\u304B\u3089\u843D\u4E0B\u3057\u5F97\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 8.5,
    attackCooldown: 0.46,
    range: 3,
    color: 15856629,
    accentHex: "#f1f3f5"
  },
  {
    id: "A-016",
    code: "A-016",
    name: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u767D\u3044\u7C89\u3092\u6563\u3089\u3059\u767A\u5149\u30C1\u30E7\u30FC\u30AF",
    description: "\u7A7A\u9593\u306B\u7DDA\u3092\u63CF\u304F\u3053\u3068\u3067\u3001\u4E00\u6642\u7684\u306A\u7A7A\u4E2D\u8DB3\u5834\u3092\u751F\u6210\u3059\u308B\u3002",
    normalAttackName: "\u767D\u7DDA\u6255\u3044",
    abilityName: "\u7A7A\u4E2D\u8DB3\u5834\u63CF\u753B",
    abilityDesc: "\u8DB3\u5143\u524D\u65B9\u306B9\u79D2\u9593\u6301\u7D9A\u3059\u308B\u5B9F\u4F53\u8DB3\u5834\u3092\u751F\u6210\u3002\u5834\u5916\u5FA9\u5E30\u30FB\u9AD8\u6240\u78BA\u4FDD\u30FB\u96A0\u3057\u7A7A\u9593\u5230\u9054\u306B\u6D3B\u8E8D\u3002",
    demerit: "\u540C\u6642\u751F\u6210\u6570\u306F\u6700\u59273\u679A\u307E\u3067\u3002\u6D88\u3057\u30B4\u30E0\u3067\u6D88\u3055\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 11,
    cooldown: 4.5,
    attackCooldown: 0.42,
    range: 3,
    color: 16777215,
    accentHex: "#e8f4ff"
  },
  {
    id: "A-017",
    code: "A-017",
    name: "\u9006\u3055\u307E\u306E\u30EA\u30E2\u30B3\u30F3",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u6587\u5B57\u76E4\u304C\u3059\u3079\u3066\u4E0A\u4E0B\u53CD\u8EE2\u3057\u305F\u9ED2\u8272\u30EA\u30E2\u30B3\u30F3",
    description: "\u5BFE\u8C61\u3078\u53CD\u8EE2\u4FE1\u53F7\u3092\u9001\u4FE1\u3057\u3001\u79FB\u52D5\u5165\u529B\u3092\u9006\u8EE2\u3055\u305B\u308B\u3002",
    normalAttackName: "\u4FE1\u53F7\u6253\u6483",
    abilityName: "\u64CD\u4F5C\u53CD\u8EE2\u30B7\u30B0\u30CA\u30EB",
    abilityDesc: "\u524D\u65B9\u306E\u5BFE\u8C61\u3078\u59A8\u5BB3\u5F3E\u3092\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u79FB\u52D5\u64CD\u4F5C\u30924.5\u79D2\u9593\u5DE6\u53F3\u524D\u5F8C\u53CD\u8EE2\u3055\u305B\u308B\u3002",
    demerit: "\u5F3E\u901F\u304C\u3084\u3084\u9045\u304F\u3001\u53CD\u5C04\u93E1\u3067\u8DF3\u306D\u8FD4\u3055\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 6.5,
    attackCooldown: 0.46,
    range: 3,
    color: 16731501,
    accentHex: "#ff4d6d"
  },
  {
    id: "A-018",
    code: "A-018",
    name: "\u7121\u9650\u306E\u7CF8\u96FB\u8A71",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8D64\u3044\u5F35\u529B\u7CF8\u3067\u7D50\u3070\u308C\u305F\u4E8C\u3064\u306E\u7D19\u30B3\u30C3\u30D7",
    description: "\u81EA\u5206\u3068\u6575\u3092\u5207\u308C\u306A\u3044\u7CF8\u3067\u63A5\u7D9A\u3057\u3001\u4E00\u5B9A\u8DDD\u96E2\u4EE5\u4E0A\u96E2\u308C\u3089\u308C\u306A\u304F\u3059\u308B\u3002",
    normalAttackName: "\u5F35\u529B\u5F15\u304D\u6483",
    abilityName: "\u5F37\u5236\u62D8\u675F\u56DE\u7DDA",
    abilityDesc: "\u6700\u3082\u8FD1\u3044\u524D\u65B9\u5BFE\u8C61\u30686\u79D2\u9593\u63A5\u7D9A\u30027m\u4EE5\u4E0A\u96E2\u308C\u308B\u3068\u4E92\u3044\u306B\u5F37\u70C8\u306B\u5F15\u304D\u623B\u3055\u308C\u308B\u3002",
    demerit: "\u63A5\u7D9A\u76F8\u624B\u304C\u5834\u5916\u3078\u843D\u3061\u308B\u3068\u81EA\u5206\u3082\u5F15\u3063\u5F35\u3089\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 7.5,
    attackCooldown: 0.45,
    range: 3,
    color: 16747586,
    accentHex: "#ff8c42"
  },
  {
    id: "A-019",
    code: "A-019",
    name: "\u5206\u88C2\u3059\u308B\u7C98\u571F",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8108\u52D5\u3059\u308B\u7070\u8272\u306E\u751F\u4F53\u6A21\u5023\u30AF\u30EC\u30A4",
    description: "\u4F7F\u7528\u8005\u306E\u5916\u898B\u3092\u6A21\u5023\u3057\u305F\u81EA\u5F8B\u884C\u52D5\u5206\u8EAB\u3092\u751F\u6210\u3059\u308B\u3002",
    normalAttackName: "\u7C98\u571F\u5F37\u6253",
    abilityName: "\u81EA\u5F8B\u5206\u8EAB\u751F\u6210",
    abilityDesc: "12\u79D2\u9593\u6226\u3046\u81EA\u5206\u306E\u5206\u8EAB\u3092\u751F\u6210\u3057\u3001\u6700\u5BC4\u308A\u306E\u6575\u3078\u7A81\u6483\u30FB\u653B\u6483\u3055\u305B\u308B\uFF08\u540C\u66421\u4F53\u307E\u3067\uFF09\u3002",
    demerit: "\u751F\u6210\u6642\u306B\u81EA\u5206\u306EHP\u309210\u6D88\u8CBB\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 9,
    attackCooldown: 0.46,
    range: 3,
    color: 10725811,
    accentHex: "#b8c0cc"
  },
  {
    id: "A-020",
    code: "A-020",
    name: "\u91CD\u529B\u306E\u77F3",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u5468\u56F2\u306E\u5875\u304C\u8ECC\u9053\u56DE\u8EE2\u3059\u308B\u6F06\u9ED2\u306E\u591A\u9762\u4F53\u9271\u77F3",
    description: "\u6307\u5B9A\u7BC4\u56F2\u306E\u91CD\u529B\u65B9\u5411\u3092\u5F37\u5236\u5909\u66F4\u3059\u308B\u5C40\u6240\u91CD\u529B\u7570\u5E38\u7403\u3092\u5C55\u958B\u3059\u308B\u3002",
    normalAttackName: "\u91CD\u5727\u6253\u6483",
    abilityName: "\u5C40\u6240\u91CD\u529B\u5909\u8ABF",
    abilityDesc: "\u524D\u65B97m\u306B\u534A\u5F846.5m\u306E\u91CD\u529B\u7570\u5E38\u30D5\u30A3\u30FC\u30EB\u30C9\u30926\u79D2\u9593\u5C55\u958B\uFF08\u4E0A\u6607\u307E\u305F\u306F\u6A2A\u52A0\u901F\uFF09\u3002\u98A8\u8239\u3068\u4F75\u7528\u3067\u6975\u7AEF\u306A\u4E0A\u6607/\u843D\u4E0B\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u3082\u7BC4\u56F2\u5185\u3067\u5F71\u97FF\u3092\u53D7\u3051\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 14,
    cooldown: 8,
    attackCooldown: 0.48,
    range: 3,
    color: 10182117,
    accentHex: "#b380ff"
  },
  // === 5 HIDDEN ANOMALIES ===
  {
    id: "A-X01",
    code: "A-X01",
    name: "\u7121\u9650\u53CD\u5C04\u93E1",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u5408\u308F\u305B\u93E1\u306E\u3088\u3046\u306B\u6DF1\u6DF5\u3078\u9023\u306A\u308B\u7D05\u767D\u306E\u591A\u9762\u93E1",
    description: "\u6975\u9650\u306E\u53CD\u5C04\u9023\u9396\u304B\u3089\u9855\u73FE\u3057\u305F\u96A0\u3057\u7570\u5E38\u7269\u54C1\u3002\u53D7\u3051\u305F\u885D\u6483\u3092\u591A\u65B9\u5411\u3078\u62E1\u6563\u9023\u5C04\u3059\u308B\u3002",
    normalAttackName: "\u591A\u9762\u93E1\u6483",
    abilityName: "\u7121\u9650\u62E1\u6563\u30EA\u30D5\u30EC\u30AF\u30C8",
    abilityDesc: "2.8\u79D2\u9593\u5168\u65B9\u4F4D\u53CD\u5C04\u7D50\u754C\u3092\u5C55\u958B\u3057\u3001\u540C\u6642\u306B3\u65B9\u5411\u3078\u9AD8\u901F\u53CD\u5C04\u30A8\u30CD\u30EB\u30AE\u30FC\u5F3E\u3092\u9023\u5C04\u3059\u308B\u3002",
    demerit: "\u9023\u9396\u4E0A\u9650\u3092\u8D85\u3048\u308B\u3068\u93E1\u9762\u304C\u904E\u71B1\u3057\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u304C\u5EF6\u3073\u308B\u3002",
    unlockDesc: "\u540C\u3058\u653B\u6483\u309210\u56DE\u9023\u7D9A\u3067\u53CD\u5C04\u3059\u308B",
    damage: 15,
    knockback: 16,
    cooldown: 6.5,
    attackCooldown: 0.42,
    range: 3.2,
    color: 16777215,
    accentHex: "#9ef0ff"
  },
  {
    id: "A-X02",
    code: "A-X02",
    name: "\u5C0F\u3055\u306A\u7279\u7570\u70B9",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u8D64\u3044\u964D\u7740\u5186\u76E4\u3092\u7E8F\u3046\u624B\u306E\u3072\u3089\u30B5\u30A4\u30BA\u306E\u9ED2\u70B9",
    description: "\u4E09\u91CD\u306E\u5F15\u529B\u5E72\u6E09\u304B\u3089\u8A95\u751F\u3057\u305F\u6975\u5C0F\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3002\u5468\u56F2\u306E\u3059\u3079\u3066\u3092\u5438\u3044\u5BC4\u305B\u308B\u3002",
    normalAttackName: "\u4E8B\u8C61\u6253\u6483",
    abilityName: "\u7279\u7570\u70B9\u5C55\u958B",
    abilityDesc: "\u524D\u65B9\u306B5\u79D2\u9593\u6301\u7D9A\u3059\u308B\u6975\u5C0F\u7279\u7570\u70B9\u3092\u751F\u6210\u3057\u3001\u534A\u5F8412m\u306E\u6575\u3068\u5F3E\u4E38\u3092\u5F37\u70C8\u306B\u5438\u5F15\u5F8C\u3001\u4E2D\u5FC3\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    demerit: "\u7279\u7570\u70B9\u306B\u8FD1\u3065\u304D\u3059\u304E\u308B\u3068\u81EA\u5206\u3082\u308F\u305A\u304B\u306B\u5F15\u304B\u308C\u308B\u3002",
    unlockDesc: "\u7570\u306A\u308B3\u4EBA\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u304B\u3089\u540C\u6642\u306B\u5F15\u529B\u7CFB\u80FD\u529B\u3092\u53D7\u3051\u308B",
    damage: 15,
    knockback: 18,
    cooldown: 9,
    attackCooldown: 0.46,
    range: 3.2,
    color: 1706798,
    accentHex: "#ff3864"
  },
  {
    id: "A-X03",
    code: "A-X03",
    name: "\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u8D64\u30DA\u30F3\u3067\u62B9\u6D88\u7DDA\u304C\u5F15\u304B\u308C\u305F\u91D1\u5C5E\u88FD\u30BF\u30A4\u30E0\u30ED\u30B0\u7AEF\u672B",
    description: "\u5E7E\u5EA6\u3082\u306E\u6B7B\u5730\u304B\u3089\u306E\u5DFB\u304D\u623B\u3057\u304C\u751F\u307F\u51FA\u3057\u305F\u5EA7\u6A19\u8A18\u9332\u7570\u5E38\u3002\u4EFB\u610F\u306E\u4F4D\u7F6E\u3092\u523B\u307F\u5E30\u9084\u3059\u308B\u3002",
    normalAttackName: "\u8A18\u9332\u62B9\u6D88\u6483",
    abilityName: "\u5EA7\u6A19\u8A18\u9332 / \u5F37\u5236\u5E30\u9084",
    abilityDesc: "1\u56DE\u76EE\u3067\u73FE\u5728\u5EA7\u6A19\u3092\u7A7A\u9593\u8A18\u9332\u30012\u56DE\u76EE\u3067\u8A18\u9332\u5EA7\u6A19\u3078\u77AC\u9593\u5E30\u9084\u3057\u5468\u56F2\u306B\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    demerit: "\u8A18\u9332\u306F20\u79D2\u7D4C\u904E\u307E\u305F\u306F\u6483\u7834\u3067\u6D88\u6EC5\u3059\u308B\u3002",
    unlockDesc: "\u58CA\u308C\u305F\u6642\u8A08\u3092\u4F7F\u3044\u3001\u5834\u5916\u843D\u4E0B\u304B\u30895\u56DE\u751F\u9084\u3059\u308B",
    damage: 14,
    knockback: 15,
    cooldown: 5,
    attackCooldown: 0.42,
    range: 3.1,
    color: 62932,
    accentHex: "#00f5d4"
  },
  {
    id: "A-X04",
    code: "A-X04",
    name: "\u767E\u500D\u30DC\u30BF\u30F3",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u5B89\u5168\u30AB\u30D0\u30FC\u304C\u7815\u3051\u6563\u3063\u305F\u6DF1\u7D05\u306E\u6975\u9650\u30B9\u30A4\u30C3\u30C1",
    description: "\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u306E\u540C\u6642\u6483\u7834\u306B\u3088\u308A\u81E8\u754C\u7A81\u7834\u3057\u305F\u30DC\u30BF\u30F3\u3002\u6B21\u306E\u4E00\u6483\u3092\u6975\u9650\u307E\u3067\u5897\u5E45\u3059\u308B\u3002",
    normalAttackName: "\u81E8\u754C\u6253\u6483",
    abilityName: "\u767E\u500D\u51FA\u529B\u89E3\u653E",
    abilityDesc: "\u6B21\u306E\u901A\u5E38\u653B\u6483\u306E\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u6975\u9650\u5897\u5E45\uFF08\u7D043.5\u500D\uFF09\u3057\u3001\u547D\u4E2D\u5BFE\u8C61\u3092\u5834\u5916\u3078\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    demerit: "\u6975\u3081\u3066\u9577\u3044\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\uFF0816\u79D2\uFF09\u3092\u6301\u3061\u3001\u5916\u3059\u3068\u9699\u304C\u5927\u304D\u3044\u3002",
    unlockDesc: "\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u73FE\u8C61\u3067\u8907\u6570\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u3092\u540C\u6642\u306B\u6483\u7834\u3059\u308B",
    damage: 18,
    knockback: 18,
    cooldown: 16,
    attackCooldown: 0.5,
    range: 3.3,
    color: 16711714,
    accentHex: "#ff0022"
  },
  {
    id: "A-X05",
    code: "A-X05",
    name: "ERROR",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u63CF\u753B\u5EA7\u6A19\u304C\u5D29\u308C\u7D9A\u3051\u308B\u8D64\u9ED2\u306E\u6B20\u640D\u30D6\u30ED\u30C3\u30AF",
    description: "\u53CE\u5BB9\u7A7A\u9593\u306E\u5883\u754C\u5916\u300C\u96A0\u3057\u7A7A\u9593\u300D\u304B\u3089\u6301\u3061\u5E30\u3089\u308C\u305F\u672A\u5B9A\u7FA9\u7570\u5E38\u3002\u5EA7\u6A19\u3068\u901F\u5EA6\u3092\u6575\u3068\u7F6E\u63DB\u3059\u308B\u3002",
    normalAttackName: "\u5EA7\u6A19\u7834\u640D\u6483",
    abilityName: "\u5B58\u5728\u7F6E\u63DB // SWAP",
    abilityDesc: "\u7167\u6E96\u306B\u6700\u3082\u8FD1\u3044\u6575\u3068\u81EA\u5206\u306E\u4F4D\u7F6E\u30FB\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u3092\u5B8C\u5168\u306B\u4EA4\u63DB\u3059\u308B\u3002\u5834\u5916\u843D\u4E0B\u4E2D\u306B\u4F7F\u3048\u3070\u9006\u8EE2\u6483\u7834\u304C\u53EF\u80FD\u3002",
    demerit: "\u5BFE\u8C61\u304C\u3044\u306A\u3044\u5834\u5408\u306F\u4E0D\u767A\u3068\u306A\u308B\u3002",
    unlockDesc: "\u7279\u5B9A\u306E\u7570\u5E38\u7269\u54C1\u3092\u7D44\u307F\u5408\u308F\u305B\u3066\u96A0\u3057\u7A7A\u9593\u306B\u5230\u9054\u3059\u308B",
    damage: 16,
    knockback: 16,
    cooldown: 7.5,
    attackCooldown: 0.4,
    range: 3.2,
    color: 16711765,
    accentHex: "#ff0055"
  },
  {
    id: "A-X06",
    code: "A-X06",
    name: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u767D\u3044\u4E80\u88C2\u304C\u767A\u5149\u3059\u308B\u6F06\u9ED2\u306E\u7570\u5E38\u30CA\u30A4\u30D5",
    description: "\u865A\u7121\u306E\u5B88\u8B77\u8005\u304B\u3089\u5206\u96E2\u3057\u305F\u6F06\u9ED2\u306E\u5203\u3002X\u5B57\u306E\u5E83\u57DF\u65AC\u6483\u3068\u767D\u8272\u661F\u5F3E\u306E\u4E8C\u6BB5\u653B\u6483\u3092\u64CD\u308B\u3002",
    normalAttackName: "\u6F06\u9ED2\u65AC\u6483",
    abilityName: "X\u30B9\u30E9\u30C3\u30B7\u30E5 [Q] / \u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8 [E]",
    abilityDesc: "Q: \u5E452m\xD7\u524D\u65B93m\u306EX\u5B57\u65AC\u6483(12dmg/CT5s\u30FB\u7A7A\u4E2D\u53EF)\u3002E: 3\u767A\u306E\u767D\u8272\u661F\u5F3E\u3092\u767A\u5C04(\u54048dmg/\u6700\u592724/CT8s\u30FB\u53CD\u5C04&\u6249\u8EE2\u9001\u5BFE\u5FDC)\u3002",
    demerit: "\u899A\u9192\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u5C55\u958B\u4E2D\u306F\u81EA\u8EAB\u306E\u79FB\u52D5\u901F\u5EA6\u304C40%\u4F4E\u4E0B\u3059\u308B\u3002",
    unlockDesc: "WORLD CORRUPTION\u4E2D\u306B\u300C\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53\u300D\u88C5\u5099\u3067\u6D88\u5931\u8DB3\u5834\u306E\u865A\u7121\u306E\u88C2\u3051\u76EE\u306B\u5165\u308A\u3001\u865A\u7121\u306E\u5B88\u8B77\u8005\u3092\u6483\u7834",
    damage: 16,
    knockback: 14,
    cooldown: 8,
    attackCooldown: 0.9,
    range: 3.3,
    color: 16777215,
    accentHex: "#ffffff"
  },
  {
    id: "A-021",
    code: "A-021",
    name: "\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u767D\u8272\u306B\u767A\u5149\u3059\u308B\u6570\u5B57\u3068\u7D2B\u8272\u306E\u7570\u5E38\u30A8\u30CD\u30EB\u30AE\u30FC\u3092\u7E8F\u3046\u9ED2\u8272\u306E6\u9762\u30B5\u30A4\u30B3\u30ED",
    description: "\u30B5\u30A4\u30B3\u30ED\u306E\u51FA\u76EE\u306B\u3088\u3063\u3066\u81EA\u5206\u306E\u6226\u95D8\u80FD\u529B\u304C\u5909\u5316\u3059\u308B\u30E9\u30F3\u30C0\u30E0\u52B9\u679C\u30FB\u59A8\u5BB3\u578B\u306E\u7570\u5E38\u7269\u54C1\u3002\u904B\u304C\u826F\u3051\u308C\u3070\u5F37\u529B\u306A\u80FD\u529B\u3092\u7372\u5F97\u3067\u304D\u308B\u304C\u3001\u904B\u304C\u60AA\u3051\u308C\u3070\u30C7\u30E1\u30EA\u30C3\u30C8\u304C\u767A\u751F\u3059\u308B\u3002",
    normalAttackName: "\u30C0\u30A4\u30B9\u6BB4\u6253",
    abilityName: "\u62BD\u9078 [Q] / \u6295\u64F2 [E]",
    abilityDesc: "Q: 1D6\u3092\u632F\u308A\u51FA\u76EE\u306B\u5FDC\u3058\u305F\u52B9\u679C\u3092\u767A\u52D5(CT15s)\u3002E: 6\u9762\u30B5\u30A4\u30B3\u30ED\u3092\u6295\u64F2\u30578\u30C0\u30E1\u30FC\u30B8\uFF0B0\u301C30%\u306E\u30E9\u30F3\u30C0\u30E0\u920D\u8DB3\u30925\u79D2\u4ED8\u4E0E(CT8s\u30FB\u53CD\u5C04&\u8EE2\u9001\u5BFE\u5FDC)\u3002",
    demerit: "\u51FA\u76EE1\u3067\u81EA\u50B7\u30C0\u30E1\u30FC\u30B8\u3001\u51FA\u76EE2\u3067\u81EA\u8EAB\u304C\u920D\u8DB3\u3068\u306A\u308B\u30EA\u30B9\u30AF\u3092\u62B1\u3048\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 13,
    cooldown: 8,
    attackCooldown: 0.8,
    range: 3,
    color: 11032055,
    accentHex: "#c084fc"
  },
  {
    id: "A-X07",
    code: "A-X07",
    name: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6",
    risk: "UNSTABLE",
    isHidden: true,
    appearance: "\u6E6F\u6C17\u3068\u6C37\u6676\u304C\u4EA4\u4E92\u306B\u7ACB\u3061\u6607\u308B\u7570\u5E38\u306A\u79FB\u52D5\u5F0F\u6D74\u69FD\u30E6\u30CB\u30C3\u30C8",
    description: "\u899A\u9192\u3057\u305F\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u3068\u6C34\u7CFB\u7570\u5E38\u80FD\u529B\u306E\u878D\u5408\u304B\u3089\u9855\u73FE\u3057\u305F\u96A0\u3057\u7570\u5E38\u7269\u54C1\u30021D100\u3067\u6C7A\u307E\u308B\u6C34\u6E29\u306B\u5FDC\u3058\u3066\u56DE\u5FA9\u30FB\u920D\u8DB3\u30FB\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u30FB\u7206\u767A\u3092\u5F15\u304D\u8D77\u3053\u3059\u3002",
    normalAttackName: "\u6E6F\u6876\u6253\u3061",
    abilityName: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6 [Q] / \u304A\u6E6F\u3076\u3061\u307E\u3051 [E]",
    abilityDesc: "Q: \u6D74\u69FD\u3092\u53EC\u559A\u30571D100\u3067\u6C34\u6E29\u3092\u6C7A\u5B9A(\u6301\u7D9A8s/CT20s)\u30021\u301C20\u2103\u920D\u8DB3\u300136\u301C42\u2103\u6BCE\u79D25\u56DE\u5FA9\u300143\u301C99\u2103\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u3001100\u2103\u7206\u767A40\u30C0\u30E1\u30FC\u30B8\u3002E: \u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u3092\u3072\u3063\u304F\u308A\u8FD4\u3057\u524D\u65B9\u3078\u6C34\u6D41\u767A\u5C04\u3002",
    demerit: "\u6D74\u69FD\u306E\u6C34\u6E29\u52B9\u679C\u306F\u4F7F\u7528\u8005\u81EA\u8EAB\u306B\u3082\u9069\u7528\u3055\u308C\u308B\u3002",
    unlockDesc: "\u7570\u5E38\u878D\u5408\uFF1A\u6C34\u305F\u307E\u308A\u306B\u899A\u9192\u300C\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u300D\u306EE\u6295\u64F2\u3092\u5F53\u3066\u3001\u878D\u5408\u62BD\u90781D100\u3067100\u3092\u51FA\u3057\u3066\u51FA\u73FE\u3057\u305F\u7570\u5E38\u306A\u6D74\u69FD\u306B\u89E6\u308C\u308B",
    damage: 11,
    knockback: 12,
    cooldown: 6,
    attackCooldown: 0.48,
    range: 3,
    color: 3718648,
    accentHex: "#38bdf8"
  }
];
var ANOMALY_MAP = Object.fromEntries(
  ANOMALIES.map((a) => [a.id, a])
);
var DISASTERS = [
  {
    id: "GRAVITY_COLLAPSE",
    code: "DISASTER-01",
    name: "GRAVITY COLLAPSE",
    description: "\u91CD\u529B\u7570\u5E38\u767A\u751F\uFF1A\u5168\u30A8\u30EA\u30A2\u306E\u91CD\u529B\u304C\u6975\u7AEF\u306B\u4F4E\u4E0B\u3057\u3001\u5439\u98DB\u8DDD\u96E2\u304C\u5927\u5E45\u5897\u52A0\u3002",
    duration: 20
  },
  {
    id: "CONTAINMENT_BREACH",
    code: "DISASTER-02",
    name: "CONTAINMENT BREACH",
    description: "\u53CE\u5BB9\u9055\u53CD\u8B66\u5831\uFF1A\u66B4\u8D70\u7570\u5E38\u5B58\u5728\u300CBREACH-ENTITY\u300D\u304C\u6226\u5834\u306B\u4FB5\u5165\u3002",
    duration: 25
  },
  {
    id: "ABILITY_ERROR",
    code: "DISASTER-03",
    name: "ABILITY ERROR",
    description: "\u80FD\u529B\u7CFB\u7D71\u969C\u5BB3\uFF1A\u5168\u6226\u95D8\u54E1\u306E\u88C5\u5099\u7570\u5E38\u7269\u54C1\u304C\u30E9\u30F3\u30C0\u30E0\u306B\u5F37\u5236\u4EA4\u63DB\u3055\u308C\u308B\u3002",
    duration: 18
  },
  {
    id: "WORLD_CORRUPTION",
    code: "DISASTER-04",
    name: "WORLD CORRUPTION",
    description: "\u7A7A\u9593\u6B20\u640D\u9032\u884C\uFF1A\u5916\u5468\u306E\u8DB3\u5834\u304C\u4E00\u6642\u7684\u306B\u865A\u7121\u3078\u6D88\u5931\u3059\u308B\u3002",
    duration: 18
  },
  {
    id: "UNKNOWN_CONTACT",
    code: "DISASTER-05",
    name: "UNKNOWN CONTACT",
    description: "\u672A\u78BA\u8A8D\u63A5\u89E6\uFF1A\u6226\u5834\u4E2D\u592E\u306B\u7279\u6B8A\u7570\u5E38\u30EC\u30EA\u30C3\u30AF\u304C\u51FA\u73FE\u3002\u53D6\u5F97\u8005\u306B\u672A\u77E5\u306E\u529B\u3092\u4ED8\u4E0E\u3002",
    duration: 22
  },
  {
    id: "ANOMALY_ECLIPSE",
    code: "DISASTER-06",
    name: "ANOMALY ECLIPSE",
    description: "\u7570\u5E38\u65E5\u98DF\u767A\u751F\uFF1A\u8996\u754C\u304C\u6697\u8EE2\u3057\u5168\u7570\u5E38\u80FD\u529B\u306E\u5A01\u529B\u3068\u56DE\u8EE2\u7387\u304C\u5927\u5E45\u306B\u4E0A\u6607\u3002",
    duration: 20
  },
  {
    id: "ABSOLUTE_ZERO",
    code: "DISASTER-07",
    name: "ABSOLUTE ZERO",
    description: "\u7D76\u5BFE\u96F6\u5EA6\u8B66\u5831\uFF1A\u6226\u5834\u5168\u4F53\u304C\u51CD\u7D50\u3057\u4F4E\u6469\u64E6\u5316\u3001\u5B9A\u671F\u7684\u306A\u6975\u5BD2\u920D\u8DB3\u6CE2\u304C\u767A\u751F\u3002",
    duration: 20
  },
  {
    id: "ABILITY_INFECTION",
    code: "DISASTER-08",
    name: "ABILITY INFECTION",
    description: "\u80FD\u529B\u611F\u67D3\u62E1\u5927\uFF1A\u611F\u67D3\u500B\u4F53\u306E\u63A5\u89E6\u3067\u77ED\u6642\u9593\u306E\u80FD\u529B\u5C01\u5370\u304C\u4F1D\u64AD\u3059\u308B\u3002",
    duration: 20
  }
];

// public/anomaly/src/data/awakenings.ts
var AWAKENINGS = [
  {
    anomalyId: "A-001",
    awakenedName: "\u81E8\u754C\u53CE\u5BB9\u638C",
    awakenedAbilityName: "\u4E09\u9023\u53CE\u5BB9\u885D\u6483\u6CE2",
    awakenedAbilityDesc: "\u524D\u65B9\u306B3\u6BB5\u968E\u306E\u53CE\u5BB9\u885D\u6483\u6CE2\u3092\u9023\u7D9A\u767A\u5C04\u3057\u3001\u5F15\u304D\u5BC4\u305B\u5F8C\u306B\u6975\u5927\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3067\u5439\u304D\u98DB\u3070\u3059\u3002",
    appearanceDesc: "\u7D05\u767D\u306E\u30A8\u30CD\u30EB\u30AE\u30FC\u30EA\u30F3\u30B0\u304C\u62F3\u3068\u80CC\u5F8C\u306B\u56DE\u8EE2\u3059\u308B\u81E8\u754C\u53CE\u5BB9\u5F62\u614B",
    auraColor: 16722488,
    auraHex: "#ff2a38",
    cooldown: 4.5,
    quests: [
      { id: "A-001_q1", label: "\u7570\u5E38\u306A\u624B\u888B\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-001_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-001_q3", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-001_q4", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  {
    anomalyId: "A-002",
    awakenedName: "\u53CD\u5C04\u306E\u652F\u914D\u8005",
    awakenedAbilityName: "\u5168\u65B9\u4F4D\u93E1\u9762\u652F\u914D",
    awakenedAbilityDesc: "\u5168\u65B9\u4F4D\u53CD\u5C04\u30C9\u30FC\u30E0\u3092\u5C55\u958B\u3057\u3064\u3064\u3001\u5468\u56F2\u306E\u6575\u5168\u54E1\u3078\u5411\u3051\u3066\u9AD8\u51FA\u529B\u306E\u93E1\u9762\u30AB\u30A6\u30F3\u30BF\u30FC\u5F3E\u3092\u540C\u6642\u767A\u5C04\u3059\u308B\u3002",
    appearanceDesc: "\u591A\u9762\u93E1\u306E\u7D50\u6676\u5149\u8F2A\u304C\u5468\u56F2\u3092\u516C\u8EE2\u3059\u308B\u767D\u9280\u84BC\u5149\u306E\u899A\u9192\u5F62\u614B",
    auraColor: 7136767,
    auraHex: "#6ce5ff",
    cooldown: 5.5,
    quests: [
      { id: "A-002_q1", label: "\u9006\u53CD\u5C04\u93E1\u3067\u653B\u6483\u307E\u305F\u306F\u5F3E\u4E38\u3092\u7D2F\u8A088\u56DE\u53CD\u5C04\u3059\u308B", category: "\u7D2F\u8A08", kind: "reflect_hits", target: 8 },
      { id: "A-002_q2", label: "\u9006\u53CD\u5C04\u93E1\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-002_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-002_q4", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 }
    ]
  },
  {
    anomalyId: "A-003",
    awakenedName: "\u5B58\u5728\u3057\u306A\u304B\u3063\u305F\u6642\u9593",
    awakenedAbilityName: "\u56E0\u679C\u5F37\u5236\u9006\u884C",
    awakenedAbilityDesc: "\u81EA\u8EAB\u30923\u79D2\u524D\u3078\u5DFB\u304D\u623B\u3059\u3068\u540C\u6642\u306B\u3001\u5468\u56F2\u306E\u6575\u30823\u79D2\u524D\u306E\u5EA7\u6A19\u3078\u5F37\u5236\u9001\u9084\u3057\u6642\u9593\u65AD\u5C64\u885D\u6483\u3092\u767A\u751F\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u9006\u56DE\u8EE2\u3059\u308B\u9EC4\u91D1\u306E\u6B6F\u8ECA\u5149\u8F2A\u3092\u7E8F\u3046\u6642\u9593\u7570\u5E38\u5F62\u614B",
    auraColor: 16764736,
    auraHex: "#ffcf40",
    cooldown: 7.5,
    quests: [
      { id: "A-003_q1", label: "\u58CA\u308C\u305F\u6642\u8A08\u3067\u5834\u5916\u843D\u4E0B\u304B\u30893\u56DE\u751F\u9084\u3059\u308B", category: "\u77AC\u9593", kind: "clock_survive", target: 3 },
      { id: "A-003_q2", label: "\u58CA\u308C\u305F\u6642\u8A08\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-003_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-003_q4", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-004",
    awakenedName: "\u91CD\u529B\u304B\u3089\u306E\u89E3\u653E",
    awakenedAbilityName: "\u6210\u5C64\u570F\u7121\u91CD\u529B\u5D50",
    awakenedAbilityDesc: "\u5468\u56F2\u534A\u5F8411m\u306B\u4E0A\u6607\u7121\u91CD\u529B\u5D50\u3092\u767A\u751F\u3055\u305B\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u7A7A\u9AD8\u304F\u6253\u3061\u4E0A\u3052\u3066\u304B\u3089\u5916\u5468\u3078\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    appearanceDesc: "\u7121\u91CD\u529B\u7C92\u5B50\u304C\u4E0A\u6607\u6C17\u6D41\u3092\u63CF\u304F\u7D14\u767D\u767A\u5149\u30AA\u30FC\u30E9\u5F62\u614B",
    auraColor: 15135999,
    auraHex: "#e6f4ff",
    cooldown: 6.5,
    quests: [
      { id: "A-004_q1", label: "\u91CD\u3055\u3092\u5FD8\u308C\u305F\u98A8\u8239\u3067\u5834\u5916\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-004_q2", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 },
      { id: "A-004_q3", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30921\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 1 },
      { id: "A-004_q4", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B2\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 2 }
    ]
  },
  {
    anomalyId: "A-005",
    awakenedName: "\u4E16\u754C\u306E\u518D\u62BD\u9078",
    awakenedAbilityName: "\u4E8C\u91CD\u7570\u5E38\u30EA\u30ED\u30FC\u30EB",
    awakenedAbilityDesc: "\u81EA\u50B7\u30C7\u30E1\u30EA\u30C3\u30C8\u3092\u5B8C\u5168\u6392\u9664\u3057\u3001\u5168\u65B9\u4F4D\u5927\u5439\u98DB\u30FB\u7121\u91CD\u529B\u30FB\u5168\u65B9\u4F4D\u9023\u5C04\u306E\u3046\u30612\u7A2E\u3092\u540C\u6642\u767A\u52D5\u3059\u308B\u3002",
    appearanceDesc: "\u8B66\u544A\u4FE1\u53F7\u306E\u6DF1\u7D05\u30EA\u30F3\u30B0\u304C\u4E8C\u91CD\u4EA4\u5DEE\u3059\u308B\u81E8\u754C\u7570\u5E38\u5F62\u614B",
    auraColor: 16717636,
    auraHex: "#ff1744",
    cooldown: 6.8,
    quests: [
      { id: "A-005_q1", label: "\u62BC\u3057\u3066\u306F\u3044\u3051\u306A\u3044\u30DC\u30BF\u30F3\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-005_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 },
      { id: "A-005_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 },
      { id: "A-005_q4", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-006",
    awakenedName: "\u89B3\u6E2C\u4E0D\u80FD",
    awakenedAbilityName: "\u6B7B\u89D2\u77AC\u9593\u8EE2\u79FB",
    awakenedAbilityDesc: "\u8996\u7DDA\u786C\u76F4\u3092\u7121\u52B9\u5316\u3057\u3001\u6700\u5BC4\u308A\u306E\u6575\u306E\u80CC\u5F8C\u3078\u77AC\u9593\u8EE2\u79FB\u3057\u3066\u5F37\u529B\u306A\u6B7B\u89D2\u5947\u8972\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u8F2A\u90ED\u304C\u30CE\u30A4\u30BA\u72B6\u306B\u63FA\u3089\u3050\u84BC\u767D\u306E\u89B3\u6E2C\u4E0D\u80FD\u5F62\u614B",
    auraColor: 14271231,
    auraHex: "#d9c2ff",
    cooldown: 5.5,
    quests: [
      { id: "A-006_q1", label: "\u898B\u3089\u308C\u305F\u304F\u306A\u3044\u4EBA\u5F62\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-006_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 },
      { id: "A-006_q3", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  {
    anomalyId: "A-007",
    awakenedName: "\u7121\u9650\u56DE\u5ECA",
    awakenedAbilityName: "\u4E09\u91CD\u7A7A\u9593\u30EB\u30FC\u30D7\u6249",
    awakenedAbilityDesc: "\u5468\u56F2\u306B\u9023\u7D50\u3057\u305F\u7A7A\u9593\u6249\u3092\u5C55\u958B\u3057\u3001\u4ED8\u8FD1\u306E\u6575\u3092\u5F37\u5236\u5438\u5F15\u3057\u3066\u9AD8\u7A7A\u51FA\u53E3\u304B\u3089\u9AD8\u901F\u5C04\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u7A7A\u9593\u65AD\u5C64\u306E\u30B7\u30A2\u30F3\uFF06\u30AF\u30EA\u30E0\u30BE\u30F3\u74B0\u304C\u4EA4\u5DEE\u3059\u308B\u56DE\u5ECA\u5F62\u614B",
    auraColor: 54527,
    auraHex: "#00d4ff",
    cooldown: 7.5,
    quests: [
      { id: "A-007_q1", label: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-007_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-007_q3", label: "\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593(ERROR NODE)\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 }
    ]
  },
  {
    anomalyId: "A-008",
    awakenedName: "\u5B58\u5728\u306E\u5426\u5B9A",
    awakenedAbilityName: "\u865A\u7121\u6ED1\u8D70\u30FB\u518D\u5B9F\u4F53\u7206\u767A",
    awakenedAbilityDesc: "\u5E8A\u3092\u3059\u308A\u629C\u3051\u305A\u306B\u5B8C\u5168\u7121\u6575\u306E\u865A\u7121\u6ED1\u8D70\u72B6\u614B\u3078\u79FB\u884C\u3057\u3001\u5468\u56F2\u306B\u865A\u7121\u5D29\u58CA\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    appearanceDesc: "\u9ED2\u66DC\u30EF\u30A4\u30E4\u30FC\u30D5\u30EC\u30FC\u30E0\u3068\u767D\u5149\u30A8\u30C3\u30B8\u304C\u8108\u52D5\u3059\u308B\u5426\u5B9A\u5F62\u614B",
    auraColor: 11584734,
    auraHex: "#b0c4de",
    cooldown: 6.5,
    quests: [
      { id: "A-008_q1", label: "\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-008_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-008_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-009",
    awakenedName: "\u5B8C\u6210\u3057\u306A\u3044\u56F3\u9451",
    awakenedAbilityName: "\u4E8C\u91CD\u7570\u5E38\u540C\u6642\u8EE2\u5199",
    awakenedAbilityDesc: "\u76F4\u8FD1\u306B\u53D7\u3051\u305F\u7570\u5E38\u80FD\u529B\u3068\u9AD8\u5371\u967A\u5EA6\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u80FD\u529B\u3092\u540C\u6642\u306B2\u9023\u767A\u52D5\u3059\u308B\u3002",
    appearanceDesc: "\u767A\u5149\u3059\u308B\u767D\u7D19\u30DA\u30FC\u30B8\u74B0\u304C\u5168\u8EAB\u3092\u65CB\u56DE\u3059\u308B\u7121\u9650\u8A18\u9332\u5F62\u614B",
    auraColor: 16777215,
    auraHex: "#ffffff",
    cooldown: 5.5,
    quests: [
      { id: "A-009_q1", label: "\u7A7A\u767D\u306E\u56F3\u9451\u3067\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30923\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 3 },
      { id: "A-009_q2", label: "\u7A7A\u767D\u306E\u56F3\u9451\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-009_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-010",
    awakenedName: "\u7D76\u5BFE\u96F6\u5EA6\u51B7\u8535\u5EAB",
    awakenedAbilityName: "\u6975\u4F4E\u6E29\u6C37\u67F1\u6589\u5C04",
    awakenedAbilityDesc: "\u8D85\u5E83\u57DF\u51CD\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9\u3092\u5C55\u958B\u3057\u3064\u3064\u3001\u524D\u65B95\u65B9\u5411\u3078\u9AD8\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u306E\u6C37\u7D50\u5F3E\u3092\u6589\u5C04\u3059\u308B\u3002",
    appearanceDesc: "\u6975\u4F4E\u6E29\u306E\u6C37\u6676\u30EA\u30F3\u30B0\u304C\u5468\u56F2\u3092\u51CD\u3066\u3064\u304B\u305B\u308B\u7D76\u5BFE\u96F6\u5EA6\u5F62\u614B",
    auraColor: 5107434,
    auraHex: "#4deeea",
    cooldown: 6.5,
    quests: [
      { id: "A-010_q1", label: "\u6B69\u304F\u51B7\u8535\u5EAB\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-010_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-010_q3", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 }
    ]
  },
  {
    anomalyId: "A-011",
    awakenedName: "\u6B21\u5143\u6E2C\u8DDD\u5100",
    awakenedAbilityName: "\u5168\u8DDD\u96E2\u7A7A\u9593\u5207\u65AD\u8A08\u6E2C",
    awakenedAbilityDesc: "\u524D\u65B9180\u5EA6\u30FB\u5C04\u7A0B22m\u306E\u7A7A\u9593\u8A08\u6E2C\u6CE2\u3092\u6383\u5C04\u3057\u3001\u9060\u8DDD\u96E2\u307B\u3069\u6975\u9650\u5897\u5E45\u3057\u305F\u4E00\u6483\u3092\u53E9\u304D\u8FBC\u3080\u3002",
    appearanceDesc: "\u9280\u767D\u306E\u30EC\u30FC\u30B6\u30FC\u76EE\u76DB\u308A\u5149\u8F2A\u3092\u5C55\u958B\u3059\u308B\u6B21\u5143\u8A08\u6E2C\u5F62\u614B",
    auraColor: 14870768,
    auraHex: "#e2e8f0",
    cooldown: 5,
    quests: [
      { id: "A-011_q1", label: "\u7D42\u308F\u3089\u306A\u3044\u5B9A\u898F\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-011_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-011_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-012",
    awakenedName: "\u5929\u84CB\u306E\u5098",
    awakenedAbilityName: "\u9AD8\u7A7A\u6025\u4E0A\u6607\u30E1\u30C6\u30AA\u964D\u4E0B",
    awakenedAbilityDesc: "\u9632\u8B77\u5098\u3092\u5C55\u958B\u3057\u3066\u9AD8\u7A7A\u3078\u8DF3\u8E8D\u3057\u3001\u5468\u56F2\u306E\u6575\u3092\u5F15\u304D\u4E0A\u3052\u306A\u304C\u3089\u5F37\u70C8\u306A\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u5C48\u6298\u5149\u30B7\u30FC\u30EB\u30C9\u3068\u84BC\u767D\u306E\u5929\u84CB\u30AA\u30FC\u30E9\u3092\u7E8F\u3046\u9632\u7A7A\u5F62\u614B",
    auraColor: 8442111,
    auraHex: "#80d0ff",
    cooldown: 5.5,
    quests: [
      { id: "A-012_q1", label: "\u900F\u660E\u306A\u5098\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-012_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-012_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-013",
    awakenedName: "\u7834\u6EC5\u5468\u6CE2\u6570\u30E9\u30B8\u30AA",
    awakenedAbilityName: "\u4E09\u91CD\u5171\u9CF4\u30BD\u30CB\u30C3\u30AF\u30B9\u30C8\u30FC\u30E0",
    awakenedAbilityDesc: "\u5E83\u57DF\u534A\u5F8412m\u3078\u5168\u65B9\u4F4D\u30BD\u30CB\u30C3\u30AF\u30D0\u30FC\u30B9\u30C8\uFF0B4\u65B9\u5411\u30CE\u30A4\u30BA\u5F3E\u3092\u540C\u6642\u653E\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u97F3\u6CE2\u30B9\u30DA\u30AF\u30C8\u30E9\u30E0\u8F2A\u304C\u8108\u52D5\u3059\u308B\u904E\u8CA0\u8377\u653E\u9001\u5F62\u614B",
    auraColor: 16733986,
    auraHex: "#ff5722",
    cooldown: 6.2,
    quests: [
      { id: "A-013_q1", label: "\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-013_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 },
      { id: "A-013_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-014",
    awakenedName: "\u78C1\u6C17\u5D50\u306E\u6838",
    awakenedAbilityName: "\u6975\u6027\u53CD\u8EE2\u30B9\u30EA\u30F3\u30B0\u30B7\u30E7\u30C3\u30C8",
    awakenedAbilityDesc: "\u534A\u5F8414m\u306E\u6575\u3092\u77AC\u9593\u5438\u5F15\u3057\u3066\u4F4D\u7F6E\u3092\u5D29\u3057\u3001\u76F4\u5F8C\u306B\u8D85\u9AD8\u901F\u306E\u65A5\u529B\u30D1\u30EB\u30B9\u3067\u5834\u5916\u3078\u5C04\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u7D05\u84BC\u306E\u53CC\u6975\u78C1\u529B\u30EA\u30F3\u30B0\u304C\u9AD8\u901F\u56DE\u8EE2\u3059\u308B\u96FB\u78C1\u81E8\u754C\u5F62\u614B",
    auraColor: 16726876,
    auraHex: "#ff3b5c",
    cooldown: 5.5,
    quests: [
      { id: "A-014_q1", label: "\u610F\u601D\u3092\u6301\u3064\u78C1\u77F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-014_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-014_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-015",
    awakenedName: "\u6982\u5FF5\u6D88\u3057\u30B4\u30E0",
    awakenedAbilityName: "\u5E83\u57DF\u8DB3\u5834\uFF06\u9632\u8B77\u62B9\u6D88",
    awakenedAbilityDesc: "\u524D\u65B9\u306E\u8907\u6570\u8DB3\u5834\u3092\u4E00\u62EC\u6D88\u53BB\u3057\u3001\u540C\u6642\u306B\u5468\u56F2\u306E\u6575\u306E\u53CD\u5C04\u58C1\u30FB\u7121\u6575\u4EE5\u5916\u306E\u72B6\u614B\u3092\u5265\u96E2\u3059\u308B\u3002",
    appearanceDesc: "\u8F2A\u90ED\u304C\u767D\u304F\u6B20\u640D\u3057\u7D9A\u3051\u308B\u6982\u5FF5\u62B9\u6D88\u30AA\u30FC\u30E9\u5F62\u614B",
    auraColor: 16317180,
    auraHex: "#f8fafc",
    cooldown: 7.5,
    quests: [
      { id: "A-015_q1", label: "\u5931\u308F\u308C\u305F\u6D88\u3057\u30B4\u30E0\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-015_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30921\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 1 },
      { id: "A-015_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-016",
    awakenedName: "\u5275\u4E16\u30C1\u30E7\u30FC\u30AF",
    awakenedAbilityName: "\u5929\u7FD4\u308B\u767D\u7DDA\u56DE\u5ECA",
    awakenedAbilityDesc: "\u524D\u65B9\u306B\u4E0A\u6607\u968E\u6BB5\u72B6\u306E\u5F37\u5316\u7A7A\u4E2D\u8DB3\u5834\u30922\u6BB5\u540C\u6642\u751F\u6210\u3057\u3001\u81EA\u8EAB\u306B\u4E0A\u6607\u30D6\u30FC\u30B9\u30C8\u3092\u4ED8\u4E0E\u3059\u308B\u3002",
    appearanceDesc: "\u7D14\u767D\u306E\u5E7E\u4F55\u5B66\u8ECC\u8DE1\u304C\u8EAB\u4F53\u3092\u5305\u3080\u5275\u4E16\u63CF\u753B\u5F62\u614B",
    auraColor: 13169919,
    auraHex: "#c8f4ff",
    cooldown: 4.2,
    quests: [
      { id: "A-016_q1", label: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF\u3067\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 },
      { id: "A-016_q2", label: "\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-016_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0818\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 18 }
    ]
  },
  {
    anomalyId: "A-017",
    awakenedName: "\u56E0\u679C\u30EA\u30E2\u30B3\u30F3",
    awakenedAbilityName: "\u4E09\u9023\u53CD\u8EE2\u30B8\u30E3\u30DF\u30F3\u30B0",
    awakenedAbilityDesc: "3\u65B9\u5411\u3078\u53CD\u8EE2\u59A8\u5BB3\u5F3E\u3092\u540C\u6642\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u79FB\u52D5\u64CD\u4F5C\u3068\u73FE\u5728\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u3092\u53CD\u8EE2\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u30C7\u30B8\u30BF\u30EB\u6CE2\u5F62\u74B0\u304C\u5C55\u958B\u3059\u308B\u4FE1\u53F7\u652F\u914D\u5F62\u614B",
    auraColor: 16723555,
    auraHex: "#ff2e63",
    cooldown: 6,
    quests: [
      { id: "A-017_q1", label: "\u9006\u3055\u307E\u306E\u30EA\u30E2\u30B3\u30F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-017_q2", label: "\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-017_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-018",
    awakenedName: "\u5BBF\u547D\u306E\u7CF8\u96FB\u8A71",
    awakenedAbilityName: "\u591A\u91CD\u62D8\u675F\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    awakenedAbilityDesc: "\u5468\u56F2\u6700\u59273\u4EBA\u306E\u6575\u3092\u540C\u6642\u306B\u63A5\u7D9A\u62D8\u675F\u3057\u3001\u5F37\u70C8\u306A\u5F35\u529B\u3067\u4E2D\u592E\u3078\u5F15\u304D\u5BC4\u305B\u3066\u540C\u58EB\u8A0E\u3061\u3092\u8A98\u767A\u3059\u308B\u3002",
    appearanceDesc: "\u6DF1\u7D05\u306E\u5F35\u529B\u30B1\u30FC\u30D6\u30EB\u5149\u74B0\u304C\u5F35\u308A\u5DE1\u3089\u3055\u308C\u308B\u62D8\u675F\u5F62\u614B",
    auraColor: 16743168,
    auraHex: "#ff7b00",
    cooldown: 7,
    quests: [
      { id: "A-018_q1", label: "\u7121\u9650\u306E\u7CF8\u96FB\u8A71\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-018_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-018_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-019",
    awakenedName: "\u7FA4\u4F53\u7C98\u571F",
    awakenedAbilityName: "\u53CC\u751F\u81EA\u5F8B\u5206\u8EAB\u5C55\u958B",
    awakenedAbilityDesc: "HP\u6D88\u8CBB\u306A\u3057\u3067\u5F37\u5316\u5206\u8EAB\u30922\u4F53\u540C\u6642\u306B\u751F\u6210\u3057\u3001\u5468\u56F2\u306E\u6575\u3078\u6CE2\u72B6\u7A81\u6483\u3092\u4ED5\u639B\u3051\u308B\u3002",
    appearanceDesc: "\u8108\u52D5\u3059\u308B\u9280\u7070\u30B3\u30A2\u304C\u8907\u88FD\u30AA\u30FC\u30E9\u3092\u653E\u3064\u7FA4\u4F53\u5F62\u614B",
    auraColor: 13358561,
    auraHex: "#cbd5e1",
    cooldown: 8.5,
    quests: [
      { id: "A-019_q1", label: "\u5206\u88C2\u3059\u308B\u7C98\u571F\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-019_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-019_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0810\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 10 }
    ]
  },
  {
    anomalyId: "A-020",
    awakenedName: "\u661F\u7815\u304D\u306E\u91CD\u77F3",
    awakenedAbilityName: "\u659C\u8EF8\u6975\u9650\u91CD\u529B\u4E95\u6238",
    awakenedAbilityDesc: "\u534A\u5F849m\u306E\u8D85\u9AD8\u51FA\u529B\u91CD\u529B\u7570\u5E38\u7403\u3092\u5C55\u958B\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u659C\u3081\u4E0A\u7A7A\u306E\u5834\u5916\u65B9\u5411\u3078\u5F37\u70C8\u306B\u653E\u308A\u6295\u3052\u308B\u3002",
    appearanceDesc: "\u7D2B\u7D05\u306E\u8ECC\u9053\u30EA\u30F3\u30B0\u304C\u5E7E\u91CD\u306B\u3082\u4EA4\u5DEE\u3059\u308B\u661F\u7815\u304D\u5F62\u614B",
    auraColor: 11757311,
    auraHex: "#b366ff",
    cooldown: 7.5,
    quests: [
      { id: "A-020_q1", label: "\u91CD\u529B\u306E\u77F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-020_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-020_q3", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  // === 5 HIDDEN ANOMALY AWAKENINGS ===
  {
    anomalyId: "A-X01",
    awakenedName: "\u6C38\u52AB\u4E07\u83EF\u93E1",
    awakenedAbilityName: "\u516D\u65B9\u5411\u4E07\u83EF\u93E1\u30EA\u30D5\u30EC\u30AF\u30C8",
    awakenedAbilityDesc: "\u5B8C\u5168\u5168\u65B9\u4F4D\u53CD\u5C04\u7D50\u754C\u3068\u540C\u6642\u306B6\u65B9\u5411\u3078\u9AD8\u901F\u53CD\u5C04\u5F3E\u3092\u6589\u5C04\u3057\u3001\u6226\u5834\u3092\u93E1\u9762\u5F3E\u5E55\u3067\u57CB\u3081\u5C3D\u304F\u3059\u3002",
    appearanceDesc: "\u7D14\u767D\u3068\u6975\u5F69\u30B7\u30A2\u30F3\u304C\u4EA4\u932F\u3059\u308B\u7121\u9650\u4E07\u83EF\u93E1\u5149\u8F2A\u5F62\u614B",
    auraColor: 62975,
    auraHex: "#00f5ff",
    cooldown: 6,
    quests: [
      { id: "A-X01_q1", label: "\u7121\u9650\u53CD\u5C04\u93E1\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X01_q2", label: "\u653B\u6483\u307E\u305F\u306F\u5F3E\u4E38\u3092\u7D2F\u8A0810\u56DE\u53CD\u5C04\u3059\u308B", category: "\u7D2F\u8A08", kind: "reflect_hits", target: 10 },
      { id: "A-X01_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 }
    ]
  },
  {
    anomalyId: "A-X02",
    awakenedName: "\u4E8B\u8C61\u306E\u5730\u5E73\u7DDA",
    awakenedAbilityName: "\u8D85\u5927\u8CEA\u91CF\u7279\u7570\u70B9\u5D29\u58CA",
    awakenedAbilityDesc: "\u534A\u5F8416m\u306E\u6975\u5927\u7279\u7570\u70B9\u3092\u5C55\u958B\u3057\u3001\u5E83\u7BC4\u56F2\u306E\u6575\u3092\u5438\u3044\u8FBC\u3093\u3060\u5F8C\u306B\u8D85\u65B0\u661F\u7D1A\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    appearanceDesc: "\u6F06\u9ED2\u306E\u4E8B\u8C61\u7403\u3068\u6DF1\u7D05\u306E\u964D\u7740\u5186\u76E4\u3092\u80CC\u8CA0\u3046\u7279\u7570\u70B9\u899A\u9192\u5F62\u614B",
    auraColor: 16711765,
    auraHex: "#ff0055",
    cooldown: 8.5,
    quests: [
      { id: "A-X02_q1", label: "\u5C0F\u3055\u306A\u7279\u7570\u70B9\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X02_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 2 },
      { id: "A-X02_q3", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 }
    ]
  },
  {
    anomalyId: "A-X03",
    awakenedName: "\u6539\u7AC4\u3055\u308C\u305F\u6B74\u53F2",
    awakenedAbilityName: "\u5B8C\u5168\u4FEE\u5FA9\u30BF\u30A4\u30E0\u30EA\u30FC\u30D7",
    awakenedAbilityDesc: "\u8A18\u9332\u5EA7\u6A19\u3078\u306E\u5E30\u9084\u6642\u306BHP\u3092\u5168\u56DE\u5FA9\u3057\u3001\u51FA\u767A\u70B9\u3068\u5230\u7740\u70B9\u306E\u4E21\u65B9\u3067\u6642\u9593\u7206\u767A\u885D\u6483\u6CE2\u3092\u767A\u751F\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u7FE1\u7FE0\u8272\u306E\u6642\u9593\u5EA7\u6A19\u30B0\u30EA\u30C3\u30C9\u304C\u5C55\u958B\u3059\u308B\u6B74\u53F2\u6539\u7AC4\u5F62\u614B",
    auraColor: 62932,
    auraHex: "#00f5d4",
    cooldown: 4.8,
    quests: [
      { id: "A-X03_q1", label: "\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X03_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 },
      { id: "A-X03_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-X04",
    awakenedName: "\u4E00\u4E07\u500D\u30DC\u30BF\u30F3",
    awakenedAbilityName: "\u6975\u9650\u81E8\u754C\u30B7\u30E7\u30C3\u30AF\u89E3\u653E",
    awakenedAbilityDesc: "\u6B21\u306E\u901A\u5E38\u653B\u6483\u3092\u6975\u9650\u5439\u98DB\u5316\u3057\u3064\u3064\u3001\u5373\u5EA7\u306B\u524D\u65B9\u3078\u6DF1\u7D05\u306E\u81E8\u754C\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u81E8\u754C\u30D5\u30E9\u30C3\u30B7\u30E5\u3068\u53CC\u74B0\u8B66\u544A\u30D5\u30A3\u30FC\u30EB\u30C9\u3092\u7E8F\u3046\u7834\u58CA\u5F62\u614B",
    auraColor: 16711714,
    auraHex: "#ff0022",
    cooldown: 12,
    quests: [
      { id: "A-X04_q1", label: "\u767E\u500D\u30DC\u30BF\u30F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30928\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 8 },
      { id: "A-X04_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 2 },
      { id: "A-X04_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-X05",
    awakenedName: "SYSTEM_OVERRIDE",
    awakenedAbilityName: "\u5EA7\u6A19\u5F37\u5236\u6539\u7AC4 // OVERRIDE",
    awakenedAbilityDesc: "\u6700\u5BC4\u308A\u306E\u6575\u3068\u4F4D\u7F6E\u30FB\u901F\u5EA6\u3092\u7F6E\u63DB\u3059\u308B\u3068\u540C\u6642\u306B\u3001\u5BFE\u8C61\u3078\u4E0B\u5411\u304D\u6025\u964D\u4E0B\u30D9\u30AF\u30C8\u30EB\u3068\u64CD\u4F5C\u53CD\u8EE2\u3092\u5F37\u5236\u4ED8\u4E0E\u3059\u308B\u3002",
    appearanceDesc: "\u8D64\u9ED2\u306E\u30B7\u30B9\u30C6\u30E0\u30A8\u30E9\u30FC\u7ACB\u65B9\u4F53\u304C\u9AD8\u901F\u516C\u8EE2\u3059\u308B\u30B7\u30B9\u30C6\u30E0\u6A29\u9650\u5F62\u614B",
    auraColor: 16711782,
    auraHex: "#ff0066",
    cooldown: 6.5,
    quests: [
      { id: "A-X05_q1", label: "ERROR\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X05_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-X05_q3", label: "\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593(ERROR NODE)\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 }
    ]
  },
  {
    anomalyId: "A-X06",
    awakenedName: "\u7D42\u7109\u306E\u5203 // BLADE OF THE END",
    awakenedAbilityName: "\u899A\u9192X\u30B9\u30E9\u30C3\u30B7\u30E5 [Q] / STAR SHOT \u2192 CRYSTAL BURST [E]",
    awakenedAbilityDesc: "Q: \u5E455m\xD7\u524D\u65B93m\u3078\u62E1\u5927\u3057\u305F\u899A\u9192X\u30B9\u30E9\u30C3\u30B7\u30E5(12dmg/CT6s)\u3002E1\u6BB5\u76EE: 5\u767A\u306E\u767D\u8272\u661F\u5F3E(-10\xB0\u301C+10\xB0/3s/\u81EA\u8EAB\u901F\u5EA6-40%)\u3002E\u518D\u767A\u52D5(CRYSTAL BURST): \u6B8B\u5B58\u661F\u5F3E\u3092\u54045\u767A\u306E\u5C0F\u7D50\u6676\u5F3E\u307872\xB0\u5206\u88C2(\u54043dmg/\u6700\u592725\u767A/CT14s)\u3002",
    appearanceDesc: "\u5200\u8EAB\u304C\u5927\u578B\u5316\u3057\u3001\u7D14\u767D\u306E\u767A\u5149\u4E80\u88C2\u3068\u661F\u5149\u30AA\u30FC\u30E9\u3092\u7E8F\u3046\u7D42\u7109\u5F62\u614B",
    auraColor: 16777215,
    auraHex: "#ffffff",
    cooldown: 14,
    quests: [
      { id: "A-X06_q1", label: "X\u30B9\u30E9\u30C3\u30B7\u30E5\u3067200\u4F53\u6483\u7834\u3059\u308B", category: "\u7D2F\u8A08", kind: "x_slash_ko", target: 200 },
      { id: "A-X06_q2", label: "\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u30923\u767A\u3059\u3079\u3066\u540C\u6642\u547D\u4E2D\u3055\u305B\u308B (100\u56DE)", category: "\u7D2F\u8A08", kind: "star_triple_hit", target: 100 },
      { id: "A-X06_q3", label: "HP10\u4EE5\u4E0B\u3067\u6B7B\u4EA1\u305B\u305A\u306B3\u4F53\u6483\u7834\u3059\u308B", category: "\u7121\u6557", kind: "low_hp_survival_ko", target: 3 },
      { id: "A-X06_q4", label: "\u53CD\u5C04\u307E\u305F\u306F\u30EF\u30FC\u30D7\u3057\u305F\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u306710\u4F53\u6483\u7834\u3059\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "star_interact_ko", target: 10 },
      { id: "A-X06_q5", label: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u3067\u865A\u7121\u306E\u5B88\u8B77\u8005\u30925\u4F53\u6483\u7834\u3059\u308B", category: "\u7D2F\u8A08", kind: "void_warden_ko", target: 5 },
      { id: "A-X06_q6", label: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u3067\u865A\u7121\u306E\u5B88\u8B77\u8005\u30921\u5EA6\u3082\u6B7B\u4EA1\u305B\u305A\u6483\u7834\u3059\u308B", category: "\u7121\u6557", kind: "void_warden_deathless", target: 1 }
    ]
  },
  {
    anomalyId: "A-021",
    awakenedName: "\u78BA\u7387\u306E\u652F\u914D\u8005 // PROBABILITY DOMINATOR",
    awakenedAbilityName: "\u904B\u547D\u62BD\u9078 1D100 [Q] / \u904B\u547D\u6295\u64F2 [E]",
    awakenedAbilityDesc: "Q: 1\u301C100\u3092\u5747\u7B49\u62BD\u9078(CT15s)\u3002\u51FA\u76EE100\u3067\u5927\u6210\u529F\u300C\u904B\u547D\u306E\u795D\u798F\u300D(HP\u5168\u56DE\u5FA9\u30FB\u653B\u64832\u500D\u30FB\u901F\u5EA6+50%\u30FB\u653B\u6483\u901F\u5EA6+50%\u30FB\u88AB\u30C0\u30E150%\u8EFD\u6E1B/10\u79D2)\u3002E: \u899A\u9192\u30C0\u30A4\u30B9\u3092\u6295\u64F2\u30578\u30C0\u30E1\u30FC\u30B8\uFF0B10\u301C50%\u306E\u78BA\u5B9F\u306A\u920D\u8DB3\u30925\u79D2\u4ED8\u4E0E(CT8s)\u3002",
    appearanceDesc: "1D100\u3092\u8868\u73FE\u3059\u308B\u7403\u4F53\u306B\u8FD1\u3044\u591A\u9762\u4F53\u30B5\u30A4\u30B3\u30ED\u3078\u5909\u5316\u3057\u3001\u7D2B\u91D1\u306E\u78BA\u7387\u5149\u8F2A\u3092\u7E8F\u3046\u899A\u9192\u5F62\u614B",
    auraColor: 12616956,
    auraHex: "#c084fc",
    cooldown: 8,
    quests: [
      { id: "A-021_q1", label: "\u5947\u8DE1\u306E\u9023\u7D9A\uFF1A\u901A\u5E38Q\u30673\u56DE\u9023\u7D9A\u3057\u30666\u3092\u51FA\u3059", category: "\u77AC\u9593", kind: "dice_consec_six", target: 3 },
      { id: "A-021_q2", label: "\u4E0D\u904B\u306E\u9006\u8EE2\uFF1A\u51FA\u76EE1\u3067\u81EA\u50B7\u5F8C10\u79D2\u4EE5\u5185\u306B\u6575\u3092\u6483\u7834\u3059\u308B (15\u56DE)", category: "\u7D2F\u8A08", kind: "dice_one_revenge", target: 15 },
      { id: "A-021_q3", label: "\u78BA\u7387\u306E\u9650\u754C\uFF1A\u901A\u5E38E\u306730%\u920D\u8DB3\u3092\u4ED8\u4E0E\u3057\u305F\u6575\u3092\u52B9\u679C\u4E2D\u306B\u7D2F\u8A0850\u4EBA\u6483\u7834", category: "\u7D2F\u8A08", kind: "dice_max_slow_ko", target: 50 },
      { id: "A-021_q4", label: "\u3059\u3079\u3066\u306E\u904B\u547D\uFF1A\u901A\u5E38Q\u51686\u7A2E\u306E\u51FA\u76EE\u5F8C10\u79D2\u4EE5\u5185\u6483\u7834\u3092\u540410\u56DE\u9054\u6210 (6\u7A2E\u5B8C\u4E86)", category: "\u7D2F\u8A08", kind: "dice_all_faces_ko", target: 6 },
      { id: "A-021_q5", label: "\u751F\u304D\u6B8B\u308B\u8CED\u3051\uFF1A\u7121\u6B7B\u4EA1\u3067\u901A\u5E38Q\u309230\u56DE\u4F7F\u7528\u305720\u4EBA\u6483\u7834\u3059\u308B (\u8A0850pt)", category: "\u7121\u6557", kind: "dice_deathless_bet", target: 50 }
    ]
  },
  {
    anomalyId: "A-X07",
    awakenedName: "\u6E29\u6CC9\u30AC\u30C1\u30E3",
    awakenedAbilityName: "\u4E8C\u91CD\u62BD\u90781D100\u6D74\u69FD [Q] / \u5E83\u57DF\u304A\u6E6F\u3076\u3061\u307E\u3051 [E]",
    awakenedAbilityDesc: "Q: \u52B9\u679C\u7BC4\u56F2\u3092\u62E1\u5927\u3057\u6301\u7D9A12\u79D2\u3078\u5EF6\u9577\u30021D100\u30922\u56DE\u632F\u308A\u3001\u4F7F\u7528\u3059\u308B\u6C34\u6E29\u3092\u9078\u629E\u53EF\u80FD(CT20s)\u3002E: \u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304B\u3089\u5E83\u7BC4\u56F2\u306E3\u65B9\u5411\u6C34\u6D41\u653B\u6483\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u91D1\u7E01\u306E\u84B8\u6C17\u30AA\u30FC\u30E9\u3068\u84BC\u7D05\u306E\u6E29\u51B7\u30EA\u30F3\u30B0\u304C\u4E8C\u91CD\u56DE\u8EE2\u3059\u308B\u6E29\u6CC9\u30AC\u30C1\u30E3\u899A\u9192\u5F62\u614B",
    auraColor: 3718648,
    auraHex: "#38bdf8",
    cooldown: 6,
    quests: [
      { id: "A-X07_q1", label: "100\u2103\u3092\u7D2F\u8A085\u56DE\u5F15\u304F", category: "\u7D2F\u8A08", kind: "bath_boil_100", target: 5 },
      { id: "A-X07_q2", label: "10\u2103\u4EE5\u4E0B\u306E\u6D74\u69FD\u3067\u7D2F\u8A08100\u4EBA\u306B\u920D\u8DB3\u3092\u4ED8\u4E0E\u3059\u308B", category: "\u7D2F\u8A08", kind: "bath_cold_slow", target: 100 },
      { id: "A-X07_q3", label: "\u56DE\u5FA9\u52B9\u679C\u3067\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u306EHP\u3092\u7D2F\u8A085000\u56DE\u5FA9\u3059\u308B", category: "\u7D2F\u8A08", kind: "bath_heal_others", target: 5e3 },
      { id: "A-X07_q4", label: "1\u56DE\u306E\u6D74\u69FD\u7206\u767A\u30675\u4EBA\u3092\u540C\u6642\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "bath_explode_5ko", target: 1 },
      { id: "A-X07_q5", label: "1\u301C100\u306E\u3059\u3079\u3066\u306E\u51FA\u76EE\u3092\u7D4C\u9A13\u3059\u308B", category: "\u63A2\u7D22", kind: "bath_all_temps", target: 100 }
    ]
  }
];
var AWAKENING_MAP = Object.fromEntries(
  AWAKENINGS.map((a) => [a.anomalyId, a])
);

// public/anomaly/src/data/evolution.ts
var FUSIONS = [
  {
    id: "FUSION_DICE_WATER",
    code: "FS-01",
    name: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6",
    formula: "\u899A\u9192\u30FB\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED [E] \xD7 \u6C34\u305F\u307E\u308A",
    hint: "\u899A\u9192\u3057\u305F\u300C\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u300D\u306E\u6295\u64F2\u3092\u3001\u6C34\u7CFB\u7570\u5E38\u7269\u54C1\u304C\u751F\u307F\u51FA\u3057\u305F\u6C34\u305F\u307E\u308A\u3078\u547D\u4E2D\u3055\u305B\u308B\u3002",
    effectDesc: "\u63A5\u89E6\u6642\u306B\u878D\u5408\u75281D100\u62BD\u9078\u304C\u767A\u751F\u3002\u51FA\u76EE100\u3067\u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE\u3057\u3001\u89E6\u308C\u308B\u3053\u3068\u3067\u96A0\u3057\u7570\u5E38\u7269\u54C1\u300CA-X07 \u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6\u300D\u3092\u6C38\u4E45\u89E3\u653E\u3059\u308B\u3002"
  },
  {
    id: "FUSION_MIRROR_MIRROR",
    code: "FS-02",
    name: "\u7121\u9650\u93E1\u9762\u5171\u9CF4",
    formula: "\u9006\u53CD\u5C04\u93E1 \xD7 \u9006\u53CD\u5C04\u93E1",
    hint: "\u53CD\u5C04\u58C1\u3092\u5C55\u958B\u3057\u305F\u6226\u95D8\u54E1\u540C\u58EB\u306E\u9593\u3067\u98DB\u3073\u9053\u5177\u3092\u9023\u7D9A\u53CD\u5C04\u3055\u305B\u308B\u3002",
    effectDesc: "\u98DB\u3073\u9053\u5177\u306E\u53CD\u5C04\u9023\u9396\u4E0A\u9650\u304C\u6700\u592730\u56DE\u307E\u3067\u62E1\u5F35\u3055\u308C\u3001\u53CD\u5C04\u3054\u3068\u306B\u5A01\u529B\u3068\u5F3E\u901F\u304C\u5897\u5E45\u300230\u56DE\u5230\u9054\u6642\u306B\u904E\u71B1\u81E8\u754C\u7206\u767A\u3092\u8D77\u3053\u3059\u3002"
  },
  {
    id: "FUSION_KNIFE_GRAVITY",
    code: "FS-03",
    name: "\u91CD\u529B\u661F\u5F3E",
    formula: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5 \xD7 \u91CD\u529B\u306E\u77F3",
    hint: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u306E\u661F\u5F3E\u3092\u91CD\u529B\u306E\u77F3\u306E\u7570\u5E38\u30D5\u30A3\u30FC\u30EB\u30C9\u3078\u901A\u904E\u3055\u305B\u308B\u3002",
    effectDesc: "\u661F\u5F3E\u304C\u91CD\u529B\u30A8\u30CD\u30EB\u30AE\u30FC\u3092\u7E8F\u3063\u3066\u52A0\u901F\u30FB\u5927\u578B\u5316\u3057\u3001\u5A01\u529B\u3068\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u304C1.5\u500D\u306B\u5F37\u5316\u3055\u308C\u308B\u3002"
  },
  {
    id: "FUSION_FRIDGE_WATER",
    code: "FS-04",
    name: "\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9",
    formula: "\u6B69\u304F\u51B7\u8535\u5EAB \xD7 \u6C34\u305F\u307E\u308A",
    hint: "\u6C34\u305F\u307E\u308A\u304C\u5B58\u5728\u3059\u308B\u5730\u70B9\u3067\u300C\u6B69\u304F\u51B7\u8535\u5EAB\u300D\u306E\u5468\u56F2\u5168\u9762\u51CD\u7D50\u3092\u767A\u52D5\u3059\u308B\u3002",
    effectDesc: "\u6C34\u305F\u307E\u308A\u3092\u77AC\u9593\u51CD\u7D50\u3057\u3066\u8D85\u5E83\u57DF\u306E\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9\u3078\u5909\u5316\u3055\u305B\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3078\u5F37\u529B\u306A60%\u920D\u8DB3\u3092\u4ED8\u4E0E\u3059\u308B\u3002"
  },
  {
    id: "FUSION_EDIT_CLAY",
    code: "FS-05",
    name: "\u5E7E\u4F55\u5B66\u30AF\u30ED\u30FC\u30F3\u5897\u6B96",
    formula: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF \xD7 \u5206\u88C2\u3059\u308B\u7C98\u571F",
    hint: "\u30C1\u30E7\u30FC\u30AF\u3067\u751F\u6210\u3057\u305F\u7A7A\u4E2D\u8DB3\u5834\u306E\u4E0A\u3067\u300C\u5206\u88C2\u3059\u308B\u7C98\u571F\u300D\u306E\u5206\u8EAB\u3092\u751F\u6210\u30FB\u79FB\u52D5\u3055\u305B\u308B\u3002",
    effectDesc: "\u8DB3\u5834\u306E\u63CF\u753B\u30C7\u30FC\u30BF\u3068\u7C98\u571F\u304C\u878D\u5408\u3057\u3001\u8FFD\u52A0\u306E\u5C0F\u578B\u81EA\u5F8B\u30AF\u30ED\u30FC\u30F3\u3092\u81EA\u52D5\u8907\u88FD\u3059\u308B\uFF08\u540C\u4E00\u6240\u6709\u8005\u306E\u4E0A\u96503\u4F53\u307E\u3067\uFF09\u3002"
  },
  {
    id: "FUSION_UMBRELLA_WIND",
    code: "FS-06",
    name: "\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9",
    formula: "\u900F\u660E\u306A\u5098 \xD7 \u98A8\u30FB\u97F3\u6CE2\u7CFB\u7570\u5E38",
    hint: "\u300C\u900F\u660E\u306A\u5098\u300D\u5C55\u958B\u4E2D\u306B\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u306E\u97F3\u6CE2\u307E\u305F\u306F\u7121\u91CD\u529B\u4E0A\u6607\u6C17\u6D41\u3092\u53D7\u3051\u308B\u3002",
    effectDesc: "\u5439\u304D\u98DB\u3070\u3057\u3092\u4E0A\u6607\u6C17\u6D41\u3078\u3068\u5909\u63DB\u3057\u3001\u9AD8\u7A7A\u3078\u306E\u6025\u4E0A\u6607\u30D6\u30FC\u30B9\u30C8\u3068\u4E00\u6642\u7684\u306A\u79FB\u52D5\u901F\u5EA6\u4E0A\u6607\u3092\u7372\u5F97\u3059\u308B\u3002"
  },
  {
    id: "FUSION_DOOR_RADIO",
    code: "FS-07",
    name: "\u5171\u9CF4\u7A7A\u9593\u7832",
    formula: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA",
    hint: "\u300C\u884C\u304D\u5148\u306E\u306A\u3044\u6249\u300D\u306E\u30DD\u30FC\u30BF\u30EB\u4ED8\u8FD1\u3067\u300C\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u300D\u306E\u97F3\u6CE2\u885D\u6483\u3092\u767A\u52D5\u3059\u308B\u3002",
    effectDesc: "\u97F3\u6CE2\u885D\u6483\u304C\u7A7A\u9593\u6249\u3092\u901A\u3058\u3066\u63A5\u7D9A\u5148\u306E\u51FA\u53E3\u30DD\u30FC\u30BF\u30EB\u304B\u3089\u3082\u540C\u6642\u306B\u653E\u5C04\u3055\u308C\u3001\u9060\u9694\u5730\u70B9\u306E\u6575\u3092\u4E00\u6589\u306B\u5439\u304D\u98DB\u3070\u3059\u3002"
  }
];
var FUSION_MAP = Object.fromEntries(
  FUSIONS.map((f) => [f.id, f])
);
var SUPPORT_ITEMS = [
  {
    id: "NONE",
    code: "SUP-00",
    name: "\u672A\u88C5\u5099",
    desc: "\u88DC\u52A9\u7570\u5E38\u7269\u54C1\u3092\u88C5\u5099\u3057\u307E\u305B\u3093\u3002",
    detail: "\u6A19\u6E96\u88C5\u5099\u69CB\u6210\u3002"
  },
  {
    id: "SUP_PARACHUTE",
    code: "SUP-01",
    name: "\u975E\u5E38\u7528\u30D1\u30E9\u30B7\u30E5\u30FC\u30C8",
    desc: "\u5834\u5916\u843D\u4E0B\u6642\u306B\u81EA\u52D5\u5C55\u958B\u3057\u3001\u843D\u4E0B\u901F\u5EA6\u3092\u6291\u3048\u3066\u4E0A\u6607\u5FA9\u5E30\u3092\u88DC\u52A9\u3059\u308B\u3002",
    detail: "\u9AD8\u5EA6Y=-2.5\u4EE5\u4E0B\u3067\u81EA\u52D5\u8D77\u52D5 / \u4E0A\u6607\u30EA\u30D5\u30C8\u4ED8\u4E0E / \u30AF\u30FC\u30EB\u30BF\u30A4\u30E025\u79D2\u3002"
  },
  {
    id: "SUP_SAFETY",
    code: "SUP-02",
    name: "\u5B89\u5168\u88C5\u7F6E",
    desc: "HP\u304C0\u306B\u306A\u308B\u81F4\u6B7B\u30C0\u30E1\u30FC\u30B8\u30921\u5EA6\u3060\u3051HP1\u3067\u8010\u3048\u629C\u304F\u3002",
    detail: "\u767A\u52D5\u66420.8\u79D2\u7121\u6575\u3092\u4ED8\u4E0E / \u5834\u5916\u843D\u4E0B\u306B\u306F\u7121\u52B9 / \u30AF\u30FC\u30EB\u30BF\u30A4\u30E030\u79D2\u3002"
  },
  {
    id: "SUP_BATTERY",
    code: "SUP-03",
    name: "\u4E88\u5099\u30D0\u30C3\u30C6\u30EA\u30FC",
    desc: "Q\u30FBE\u7570\u5E38\u80FD\u529B\u306E\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u3092\u5E38\u664212%\u77ED\u7E2E\u3059\u308B\u3002",
    detail: "\u5168\u7570\u5E38\u7269\u54C1\u306E\u80FD\u529B\u56DE\u8EE2\u7387\u3092\u5411\u4E0A\u3002"
  },
  {
    id: "SUP_DETECTOR",
    code: "SUP-04",
    name: "\u7570\u5E38\u63A2\u77E5\u6A5F",
    desc: "\u8CDE\u91D1\u9996\u30FB\u30DF\u30CB\u30A4\u30D9\u30F3\u30C8\u76EE\u6A19\u30FB\u96A0\u3057\u7A7A\u9593\u306E\u65B9\u89D2\u3068\u8DDD\u96E2\u3092HUD\u306B\u8868\u793A\u3059\u308B\u3002",
    detail: "\u7D22\u6575\u304A\u3088\u3073\u30A4\u30D9\u30F3\u30C8\u56DE\u53CE\u306B\u7279\u5316\u3057\u305F\u89E3\u6790\u88C5\u7F6E\u3002"
  },
  {
    id: "SUP_BOOTS",
    code: "SUP-05",
    name: "\u885D\u6483\u5438\u53CE\u9774",
    desc: "\u53D7\u3051\u308B\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u309212%\u8EFD\u6E1B\u3057\u3001\u53D7\u3051\u8EAB\u306E\u53D7\u4ED8\u6642\u9593\u30920.30\u79D2\u3078\u5EF6\u9577\u3059\u308B\u3002",
    detail: "\u5834\u5916\u8010\u6027\u3068\u53D7\u3051\u8EAB\u5B89\u5B9A\u6027\u3092\u9AD8\u3081\u308B\u6A19\u6E96\u9632\u8B77\u9774\u3002"
  },
  {
    id: "SUP_LENS",
    code: "SUP-06",
    name: "\u7814\u7A76\u7528\u30EC\u30F3\u30BA",
    desc: "\u6575\u306E\u7570\u5E38\u8010\u6027\u6BB5\u968E\u3092\u53EF\u8996\u5316\u3057\u3001\u7570\u5E38\u7269\u54C1\u30DE\u30B9\u30BF\u30EA\u30FC\u7D4C\u9A13\u5024\u3092+25%\u5897\u52A0\u3055\u305B\u308B\u3002",
    detail: "\u6226\u95D8\u30C7\u30FC\u30BF\u53CE\u96C6\u3068\u30DE\u30B9\u30BF\u30EA\u30FC\u80B2\u6210\u306B\u6700\u9069\u3002"
  }
];
var SUPPORT_MAP = Object.fromEntries(
  SUPPORT_ITEMS.map((s) => [s.id, s])
);
var MINI_EVENTS = [
  {
    id: "ANOMALY_DROP",
    code: "EVT-01",
    name: "\u7570\u5E38\u7269\u54C1\u843D\u4E0B",
    desc: "\u6226\u5834\u306B\u53CE\u5BB9\u30DD\u30C3\u30C9\u304C\u843D\u4E0B\u3002\u56DE\u53CE\u3057\u305F\u6226\u95D8\u54E1\u306BHP\u56DE\u5FA9\u3068\u4E00\u6642\u5F37\u5316\u3092\u4ED8\u4E0E\u3002",
    duration: 20
  },
  {
    id: "CRYSTAL_RACE",
    code: "EVT-02",
    name: "\u7570\u5E38\u7D50\u6676\u4E89\u596A",
    desc: "\u6226\u5834\u306B3\u3064\u306E\u7570\u5E38\u7D50\u6676\u304C\u51FA\u73FE\u3002\u78BA\u4FDD\u3059\u308B\u3068\u5927\u91CF\u306E\u30DE\u30B9\u30BF\u30EA\u30FCXP\u3068\u56DE\u5FA9\u3092\u7372\u5F97\u3002",
    duration: 24
  },
  {
    id: "EMERGENCY_BOSS",
    code: "EVT-03",
    name: "\u7DCA\u6025\u30DC\u30B9\u6226",
    desc: "\u66B4\u8D70\u53CE\u5BB9\u500B\u4F53\u300CALPHA-BREACH\u300D\u304C\u51FA\u73FE\u3002\u6483\u7834\u3067\u9AD8\u5831\u916C\u3092\u7372\u5F97\u3002",
    duration: 26
  },
  {
    id: "ANOMALY_SPACE",
    code: "EVT-04",
    name: "\u7570\u5E38\u7A7A\u9593\u767A\u898B",
    desc: "\u6226\u5834\u4E0A\u7A7A\u306B\u7570\u5E38\u89B3\u6E2C\u30CE\u30FC\u30C9\u304C\u51FA\u73FE\u3002\u63A5\u89E6\u3067\u7814\u7A76\u30DC\u30FC\u30CA\u30B9\u3092\u7372\u5F97\u3002",
    duration: 22
  },
  {
    id: "RESEARCH_TARGET",
    code: "EVT-05",
    name: "\u7814\u7A76\u5BFE\u8C61\u6307\u5B9A",
    desc: "\u7279\u5B9A\u306E\u6226\u95D8\u54E1\u304C\u7814\u7A76\u5BFE\u8C61\u306B\u6307\u5B9A\u3002\u6483\u7834\u3059\u308B\u3068\u7279\u5225\u7814\u7A76\u30C7\u30FC\u30BF\u3092\u7372\u5F97\u3002",
    duration: 22
  }
];
var BOUNTY_RANKS = [
  { minStreak: 50, rank: "\u7D42\u7109\u6307\u5B9A\u5BFE\u8C61", multiplier: 5, colorHex: "#ff0055", colorInt: 16711765 },
  { minStreak: 30, rank: "\u707D\u5BB3\u7D1A\u500B\u4F53", multiplier: 4, colorHex: "#ff3b30", colorInt: 16726832 },
  { minStreak: 20, rank: "\u53CE\u5BB9\u512A\u5148\u76EE\u6A19", multiplier: 3, colorHex: "#ff9500", colorInt: 16749824 },
  { minStreak: 10, rank: "\u7570\u5E38\u8FFD\u8DE1\u5BFE\u8C61", multiplier: 2, colorHex: "#ffd60a", colorInt: 16766474 },
  { minStreak: 5, rank: "\u5371\u967A\u88AB\u9A13\u4F53", multiplier: 1.5, colorHex: "#c084fc", colorInt: 12616956 }
];
function getBountyTier(streak) {
  for (const t of BOUNTY_RANKS) {
    if (streak >= t.minStreak) return t;
  }
  return null;
}

// public/anomaly/src/diceModels.ts
var THREE = __toESM(require("three"));
function makeDiceFaceTexture(pipNumber) {
  if (typeof document === "undefined") return new THREE.CanvasTexture({ width: 1, height: 1 });
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0d0e14";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#9b4dff";
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#e9d5ff";
  ctx.shadowBlur = 14;
  ctx.font = "700 72px ChakraPetch, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(pipNumber), 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
var cachedD6Materials = null;
function getD6Materials() {
  if (!cachedD6Materials) {
    cachedD6Materials = [1, 6, 2, 5, 3, 4].map((num) => {
      const tex = makeDiceFaceTexture(num);
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 16777215,
        emissiveIntensity: 0.75,
        roughness: 0.28,
        metalness: 0.35
      });
    });
  }
  return cachedD6Materials;
}
function buildDestinyDiceMesh(awakened, scale = 1) {
  const g = new THREE.Group();
  if (!awakened) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), getD6Materials());
    g.add(cube);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.025, 8, 24),
      new THREE.MeshBasicMaterial({ color: 11032055, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = Math.PI * 0.35;
    g.add(ring);
  } else {
    const polyMat = new THREE.MeshStandardMaterial({
      color: 1446436,
      emissive: 8266446,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.55,
      flatShading: true
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), polyMat);
    g.add(core);
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.332, 1),
      new THREE.MeshBasicMaterial({ color: 16707722, wireframe: true, transparent: true, opacity: 0.72 })
    );
    g.add(wire);
    const auraRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.024, 8, 28),
      new THREE.MeshBasicMaterial({ color: 12616956, transparent: true, opacity: 0.88 })
    );
    auraRingA.rotation.x = Math.PI * 0.3;
    g.add(auraRingA);
    const auraRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.78 })
    );
    auraRingB.rotation.y = Math.PI * 0.45;
    g.add(auraRingB);
  }
  g.scale.setScalar(scale);
  return g;
}
function getBathColorForTemp(temp) {
  if (temp <= 10) return 6346239;
  if (temp <= 20) return 3718648;
  if (temp <= 35) return 2282478;
  if (temp <= 42) return 3462041;
  if (temp <= 50) return 16498468;
  if (temp <= 70) return 16347926;
  if (temp <= 99) return 15680580;
  return 16711748;
}
function buildBathtubMesh(temp, awakened, isFusionUnlock = false) {
  const g = new THREE.Group();
  const scale = awakened ? 1.42 : 1;
  const tubMat = new THREE.MeshStandardMaterial({
    color: isFusionUnlock ? 2825533 : 15659767,
    emissive: isFusionUnlock ? 9647082 : 1712172,
    emissiveIntensity: isFusionUnlock ? 0.55 : 0.12,
    roughness: 0.25,
    metalness: 0.22
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.7), tubMat);
  floor.position.y = 0.1;
  g.add(floor);
  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.18), tubMat);
  wallFront.position.set(0, 0.55, 0.8);
  const wallBack = wallFront.clone();
  wallBack.position.z = -0.8;
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 1.7), tubMat);
  wallLeft.position.set(-1.24, 0.55, 0);
  const wallRight = wallLeft.clone();
  wallRight.position.x = 1.24;
  g.add(wallFront, wallBack, wallLeft, wallRight);
  const waterColor = isFusionUnlock ? 12616956 : getBathColorForTemp(temp);
  const waterMat = new THREE.MeshStandardMaterial({
    color: waterColor,
    emissive: waterColor,
    emissiveIntensity: temp >= 71 || isFusionUnlock ? 1.15 : 0.55,
    transparent: true,
    opacity: 0.85,
    roughness: 0.12
  });
  const water = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 1.45), waterMat);
  water.name = "BathWater";
  water.position.y = 0.78;
  g.add(water);
  const effectRadius = isFusionUnlock ? 2.4 : awakened ? 6.8 : 4.2;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(effectRadius - 0.18, effectRadius, 32),
    new THREE.MeshBasicMaterial({
      color: waterColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);
  if (!isFusionUnlock && temp <= 20) {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 13630206,
      emissive: 3718648,
      emissiveIntensity: 0.7,
      roughness: 0.1
    });
    for (let i = 0; i < 4; i++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceMat);
      crystal.position.set((i - 1.5) * 0.55, 0.95, i % 2 === 0 ? 0.3 : -0.3);
      g.add(crystal);
    }
  }
  g.scale.setScalar(scale);
  return g;
}
function buildWaterPuddleMesh(radius) {
  const mat = new THREE.MeshStandardMaterial({
    color: 3718648,
    emissive: 165063,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.2,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08, 24), mat);
  return mesh;
}

// public/anomaly/src/lobby.ts
var THREE3 = __toESM(require("three"));

// public/anomaly/src/voidWarden.ts
var THREE2 = __toESM(require("three"));
function buildRoaringKnifeMesh(isAwakened) {
  const g = new THREE2.Group();
  const s = isAwakened ? 1.55 : 1;
  const bladeMat = new THREE2.MeshStandardMaterial({
    color: 723984,
    emissive: 1711656,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.85
  });
  const crackMat = new THREE2.MeshBasicMaterial({ color: 16777215 });
  const hiltMat = new THREE2.MeshStandardMaterial({
    color: 1842982,
    roughness: 0.55,
    metalness: 0.5
  });
  const handle = new THREE2.Mesh(new THREE2.CylinderGeometry(0.045, 0.055, 0.34, 8), hiltMat);
  handle.position.y = -0.14;
  g.add(handle);
  const guard = new THREE2.Mesh(new THREE2.BoxGeometry(0.24, 0.05, 0.08), hiltMat);
  guard.position.y = 0.04;
  g.add(guard);
  const blade = new THREE2.Mesh(new THREE2.ConeGeometry(0.11, 0.95, 4), bladeMat);
  blade.scale.set(0.42, 1, 1.15);
  blade.position.y = 0.54;
  g.add(blade);
  const mainCrack = new THREE2.Mesh(new THREE2.BoxGeometry(0.025, 0.72, 0.06), crackMat);
  mainCrack.position.set(0, 0.48, 0.02);
  mainCrack.rotation.z = 0.06;
  g.add(mainCrack);
  const branchA = new THREE2.Mesh(new THREE2.BoxGeometry(0.09, 0.02, 0.065), crackMat);
  branchA.position.set(0.03, 0.36, 0.02);
  branchA.rotation.z = 0.45;
  g.add(branchA);
  const branchB = new THREE2.Mesh(new THREE2.BoxGeometry(0.1, 0.02, 0.065), crackMat);
  branchB.position.set(-0.03, 0.62, 0.02);
  branchB.rotation.z = -0.5;
  g.add(branchB);
  if (isAwakened) {
    const branchC = new THREE2.Mesh(new THREE2.BoxGeometry(0.12, 0.024, 0.075), crackMat);
    branchC.position.set(0.02, 0.76, 0.02);
    branchC.rotation.z = 0.35;
    g.add(branchC);
    const edgeGlow = new THREE2.Mesh(new THREE2.BoxGeometry(0.018, 0.86, 0.02), crackMat);
    edgeGlow.position.set(0, 0.52, 0.085);
    g.add(edgeGlow);
  }
  g.scale.setScalar(s);
  return g;
}
var VoidWardenBoss = class {
  root = new THREE2.Group();
  name = "\u865A\u7121\u306E\u5B88\u8B77\u8005 // THE VOID WARDEN";
  active = false;
  hp = 600;
  maxHp = 600;
  phase = 1;
  x = 0;
  y = 3.2;
  z = -8.5;
  hitRadius = 3.2;
  scene;
  cb;
  coreMesh;
  ringA;
  ringB;
  leftArm;
  rightArm;
  telegraphs = [];
  elapsed = 0;
  attackTimer = 2.2;
  attackIndex = 0;
  armSlamAnim = 0;
  armSweepAnim = 0;
  hitFlashTimer = 0;
  constructor(scene, cb) {
    this.scene = scene;
    this.cb = cb;
    this.buildModel();
    this.root.visible = false;
    this.scene.add(this.root);
  }
  buildModel() {
    const obsidianMat = new THREE2.MeshStandardMaterial({
      color: 789266,
      emissive: 2099766,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.78
    });
    const crackMat = new THREE2.MeshBasicMaterial({ color: 11757311 });
    const coreMat = new THREE2.MeshStandardMaterial({
      color: 16777215,
      emissive: 11032055,
      emissiveIntensity: 2.2,
      roughness: 0.1
    });
    const torso = new THREE2.Mesh(new THREE2.OctahedronGeometry(2.3, 0), obsidianMat);
    torso.scale.set(1.15, 1.45, 0.85);
    torso.position.y = 2.6;
    torso.castShadow = true;
    this.root.add(torso);
    for (let i = 0; i < 4; i++) {
      const crack = new THREE2.Mesh(new THREE2.BoxGeometry(0.12, 2.8, 1.95), crackMat);
      crack.position.set((i - 1.5) * 0.7, 2.6, 0);
      crack.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.25;
      this.root.add(crack);
    }
    const head = new THREE2.Mesh(new THREE2.OctahedronGeometry(1.15, 0), obsidianMat);
    head.scale.set(0.95, 1.35, 0.95);
    head.position.set(0, 5.5, 0.15);
    this.root.add(head);
    const eyeBand = new THREE2.Mesh(new THREE2.BoxGeometry(1.1, 0.22, 0.9), new THREE2.MeshBasicMaterial({ color: 15324671 }));
    eyeBand.position.set(0, 5.5, 0.55);
    this.root.add(eyeBand);
    this.coreMesh = new THREE2.Mesh(new THREE2.IcosahedronGeometry(1.05, 1), coreMat);
    this.coreMesh.position.set(0, 2.7, 1.1);
    this.root.add(this.coreMesh);
    const ringMat = new THREE2.MeshBasicMaterial({ color: 14202110 });
    this.ringA = new THREE2.Mesh(new THREE2.TorusGeometry(2.9, 0.09, 8, 36), ringMat);
    this.ringA.position.set(0, 2.7, 0.2);
    this.ringA.rotation.x = 0.6;
    this.root.add(this.ringA);
    this.ringB = new THREE2.Mesh(new THREE2.TorusGeometry(3.4, 0.08, 8, 36), new THREE2.MeshBasicMaterial({ color: 9647082 }));
    this.ringB.position.set(0, 2.7, 0.2);
    this.ringB.rotation.y = 0.8;
    this.root.add(this.ringB);
    const makeArm = (side) => {
      const arm = new THREE2.Group();
      arm.position.set(side * 4.5, 2.4, 0.8);
      const upper = new THREE2.Mesh(new THREE2.BoxGeometry(1.3, 2.6, 1.3), obsidianMat);
      upper.rotation.z = side * 0.22;
      arm.add(upper);
      const forearm = new THREE2.Mesh(new THREE2.OctahedronGeometry(1.25, 0), obsidianMat);
      forearm.scale.set(1.1, 1.5, 1.1);
      forearm.position.set(side * 0.45, -2.1, 0.7);
      arm.add(forearm);
      const vein = new THREE2.Mesh(new THREE2.BoxGeometry(0.18, 2.4, 1.38), crackMat);
      vein.position.set(side * 0.2, -0.5, 0.25);
      arm.add(vein);
      return arm;
    };
    this.leftArm = makeArm(-1);
    this.rightArm = makeArm(1);
    this.root.add(this.leftArm);
    this.root.add(this.rightArm);
  }
  spawn() {
    this.clearTelegraphs();
    this.active = true;
    this.hp = this.maxHp;
    this.phase = 1;
    this.x = 0;
    this.y = 1.2;
    this.z = -9.5;
    this.elapsed = 0;
    this.attackTimer = 2;
    this.attackIndex = 0;
    this.armSlamAnim = 0;
    this.armSweepAnim = 0;
    this.hitFlashTimer = 0;
    this.root.position.set(this.x, this.y, this.z);
    this.root.visible = true;
  }
  despawn() {
    this.active = false;
    this.root.visible = false;
    this.clearTelegraphs();
  }
  clearTelegraphs() {
    for (const tg of this.telegraphs) {
      this.scene.remove(tg.mesh);
    }
    this.telegraphs = [];
  }
  applyDamage(amount) {
    if (!this.active) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashTimer = 0.14;
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5 && this.hp > 0) {
      this.phase = 2;
      this.cb.onShake(0.9);
      this.cb.onShockwaveVfx(this.x, this.y + 2, this.z, 11032055, 14);
      this.cb.onToast("\u865A\u7121\u306E\u5B88\u8B77\u8005 // PHASE 2\uFF1A\u865A\u7121\u81E8\u754C\u89E3\u653E\uFF01");
      this.cb.onVanishPlatforms();
    }
    if (this.hp <= 0) {
      this.active = false;
      this.root.visible = false;
      this.clearTelegraphs();
      this.cb.onShake(1.2);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 16777215, 18);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 11032055, 14);
      this.cb.onBossDefeated();
      return true;
    }
    return false;
  }
  spawnCircleTelegraph(x, z, radius, delay, damage) {
    const mat = new THREE2.MeshBasicMaterial({
      color: 16719405,
      transparent: true,
      opacity: 0.42,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE2.Mesh(new THREE2.CircleGeometry(radius, 32), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.08, z);
    const ring = new THREE2.Mesh(
      new THREE2.RingGeometry(radius - 0.18, radius, 32),
      new THREE2.MeshBasicMaterial({ color: 16734822, side: THREE2.DoubleSide })
    );
    mesh.add(ring);
    this.scene.add(mesh);
    this.telegraphs.push({
      kind: "circle",
      x,
      z,
      yaw: 0,
      radius,
      width: 0,
      length: 0,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 18,
      mesh
    });
  }
  spawnLaneTelegraph(x, z, yaw, width, length, delay, damage) {
    const mat = new THREE2.MeshBasicMaterial({
      color: 16719405,
      transparent: true,
      opacity: 0.42,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE2.Mesh(new THREE2.PlaneGeometry(width, length), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -yaw;
    mesh.position.set(x, 0.08, z);
    this.scene.add(mesh);
    this.telegraphs.push({
      kind: "lane",
      x,
      z,
      yaw,
      radius: 0,
      width,
      length,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 22,
      mesh
    });
  }
  update(dt, playerX, playerY, playerZ, playerAlive) {
    if (!this.active) return;
    this.elapsed += dt;
    const targetYaw = Math.atan2(playerX - this.x, playerZ - this.z);
    this.root.rotation.y += (targetYaw - this.root.rotation.y) * Math.min(1, dt * 3.5);
    this.y = 1.2 + Math.sin(this.elapsed * 2) * 0.45;
    this.root.position.set(this.x, this.y, this.z);
    this.ringA.rotation.z += dt * (this.phase === 2 ? 2.4 : 1.3);
    this.ringB.rotation.x -= dt * (this.phase === 2 ? 2.1 : 1.1);
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      this.coreMesh.material.emissiveIntensity = 4.2;
    } else {
      this.coreMesh.material.emissiveIntensity = this.phase === 2 ? 3 : 2;
    }
    if (this.armSlamAnim > 0) {
      this.armSlamAnim = Math.max(0, this.armSlamAnim - dt);
      const lift = Math.sin(this.armSlamAnim / 0.6 * Math.PI);
      this.leftArm.position.y = 2.4 + lift * 2.6;
      this.rightArm.position.y = 2.4 + lift * 2.6;
    } else if (this.armSweepAnim > 0) {
      this.armSweepAnim = Math.max(0, this.armSweepAnim - dt);
      const sw = Math.sin(this.armSweepAnim / 0.7 * Math.PI * 2) * 2.8;
      this.leftArm.position.z = 0.8 + sw;
      this.rightArm.position.z = 0.8 - sw;
    } else {
      this.leftArm.position.y = 2.4 + Math.sin(this.elapsed * 2.6) * 0.35;
      this.rightArm.position.y = 2.4 + Math.cos(this.elapsed * 2.6) * 0.35;
      this.leftArm.position.z = 0.8;
      this.rightArm.position.z = 0.8;
    }
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      const progress = 1 - Math.max(0, tg.timer / tg.maxTimer);
      tg.mesh.material.opacity = 0.28 + progress * 0.48;
      if (tg.timer <= 0) {
        this.scene.remove(tg.mesh);
        this.telegraphs.splice(i, 1);
        this.cb.onShake(0.55);
        this.cb.onShockwaveVfx(tg.x, 0.4, tg.z, 16720435, tg.kind === "circle" ? tg.radius : tg.width * 1.1);
        if (playerAlive && playerY < 3.4) {
          let hit = false;
          if (tg.kind === "circle") {
            hit = Math.hypot(playerX - tg.x, playerZ - tg.z) <= tg.radius + 0.5;
          } else {
            const dx = playerX - tg.x;
            const dz = playerZ - tg.z;
            const cos = Math.cos(tg.yaw);
            const sin = Math.sin(tg.yaw);
            const localX = dx * cos - dz * sin;
            const localZ = dx * sin + dz * cos;
            hit = Math.abs(localX) <= tg.width * 0.5 + 0.45 && Math.abs(localZ) <= tg.length * 0.5 + 0.45;
          }
          if (hit) {
            const dx = playerX - this.x;
            const dz = playerZ - this.z;
            const d = Math.hypot(dx, dz) || 1;
            this.cb.onHitPlayer(tg.damage, tg.knockback, dx / d, 0.55, dz / d);
          }
        }
      }
    }
    this.attackTimer -= dt;
    if (this.attackTimer <= 0 && playerAlive) {
      this.attackTimer = this.phase === 2 ? 2.6 : 3.5;
      const pattern = this.attackIndex % (this.phase === 2 ? 4 : 3);
      this.attackIndex++;
      if (pattern === 0) {
        this.armSweepAnim = 0.7;
        const ang = Math.atan2(playerX - this.x, playerZ - this.z);
        const midX = this.x + Math.sin(ang) * 11;
        const midZ = this.z + Math.cos(ang) * 11;
        this.spawnLaneTelegraph(midX, midZ, ang, 5.5, 22, this.phase === 2 ? 0.9 : 1.15, 22);
      } else if (pattern === 1) {
        this.armSlamAnim = 0.6;
        this.spawnCircleTelegraph(playerX, playerZ, 4.4, this.phase === 2 ? 0.85 : 1.05, 24);
        const count = this.phase === 2 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnCircleTelegraph(
            Math.max(-14, Math.min(14, playerX + Math.cos(ang) * 7.5)),
            Math.max(-14, Math.min(14, playerZ + Math.sin(ang) * 7.5)),
            4.2,
            1.15,
            22
          );
        }
      } else if (pattern === 2) {
        const baseAng = Math.atan2(playerX - this.x, playerZ - this.z);
        const num = this.phase === 2 ? 7 : 5;
        const half = (num - 1) / 2;
        for (let k = 0; k < num; k++) {
          const a = baseAng + (k - half) * 0.16;
          this.cb.onFireVolley(this.x, this.y + 2.4, this.z, Math.sin(a), -0.04, Math.cos(a));
        }
      } else {
        this.cb.onVanishPlatforms();
        this.cb.onToast("\u865A\u7121\u306E\u5B88\u8B77\u8005\uFF1A\u5916\u5468\u8DB3\u5834\u304C\u865A\u7121\u3078\u6D88\u5931\uFF01");
      }
    }
  }
};

// public/anomaly/src/lobby.ts
var LOBBY_HALL_RADIUS = 26.2;
var LOBBY_CENTER_POS = { x: 0, z: 1.5, radius: 3.15 };

// public/anomaly/src/combat.ts
var BOT_NAMES = [
  "CPU-\u88AB\u9A13\u4F5302",
  "CPU-\u7814\u7A76\u54E1K",
  "CPU-\u88AB\u9A13\u4F5304",
  "CPU-\u89B3\u6E2C\u54E1R",
  "CPU-\u88AB\u9A13\u4F5307",
  "CPU-\u8B66\u5099\u54E1M",
  "CPU-\u88AB\u9A13\u4F5309",
  "CPU-\u53CE\u5BB9\u54E1S",
  "CPU-\u88AB\u9A13\u4F5311",
  "CPU-\u89E3\u6790\u54E1T",
  "CPU-\u88AB\u9A13\u4F5313",
  "CPU-\u4FDD\u5B89\u54E1V",
  "CPU-\u88AB\u9A13\u4F5315",
  "CPU-\u4E3B\u4EFBZ",
  "CPU-\u88AB\u9A13\u4F5316"
];
var BattleSimulation = class {
  scene;
  vfx;
  audio;
  events;
  researcherTemplate = null;
  map = null;
  dynamicGroup = new THREE4.Group();
  fighters = [];
  voidWarden;
  projectiles = [];
  slashEffects = [];
  portals = [];
  zones = [];
  waterPuddles = [];
  bathtubs = [];
  telegraphs = [];
  tethers = [];
  chalkPlatforms = [];
  starBatchHits = /* @__PURE__ */ new Map();
  nextStarBatchId = 1;
  bossFightDeaths = 0;
  pendingBathChoice = null;
  relicMesh = null;
  relicActive = false;
  corruptionRiftMesh = null;
  corruptionRiftPos = null;
  mode = "FREE_BATTLE";
  simTime = 0;
  activeDisaster = null;
  disasterTimer = 0;
  nextDisasterCountdown = 26;
  absoluteZeroPulseTimer = 0;
  activeMiniEvent = null;
  miniEventTimer = 0;
  nextMiniEventCountdown = 18;
  miniEventObjects = [];
  globalGravity = new THREE4.Vector3(0, -24, 0);
  gravityShiftTimer = 14;
  gravityPhase = 0;
  playerButtonKillTimes = [];
  constructor(scene, vfx, audio, events) {
    this.scene = scene;
    this.vfx = vfx;
    this.audio = audio;
    this.events = events;
    this.scene.add(this.dynamicGroup);
    this.voidWarden = new VoidWardenBoss(this.scene, {
      onHitPlayer: (dmg, kb, dx, dy, dz) => {
        const p = this.getPlayer();
        if (p && p.alive) {
          this.applyHit(null, p, dmg, kb, dx, dy, dz, "A-X06", false);
        }
      },
      onFireVolley: (ox, oy, oz, dx, dy, dz) => {
        this.spawnBossProjectile(ox, oy, oz, dx, dy, dz, 19, 14, 15);
      },
      onVanishPlatforms: () => {
        if (!this.map) return;
        const wings = this.map.platforms.filter((pl) => pl.erasable);
        for (let i = 0; i < Math.min(2, wings.length); i++) {
          const pick = wings[Math.floor(Math.random() * wings.length)];
          pick.corruptedTimer = 5;
        }
      },
      onBossDefeated: () => {
        const p = this.getPlayer();
        const withKnife = p?.anomalyId === "A-X06";
        const deathless = this.bossFightDeaths === 0;
        this.events.onVoidWardenDefeated(withKnife, deathless);
      },
      onToast: (msg) => this.events.onToast(msg),
      onShockwaveVfx: (x, y, z, col, rad) => {
        this.vfx.spawnRing(x, y, z, col, 0.5, rad, 0.45);
        this.vfx.spawnBurst(x, y, z, col, 16, 10, 1.1, 0.4);
      },
      onShake: (intensity) => this.vfx.addShake(intensity)
    });
    const pGeo = new THREE4.OctahedronGeometry(0.42, 1);
    for (let i = 0; i < 96; i++) {
      const pMat = new THREE4.MeshStandardMaterial({
        color: 16777215,
        emissive: 15082543,
        emissiveIntensity: 1.4,
        roughness: 0.2
      });
      const mesh = new THREE4.Mesh(pGeo, pMat);
      mesh.visible = false;
      this.dynamicGroup.add(mesh);
      const diceModelNormal = buildDestinyDiceMesh(false, 0.95);
      diceModelNormal.visible = false;
      this.dynamicGroup.add(diceModelNormal);
      const diceModelAwk = buildDestinyDiceMesh(true, 1.05);
      diceModelAwk.visible = false;
      this.dynamicGroup.add(diceModelAwk);
      this.projectiles.push({
        active: false,
        ownerId: "",
        anomalyId: "A-001",
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        damage: 10,
        knockback: 12,
        life: 0,
        traveled: 0,
        maxDist: 999,
        batchId: 0,
        wasInteracted: false,
        reflectCount: 0,
        portalCooldown: 0,
        diceSlowPct: 0,
        fusionChecked: false,
        bathTemp: 30,
        gravityBoosted: false,
        kind: "wave",
        mesh,
        diceModelNormal,
        diceModelAwk
      });
    }
  }
  setResearcherTemplate(obj) {
    this.researcherTemplate = obj;
  }
  clearArena() {
    this.onlineTargets.clear();
    for (const m of this.onlineProps.values()) {
      this.dynamicGroup.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
    this.onlineProps.clear();
    for (const f of this.fighters) {
      this.dynamicGroup.remove(f.root);
    }
    this.fighters = [];
    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
      p.diceModelNormal.visible = false;
      p.diceModelAwk.visible = false;
    }
    for (const sl of this.slashEffects) {
      this.dynamicGroup.remove(sl.mesh);
    }
    this.slashEffects = [];
    this.starBatchHits.clear();
    this.voidWarden.despawn();
    if (this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    }
    for (const pr of this.portals) {
      this.dynamicGroup.remove(pr.meshA);
      this.dynamicGroup.remove(pr.meshB);
    }
    this.portals = [];
    for (const z of this.zones) {
      this.dynamicGroup.remove(z.mesh);
    }
    this.zones = [];
    for (const wp of this.waterPuddles) {
      this.dynamicGroup.remove(wp.mesh);
    }
    this.waterPuddles = [];
    for (const bt of this.bathtubs) {
      this.dynamicGroup.remove(bt.mesh);
    }
    this.bathtubs = [];
    this.pendingBathChoice = null;
    for (const tf of this.telegraphs) {
      this.dynamicGroup.remove(tf.mesh);
    }
    this.telegraphs = [];
    for (const me of this.miniEventObjects) {
      this.dynamicGroup.remove(me.mesh);
    }
    this.miniEventObjects = [];
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;
    for (const t of this.tethers) {
      this.dynamicGroup.remove(t.line);
    }
    this.tethers = [];
    for (const cp of this.chalkPlatforms) {
      if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
    }
    this.chalkPlatforms = [];
    if (this.relicMesh) {
      this.dynamicGroup.remove(this.relicMesh);
      this.relicMesh = null;
      this.relicActive = false;
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.globalGravity.set(0, -24, 0);
    this.gravityPhase = 0;
    this.gravityShiftTimer = 14;
  }
  startMatch(map, mode, playerAnomalyId, playerAwakened, maxPlayers, cpuFill, playerSupport = "NONE") {
    this.clearArena();
    this.map = map;
    this.mode = mode;
    this.simTime = 0;
    this.bossFightDeaths = 0;
    this.nextDisasterCountdown = mode === "FREE_BATTLE" ? 22 : 99999;
    this.nextMiniEventCountdown = mode === "FREE_BATTLE" ? 16 : 99999;
    this.playerButtonKillTimes = [];
    this.spawnFighter("player", "YOU // \u7814\u7A76\u54E101", true, playerAnomalyId, 0, {
      isAwakened: playerAwakened,
      support: playerSupport
    });
    if (mode === "BOSS_RIFT") {
      this.voidWarden.spawn();
      return;
    }
    const botCount = mode === "LOBBY" ? 0 : mode === "TRAINING" ? cpuFill ? 3 : 1 : cpuFill ? Math.max(0, Math.min(15, maxPlayers - 1)) : 0;
    const standardPool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
    for (let i = 0; i < botCount; i++) {
      let aid = standardPool[(i * 3 + 1) % standardPool.length];
      if (i === 0) aid = "A-002";
      if (i === 1) aid = "A-012";
      if (i === 2) aid = "A-010";
      if (i === 3) aid = "A-021";
      this.spawnFighter(`bot_${i}`, BOT_NAMES[i % BOT_NAMES.length], false, aid, i + 1);
    }
  }
  buildFighterMesh(anomalyId, isPlayer, isBoss, isAwakened) {
    const root = new THREE4.Group();
    const def = ANOMALY_MAP[anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[anomalyId];
    let head;
    let leftArm;
    let rightArm;
    let leftLeg;
    let rightLeg;
    if (this.researcherTemplate) {
      const model = this.researcherTemplate.clone(true);
      if (isBoss) model.scale.setScalar(1.45);
      model.traverse((obj) => {
        if (obj.isMesh) {
          const m = obj;
          m.castShadow = true;
          m.receiveShadow = true;
          if (m.name === "Visor" || m.name === "ChestCore") {
            const mat = m.material.clone();
            const c = isBoss ? 16711731 : isPlayer ? isAwakened && awk ? awk.auraColor : 15082543 : def.color;
            mat.color.setHex(c);
            mat.emissive.setHex(c);
            mat.emissiveIntensity = isAwakened ? 2.8 : isPlayer ? 2.2 : 1.5;
            m.material = mat;
          } else if (m.name === "Torso" && !isPlayer) {
            const mat = m.material.clone();
            mat.color.setHex(isBoss ? 1772304 : 7305093);
            m.material = mat;
          }
        }
        if (obj.name === "Head") head = obj;
        if (obj.name === "LeftArm") leftArm = obj;
        if (obj.name === "RightArm") rightArm = obj;
        if (obj.name === "LeftLeg") leftLeg = obj;
        if (obj.name === "RightLeg") rightLeg = obj;
      });
      root.add(model);
    } else {
      const fallback = new THREE4.Mesh(
        new THREE4.CapsuleGeometry(0.35, 1, 4, 8),
        new THREE4.MeshStandardMaterial({ color: isPlayer ? 15082543 : 8028816 })
      );
      fallback.position.y = 0.9;
      root.add(fallback);
    }
    const propMesh = new THREE4.Mesh(
      new THREE4.BoxGeometry(0.28, 0.28, 0.28),
      new THREE4.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.7,
        roughness: 0.25
      })
    );
    const knifeNormalMesh = buildRoaringKnifeMesh(false);
    const knifeAwkMesh = buildRoaringKnifeMesh(true);
    knifeNormalMesh.rotation.x = Math.PI * 0.42;
    knifeAwkMesh.rotation.x = Math.PI * 0.42;
    const diceNormalMesh = buildDestinyDiceMesh(false, 0.72);
    const diceAwkMesh = buildDestinyDiceMesh(true, 0.78);
    const diceSpinMesh = new THREE4.Group();
    const spinD6 = buildDestinyDiceMesh(false, 1.3);
    spinD6.name = "SpinD6";
    const spinD100 = buildDestinyDiceMesh(true, 1.35);
    spinD100.name = "SpinD100";
    diceSpinMesh.add(spinD6, spinD100);
    diceSpinMesh.position.set(0, 2.45, 0);
    diceSpinMesh.visible = false;
    root.add(diceSpinMesh);
    if (rightArm) {
      propMesh.position.set(0, -0.52, 0.14);
      rightArm.add(propMesh);
      knifeNormalMesh.position.set(0, -0.52, 0.18);
      knifeAwkMesh.position.set(0, -0.52, 0.2);
      rightArm.add(knifeNormalMesh);
      rightArm.add(knifeAwkMesh);
      diceNormalMesh.position.set(0, -0.54, 0.18);
      diceAwkMesh.position.set(0, -0.54, 0.18);
      rightArm.add(diceNormalMesh);
      rightArm.add(diceAwkMesh);
    } else {
      propMesh.position.set(0.42, 1, 0.35);
      root.add(propMesh);
      knifeNormalMesh.position.set(0.42, 1, 0.42);
      knifeAwkMesh.position.set(0.42, 1, 0.45);
      root.add(knifeNormalMesh);
      root.add(knifeAwkMesh);
      diceNormalMesh.position.set(0.42, 1, 0.42);
      diceAwkMesh.position.set(0.42, 1, 0.42);
      root.add(diceNormalMesh);
      root.add(diceAwkMesh);
    }
    const isKnife = anomalyId === "A-X06";
    const isDice = anomalyId === "A-021";
    propMesh.visible = !isKnife && !isDice;
    knifeNormalMesh.visible = isKnife && !isAwakened;
    knifeAwkMesh.visible = isKnife && isAwakened;
    diceNormalMesh.visible = isDice && !isAwakened;
    diceAwkMesh.visible = isDice && isAwakened;
    const shieldMesh = new THREE4.Mesh(
      new THREE4.CylinderGeometry(1.15, 1.15, 1.9, 16, 1, true),
      new THREE4.MeshBasicMaterial({
        color: 9232639,
        transparent: true,
        opacity: 0.38,
        side: THREE4.DoubleSide,
        depthWrite: false
      })
    );
    shieldMesh.position.y = 1.05;
    shieldMesh.visible = false;
    root.add(shieldMesh);
    const umbrellaMesh = new THREE4.Mesh(
      new THREE4.ConeGeometry(1.25, 0.45, 12, 1, true),
      new THREE4.MeshBasicMaterial({
        color: 11196671,
        transparent: true,
        opacity: 0.42,
        side: THREE4.DoubleSide,
        depthWrite: false
      })
    );
    umbrellaMesh.position.y = 2.25;
    umbrellaMesh.visible = false;
    root.add(umbrellaMesh);
    const awakenedHalo = new THREE4.Group();
    const auraCol = awk?.auraColor ?? 16722488;
    const haloMat = new THREE4.MeshBasicMaterial({ color: auraCol, transparent: true, opacity: 0.88 });
    const ring = new THREE4.Mesh(new THREE4.TorusGeometry(0.95, 0.06, 8, 28), haloMat);
    ring.position.set(0, 1.35, -0.35);
    awakenedHalo.add(ring);
    const groundRing = new THREE4.Mesh(new THREE4.RingGeometry(0.7, 0.92, 24), new THREE4.MeshBasicMaterial({
      color: auraCol,
      side: THREE4.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    }));
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.06;
    awakenedHalo.add(groundRing);
    const shardGeo = new THREE4.OctahedronGeometry(0.16, 0);
    for (let k = 0; k < 3; k++) {
      const shard = new THREE4.Mesh(shardGeo, haloMat);
      const a = k / 3 * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.95, 1.35, Math.sin(a) * 0.95);
      awakenedHalo.add(shard);
    }
    awakenedHalo.visible = isAwakened;
    root.add(awakenedHalo);
    return {
      root,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      propMesh,
      knifeNormalMesh,
      knifeAwkMesh,
      diceNormalMesh,
      diceAwkMesh,
      diceSpinMesh,
      shieldMesh,
      umbrellaMesh,
      awakenedHalo
    };
  }
  updateAwakenedVisuals(f) {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[f.anomalyId];
    const col = f.isAwakened && awk ? awk.auraColor : def.color;
    const mat = f.propMesh.material;
    mat.color.setHex(col);
    mat.emissive.setHex(col);
    mat.emissiveIntensity = f.isAwakened ? 1.8 : 0.7;
    f.propMesh.scale.setScalar(f.isAwakened ? 1.38 : 1);
    const isKnife = f.anomalyId === "A-X06";
    const isDice = f.anomalyId === "A-021";
    f.propMesh.visible = !isKnife && !isDice;
    f.knifeNormalMesh.visible = isKnife && !f.isAwakened;
    f.knifeAwkMesh.visible = isKnife && f.isAwakened;
    f.diceNormalMesh.visible = isDice && !f.isAwakened;
    f.diceAwkMesh.visible = isDice && f.isAwakened;
    f.awakenedHalo.visible = f.isAwakened;
    f.awakenedHalo.traverse((obj) => {
      const m = obj;
      if (m.isMesh && m.material && "color" in m.material) {
        m.material.color.setHex(col);
      }
    });
  }
  spawnFighter(id, name, isPlayer, anomalyId, spawnIdx, opts) {
    const sp = opts?.pos ? opts.pos.clone() : this.map ? this.map.spawns[spawnIdx % this.map.spawns.length].clone() : new THREE4.Vector3(0, 2, 0);
    const isAwk = opts?.isAwakened ?? false;
    const rig = this.buildFighterMesh(anomalyId, isPlayer, opts?.isBoss ?? false, isAwk);
    rig.root.position.copy(sp);
    this.dynamicGroup.add(rig.root);
    const fighter = {
      id,
      name,
      isPlayer,
      isClone: opts?.isClone ?? false,
      isBoss: opts?.isBoss ?? false,
      ownerId: opts?.ownerId,
      cloneLife: opts?.isClone ? 12 : 0,
      anomalyId,
      originalAnomalyId: anomalyId,
      copiedAnomalyId: null,
      isAwakened: isAwk,
      equippedSupport: opts?.support ?? "NONE",
      supportParachuteCd: 0,
      supportSafetyCd: 0,
      x: sp.x,
      y: sp.y,
      z: sp.z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: isPlayer ? Math.PI : Math.random() * Math.PI * 2,
      grounded: false,
      hp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      maxHp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      damageTaken: 0,
      kills: 0,
      deaths: 0,
      streakKills: 0,
      bountyStreak: 0,
      lowHpKills: 0,
      alive: true,
      respawnTimer: 0,
      lastHitBy: null,
      lastHitTime: -99,
      lastHitAnomaly: null,
      lastHitByButton: false,
      lastHitTag: "normal",
      recentVictimKills: /* @__PURE__ */ new Map(),
      attackCd: 0,
      abilityCd: 0,
      qCd: 0,
      dashCd: 0,
      dashTimer: 0,
      airDashUsed: false,
      ledgeGrabTimer: 0,
      ledgeGrabPos: null,
      consecutiveLedgeGrabs: 0,
      ledgeCooldown: 0,
      knockbackTimer: 0,
      ukemiWindow: 0,
      attackAnim: 0,
      walkPhase: 0,
      invulnTimer: 1,
      starShotTimer: 0,
      diceSpinAnim: 0,
      lastDiceRoll: null,
      lastDiceRollLabel: "",
      lastDiceRollTime: -99,
      lastDiceWasAwakened: false,
      diceConsecSix: 0,
      diceOneHurtTime: -99,
      diceBetQUses: 0,
      diceBetKills: 0,
      slowStrength: 0,
      slowTimer: 0,
      slowSourceId: null,
      slowFromDice30: false,
      atkBuffMult: 1,
      atkBuffTimer: 0,
      spdBuffMult: 1,
      spdBuffTimer: 0,
      atkSpdBuffMult: 1,
      atkSpdBuffTimer: 0,
      dmgReduceMult: 1,
      dmgReduceTimer: 0,
      sealTimer: 0,
      infectedTimer: 0,
      isResearchTarget: false,
      resistances: {
        slow: { stacks: 0, resetTimer: 0 },
        freeze: { stacks: 0, resetTimer: 0 },
        invert: { stacks: 0, resetTimer: 0 },
        warp: { stacks: 0, resetTimer: 0 },
        seal: { stacks: 0, resetTimer: 0 }
      },
      reflectTimer: 0,
      reflectMulti: false,
      zeroGTimer: 0,
      phaseOutTimer: 0,
      phaseSafeTimer: 0,
      umbrellaTimer: 0,
      invertControlTimer: 0,
      dollFreezeRatio: 0,
      dollFlashTimer: 0,
      magnetRepelNext: false,
      superKnockbackReady: false,
      bookmarkPos: null,
      bookmarkTimer: 0,
      pullSources: /* @__PURE__ */ new Map(),
      history: [],
      aiDecisionTimer: 0.4 + Math.random() * 0.6,
      aiTargetId: null,
      aiStrafeDir: Math.random() < 0.5 ? 1 : -1,
      ...rig
    };
    this.fighters.push(fighter);
    return fighter;
  }
  addOnlineFighter(id, name, anomalyId, awakened, slot, human = true, support = "NONE") {
    const existing = this.fighters.find((f) => f.id === id);
    return existing ?? this.spawnFighter(id, name, human, anomalyId, slot, { isAwakened: awakened, support });
  }
  removeOnlineFighter(id) {
    const f = this.fighters.find((f2) => f2.id === id);
    if (!f) return;
    this.dynamicGroup.remove(f.root);
    this.fighters = this.fighters.filter((other) => other.id !== id);
  }
  onlineSnapshot() {
    return {
      fighters: this.fighters.map((f) => ({
        id: f.id,
        name: f.name,
        anomalyId: f.anomalyId,
        isAwakened: f.isAwakened,
        isClone: f.isClone,
        isBoss: f.isBoss,
        x: f.x,
        y: f.y,
        z: f.z,
        yaw: f.yaw,
        vx: f.vx,
        vy: f.vy,
        vz: f.vz,
        grounded: f.grounded,
        hp: f.hp,
        maxHp: f.maxHp,
        damageTaken: f.damageTaken,
        kills: f.kills,
        deaths: f.deaths,
        streakKills: f.streakKills,
        bountyStreak: f.bountyStreak,
        alive: f.alive,
        abilityCd: f.abilityCd,
        qCd: f.qCd,
        dashCd: f.dashCd,
        starShotTimer: f.starShotTimer,
        attackAnim: f.attackAnim,
        walkPhase: f.walkPhase,
        reflectTimer: f.reflectTimer,
        umbrellaTimer: f.umbrellaTimer,
        phaseOutTimer: f.phaseOutTimer,
        slowTimer: f.slowTimer,
        slowStrength: f.slowStrength,
        lastDiceRoll: f.lastDiceRoll,
        lastDiceRollLabel: f.lastDiceRollLabel,
        lastDiceRollTime: f.lastDiceRollTime,
        lastDiceWasAwakened: f.lastDiceWasAwakened,
        atkBuffTimer: f.atkBuffTimer,
        atkBuffMult: f.atkBuffMult,
        spdBuffTimer: f.spdBuffTimer,
        spdBuffMult: f.spdBuffMult,
        atkSpdBuffTimer: f.atkSpdBuffTimer,
        atkSpdBuffMult: f.atkSpdBuffMult,
        dmgReduceTimer: f.dmgReduceTimer,
        dmgReduceMult: f.dmgReduceMult
      })),
      projectiles: this.projectiles.flatMap((p, i) => p.active ? [{ i, x: p.x, y: p.y, z: p.z, kind: p.kind, color: p.mesh.material.color.getHex() }] : []),
      platforms: this.map?.platforms.map((p) => ({ id: p.id, visible: p.erasedTimer <= 0 && p.corruptedTimer <= 0 })) ?? [],
      props: [
        ...this.zones.map((p, i) => ({ id: "zone" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: p.kind === "ice" ? 10214655 : 10178047 })),
        ...this.waterPuddles.map((p, i) => ({ id: "water" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: 4963583 })),
        ...this.bathtubs.map((p, i) => ({ id: "bath" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: 15727103 })),
        ...this.chalkPlatforms.filter((p) => p.erasedTimer <= 0).map((p, i) => ({ id: "chalk" + i, x: p.x, y: p.y, z: p.z, r: p.w / 2, color: 16777215, box: [p.w, p.h, p.d] })),
        ...this.portals.flatMap((p, i) => [{ id: "portalA" + i, x: p.a.x, y: p.a.y, z: p.a.z, r: 1.3, color: 4373503 }, { id: "portalB" + i, x: p.b.x, y: p.b.y, z: p.b.z, r: 1.3, color: 16746564 }])
      ],
      activeDisaster: this.activeDisaster,
      disasterTimer: this.disasterTimer,
      activeMiniEvent: this.activeMiniEvent,
      simTime: this.simTime
    };
  }
  onlineTargets = /* @__PURE__ */ new Map();
  onlineProps = /* @__PURE__ */ new Map();
  applyOnlineSnapshot(s, localId) {
    this.simTime = s.simTime;
    this.activeDisaster = s.activeDisaster;
    this.disasterTimer = s.disasterTimer;
    this.activeMiniEvent = s.activeMiniEvent;
    const ids = new Set(s.fighters.map((f) => f.id));
    for (const f of [...this.fighters]) if (!ids.has(f.id)) this.removeOnlineFighter(f.id);
    for (const row of s.fighters) {
      let f = this.fighters.find((f2) => f2.id === row.id);
      const fresh = !f;
      if (!f) f = this.spawnFighter(row.id, row.name, row.id === localId, row.anomalyId, 0, { isClone: row.isClone, isBoss: row.isBoss, isAwakened: row.isAwakened });
      const wasAlive = f.alive, changed = f.anomalyId !== row.anomalyId || f.isAwakened !== row.isAwakened;
      const old = { x: f.x, y: f.y, z: f.z, yaw: f.yaw };
      Object.assign(f, row, { isPlayer: row.id === localId });
      if (changed) this.updateAwakenedVisuals(f);
      this.onlineTargets.set(f.id, { x: row.x, y: row.y, z: row.z, yaw: row.yaw });
      if (!fresh && wasAlive && row.alive && Math.hypot(old.x - row.x, old.y - row.y, old.z - row.z) < 8) Object.assign(f, old);
      f.root.visible = f.alive;
      f.shieldMesh.visible = f.reflectTimer > 0;
      f.umbrellaMesh.visible = f.umbrellaTimer > 0;
    }
    for (const id of this.onlineTargets.keys()) if (!ids.has(id)) this.onlineTargets.delete(id);
    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
      p.diceModelNormal.visible = false;
      p.diceModelAwk.visible = false;
    }
    for (const row of s.projectiles) {
      const p = this.projectiles[row.i];
      if (!p) continue;
      p.active = true;
      p.x = row.x;
      p.y = row.y;
      p.z = row.z;
      p.kind = row.kind;
      const mesh = row.kind === "dice_normal" ? p.diceModelNormal : row.kind === "dice_awk" ? p.diceModelAwk : p.mesh;
      mesh.visible = true;
      mesh.position.set(row.x, row.y, row.z);
      p.mesh.material.color.setHex(row.color);
    }
    for (const row of s.platforms) {
      const p = this.map?.platforms.find((p2) => p2.id === row.id);
      if (p?.mesh) p.mesh.visible = row.visible;
    }
    const propIds = /* @__PURE__ */ new Set();
    for (const row of s.props ?? []) {
      propIds.add(row.id);
      let m = this.onlineProps.get(row.id);
      if (!m) {
        m = new THREE4.Mesh(row.box ? new THREE4.BoxGeometry(...row.box) : new THREE4.RingGeometry(0.7, 1, 32), new THREE4.MeshBasicMaterial({ color: row.color, side: THREE4.DoubleSide, transparent: true, opacity: 0.65 }));
        if (!row.box) m.rotation.x = -Math.PI / 2;
        this.dynamicGroup.add(m);
        this.onlineProps.set(row.id, m);
      }
      m.position.set(row.x, row.y + (row.box ? 0 : 0.1), row.z);
      m.scale.setScalar(row.box ? 1 : row.r);
    }
    for (const [id, m] of this.onlineProps) if (!propIds.has(id)) {
      this.dynamicGroup.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      this.onlineProps.delete(id);
    }
  }
  interpolateOnline(dt) {
    const a = 1 - Math.exp(-dt * 22);
    for (const f of this.fighters) {
      const t = this.onlineTargets.get(f.id);
      if (!t) continue;
      f.x += (t.x - f.x) * a;
      f.y += (t.y - f.y) * a;
      f.z += (t.z - f.z) * a;
      f.yaw += Math.atan2(Math.sin(t.yaw - f.yaw), Math.cos(t.yaw - f.yaw)) * a;
      f.root.position.set(f.x, f.y, f.z);
      f.root.rotation.y = f.yaw;
      const swing = Math.sin(f.walkPhase) * 0.55;
      if (f.leftLeg) f.leftLeg.rotation.x = swing;
      if (f.rightLeg) f.rightLeg.rotation.x = -swing;
      if (f.leftArm) f.leftArm.rotation.x = -swing * 0.7;
      if (f.rightArm) f.rightArm.rotation.x = f.attackAnim > 0 ? -Math.sin(f.attackAnim / 0.22 * Math.PI) * 1.9 : swing * 0.7;
    }
  }
  getPlayer() {
    return this.fighters.find((f) => f.isPlayer);
  }
  teleportPlayer(x, y, z) {
    const p = this.getPlayer();
    if (!p) return;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.root.position.set(x, y, z);
  }
  setPlayerAnomaly(anomalyId, isAwakened) {
    const p = this.getPlayer();
    if (!p || !ANOMALY_MAP[anomalyId]) return;
    p.anomalyId = anomalyId;
    p.originalAnomalyId = anomalyId;
    p.isAwakened = isAwakened;
    p.abilityCd = 0;
    p.qCd = 0;
    p.superKnockbackReady = false;
    p.bookmarkPos = null;
    this.updateAwakenedVisuals(p);
  }
  setPlayerSupport(supportId) {
    const p = this.getPlayer();
    if (!p) return;
    p.equippedSupport = supportId;
  }
  getDiceHudStatus() {
    const p = this.getPlayer();
    if (!p || p.anomalyId !== "A-021") return null;
    const buffs = [];
    if (p.atkBuffTimer > 0.05) {
      buffs.push({
        label: `\u653B\u6483\u529B ${Math.round(p.atkBuffMult * 100)}%`,
        remaining: p.atkBuffTimer,
        positive: true
      });
    }
    if (p.spdBuffTimer > 0.05) {
      buffs.push({
        label: `\u79FB\u52D5\u901F\u5EA6 +${Math.round((p.spdBuffMult - 1) * 100)}%`,
        remaining: p.spdBuffTimer,
        positive: true
      });
    }
    if (p.atkSpdBuffTimer > 0.05) {
      buffs.push({
        label: `\u653B\u6483\u901F\u5EA6 +${Math.round((p.atkSpdBuffMult - 1) * 100)}%`,
        remaining: p.atkSpdBuffTimer,
        positive: true
      });
    }
    if (p.dmgReduceTimer > 0.05) {
      buffs.push({
        label: `\u88AB\u30C0\u30E1 -${Math.round((1 - p.dmgReduceMult) * 100)}%`,
        remaining: p.dmgReduceTimer,
        positive: true
      });
    }
    if (p.slowTimer > 0.05) {
      buffs.push({
        label: `\u920D\u8DB3 -${Math.round(p.slowStrength * 100)}%`,
        remaining: p.slowTimer,
        positive: false
      });
    }
    return {
      form: p.isAwakened ? "1D100" : "1D6",
      lastRoll: p.lastDiceRoll,
      lastRollLabel: p.lastDiceRollLabel,
      buffs,
      qCd: p.qCd,
      eCd: p.abilityCd
    };
  }
  getBathChoiceState() {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return null;
    return {
      active: true,
      tempA: this.pendingBathChoice.tempA,
      tempB: this.pendingBathChoice.tempB,
      remaining: this.pendingBathChoice.remaining
    };
  }
  triggerAwakeningSequence(anomalyId) {
    const p = this.getPlayer();
    if (!p) return;
    if (p.anomalyId === anomalyId) {
      p.isAwakened = true;
      p.abilityCd = 0;
      p.qCd = 0;
      p.starShotTimer = 0;
      p.invulnTimer = Math.max(p.invulnTimer, anomalyId === "A-X06" ? 4 : 3.5);
      this.updateAwakenedVisuals(p);
    }
    const awk = AWAKENING_MAP[anomalyId];
    const col = awk?.auraColor ?? 16722488;
    this.vfx.triggerSlowMo(anomalyId === "A-X06" ? 2.1 : 1.8);
    this.vfx.addShake(anomalyId === "A-X06" ? 1.1 : 0.9);
    if (anomalyId === "A-X06") {
      this.vfx.spawnRing(p.x, p.y + 0.4, p.z, 657936, 0.8, 15, 0.85);
      this.vfx.spawnRing(p.x, p.y + 1.1, p.z, 16777215, 0.4, 13.5, 0.72);
      this.vfx.spawnRing(p.x, p.y + 1.8, p.z, 14202110, 0.3, 10.5, 0.62);
      this.vfx.spawnBurst(p.x, p.y + 1.3, p.z, 16777215, 48, 16, 1.5, 0.95);
      this.vfx.spawnBurst(p.x, p.y + 1, p.z, 1118488, 24, 10, 1.3, 0.8);
      this.spawnSlashEffect(p.x, p.y + 1.3, p.z, p.yaw, 5.2, 4.2, true);
    } else {
      this.vfx.spawnBurst(p.x, p.y + 1.2, p.z, col, 40, 14, 1.4, 0.85);
      this.vfx.spawnRing(p.x, p.y + 0.5, p.z, col, 0.6, 13, 0.7);
      this.vfx.spawnRing(p.x, p.y + 1.4, p.z, 16777215, 0.4, 9.5, 0.55);
    }
  }
  getScoreboard() {
    return this.fighters.filter((f) => !f.isClone).map((f) => ({
      id: f.id,
      name: f.name,
      isPlayer: f.isPlayer,
      isClone: f.isClone,
      isBoss: f.isBoss,
      anomalyId: f.anomalyId,
      isAwakened: f.isAwakened,
      hp: Math.max(0, Math.round(f.hp)),
      maxHp: f.maxHp,
      damageTaken: Math.round(f.damageTaken),
      kills: f.kills,
      deaths: f.deaths,
      streakKills: f.streakKills,
      bountyRank: getBountyTier(f.bountyStreak)?.rank ?? null,
      alive: f.alive,
      x: f.x,
      y: f.y,
      z: f.z
    })).sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  }
  triggerDisaster(id) {
    if (this.activeDisaster) this.endDisaster();
    this.activeDisaster = id;
    const def = DISASTERS.find((d) => d.id === id) || DISASTERS[0];
    this.disasterTimer = def.duration;
    this.audio.playSiren();
    this.vfx.addShake(0.65);
    this.events.onDisasterStart(id);
    if (id === "CONTAINMENT_BREACH") {
      this.spawnFighter("breach_boss", "BREACH-ENTITY // \u66B4\u8D70\u4F53", false, "A-013", 0, {
        isBoss: true,
        pos: new THREE4.Vector3(0, 6, 0)
      });
    } else if (id === "ABILITY_ERROR") {
      const pool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
      for (const f of this.fighters) {
        if (!f.isClone) {
          f.originalAnomalyId = f.anomalyId;
          f.anomalyId = pool[Math.floor(Math.random() * pool.length)];
        }
      }
    } else if (id === "WORLD_CORRUPTION" && this.map) {
      const erasable = this.map.platforms.filter((p) => p.erasable);
      let firstVanished = null;
      for (let i = 0; i < Math.min(3, erasable.length); i++) {
        const pick = erasable[Math.floor(Math.random() * erasable.length)];
        pick.corruptedTimer = def.duration;
        if (!firstVanished) firstVanished = pick;
      }
      if (firstVanished) {
        const riftGroup = new THREE4.Group();
        const ring = new THREE4.Mesh(
          new THREE4.TorusGeometry(2.1, 0.16, 10, 32),
          new THREE4.MeshBasicMaterial({ color: 11032055 })
        );
        const core = new THREE4.Mesh(
          new THREE4.CircleGeometry(1.95, 24),
          new THREE4.MeshBasicMaterial({
            color: 525074,
            transparent: true,
            opacity: 0.85,
            side: THREE4.DoubleSide
          })
        );
        riftGroup.add(ring);
        riftGroup.add(core);
        riftGroup.position.set(firstVanished.x, firstVanished.y + 2.2, firstVanished.z);
        this.dynamicGroup.add(riftGroup);
        this.corruptionRiftMesh = riftGroup;
        this.corruptionRiftPos = riftGroup.position.clone();
      }
    } else if (id === "UNKNOWN_CONTACT") {
      if (!this.relicMesh) {
        this.relicMesh = new THREE4.Mesh(
          new THREE4.IcosahedronGeometry(0.9, 0),
          new THREE4.MeshStandardMaterial({
            color: 16711765,
            emissive: 16711765,
            emissiveIntensity: 1.8,
            roughness: 0.15
          })
        );
        this.dynamicGroup.add(this.relicMesh);
      }
      this.relicMesh.position.set(0, 2.2, 0);
      this.relicMesh.visible = true;
      this.relicActive = true;
    } else if (id === "ANOMALY_ECLIPSE") {
      this.vfx.spawnRing(0, 12, 0, 8266446, 1, 26, 0.8);
    } else if (id === "ABSOLUTE_ZERO") {
      this.absoluteZeroPulseTimer = 3;
      this.vfx.spawnRing(0, 0.5, 0, 6809849, 1, 24, 0.7);
    } else if (id === "ABILITY_INFECTION") {
      const bots2 = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots2.length > 0) {
        const carrier = bots2[Math.floor(Math.random() * bots2.length)];
        carrier.infectedTimer = def.duration;
        this.vfx.spawnRing(carrier.x, carrier.y + 1, carrier.z, 2278750, 0.4, 5, 0.4);
      }
    }
  }
  endDisaster() {
    if (!this.activeDisaster) return;
    if (this.activeDisaster === "ABILITY_ERROR") {
      for (const f of this.fighters) {
        if (!f.isClone && f.originalAnomalyId) {
          f.anomalyId = f.originalAnomalyId;
        }
      }
    } else if (this.activeDisaster === "CONTAINMENT_BREACH") {
      const idx = this.fighters.findIndex((f) => f.isBoss && f.id === "breach_boss");
      if (idx >= 0) {
        this.dynamicGroup.remove(this.fighters[idx].root);
        this.fighters.splice(idx, 1);
      }
    } else if (this.activeDisaster === "WORLD_CORRUPTION" && this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    } else if (this.activeDisaster === "UNKNOWN_CONTACT" && this.relicMesh) {
      this.relicMesh.visible = false;
      this.relicActive = false;
    } else if (this.activeDisaster === "ABILITY_INFECTION") {
      for (const f of this.fighters) {
        f.infectedTimer = 0;
        f.sealTimer = 0;
      }
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.events.onDisasterEnd();
  }
  triggerMiniEvent(id) {
    if (this.activeMiniEvent) this.endMiniEvent();
    this.activeMiniEvent = id;
    const def = MINI_EVENTS.find((m) => m.id === id) || MINI_EVENTS[0];
    this.miniEventTimer = def.duration;
    this.events.onMiniEventStart(id);
    this.events.onToast(`\u30DF\u30CB\u30A4\u30D9\u30F3\u30C8\u767A\u751F // ${def.name}: ${def.desc}`);
    if (id === "ANOMALY_DROP") {
      const mesh = new THREE4.Mesh(
        new THREE4.BoxGeometry(1.1, 1.1, 1.1),
        new THREE4.MeshStandardMaterial({ color: 16498468, emissive: 16096779, emissiveIntensity: 1.3 })
      );
      const x = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 14;
      mesh.position.set(x, 1.4, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: "drop", x, y: 1.4, z, mesh });
    } else if (id === "CRYSTAL_RACE") {
      for (let i = 0; i < 3; i++) {
        const ang = i / 3 * Math.PI * 2 + Math.random();
        const x = Math.cos(ang) * 9.5;
        const z = Math.sin(ang) * 9.5;
        const mesh = new THREE4.Mesh(
          new THREE4.OctahedronGeometry(0.65, 0),
          new THREE4.MeshStandardMaterial({ color: 3718648, emissive: 959977, emissiveIntensity: 1.6 })
        );
        mesh.position.set(x, 1.6, z);
        this.dynamicGroup.add(mesh);
        this.miniEventObjects.push({ kind: "crystal", x, y: 1.6, z, mesh });
      }
    } else if (id === "EMERGENCY_BOSS") {
      this.spawnFighter("mini_boss", "ALPHA-BREACH // \u7DCA\u6025\u500B\u4F53", false, "A-020", 0, {
        isBoss: true,
        pos: new THREE4.Vector3(0, 5, 0)
      });
    } else if (id === "ANOMALY_SPACE") {
      const mesh = new THREE4.Mesh(
        new THREE4.TorusGeometry(1.6, 0.14, 10, 28),
        new THREE4.MeshBasicMaterial({ color: 12616956 })
      );
      const x = (Math.random() - 0.5) * 12;
      const z = (Math.random() - 0.5) * 12;
      mesh.position.set(x, 2.2, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: "space", x, y: 2.2, z, mesh });
    } else if (id === "RESEARCH_TARGET") {
      const bots2 = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots2.length > 0) {
        const tgt = bots2[Math.floor(Math.random() * bots2.length)];
        tgt.isResearchTarget = true;
        this.vfx.spawnRing(tgt.x, tgt.y + 1, tgt.z, 3462041, 0.5, 5, 0.45);
      }
    }
  }
  endMiniEvent() {
    for (const obj of this.miniEventObjects) {
      this.dynamicGroup.remove(obj.mesh);
    }
    this.miniEventObjects = [];
    for (const f of this.fighters) {
      f.isResearchTarget = false;
    }
    const bossIdx = this.fighters.findIndex((f) => f.id === "mini_boss");
    if (bossIdx >= 0) {
      this.dynamicGroup.remove(this.fighters[bossIdx].root);
      this.fighters.splice(bossIdx, 1);
    }
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;
    this.events.onMiniEventEnd();
  }
  updateMiniEvent(dt) {
    if (!this.activeMiniEvent) return;
    this.miniEventTimer -= dt;
    for (let i = this.miniEventObjects.length - 1; i >= 0; i--) {
      const obj = this.miniEventObjects[i];
      obj.mesh.rotation.y += dt * 2.5;
      obj.mesh.position.y = obj.y + Math.sin(this.simTime * 3.5 + i) * 0.25;
      for (const f of this.fighters) {
        if (!f.alive || f.isClone) continue;
        const d = Math.hypot(f.x - obj.x, f.y + 1 - obj.y, f.z - obj.z);
        if (d < 2.3) {
          if (obj.kind === "drop") {
            f.hp = Math.min(f.maxHp, f.hp + 35);
            f.atkBuffMult = Math.max(f.atkBuffMult, 1.25);
            f.atkBuffTimer = Math.max(f.atkBuffTimer, 8);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 35);
              this.events.onToast("\u7570\u5E38\u7269\u54C1\u843D\u4E0B\u30DD\u30C3\u30C9\u3092\u56DE\u53CE\uFF01 HP\u56DE\u5FA9\uFF06\u653B\u6483\u5F37\u5316");
            }
          } else if (obj.kind === "crystal") {
            f.hp = Math.min(f.maxHp, f.hp + 20);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 45);
              this.events.onToast("\u7570\u5E38\u7D50\u6676\u3092\u78BA\u4FDD\uFF01 \u30DE\u30B9\u30BF\u30EA\u30FCXP +45");
            }
          } else if (obj.kind === "space") {
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 60);
              this.events.onToast("\u7570\u5E38\u7A7A\u9593\u3092\u89B3\u6E2C\u5B8C\u4E86\uFF01 \u7814\u7A76\u30DC\u30FC\u30CA\u30B9 XP +60");
            }
          }
          this.audio.playUnlock();
          this.vfx.spawnRing(obj.x, obj.y, obj.z, 3718648, 0.4, 4.5, 0.35);
          this.dynamicGroup.remove(obj.mesh);
          this.miniEventObjects.splice(i, 1);
          break;
        }
      }
    }
    if (this.miniEventTimer <= 0 || this.activeMiniEvent !== "EMERGENCY_BOSS" && this.activeMiniEvent !== "RESEARCH_TARGET" && this.miniEventObjects.length === 0) {
      this.endMiniEvent();
      this.nextMiniEventCountdown = 22 + Math.random() * 14;
    }
  }
  applyResistance(target, category) {
    const tr = target.resistances[category];
    const mult = tr.stacks === 0 ? 1 : tr.stacks === 1 ? 0.75 : tr.stacks === 2 ? 0.5 : 0.25;
    tr.stacks = Math.min(3, tr.stacks + 1);
    tr.resetTimer = 10;
    return mult;
  }
  applySlow(target, rawStrength, duration, sourceId, fromDice30 = false) {
    if (rawStrength <= 0 || duration <= 0) return 0;
    const resMult = this.applyResistance(target, "slow");
    const effStrength = Math.min(0.85, rawStrength * resMult);
    const effDuration = Math.max(0.8, duration * resMult);
    if (effStrength >= target.slowStrength || target.slowTimer <= 0) {
      target.slowStrength = effStrength;
      target.slowTimer = Math.max(target.slowTimer, effDuration);
      target.slowSourceId = sourceId;
      target.slowFromDice30 = fromDice30;
    } else {
      target.slowTimer = Math.max(target.slowTimer, effDuration * 0.7);
    }
    return effStrength;
  }
  spawnTelegraph(x, y, z, radius, colorHex, duration = 0.28) {
    const mesh = new THREE4.Mesh(
      new THREE4.RingGeometry(Math.max(0.2, radius * 0.75), radius, 24),
      new THREE4.MeshBasicMaterial({
        color: colorHex,
        side: THREE4.DoubleSide,
        transparent: true,
        opacity: 0.75,
        depthWrite: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.08, z);
    this.dynamicGroup.add(mesh);
    this.telegraphs.push({ mesh, life: duration, maxLife: duration });
  }
  updateTelegraphs(dt) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tf = this.telegraphs[i];
      tf.life -= dt;
      if (tf.life <= 0) {
        this.dynamicGroup.remove(tf.mesh);
        this.telegraphs.splice(i, 1);
      } else {
        const ratio = tf.life / tf.maxLife;
        tf.mesh.material.opacity = ratio * 0.75;
      }
    }
  }
  spawnWaterPuddle(ownerId, x, y, z, radius = 3.2, life = 14) {
    if (this.waterPuddles.length >= 10) {
      const old = this.waterPuddles.shift();
      if (old) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = buildWaterPuddleMesh(radius);
    mesh.position.set(x, y + 0.06, z);
    this.dynamicGroup.add(mesh);
    this.waterPuddles.push({ ownerId, x, y, z, radius, life, mesh });
  }
  spawnWaterPuddleAhead() {
    const p = this.getPlayer();
    if (!p) return;
    const fx = Math.sin(p.yaw);
    const fz = Math.cos(p.yaw);
    this.spawnWaterPuddle("water_env", p.x + fx * 5, p.y, p.z + fz * 5, 3.4, 20);
    this.events.onToast("\u6C34\u305F\u307E\u308A\u3092\u751F\u6210\u3057\u307E\u3057\u305F\uFF08\u7570\u5E38\u878D\u5408\u30C6\u30B9\u30C8\u7528\uFF09");
  }
  updateWaterPuddles(dt) {
    for (let i = this.waterPuddles.length - 1; i >= 0; i--) {
      const wp = this.waterPuddles[i];
      wp.life -= dt;
      if (wp.life <= 0) {
        this.dynamicGroup.remove(wp.mesh);
        this.waterPuddles.splice(i, 1);
      }
    }
  }
  summonBathtub(owner, x, y, z, temp, awakened, isFusionUnlock = false) {
    if (!isFusionUnlock) {
      for (let i = this.bathtubs.length - 1; i >= 0; i--) {
        if (this.bathtubs[i].ownerId === owner.id && !this.bathtubs[i].isFusionUnlock) {
          this.dynamicGroup.remove(this.bathtubs[i].mesh);
          this.bathtubs.splice(i, 1);
        }
      }
    }
    const mesh = buildBathtubMesh(temp, awakened, isFusionUnlock);
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);
    const radius = isFusionUnlock ? 2.5 : awakened ? 6.8 : 4.2;
    const life = isFusionUnlock ? 25 : awakened ? 12 : 8;
    const tub = {
      id: `tub_${Date.now()}_${Math.random()}`,
      ownerId: owner.id,
      x,
      y,
      z,
      temp,
      awakened,
      isFusionUnlock,
      radius,
      life,
      maxLife: life,
      tickAccum: 0,
      slowedTargets: /* @__PURE__ */ new Set(),
      mesh
    };
    this.bathtubs.push(tub);
    if (isFusionUnlock) {
      this.audio.playFusion();
      this.vfx.spawnRing(x, y + 0.5, z, 12616956, 0.5, 7.5, 0.65);
      this.vfx.spawnBurst(x, y + 1, z, 3718648, 28, 10, 1.3, 0.7);
      this.events.onToast("\u7570\u5E38\u878D\u5408\u767A\u751F\uFF01 \u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE \u2014 \u89E6\u308C\u3066\u96A0\u3057\u7570\u5E38\u7269\u54C1\u3092\u89E3\u653E\uFF01");
      return;
    }
    if (owner.isPlayer) {
      this.events.onBathQuestProgress("temp_seen", temp);
      if (temp === 100) this.events.onBathQuestProgress("boil_100", 1);
      this.events.onMasteryXp("A-X07", 12);
    }
    const col = getBathColorForTemp(temp);
    this.vfx.spawnRing(x, y + 0.3, z, col, 0.5, radius, 0.45);
    this.vfx.spawnFloatingText(x, y + 2.4, z, `\u6C34\u6E29 ${temp}\u2103`, temp === 100 ? "#ff0044" : temp <= 20 ? "#60d5ff" : temp >= 36 && temp <= 42 ? "#34d399" : "#fbbf24");
    if (temp === 100) {
      this.audio.playHit(true);
      this.vfx.addShake(0.9);
      this.vfx.spawnRing(x, y + 0.8, z, 16711748, 0.6, radius + 3.5, 0.55);
      this.vfx.spawnBurst(x, y + 1.2, z, 16729344, 36, 15, 1.4, 0.65);
      let multiExplodeKills = 0;
      for (const t of this.fighters) {
        if (!t.alive || t.phaseOutTimer > 0 || t.phaseSafeTimer > 0) continue;
        const dx = t.x - x;
        const dz = t.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist <= radius + 2) {
          const nx = dist > 0.1 ? dx / dist : 1;
          const nz = dist > 0.1 ? dz / dist : 0;
          const wasAlive = t.alive;
          this.applyHit(owner, t, 40, 24, nx, 0.72, nz, "A-X07", false, "bath_explode");
          if (wasAlive && !t.alive && t.id !== owner.id) multiExplodeKills++;
        }
      }
      if (owner.isPlayer && multiExplodeKills >= 5) {
        this.events.onBathQuestProgress("explode_5ko", 1);
      }
      tub.life = 0.6;
    }
  }
  chooseBathTemp(index) {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return;
    const c = this.pendingBathChoice;
    this.pendingBathChoice = null;
    const owner = this.fighters.find((f) => f.id === c.ownerId);
    if (!owner || !owner.alive) return;
    const picked = index === 0 ? c.tempA : c.tempB;
    this.summonBathtub(owner, c.x, c.y, c.z, picked, true, false);
    if (owner.isPlayer) {
      this.events.onToast(`\u6E29\u6CC9\u30AC\u30C1\u30E3\u9078\u629E\uFF1A${picked}\u2103 \u306E\u6D74\u69FD\u3092\u5C55\u958B\uFF01`);
    }
  }
  updateBathtubs(dt) {
    if (this.pendingBathChoice && this.pendingBathChoice.active) {
      this.pendingBathChoice.remaining -= dt;
      if (this.pendingBathChoice.remaining <= 0) {
        this.chooseBathTemp(0);
      }
    }
    for (let i = this.bathtubs.length - 1; i >= 0; i--) {
      const tub = this.bathtubs[i];
      tub.life -= dt;
      if (tub.isFusionUnlock) {
        tub.mesh.rotation.y += dt * 0.9;
        const p = this.getPlayer();
        if (p && p.alive && Math.hypot(p.x - tub.x, p.z - tub.z) < 2.6) {
          this.events.onUnlockAnomaly("A-X07");
          this.events.onFusionDiscovered("FUSION_DICE_WATER");
          this.dynamicGroup.remove(tub.mesh);
          this.bathtubs.splice(i, 1);
          continue;
        }
      } else {
        if (Math.random() < dt * 7) {
          if (tub.temp <= 20) {
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 0.9, tub.z + (Math.random() - 0.5) * 1.4, 6809849, 2, 2.2, 0.55, 0.5);
          } else if (tub.temp >= 36) {
            const pCol = tub.temp >= 71 ? 16729344 : tub.temp >= 43 ? 16498468 : 15659767;
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 1, tub.z + (Math.random() - 0.5) * 1.4, pCol, 2, 2.8, 0.65, 0.65);
          }
        }
        tub.tickAccum += dt;
        if (tub.tickAccum >= 1 && tub.temp < 100) {
          tub.tickAccum -= 1;
          const owner = this.fighters.find((f) => f.id === tub.ownerId) ?? null;
          for (const f of this.fighters) {
            if (!f.alive || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
            const d = Math.hypot(f.x - tub.x, f.z - tub.z);
            if (d <= tub.radius && Math.abs(f.y - tub.y) < 3) {
              if (tub.temp <= 10) {
                this.applySlow(f, 0.5, 1.5, tub.ownerId, false);
                if (owner?.isPlayer && f.id !== owner.id && !tub.slowedTargets.has(f.id)) {
                  tub.slowedTargets.add(f.id);
                  this.events.onBathQuestProgress("cold_slow", 1);
                }
              } else if (tub.temp <= 20) {
                this.applySlow(f, 0.3, 1.5, tub.ownerId, false);
              } else if (tub.temp >= 36 && tub.temp <= 42) {
                const before = f.hp;
                f.hp = Math.min(f.maxHp, f.hp + 5);
                const healed = Math.max(0, f.hp - before);
                if (healed > 0) {
                  this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `+${Math.round(healed)} HP`, "#34d399");
                  if (owner?.isPlayer && f.id !== owner.id) {
                    this.events.onBathQuestProgress("heal_others", Math.round(healed));
                  }
                }
              } else if (tub.temp >= 43 && tub.temp <= 50) {
                this.applyHit(owner, f, 2, 2, 0, 0.1, 0, "A-X07", false);
              } else if (tub.temp >= 51 && tub.temp <= 70) {
                this.applyHit(owner, f, 5, 3, 0, 0.15, 0, "A-X07", false);
              } else if (tub.temp >= 71 && tub.temp <= 99) {
                this.applyHit(owner, f, 10, 4, 0, 0.2, 0, "A-X07", false);
              }
            }
          }
        }
      }
      if (tub.life <= 0) {
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(i, 1);
      }
    }
  }
  step(dt, input, onlineInputs) {
    if (!this.map) return;
    if (this.vfx.hitstopTimer > 0) return;
    const scaledDt = this.vfx.slowMoTimer > 0 ? dt * 0.35 : dt;
    this.simTime += scaledDt;
    if (this.mode === "FREE_BATTLE") {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.activeDisaster === "ABSOLUTE_ZERO") {
          this.absoluteZeroPulseTimer -= scaledDt;
          if (this.absoluteZeroPulseTimer <= 0) {
            this.absoluteZeroPulseTimer = 4.5;
            for (const f of this.fighters) {
              if (f.alive) this.applySlow(f, 0.3, 2.2, null, false);
            }
          }
        }
        if (this.disasterTimer <= 0) {
          this.endDisaster();
          this.nextDisasterCountdown = 28 + Math.random() * 14;
        }
      } else {
        this.nextDisasterCountdown -= scaledDt;
        if (this.nextDisasterCountdown <= 0) {
          const pick = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
          this.triggerDisaster(pick.id);
        }
      }
      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      } else {
        this.nextMiniEventCountdown -= scaledDt;
        if (this.nextMiniEventCountdown <= 0) {
          const pick = MINI_EVENTS[Math.floor(Math.random() * MINI_EVENTS.length)];
          this.triggerMiniEvent(pick.id);
        }
      }
    } else {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.disasterTimer <= 0) this.endDisaster();
      }
      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      }
    }
    if (this.map.gravityCycle) {
      this.gravityShiftTimer -= scaledDt;
      if (this.gravityShiftTimer <= 0) {
        this.gravityShiftTimer = 14;
        this.gravityPhase = (this.gravityPhase + 1) % 4;
        if (this.gravityPhase === 0) {
          this.globalGravity.set(0, -24, 0);
          this.events.onToast("REVERSE CITY: \u6A19\u6E96\u91CD\u529B\u3078\u5FA9\u5E30");
        } else if (this.gravityPhase === 1) {
          this.globalGravity.set(0, -10.5, 0);
          this.events.onToast("REVERSE CITY: \u4F4E\u91CD\u529B\u4F4D\u76F8\u3078\u79FB\u884C");
        } else if (this.gravityPhase === 2) {
          this.globalGravity.set(7.5, -20, 0);
          this.events.onToast("REVERSE CITY: \u6771\u65B9\u5411\u3078\u91CD\u529B\u50BE\u659C");
        } else {
          this.globalGravity.set(-7.5, -20, 0);
          this.events.onToast("REVERSE CITY: \u897F\u65B9\u5411\u3078\u91CD\u529B\u50BE\u659C");
        }
      }
    } else if (this.activeDisaster === "GRAVITY_COLLAPSE") {
      this.globalGravity.set(0, -8.5, 0);
    } else {
      this.globalGravity.set(0, -24, 0);
    }
    this.updatePlatforms(scaledDt);
    this.updateRelic(scaledDt);
    this.updatePortals(scaledDt);
    this.updateZones(scaledDt);
    this.updateWaterPuddles(scaledDt);
    this.updateBathtubs(scaledDt);
    this.updateTelegraphs(scaledDt);
    this.updateTethers(scaledDt);
    this.updateProjectiles(scaledDt);
    this.updateSlashEffects(scaledDt);
    if (this.corruptionRiftMesh && this.corruptionRiftPos) {
      this.corruptionRiftMesh.rotation.z += scaledDt * 2.2;
      this.corruptionRiftMesh.rotation.y += scaledDt * 1.1;
      const p = this.getPlayer();
      if (p && p.alive && p.anomalyId === "A-008") {
        const d = Math.hypot(p.x - this.corruptionRiftPos.x, p.y + 1 - this.corruptionRiftPos.y, p.z - this.corruptionRiftPos.z);
        if (d < 3.4) {
          this.events.onEnterVoidRift();
          return;
        }
      }
    }
    if (this.voidWarden.active) {
      const p = this.getPlayer();
      if (p) {
        this.voidWarden.update(scaledDt, p.x, p.y, p.z, p.alive);
      }
    }
    for (let i = this.fighters.length - 1; i >= 0; i--) {
      const f = this.fighters[i];
      if (f.isClone) {
        f.cloneLife -= scaledDt;
        if (f.cloneLife <= 0 || !f.alive) {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 10725811, 12, 6);
          this.dynamicGroup.remove(f.root);
          this.fighters.splice(i, 1);
          continue;
        }
      }
      this.updateFighter(f, scaledDt, f.isPlayer ? onlineInputs ? onlineInputs.get(f.id) ?? input : input : null);
    }
  }
  updateSlashEffects(dt) {
    for (let i = this.slashEffects.length - 1; i >= 0; i--) {
      const sl = this.slashEffects[i];
      sl.life -= dt;
      if (sl.life <= 0) {
        this.dynamicGroup.remove(sl.mesh);
        this.slashEffects.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, sl.life / sl.maxLife);
      sl.mesh.scale.setScalar(1 + (1 - alpha) * 0.14);
      sl.mesh.traverse((c) => {
        const m = c;
        if (m.isMesh && m.material && "opacity" in m.material) {
          m.material.opacity = alpha * 0.92;
        }
      });
    }
  }
  spawnSlashEffect(x, y, z, yaw, width, length, isX) {
    const g = new THREE4.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const mat = new THREE4.MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.92,
      side: THREE4.DoubleSide,
      depthWrite: false
    });
    if (isX) {
      const diag = Math.hypot(width, length);
      const ang = Math.atan2(width, length);
      const bladeA = new THREE4.Mesh(new THREE4.BoxGeometry(0.22, 0.14, diag), mat);
      bladeA.rotation.y = ang;
      const bladeB = new THREE4.Mesh(new THREE4.BoxGeometry(0.22, 0.14, diag), mat.clone());
      bladeB.rotation.y = -ang;
      const core = new THREE4.Mesh(new THREE4.BoxGeometry(width, 0.04, length), new THREE4.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      }));
      g.add(bladeA, bladeB, core);
    } else {
      const arc = new THREE4.Mesh(new THREE4.BoxGeometry(width, 0.12, 0.26), mat);
      arc.rotation.z = 0.25;
      g.add(arc);
    }
    this.dynamicGroup.add(g);
    this.slashEffects.push({ mesh: g, life: 0.28, maxLife: 0.28 });
  }
  updatePlatforms(dt) {
    if (!this.map) return;
    const beacon = this.map.group.getObjectByName("hiddenBeaconRing");
    if (beacon) beacon.rotation.y += dt * 1.6;
    for (const p of this.map.platforms) {
      if (p.erasedTimer > 0) p.erasedTimer = Math.max(0, p.erasedTimer - dt);
      if (p.corruptedTimer > 0) p.corruptedTimer = Math.max(0, p.corruptedTimer - dt);
      if (p.mesh) {
        p.mesh.visible = p.erasedTimer <= 0 && p.corruptedTimer <= 0;
      }
    }
    for (let i = this.chalkPlatforms.length - 1; i >= 0; i--) {
      const cp = this.chalkPlatforms[i];
      if (cp.erasedTimer > 0) cp.erasedTimer = Math.max(0, cp.erasedTimer - dt);
      cp.tempLife = (cp.tempLife ?? 0) - dt;
      if (cp.tempLife <= 0) {
        if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
        this.chalkPlatforms.splice(i, 1);
      } else if (cp.mesh) {
        cp.mesh.visible = cp.erasedTimer <= 0;
      }
    }
  }
  updateRelic(dt) {
    if (!this.relicActive || !this.relicMesh) return;
    this.relicMesh.rotation.y += dt * 2.2;
    this.relicMesh.rotation.x += dt * 1.4;
    this.relicMesh.position.y = 2.2 + Math.sin(this.simTime * 3) * 0.35;
    for (const f of this.fighters) {
      if (!f.alive || f.isClone) continue;
      const dx = f.x - this.relicMesh.position.x;
      const dy = f.y + 1 - this.relicMesh.position.y;
      const dz = f.z - this.relicMesh.position.z;
      if (dx * dx + dy * dy + dz * dz < 4.2) {
        this.relicActive = false;
        this.relicMesh.visible = false;
        const hiddenIds = ["A-X01", "A-X02", "A-X03", "A-X04", "A-X05"];
        const granted = hiddenIds[Math.floor(Math.random() * hiddenIds.length)];
        f.anomalyId = granted;
        f.abilityCd = 0;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 16711765, 0.5, 7, 0.5);
        this.audio.playUnlock();
        this.events.onToast(`${f.name} \u304C\u672A\u78BA\u8A8D\u7570\u5E38 [${ANOMALY_MAP[granted].name}] \u3092\u53D6\u5F97\uFF01`);
        break;
      }
    }
  }
  updatePortals(dt) {
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const pr = this.portals[i];
      pr.life -= dt;
      pr.meshA.rotation.z += dt * 2.4;
      pr.meshB.rotation.z -= dt * 2.4;
      if (pr.life <= 0) {
        this.dynamicGroup.remove(pr.meshA);
        this.dynamicGroup.remove(pr.meshB);
        this.portals.splice(i, 1);
      }
    }
  }
  updateZones(dt) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      if (z.kind === "singularity") {
        z.mesh.rotation.y += dt * 5;
        z.mesh.rotation.x += dt * 3;
      }
      if (z.life <= 0) {
        if (z.kind === "singularity") {
          this.vfx.spawnRing(z.x, z.y, z.z, 16726116, 0.5, z.radius, 0.45);
          this.vfx.spawnBurst(z.x, z.y, z.z, 16726116, 24, 14, 1.3);
          this.audio.playHit(true);
          const owner = this.fighters.find((f) => f.id === z.ownerId);
          for (const target of this.fighters) {
            if (!target.alive || target.id === z.ownerId) continue;
            const dx = target.x - z.x;
            const dz = target.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist < z.radius * 0.78) {
              const nx = dist > 0.1 ? dx / dist : 1;
              const nz = dist > 0.1 ? dz / dist : 0;
              const boost = z.radius > 14 ? 1.4 : 1;
              this.applyHit(owner ?? null, target, 18 * boost, 22 * boost, nx, 0.65, nz, "A-X02", false);
            }
          }
        }
        this.dynamicGroup.remove(z.mesh);
        this.zones.splice(i, 1);
      }
    }
  }
  updateTethers(dt) {
    for (let i = this.tethers.length - 1; i >= 0; i--) {
      const t = this.tethers[i];
      t.life -= dt;
      const a = this.fighters.find((f) => f.id === t.aId && f.alive);
      const b = this.fighters.find((f) => f.id === t.bId && f.alive);
      if (t.life <= 0 || !a || !b) {
        this.dynamicGroup.remove(t.line);
        this.tethers.splice(i, 1);
        continue;
      }
      const posAttr = t.line.geometry.getAttribute("position");
      posAttr.setXYZ(0, a.x, a.y + 1.1, a.z);
      posAttr.setXYZ(1, b.x, b.y + 1.1, b.z);
      posAttr.needsUpdate = true;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > t.maxDist && dist > 0.01) {
        const pull = (dist - t.maxDist) * 18 * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        const nz = dz / dist;
        a.vx += nx * pull;
        a.vy += ny * pull * 0.5;
        a.vz += nz * pull;
        b.vx -= nx * pull;
        b.vy -= ny * pull * 0.5;
        b.vz -= nz * pull;
      }
    }
  }
  spawnBossProjectile(ox, oy, oz, dirX, dirY, dirZ, speed, damage, knockback) {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = "void_warden_boss";
        p.anomalyId = "A-X06";
        p.kind = "boss_void";
        p.x = ox + dirX * 2.2;
        p.y = oy;
        p.z = oz + dirZ * 2.2;
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = 3.2;
        p.traveled = 0;
        p.maxDist = 48;
        p.batchId = 0;
        p.wasInteracted = false;
        p.reflectCount = 0;
        p.portalCooldown = 0;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(1.25);
        const mat = p.mesh.material;
        mat.color.setHex(16777215);
        mat.emissive.setHex(14202110);
        p.mesh.visible = true;
        return;
      }
    }
  }
  deactivateProjectile(p) {
    p.active = false;
    p.mesh.visible = false;
    p.diceModelNormal.visible = false;
    p.diceModelAwk.visible = false;
  }
  spawnProjectile(owner, anomalyId, kind, dirX, dirY, dirZ, speed, damage, knockback, colorHex, reflectCount = 0, opts) {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = owner.id;
        p.anomalyId = anomalyId;
        p.kind = kind;
        p.x = opts?.ox ?? owner.x + dirX * 1.1;
        p.y = opts?.oy ?? owner.y + 1.15;
        p.z = opts?.oz ?? owner.z + dirZ * 1.1;
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = opts?.life ?? 2.6;
        p.traveled = 0;
        p.maxDist = opts?.maxDist ?? 999;
        p.batchId = opts?.batchId ?? 0;
        p.wasInteracted = reflectCount > 0;
        p.reflectCount = reflectCount;
        p.portalCooldown = 0;
        p.diceSlowPct = opts?.diceSlowPct ?? 0;
        p.fusionChecked = false;
        p.bathTemp = opts?.bathTemp ?? 30;
        p.gravityBoosted = false;
        const isDiceNormal = kind === "dice_normal";
        const isDiceAwk = kind === "dice_awk";
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(opts?.scale ?? 1);
        const mat = p.mesh.material;
        mat.color.setHex(colorHex);
        mat.emissive.setHex(colorHex);
        p.mesh.visible = !isDiceNormal && !isDiceAwk;
        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.visible = isDiceNormal;
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.visible = isDiceAwk;
        return;
      }
    }
  }
  updateProjectiles(dt) {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.portalCooldown > 0) p.portalCooldown -= dt;
      if (p.life <= 0) {
        this.deactivateProjectile(p);
        continue;
      }
      for (const z of this.zones) {
        if (z.kind === "singularity") {
          const dx = z.x - p.x;
          const dy = z.y - p.y;
          const dz = z.z - p.z;
          const d = Math.hypot(dx, dy, dz);
          if (d < z.radius && d > 0.3) {
            p.vx += dx / d * 32 * dt;
            p.vy += dy / d * 32 * dt;
            p.vz += dz / d * 32 * dt;
          }
        } else if (z.kind === "gravity" && !p.gravityBoosted && (p.kind === "star" || p.kind === "star_awk" || p.kind === "crystal")) {
          const d = Math.hypot(p.x - z.x, p.z - z.z);
          if (d < z.radius) {
            p.gravityBoosted = true;
            p.wasInteracted = true;
            p.damage *= 1.5;
            p.knockback *= 1.5;
            p.vx *= 1.3;
            p.vz *= 1.3;
            p.mesh.scale.multiplyScalar(1.35);
            const mat = p.mesh.material;
            mat.emissive.setHex(12616956);
            this.vfx.spawnRing(p.x, p.y, p.z, 12616956, 0.3, 3.2, 0.3);
            this.events.onInteraction("\u5486\u54EE\u306E\u30CA\u30A4\u30D5 \xD7 \u91CD\u529B\u306E\u77F3\uFF1A\u91CD\u529B\u661F\u5F3E");
            this.events.onFusionDiscovered("FUSION_KNIFE_GRAVITY");
          }
        }
      }
      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      const stepZ = p.vz * dt;
      const stepDist = Math.hypot(stepX, stepY, stepZ);
      if (p.kind === "star_awk" && p.traveled >= p.maxDist) {
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.vz *= 0.85;
      } else {
        p.x += stepX;
        p.y += stepY;
        p.z += stepZ;
        p.traveled += stepDist;
        if (p.kind === "crystal" && p.traveled >= p.maxDist) {
          this.deactivateProjectile(p);
          continue;
        }
      }
      if (p.kind === "dice_normal") {
        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.rotation.x += dt * 11;
        p.diceModelNormal.rotation.y += dt * 14;
      } else if (p.kind === "dice_awk") {
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.rotation.x += dt * 13;
        p.diceModelAwk.rotation.y += dt * 16;
      } else {
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.y += dt * 8;
        p.mesh.rotation.x += dt * 5;
      }
      if (p.kind === "dice_awk" && !p.fusionChecked && this.waterPuddles.length > 0) {
        for (const wp of this.waterPuddles) {
          const dist2D = Math.hypot(p.x - wp.x, p.z - wp.z);
          if (dist2D <= wp.radius + 0.5 && Math.abs(p.y - wp.y) < 2.6) {
            p.fusionChecked = true;
            const fusionRoll = Math.floor(Math.random() * 100) + 1;
            this.vfx.spawnRing(wp.x, wp.y + 0.25, wp.z, 12616956, 0.4, 4, 0.4);
            this.vfx.spawnFloatingText(
              wp.x,
              wp.y + 2.2,
              wp.z,
              `\u878D\u5408\u62BD\u9078 1D100: ${fusionRoll}`,
              fusionRoll === 100 ? "#facc15" : "#c084fc"
            );
            const owner = this.fighters.find((f) => f.id === p.ownerId);
            if (fusionRoll === 100 && owner) {
              this.audio.playDiceCrit100();
              this.summonBathtub(owner, wp.x, wp.y, wp.z, 100, false, true);
              this.events.onFusionDiscovered("FUSION_DICE_WATER");
            } else if (owner?.isPlayer) {
              this.events.onToast(`\u7570\u5E38\u878D\u5408\u62BD\u9078 (\u899A\u9192\u30C0\u30A4\u30B9\xD7\u6C34\u305F\u307E\u308A): \u51FA\u76EE ${fusionRoll} (100\u3067\u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE)`);
            }
            break;
          }
        }
      }
      if (p.portalCooldown <= 0) {
        for (const pr of this.portals) {
          const dA = Math.hypot(p.x - pr.a.x, p.y - pr.a.y, p.z - pr.a.z);
          const dB = Math.hypot(p.x - pr.b.x, p.y - pr.b.y, p.z - pr.b.z);
          if (dA < 1.8) {
            p.x = pr.b.x;
            p.y = pr.b.y;
            p.z = pr.b.z;
            p.vx *= 1.25;
            p.vz *= 1.25;
            p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.b.x, pr.b.y, pr.b.z, 4114687, 0.4, 3, 0.3);
            this.events.onInteraction("\u6249 \xD7 \u98DB\u3073\u9053\u5177\uFF1A\u52A0\u901F\u8EE2\u9001");
            break;
          } else if (dB < 1.8) {
            p.x = pr.a.x;
            p.y = pr.a.y;
            p.z = pr.a.z;
            p.vx *= 1.25;
            p.vz *= 1.25;
            p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.a.x, pr.a.y, pr.a.z, 4114687, 0.4, 3, 0.3);
            this.events.onInteraction("\u6249 \xD7 \u98DB\u3073\u9053\u5177\uFF1A\u52A0\u901F\u8EE2\u9001");
            break;
          }
        }
      }
      if (this.voidWarden.active && p.ownerId !== "void_warden_boss") {
        const bdx = this.voidWarden.x - p.x;
        const bdy = this.voidWarden.y + 2.4 - p.y;
        const bdz = this.voidWarden.z - p.z;
        const hitR = this.voidWarden.hitRadius + 0.65;
        if (bdx * bdx + bdy * bdy + bdz * bdz < hitR * hitR) {
          this.voidWarden.applyDamage(p.damage);
          this.vfx.spawnBurst(p.x, p.y, p.z, 16777215, 8, 7, 0.9, 0.25);
          this.vfx.spawnFloatingText(p.x, p.y + 0.8, p.z, `-${Math.round(p.damage)}`, "#ffffff");
          this.audio.playHit(false);
          if (p.batchId > 0 && p.kind === "star") {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }
          this.deactivateProjectile(p);
          continue;
        }
      }
      for (const f of this.fighters) {
        if (!f.alive || f.id === p.ownerId || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
        const dx = f.x - p.x;
        const dy = f.y + 1 - p.y;
        const dz = f.z - p.z;
        if (dx * dx + dy * dy + dz * dz < 1.55 * 1.55) {
          if (f.reflectTimer > 0 && p.reflectCount < 30) {
            p.reflectCount++;
            p.wasInteracted = true;
            p.ownerId = f.id;
            p.vx = -p.vx * 1.12;
            p.vz = -p.vz * 1.12;
            p.damage = Math.min(60, p.damage * 1.12);
            p.knockback = Math.min(44, p.knockback * 1.1);
            p.life = 2.6;
            this.audio.playAbility("A-002");
            this.vfx.spawnRing(f.x, f.y + 1.1, f.z, 9232639, 0.5, 4.2, 0.3);
            this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `REFLECT x${p.reflectCount}`, "#8ce0ff");
            if (p.reflectCount >= 2) {
              this.events.onInteraction(`\u93E1 \xD7 \u93E1\uFF1A\u9023\u7D9A\u53CD\u5C04 (${p.reflectCount}\u9023\u9396)`);
              this.events.onFusionDiscovered("FUSION_MIRROR_MIRROR");
            }
            if (f.isPlayer) {
              this.events.onReflectHit(f.anomalyId);
            }
            if (f.isPlayer || p.reflectCount >= 1) {
              this.events.onReflectChain(p.reflectCount);
            }
            if (p.reflectCount >= 10) {
              this.events.onUnlockAnomaly("A-X01");
            }
            if (p.reflectCount >= 30) {
              this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711765, 0.8, 12, 0.55);
              this.vfx.addShake(0.8);
              this.events.onToast("\u93E1\u9762\u9023\u9396\u4E0A\u9650(30\u56DE)\u5230\u9054\uFF01 \u81E8\u754C\u53CD\u5C04\u7206\u767A\uFF01");
              this.deactivateProjectile(p);
              break;
            }
            if (f.reflectMulti && p.reflectCount <= 6) {
              const spd2 = Math.hypot(p.vx, p.vz);
              const baseAng = Math.atan2(p.vx, p.vz);
              for (const off of [-0.35, 0.35]) {
                this.spawnProjectile(
                  f,
                  f.anomalyId,
                  "mirror_bolt",
                  Math.sin(baseAng + off),
                  0,
                  Math.cos(baseAng + off),
                  spd2,
                  p.damage * 0.8,
                  p.knockback * 0.85,
                  10416383,
                  p.reflectCount
                );
              }
            }
            break;
          }
          if (f.umbrellaTimer > 0 && p.vy < -1.5) {
            this.deactivateProjectile(p);
            this.vfx.spawnBurst(f.x, f.y + 2.1, f.z, 11196671, 8, 5);
            this.vfx.spawnFloatingText(f.x, f.y + 2.4, f.z, "BLOCKED", "#aad8ff");
            break;
          }
          const attacker = this.fighters.find((a) => a.id === p.ownerId) ?? null;
          const spd = Math.hypot(p.vx, p.vz) || 1;
          const hitTag = (p.kind === "star" || p.kind === "star_awk" || p.kind === "crystal") && p.wasInteracted ? "star_interact" : "normal";
          this.applyHit(attacker, f, p.damage, p.knockback, p.vx / spd, 0.45, p.vz / spd, p.anomalyId, false, hitTag);
          if (p.batchId > 0 && p.kind === "star" && attacker?.isPlayer) {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }
          if (p.kind === "balloon") {
            if (f.umbrellaTimer > 0) {
              f.vy = Math.max(f.vy, 14.5);
              f.spdBuffMult = Math.max(f.spdBuffMult, 1.35);
              f.spdBuffTimer = Math.max(f.spdBuffTimer, 4);
              this.events.onFusionDiscovered("FUSION_UMBRELLA_WIND");
              this.events.onInteraction("\u900F\u660E\u306A\u5098 \xD7 \u4E0A\u6607\u6C17\u6D41\uFF1A\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9");
            } else {
              f.zeroGTimer = 4.2;
              f.vy = Math.max(f.vy, 6.5);
              this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u7121\u91CD\u529B\u5316", "#dfe8f2");
            }
          } else if (p.kind === "remote") {
            const res = this.applyResistance(f, "invert");
            f.invertControlTimer = Math.max(0.9, 4.5 * res);
            if (attacker?.isAwakened) {
              f.vx = -f.vx * 1.3;
              f.vz = -f.vz * 1.3;
            }
            this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, `\u64CD\u4F5C\u53CD\u8EE2 (${Math.round(res * 100)}%)`, "#ff4d6d");
          } else if (p.kind === "dice_normal" || p.kind === "dice_awk") {
            if (p.diceSlowPct > 0) {
              const isNormal30 = p.kind === "dice_normal" && p.diceSlowPct === 30;
              const eff = this.applySlow(f, p.diceSlowPct / 100, 5, p.ownerId, isNormal30);
              this.vfx.spawnFloatingText(
                f.x,
                f.y + 2.3,
                f.z,
                `\u920D\u8DB3 -${Math.round(eff * 100)}% (\u62BD\u9078${p.diceSlowPct}%)`,
                "#c084fc"
              );
            } else {
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, "\u920D\u8DB3 0% (\u52B9\u679C\u306A\u3057)", "#9aa5b4");
            }
          } else if (p.kind === "bath_wave") {
            const t = p.bathTemp;
            if (t <= 10) {
              this.applySlow(f, 0.5, 4, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u6C37\u6C34 ${t}\u2103 \u920D\u8DB350%`, "#60d5ff");
            } else if (t <= 20) {
              this.applySlow(f, 0.3, 4, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u51B7\u6C34 ${t}\u2103 \u920D\u8DB330%`, "#38bdf8");
            } else if (t >= 36 && t <= 42) {
              f.hp = Math.min(f.maxHp, f.hp + 12);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u9069\u6E29 ${t}\u2103 +12HP`, "#34d399");
            } else if (t >= 43) {
              const extraDmg = t >= 71 ? 16 : t >= 51 ? 10 : 5;
              this.applyHit(attacker, f, extraDmg, 10, p.vx / spd, 0.35, p.vz / spd, "A-X07", false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.5, f.z, `\u71B1\u6E6F ${t}\u2103 -${extraDmg}`, "#ef4444");
            }
          }
          this.deactivateProjectile(p);
          break;
        }
      }
    }
  }
  updateFighter(f, dt, input) {
    if (!f.alive) {
      f.respawnTimer -= dt;
      f.root.visible = false;
      if (f.respawnTimer <= 0 && !f.isClone) {
        this.respawnFighter(f);
      }
      return;
    }
    f.root.visible = true;
    if (f.attackCd > 0) f.attackCd = Math.max(0, f.attackCd - dt);
    if (f.abilityCd > 0) f.abilityCd = Math.max(0, f.abilityCd - dt);
    if (f.qCd > 0) f.qCd = Math.max(0, f.qCd - dt);
    if (f.dashCd > 0) f.dashCd = Math.max(0, f.dashCd - dt);
    if (f.dashTimer > 0) f.dashTimer = Math.max(0, f.dashTimer - dt);
    if (f.ledgeCooldown > 0) f.ledgeCooldown = Math.max(0, f.ledgeCooldown - dt);
    if (f.knockbackTimer > 0) f.knockbackTimer = Math.max(0, f.knockbackTimer - dt);
    if (f.ukemiWindow > 0) f.ukemiWindow = Math.max(0, f.ukemiWindow - dt);
    if (f.attackAnim > 0) f.attackAnim = Math.max(0, f.attackAnim - dt);
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    if (f.supportParachuteCd > 0) f.supportParachuteCd = Math.max(0, f.supportParachuteCd - dt);
    if (f.supportSafetyCd > 0) f.supportSafetyCd = Math.max(0, f.supportSafetyCd - dt);
    if (f.slowTimer > 0) {
      f.slowTimer = Math.max(0, f.slowTimer - dt);
      if (f.slowTimer <= 0) {
        f.slowStrength = 0;
        f.slowSourceId = null;
        f.slowFromDice30 = false;
      }
    }
    if (f.atkBuffTimer > 0) {
      f.atkBuffTimer = Math.max(0, f.atkBuffTimer - dt);
      if (f.atkBuffTimer <= 0) f.atkBuffMult = 1;
    }
    if (f.spdBuffTimer > 0) {
      f.spdBuffTimer = Math.max(0, f.spdBuffTimer - dt);
      if (f.spdBuffTimer <= 0) f.spdBuffMult = 1;
    }
    if (f.atkSpdBuffTimer > 0) {
      f.atkSpdBuffTimer = Math.max(0, f.atkSpdBuffTimer - dt);
      if (f.atkSpdBuffTimer <= 0) f.atkSpdBuffMult = 1;
    }
    if (f.dmgReduceTimer > 0) {
      f.dmgReduceTimer = Math.max(0, f.dmgReduceTimer - dt);
      if (f.dmgReduceTimer <= 0) f.dmgReduceMult = 1;
    }
    if (f.sealTimer > 0) f.sealTimer = Math.max(0, f.sealTimer - dt);
    if (f.infectedTimer > 0) {
      f.infectedTimer = Math.max(0, f.infectedTimer - dt);
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.sealTimer > 0) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < 2.1 && Math.abs(other.y - f.y) < 1.8) {
          const res = this.applyResistance(other, "seal");
          other.sealTimer = Math.max(0.8, 3 * res);
          other.infectedTimer = Math.max(other.infectedTimer, 5);
          this.vfx.spawnFloatingText(other.x, other.y + 2.2, other.z, "\u80FD\u529B\u611F\u67D3\u30FB\u5C01\u5370", "#22c55e");
        }
      }
    }
    for (const cat of ["slow", "freeze", "invert", "warp", "seal"]) {
      const tr = f.resistances[cat];
      if (tr.resetTimer > 0) {
        tr.resetTimer -= dt;
        if (tr.resetTimer <= 0) {
          tr.resetTimer = 0;
          tr.stacks = 0;
        }
      }
    }
    if (f.diceSpinAnim > 0) {
      f.diceSpinAnim = Math.max(0, f.diceSpinAnim - dt);
      f.diceSpinMesh.visible = true;
      const d6 = f.diceSpinMesh.getObjectByName("SpinD6");
      const d100 = f.diceSpinMesh.getObjectByName("SpinD100");
      if (d6) d6.visible = !f.isAwakened;
      if (d100) d100.visible = f.isAwakened;
      f.diceSpinMesh.rotation.x += dt * 16;
      f.diceSpinMesh.rotation.y += dt * 21;
      f.diceSpinMesh.position.y = 2.45 + Math.sin(f.diceSpinAnim * 9) * 0.25;
    } else {
      f.diceSpinMesh.visible = false;
    }
    if (f.starShotTimer > 0) {
      f.starShotTimer = Math.max(0, f.starShotTimer - dt);
      const remainingStars = this.projectiles.some((p) => p.active && p.ownerId === f.id && p.kind === "star_awk");
      if (f.starShotTimer <= 0 || !remainingStars) {
        f.starShotTimer = 0;
        for (const p of this.projectiles) {
          if (p.active && p.ownerId === f.id && p.kind === "star_awk") {
            this.deactivateProjectile(p);
          }
        }
        f.abilityCd = 14;
      }
    }
    if (f.reflectTimer > 0) f.reflectTimer = Math.max(0, f.reflectTimer - dt);
    if (f.zeroGTimer > 0) f.zeroGTimer = Math.max(0, f.zeroGTimer - dt);
    if (f.phaseOutTimer > 0) f.phaseOutTimer = Math.max(0, f.phaseOutTimer - dt);
    if (f.phaseSafeTimer > 0) f.phaseSafeTimer = Math.max(0, f.phaseSafeTimer - dt);
    if (f.umbrellaTimer > 0) f.umbrellaTimer = Math.max(0, f.umbrellaTimer - dt);
    if (f.invertControlTimer > 0) f.invertControlTimer = Math.max(0, f.invertControlTimer - dt);
    if (f.dollFlashTimer > 0) f.dollFlashTimer = Math.max(0, f.dollFlashTimer - dt);
    if (f.bookmarkTimer > 0) {
      f.bookmarkTimer = Math.max(0, f.bookmarkTimer - dt);
      if (f.bookmarkTimer <= 0) f.bookmarkPos = null;
    }
    for (const [srcId, ts] of f.pullSources.entries()) {
      if (this.simTime - ts > 6) f.pullSources.delete(srcId);
    }
    if (f.history.length === 0 || this.simTime - f.history[f.history.length - 1].t >= 0.12) {
      f.history.push({ t: this.simTime, x: f.x, y: f.y, z: f.z, hp: f.hp });
      while (f.history.length > 35) f.history.shift();
    }
    f.shieldMesh.visible = f.reflectTimer > 0;
    f.umbrellaMesh.visible = f.umbrellaTimer > 0;
    f.root.scale.setScalar(f.phaseOutTimer > 0 || f.phaseSafeTimer > 0 ? 0.82 : 1);
    if (f.isAwakened) {
      f.awakenedHalo.rotation.y += dt * 2.4;
    }
    f.dollFreezeRatio = 0;
    if (f.anomalyId === "A-006" && !f.isAwakened && f.dollFlashTimer <= 0) {
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        const dx = f.x - other.x;
        const dz = f.z - other.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 18 && dist > 0.2) {
          const fx = Math.sin(other.yaw);
          const fz = Math.cos(other.yaw);
          const dot = dx / dist * fx + dz / dist * fz;
          if (dot > 0.65) {
            f.dollFreezeRatio = 0.82;
            break;
          }
        }
      }
    }
    let moveX = 0;
    let moveZ = 0;
    let wantJump = false;
    let wantDash = false;
    let wantUkemi = false;
    let wantAttack = false;
    let wantAbility = false;
    let wantQ = false;
    if (input) {
      const inv = f.invertControlTimer > 0 ? -1 : 1;
      const inX = input.moveX * inv;
      const inZ = input.moveZ * inv;
      const sin = Math.sin(input.cameraYaw);
      const cos = Math.cos(input.cameraYaw);
      moveX = -sin * inZ + cos * inX;
      moveZ = -cos * inZ - sin * inX;
      wantJump = input.jumpPressed;
      wantDash = input.dashPressed;
      wantUkemi = input.ukemiPressed;
      wantAttack = input.attackPressed;
      wantAbility = input.abilityPressed;
      wantQ = input.qPressed;
    } else {
      const ai = this.computeBotIntent(f, dt);
      moveX = ai.moveX;
      moveZ = ai.moveZ;
      wantJump = ai.jump;
      wantDash = ai.dash;
      wantAttack = ai.attack;
      wantAbility = ai.ability;
      wantQ = ai.qSkill;
    }
    if (f.ukemiWindow > 0 && (wantUkemi || wantJump || wantDash)) {
      f.ukemiWindow = 0;
      f.knockbackTimer = 0;
      f.vx *= 0.25;
      f.vz *= 0.25;
      f.vy = Math.max(f.vy, 6.2);
      f.invulnTimer = Math.max(f.invulnTimer, 0.35);
      if (f.isPlayer) this.audio.playUkemi();
      this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16777215, 0.4, 3.2, 0.28);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u53D7\u3051\u8EAB\uFF01", "#ffffff");
    }
    if (f.ledgeGrabTimer > 0 && f.ledgeGrabPos) {
      f.ledgeGrabTimer -= dt;
      f.vx = 0;
      f.vy = 0;
      f.vz = 0;
      f.x = f.ledgeGrabPos.x;
      f.y = f.ledgeGrabPos.y;
      f.z = f.ledgeGrabPos.z;
      if (wantJump) {
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.6;
        f.vy = 11.4;
        f.y += 0.6;
        f.airDashUsed = false;
        if (f.isPlayer) this.audio.playJump();
      } else if (wantAttack || wantAbility || f.ledgeGrabTimer <= 0) {
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.8;
        if (wantAttack && f.attackCd <= 0) {
          this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
        }
      }
      f.root.position.set(f.x, f.y, f.z);
      f.root.rotation.y = f.yaw;
      return;
    }
    let moveSpeed = f.isBoss ? 8.2 : 9.4;
    if (f.reflectTimer > 0 && !f.isAwakened) moveSpeed *= 0.55;
    if (f.starShotTimer > 0) moveSpeed *= 0.6;
    if (f.anomalyId === "A-006") {
      moveSpeed *= f.dollFreezeRatio > 0 ? 1 - f.dollFreezeRatio : 1.45;
    }
    if (f.phaseSafeTimer > 0) moveSpeed *= 1.55;
    if (f.dashTimer > 0) moveSpeed *= 1.85;
    if (f.spdBuffTimer > 0) moveSpeed *= f.spdBuffMult;
    if (f.slowTimer > 0) moveSpeed *= Math.max(0.15, 1 - f.slowStrength);
    let onIce = this.activeDisaster === "ABSOLUTE_ZERO";
    const extraAccel = new THREE4.Vector3(0, 0, 0);
    for (const z of this.zones) {
      const dx = f.x - z.x;
      const dz = f.z - z.z;
      const dist2D = Math.hypot(dx, dz);
      if (dist2D < z.radius) {
        if ((z.kind === "ice" || z.kind === "flash_freeze") && Math.abs(f.y - z.y) < 2.2) {
          onIce = true;
          if (z.kind === "flash_freeze" && f.id !== z.ownerId) {
            this.applySlow(f, 0.6, 1, z.ownerId, false);
          }
        } else if (z.kind === "gravity") {
          extraAccel.add(z.gravityDir);
          if (f.zeroGTimer > 0) {
            extraAccel.multiplyScalar(2.4);
            this.events.onInteraction("\u98A8\u8239 \xD7 \u91CD\u529B\u306E\u77F3\uFF1A\u6975\u9650\u91CD\u529B\u52A0\u901F");
          }
        } else if (z.kind === "singularity" && f.id !== z.ownerId) {
          const dist3 = Math.max(0.8, Math.hypot(dx, f.y - z.y, dz));
          extraAccel.x -= dx / dist3 * 28;
          extraAccel.y -= (f.y - z.y) / dist3 * 14;
          extraAccel.z -= dz / dist3 * 28;
          this.registerPullSource(f, z.ownerId);
        }
      }
    }
    const mLen = Math.hypot(moveX, moveZ);
    if (mLen > 0.05) {
      const nx = moveX / mLen;
      const nz = moveZ / mLen;
      if (f.knockbackTimer > 0) {
        f.vx += nx * 16.5 * dt;
        f.vz += nz * 16.5 * dt;
      } else {
        const accel = onIce ? 12 : f.grounded ? 52 : 22;
        f.vx += nx * moveSpeed * Math.min(1, accel * dt * 0.25);
        f.vz += nz * moveSpeed * Math.min(1, accel * dt * 0.25);
        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - f.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.yaw += diff * Math.min(1, dt * 14);
      }
    }
    const damping = onIce ? 0.985 : f.grounded ? 0.84 : 0.965;
    const dampPow = Math.pow(damping, dt * 60);
    f.vx *= dampPow;
    f.vz *= dampPow;
    if (wantJump && f.grounded) {
      f.vy = 11.2;
      f.grounded = false;
      if (f.isPlayer) this.audio.playJump();
    }
    const canAirDash = !f.grounded && !f.airDashUsed;
    if (wantDash && f.dashCd <= 0 && (f.grounded || canAirDash)) {
      const isAir = !f.grounded;
      if (isAir) f.airDashUsed = true;
      f.dashCd = 2.2;
      f.dashTimer = 0.24;
      const dx = mLen > 0.05 ? moveX / mLen : Math.sin(f.yaw);
      const dz = mLen > 0.05 ? moveZ / mLen : Math.cos(f.yaw);
      f.vx = dx * (isAir ? 18.5 : 20);
      f.vz = dz * (isAir ? 18.5 : 20);
      if (isAir) f.vy = Math.max(f.vy, 3.8);
      if (f.isPlayer) this.audio.playDash();
      this.vfx.spawnBurst(f.x, f.y + 0.6, f.z, isAir ? 3718648 : 16777215, 8, 4.5, 0.75, 0.25);
      if (isAir && f.isPlayer) {
        this.vfx.spawnFloatingText(f.x, f.y + 2, f.z, "\u7A7A\u4E2D\u30C0\u30C3\u30B7\u30E5", "#38bdf8");
      }
    }
    if (this.mode !== "LOBBY" && f.equippedSupport === "SUP_PARACHUTE" && f.supportParachuteCd <= 0 && !f.grounded && f.y < -2.5 && f.vy < -2) {
      f.supportParachuteCd = 25;
      f.vy = 12.8;
      f.umbrellaTimer = Math.max(f.umbrellaTimer, 3);
      this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 3718648, 0.4, 3.6, 0.35);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u975E\u5E38\u7528\u30D1\u30E9\u30B7\u30E5\u30FC\u30C8\u5C55\u958B\uFF01", "#38bdf8");
    }
    if (f.zeroGTimer > 0) {
      f.vy += (-1.2 + extraAccel.y) * dt;
      f.vy = Math.max(-2.5, Math.min(18, f.vy));
    } else {
      f.vx += (this.globalGravity.x + extraAccel.x) * dt;
      f.vy += (this.globalGravity.y + extraAccel.y) * dt;
      f.vz += (this.globalGravity.z + extraAccel.z) * dt;
      if (f.umbrellaTimer > 0 && f.vy < -3.5) {
        f.vy = -3.5;
      }
    }
    const prevY = f.y;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    f.grounded = false;
    if (f.phaseOutTimer <= 0 && this.map) {
      const allPlats = [...this.map.platforms, ...this.chalkPlatforms];
      for (const p of allPlats) {
        if (p.erasedTimer > 0 || p.corruptedTimer > 0) continue;
        const halfW = p.w * 0.5 + 0.38;
        const halfD = p.d * 0.5 + 0.38;
        const topY = p.y + p.h * 0.5;
        const botY = p.y - p.h * 0.5;
        const absX = Math.abs(f.x - p.x);
        const absZ = Math.abs(f.z - p.z);
        if (absX <= halfW && absZ <= halfD) {
          if (f.vy <= 0 && prevY >= topY - 0.55 && f.y <= topY + 0.08) {
            f.y = topY;
            f.vy = 0;
            f.grounded = true;
            f.airDashUsed = false;
            f.consecutiveLedgeGrabs = 0;
            if (p.isHiddenGoal && f.isPlayer) {
              this.events.onUnlockAnomaly("A-X05");
              this.events.onHiddenNodeReached(f.anomalyId);
            }
            if (p.isTemporary && f.isClone && f.ownerId) {
              const ownerClones = this.fighters.filter((c) => c.isClone && c.ownerId === f.ownerId);
              if (ownerClones.length < 3 && Math.random() < dt * 1.4) {
                this.spawnFighter(
                  `clone_dup_${f.ownerId}_${Math.floor(this.simTime * 100)}`,
                  `${f.name} [\u8907\u88FD]`,
                  false,
                  "A-001",
                  0,
                  { isClone: true, ownerId: f.ownerId, pos: new THREE4.Vector3(f.x + 1, f.y + 0.4, f.z) }
                );
                this.events.onFusionDiscovered("FUSION_EDIT_CLAY");
                this.events.onInteraction("\u30C1\u30E7\u30FC\u30AF \xD7 \u7C98\u571F\uFF1A\u5E7E\u4F55\u5B66\u30AF\u30ED\u30FC\u30F3\u5897\u6B96");
              }
            }
          } else if (f.vy > 0 && prevY + 1.75 <= botY + 0.3 && f.y + 1.75 >= botY) {
            f.y = botY - 1.75;
            f.vy = 0;
          }
        } else if (this.mode !== "LOBBY" && !f.isClone && f.ledgeCooldown <= 0 && f.vy < -1 && f.y < topY - 0.25 && f.y > topY - 1.65 && absX <= halfW + 0.75 && absZ <= halfD + 0.75) {
          f.ledgeGrabTimer = 1.8;
          f.ledgeGrabPos = new THREE4.Vector3(f.x, topY - 0.85, f.z);
          const invuln = Math.max(0.12, 0.75 - f.consecutiveLedgeGrabs * 0.25);
          f.consecutiveLedgeGrabs++;
          f.invulnTimer = Math.max(f.invulnTimer, invuln);
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          if (f.isPlayer) {
            this.vfx.spawnFloatingText(f.x, f.y + 2, f.z, "\u5D16\u3064\u304B\u307E\u308A [SPACE\u3067\u5FA9\u5E30]", "#eef2f7");
          }
          break;
        }
      }
    }
    if (this.mode === "LOBBY" && f.isPlayer) {
      const distFromOrigin = Math.hypot(f.x, f.z);
      const maxR = LOBBY_HALL_RADIUS - 0.9;
      if (distFromOrigin > maxR && distFromOrigin > 1e-3) {
        const s = maxR / distFromOrigin;
        f.x *= s;
        f.z *= s;
      }
      const cdx = f.x - LOBBY_CENTER_POS.x;
      const cdz = f.z - LOBBY_CENTER_POS.z;
      const cDist = Math.hypot(cdx, cdz);
      const minCenterR = LOBBY_CENTER_POS.radius + 0.55;
      if (cDist < minCenterR) {
        const nx = cDist > 1e-3 ? cdx / cDist : 0;
        const nz = cDist > 1e-3 ? cdz / cDist : 1;
        f.x = LOBBY_CENTER_POS.x + nx * minCenterR;
        f.z = LOBBY_CENTER_POS.z + nz * minCenterR;
      }
    }
    if (wantAttack && f.attackCd <= 0) {
      this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
    }
    const hasQSkill = f.anomalyId === "A-X06" || f.anomalyId === "A-021" || f.anomalyId === "A-X07";
    if (wantQ && hasQSkill && f.qCd <= 0 && f.sealTimer <= 0) {
      this.performQSkill(f, input ? input.cameraYaw : f.yaw);
    }
    if (wantAbility && f.sealTimer <= 0) {
      if (f.anomalyId === "A-X06" && f.isAwakened && f.starShotTimer > 0) {
        this.triggerCrystalBurst(f);
      } else if (f.abilityCd <= 0) {
        this.performAbility(f, input ? input.cameraYaw : f.yaw);
      }
    }
    if (this.map && f.y < this.map.voidY) {
      if (this.mode === "LOBBY") {
        const sp = this.map.spawns[0] ?? new THREE4.Vector3(0, 1.5, 15.5);
        f.x = sp.x;
        f.y = sp.y;
        f.z = sp.z;
        f.vx = 0;
        f.vy = 0;
        f.vz = 0;
      } else {
        this.eliminateFighter(f, true);
        return;
      }
    }
    f.root.position.set(f.x, f.y, f.z);
    f.root.rotation.y = f.yaw;
    const hSpeed = Math.hypot(f.vx, f.vz);
    if (f.grounded && hSpeed > 0.6) {
      f.walkPhase += dt * Math.min(14, hSpeed * 1.35);
    } else {
      f.walkPhase *= 0.9;
    }
    const swing = Math.sin(f.walkPhase) * 0.55;
    if (f.leftLeg) f.leftLeg.rotation.x = swing;
    if (f.rightLeg) f.rightLeg.rotation.x = -swing;
    if (f.leftArm) f.leftArm.rotation.x = -swing * 0.7;
    if (f.rightArm) {
      if (f.attackAnim > 0) {
        f.rightArm.rotation.x = -Math.sin(f.attackAnim / 0.22 * Math.PI) * 1.9;
      } else {
        f.rightArm.rotation.x = swing * 0.7;
      }
    }
  }
  getCooldownScale(f) {
    let scale = 1;
    if (f.equippedSupport === "SUP_BATTERY") scale *= 0.88;
    if (this.activeDisaster === "ANOMALY_ECLIPSE") scale *= 0.78;
    return scale;
  }
  performNormalAttack(f, aimYaw) {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const atkSpd = f.atkSpdBuffTimer > 0 ? f.atkSpdBuffMult : 1;
    f.attackCd = def.attackCooldown / Math.max(0.5, atkSpd);
    f.attackAnim = 0.22;
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) f.yaw = Math.atan2(fx, fz);
    if (f.isPlayer) this.audio.playAttack();
    const fxCol = f.isAwakened ? AWAKENING_MAP[f.anomalyId]?.auraColor ?? def.color : def.color;
    this.vfx.spawnBurst(f.x + fx * 1.2, f.y + 1.1, f.z + fz * 1.2, fxCol, f.isAwakened ? 9 : 5, 4, 0.75, 0.2);
    if (f.anomalyId === "A-X06") {
      this.spawnSlashEffect(f.x + fx * 1.6, f.y + 1.15, f.z + fz * 1.6, Math.atan2(fx, fz), f.isAwakened ? 2.6 : 1.8, 0.4, false);
    }
    let dmg = def.damage * (f.atkBuffTimer > 0 ? f.atkBuffMult : 1);
    let kb = def.knockback;
    if (this.activeDisaster === "ANOMALY_ECLIPSE") {
      dmg *= 1.25;
      kb *= 1.15;
    }
    if (f.anomalyId === "A-006" && f.dollFreezeRatio <= 0) {
      dmg *= 1.6;
      kb *= 1.35;
    }
    if (f.superKnockbackReady) {
      kb *= f.isAwakened ? 4.2 : 3.5;
      dmg *= 1.7;
      f.superKnockbackReady = false;
      this.spawnTelegraph(f.x + fx * 1.6, f.y, f.z + fz * 1.6, 3.2, 16711714, 0.28);
      this.vfx.spawnRing(f.x + fx * 1.4, f.y + 1, f.z + fz * 1.4, 16711714, 0.6, 9.5, 0.45);
      this.events.onToast(f.isAwakened ? "\u4E00\u4E07\u500D\u51FA\u529B\u30D2\u30C3\u30C8\uFF01" : "\u767E\u500D\u51FA\u529B\u30D2\u30C3\u30C8\uFF01");
    }
    if (this.voidWarden.active && f.isPlayer) {
      const bdx = this.voidWarden.x - f.x;
      const bdz = this.voidWarden.z - f.z;
      const bDist = Math.hypot(bdx, bdz);
      if (bDist <= def.range + this.voidWarden.hitRadius + 0.8) {
        this.voidWarden.applyDamage(dmg);
        this.vfx.spawnBurst(this.voidWarden.x, this.voidWarden.y + 2, this.voidWarden.z, 16777215, 10, 8);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.2, this.voidWarden.z, `-${Math.round(dmg)}`, "#ffffff");
        this.audio.playHit(false);
      }
    }
    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (f.isClone && target.id === f.ownerId) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= def.range + 0.5 && Math.abs(dy) < 2.2) {
        const dot = dist > 0.05 ? dx / dist * fx + dz / dist * fz : 1;
        if (dot > 0.15) {
          if (target.reflectTimer > 0) {
            this.audio.playAbility("A-002");
            this.vfx.spawnRing(target.x, target.y + 1.1, target.z, 9232639, 0.5, 4, 0.3);
            if (target.isPlayer) this.events.onReflectHit(target.anomalyId);
            this.applyHit(target, f, dmg * 1.2, kb * 1.25, -fx, 0.5, -fz, target.anomalyId, false);
            continue;
          }
          let finalDmg = dmg;
          let finalKb = kb;
          if (f.anomalyId === "A-011") {
            const scale = Math.max(0.7, Math.min(2.2, dist / 2.2));
            finalDmg *= scale;
            finalKb *= scale;
          }
          this.applyHit(f, target, finalDmg, finalKb, fx, 0.48, fz, f.anomalyId, false);
          if (f.isPlayer) this.events.onMasteryXp(f.anomalyId, 4);
        }
      }
    }
  }
  performQSkill(f, aimYaw) {
    const cdScale = this.getCooldownScale(f);
    if (f.anomalyId === "A-021") {
      f.qCd = 15 * cdScale;
      f.diceSpinAnim = 0.85;
      f.lastDiceRollTime = this.simTime;
      f.lastDiceWasAwakened = f.isAwakened;
      if (f.isPlayer) {
        this.events.onAbilityUse("A-021");
        this.events.onMasteryXp("A-021", 8);
      }
      if (!f.isAwakened) {
        const roll = Math.floor(Math.random() * 6) + 1;
        f.lastDiceRoll = roll;
        let label = "";
        let tier = "neutral";
        if (f.isPlayer) {
          if (roll === 6) {
            f.diceConsecSix++;
            this.events.onDiceQuestProgress("consec_six", f.diceConsecSix);
          } else {
            f.diceConsecSix = 0;
          }
          f.diceBetQUses++;
          this.events.onDiceQuestProgress("bet_update", Math.min(30, f.diceBetQUses) + Math.min(20, f.diceBetKills));
        }
        if (roll === 1) {
          label = "\u81EA\u5206\u306B10\u30C0\u30E1\u30FC\u30B8";
          tier = "fumble";
          if (this.mode !== "LOBBY") {
            f.hp = Math.max(1, f.hp - 10);
            f.damageTaken += 10;
          }
          f.diceOneHurtTime = this.simTime;
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15082543, 16, 8);
          if (f.isPlayer) this.audio.playDiceFumble1();
        } else if (roll === 2) {
          label = "\u81EA\u5206\u306E\u79FB\u52D5\u901F\u5EA6 5\u79D2\u959320%\u4F4E\u4E0B";
          tier = "bad";
          f.slowStrength = Math.max(f.slowStrength, 0.2);
          f.slowTimer = Math.max(f.slowTimer, 5);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 6583435, 0.5, 4, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 3) {
          label = "\u901A\u5E38\u653B\u6483\u529B 10\u79D2\u959320%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 16347926, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 4) {
          label = "\u79FB\u52D5\u901F\u5EA6 10\u79D2\u959330%\u4E0A\u6607";
          tier = "good";
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3718648, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 5) {
          label = "HP\u309230\u56DE\u5FA9";
          tier = "good";
          f.hp = Math.min(f.maxHp, f.hp + 30);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3462041, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else {
          label = "\u653B\u6483\u529B\uFF06\u79FB\u52D5\u901F\u5EA6 10\u79D2\u959350%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 12616956, 0.5, 6.2, 0.5);
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15324671, 22, 9);
          if (f.isPlayer) this.audio.playUnlock();
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(f.x, f.y + 2.6, f.z, `1D6: [${roll}] ${label}`, tier === "bad" || tier === "fumble" ? "#ff4752" : "#c084fc");
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, false, label, tier);
        }
      } else {
        const roll = Math.floor(Math.random() * 100) + 1;
        f.lastDiceRoll = roll;
        let label = "";
        let tier = "neutral";
        if (roll <= 5) {
          label = roll === 1 ? "\u5927\u5931\u6557\uFF01\u81EA\u5206\u306B20\u30C0\u30E1\u30FC\u30B8" : "\u81EA\u5206\u306B20\u30C0\u30E1\u30FC\u30B8";
          tier = roll === 1 ? "fumble" : "bad";
          if (this.mode !== "LOBBY") {
            f.hp = Math.max(1, f.hp - 20);
            f.damageTaken += 20;
          }
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15082543, roll === 1 ? 30 : 16, 10);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 10033947, 0.5, roll === 1 ? 8 : 4.5, 0.5);
          if (f.isPlayer) {
            if (roll === 1) {
              this.audio.playDiceFumble1();
              this.vfx.addShake(0.75);
            } else {
              this.audio.playDiceRoll();
            }
          }
        } else if (roll <= 15) {
          label = "5\u79D2\u9593 \u79FB\u52D5\u901F\u5EA630%\u4F4E\u4E0B";
          tier = "bad";
          f.slowStrength = Math.max(f.slowStrength, 0.3);
          f.slowTimer = Math.max(f.slowTimer, 5);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 25) {
          label = "HP\u309210\u56DE\u5FA9";
          tier = "good";
          f.hp = Math.min(f.maxHp, f.hp + 10);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3462041, 0.4, 4.2, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 40) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B20%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 55) {
          label = "10\u79D2\u9593 \u79FB\u52D5\u901F\u5EA630%\u4E0A\u6607";
          tier = "good";
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 70) {
          label = "10\u79D2\u9593 \u653B\u6483\u901F\u5EA640%\u4E0A\u6607";
          tier = "good";
          f.atkSpdBuffMult = Math.max(f.atkSpdBuffMult, 1.4);
          f.atkSpdBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 80) {
          label = "10\u79D2\u9593 \u53D7\u3051\u308B\u30C0\u30E1\u30FC\u30B850%\u8EFD\u6E1B";
          tier = "good";
          f.dmgReduceMult = Math.min(f.dmgReduceMult, 0.5);
          f.dmgReduceTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 6333946, 0.5, 5, 0.45);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 90) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B\uFF06\u79FB\u52D5\u901F\u5EA650%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 12616956, 0.5, 6, 0.45);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 95) {
          label = "HP\u3092\u5168\u56DE\u5FA9";
          tier = "good";
          f.hp = f.maxHp;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 3462041, 0.5, 6.5, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 99) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B2\u500D";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 2);
          f.atkBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 16347926, 0.5, 7, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else {
          label = "\u5927\u6210\u529F\u300C\u904B\u547D\u306E\u795D\u798F\u300D\u5168\u5F37\u5316\u767A\u52D5\uFF01";
          tier = "crit";
          f.hp = f.maxHp;
          f.atkBuffMult = 2;
          f.atkBuffTimer = 10;
          f.spdBuffMult = 1.5;
          f.spdBuffTimer = 10;
          f.atkSpdBuffMult = 1.5;
          f.atkSpdBuffTimer = 10;
          f.dmgReduceMult = 0.5;
          f.dmgReduceTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16436245, 0.8, 12, 0.75);
          this.vfx.spawnRing(f.x, f.y + 1.5, f.z, 16777215, 0.4, 9, 0.6);
          this.vfx.spawnBurst(f.x, f.y + 1.4, f.z, 16436245, 42, 14, 1.4, 0.85);
          if (f.isPlayer) {
            this.audio.playDiceCrit100();
            this.vfx.addShake(0.85);
          }
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(
          f.x,
          f.y + 2.7,
          f.z,
          `1D100: [${roll}] ${label}`,
          tier === "crit" ? "#facc15" : tier === "fumble" || tier === "bad" ? "#ff4752" : "#e9d5ff"
        );
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, true, label, tier);
        }
      }
      return;
    }
    if (f.anomalyId === "A-X07") {
      f.qCd = 20 * cdScale;
      const fx2 = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
      const fz2 = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
      const tx = f.x + fx2 * 3.8;
      const ty = f.y;
      const tz = f.z + fz2 * 3.8;
      if (f.isPlayer) {
        this.audio.playWaterSplash();
        this.events.onAbilityUse("A-X07");
      }
      if (f.isAwakened && f.isPlayer) {
        const tempA = Math.floor(Math.random() * 100) + 1;
        const tempB = Math.floor(Math.random() * 100) + 1;
        this.pendingBathChoice = {
          active: true,
          ownerId: f.id,
          x: tx,
          y: ty,
          z: tz,
          tempA,
          tempB,
          remaining: 5
        };
        this.events.onToast(`\u6E29\u6CC9\u30AC\u30C1\u30E3\u62BD\u9078\uFF1A[1] ${tempA}\u2103 / [2] ${tempB}\u2103 \u3092\u9078\u629E\uFF01`);
      } else {
        const temp = Math.floor(Math.random() * 100) + 1;
        this.summonBathtub(f, tx, ty, tz, temp, f.isAwakened, false);
      }
      return;
    }
    if (f.anomalyId !== "A-X06") return;
    const isAwk = f.isAwakened;
    const width = isAwk ? 5 : 2;
    const length = 3;
    f.qCd = (isAwk ? 6 : 5) * cdScale;
    f.attackAnim = 0.24;
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    const yaw = Math.atan2(fx, fz);
    if (f.isPlayer) {
      f.yaw = yaw;
      this.audio.playAbility("A-X06");
      this.events.onAbilityUse("A-X06");
      this.events.onMasteryXp("A-X06", 6);
    }
    this.spawnSlashEffect(f.x + fx * (length * 0.55), f.y + 1.15, f.z + fz * (length * 0.55), yaw, width, length, true);
    this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1.15, f.z + fz * 1.8, 16777215, isAwk ? 18 : 10, 7, 0.9, 0.28);
    const rx = fz;
    const rz = -fx;
    const hitIds = /* @__PURE__ */ new Set();
    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (hitIds.has(target.id)) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -0.4 && fwd <= length + 0.55 && lat <= width * 0.5 + 0.45 && Math.abs(dy) <= 2.4) {
        hitIds.add(target.id);
        this.applyHit(f, target, 12, isAwk ? 17 : 14, fx, 0.48, fz, "A-X06", false, "x_slash");
      }
    }
    if (this.voidWarden.active && f.isPlayer) {
      const dx = this.voidWarden.x - f.x;
      const dz = this.voidWarden.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -1 && fwd <= length + this.voidWarden.hitRadius + 0.5 && lat <= width * 0.5 + this.voidWarden.hitRadius) {
        this.voidWarden.applyDamage(12);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.4, this.voidWarden.z, "-12 [X-SLASH]", "#ffffff");
        this.audio.playHit(true);
      }
    }
  }
  triggerCrystalBurst(f) {
    if (f.starShotTimer <= 0) return;
    const stars = this.projectiles.filter((p) => p.active && p.ownerId === f.id && p.kind === "star_awk");
    f.starShotTimer = 0;
    f.abilityCd = 14;
    if (stars.length === 0) return;
    if (f.isPlayer) {
      this.audio.playAbility("A-X06");
      this.vfx.addShake(0.45);
      this.events.onToast("CRYSTAL BURST // \u7D50\u6676\u5206\u88C2\u767A\u52D5\uFF01");
    }
    for (const st of stars) {
      const sx = st.x, sy = st.y, sz = st.z;
      st.active = false;
      st.mesh.visible = false;
      this.vfx.spawnRing(sx, sy, sz, 16777215, 0.3, 3.2, 0.25);
      for (let k = 0; k < 5; k++) {
        const ang = k / 5 * Math.PI * 2;
        this.spawnProjectile(
          f,
          "A-X06",
          "crystal",
          Math.sin(ang),
          0,
          Math.cos(ang),
          20,
          3,
          6,
          16777215,
          0,
          { ox: sx, oy: sy, oz: sz, life: 0.65, maxDist: 5.4, scale: 0.62 }
        );
      }
    }
  }
  performAbility(f, aimYaw, overrideAnomalyId) {
    const aid = overrideAnomalyId ?? f.anomalyId;
    const def = ANOMALY_MAP[aid] || ANOMALIES[0];
    const awk = AWAKENING_MAP[aid];
    const useAwakened = !overrideAnomalyId && f.isAwakened && Boolean(awk);
    if (!overrideAnomalyId && !(aid === "A-X06" && useAwakened)) {
      f.abilityCd = (useAwakened && awk ? awk.cooldown : def.cooldown) * this.getCooldownScale(f);
    }
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) {
      f.yaw = Math.atan2(fx, fz);
      this.audio.playAbility(aid);
      if (!overrideAnomalyId) {
        this.events.onAbilityUse(aid);
        this.events.onMasteryXp(aid, 7);
      }
    }
    if (useAwakened && awk) {
      this.performAwakenedAbility(f, aimYaw, aid, fx, fz, awk.auraColor);
      return;
    }
    switch (aid) {
      case "A-001":
        this.spawnProjectile(f, aid, "wave", fx, 0, fz, 22, 14, 17, def.color);
        this.vfx.spawnRing(f.x + fx * 1.2, f.y + 1, f.z + fz * 1.2, def.color, 0.4, 3.2, 0.3);
        break;
      case "A-002":
        f.reflectTimer = 2.2;
        f.reflectMulti = false;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 9232639, 0.5, 3.5, 0.35);
        break;
      case "A-003": {
        const targetTime = this.simTime - 3;
        let sample = f.history[0];
        for (const h of f.history) {
          if (h.t <= targetTime) sample = h;
        }
        if (sample) {
          const wasFallingOut = f.y < -2.2 && sample.y >= -0.5;
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 16762967, 14, 7);
          f.x = sample.x;
          f.y = sample.y + 0.25;
          f.z = sample.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16762967, 0.5, 4.2, 0.4);
          if (wasFallingOut && f.isPlayer) {
            this.events.onClockSurvive();
            this.events.onToast("\u58CA\u308C\u305F\u6642\u8A08\uFF1A\u5834\u5916\u843D\u4E0B\u304B\u3089\u751F\u9084\uFF01");
          }
        }
        break;
      }
      case "A-004":
        this.spawnProjectile(f, aid, "balloon", fx, 0.05, fz, 19, 8, 10, 16054266);
        break;
      case "A-005": {
        const roll = Math.floor(Math.random() * 5);
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 16720435, 0.6, 11, 0.5);
        this.vfx.addShake(0.75);
        if (roll === 0) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5168\u65B9\u4F4D\u5927\u5439\u98DB\u30D0\u30FC\u30B9\u30C8\uFF01");
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 13) this.applyHit(f, t, 22, 27, dx / (d || 1), 0.72, dz / (d || 1), aid, true);
          }
        } else if (roll === 1) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5C40\u6240\u7121\u91CD\u529B\u30D5\u30A3\u30FC\u30EB\u30C9\uFF01");
          for (const t of this.fighters) {
            if (t.alive && Math.hypot(t.x - f.x, t.z - f.z) < 12) {
              t.zeroGTimer = 4;
              t.vy = 9.5;
            }
          }
        } else if (roll === 2) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u66B4\u8D70\u885D\u6483\uFF08\u81EA\u50B7\uFF0B\u5E83\u57DF\u5439\u98DB\uFF09");
          f.hp = Math.max(10, f.hp - 12);
          f.vy = 13;
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 10) this.applyHit(f, t, 26, 25, dx / (d || 1), 0.7, dz / (d || 1), aid, true);
          }
        } else if (roll === 3) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u8D85\u5E83\u57DF\u6C37\u7D50\u6CE2\uFF01");
          this.spawnZone(f.id, "ice", f.x, f.y, f.z, 10.5, 7, new THREE4.Vector3(), 8118527);
        } else {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5168\u65B9\u4F4D\u30BD\u30CB\u30C3\u30AF\u9023\u5C04\uFF01");
          for (let k = 0; k < 6; k++) {
            const ang = k / 6 * Math.PI * 2;
            this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 20, 18, 22, 16720435);
          }
        }
        break;
      }
      case "A-006":
        f.dollFlashTimer = 3.2;
        f.vx += fx * 15;
        f.vz += fz * 15;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 14206386, 0.5, 6.5, 0.35);
        break;
      case "A-007": {
        for (let i = this.portals.length - 1; i >= 0; i--) {
          if (this.portals[i].ownerId === f.id) {
            this.dynamicGroup.remove(this.portals[i].meshA);
            this.dynamicGroup.remove(this.portals[i].meshB);
            this.portals.splice(i, 1);
          }
        }
        const posA = new THREE4.Vector3(f.x + fx * 2.2, f.y + 1.3, f.z + fz * 2.2);
        const posB = new THREE4.Vector3(f.x + fx * 13.5, f.y + 2.2, f.z + fz * 13.5);
        const pGeo = new THREE4.TorusGeometry(1.1, 0.14, 10, 24);
        const mA = new THREE4.Mesh(pGeo, new THREE4.MeshBasicMaterial({ color: 4114687 }));
        const mB = new THREE4.Mesh(pGeo, new THREE4.MeshBasicMaterial({ color: 16729938 }));
        mA.position.copy(posA);
        mB.position.copy(posB);
        this.dynamicGroup.add(mA);
        this.dynamicGroup.add(mB);
        this.portals.push({ ownerId: f.id, a: posA, b: posB, life: 11, meshA: mA, meshB: mB });
        f.x = posB.x;
        f.y = posB.y;
        f.z = posB.z;
        this.vfx.spawnRing(posB.x, posB.y, posB.z, 4114687, 0.4, 3.5, 0.35);
        break;
      }
      case "A-008":
        f.phaseOutTimer = 1.6;
        this.vfx.spawnBurst(f.x, f.y + 1, f.z, 10135746, 12, 5);
        break;
      case "A-009": {
        const copied = f.copiedAnomalyId;
        if (copied && copied !== "A-009") {
          if (copied === "A-003") this.events.onInteraction("\u7A7A\u767D\u306E\u56F3\u9451 \xD7 \u58CA\u308C\u305F\u6642\u8A08\uFF1A\u6642\u9593\u5DFB\u304D\u623B\u3057\u8EE2\u5199");
          else this.events.onInteraction(`\u7A7A\u767D\u306E\u56F3\u9451\uFF1A${ANOMALY_MAP[copied]?.name ?? copied} \u3092\u8EE2\u5199\u767A\u52D5`);
          this.performAbility(f, aimYaw, copied);
        } else {
          this.spawnProjectile(f, aid, "wave", fx, 0, fz, 20, 12, 14, 16777215);
        }
        break;
      }
      case "A-010": {
        const nearPuddle = this.waterPuddles.find((wp) => Math.hypot(wp.x - f.x, wp.z - f.z) < 9.5);
        if (nearPuddle) {
          this.spawnZone(f.id, "flash_freeze", nearPuddle.x, nearPuddle.y + 0.08, nearPuddle.z, 10.5, 9, new THREE4.Vector3(), 3718648);
          this.vfx.spawnRing(nearPuddle.x, nearPuddle.y + 0.3, nearPuddle.z, 3718648, 0.6, 10.5, 0.5);
          this.events.onInteraction("\u6B69\u304F\u51B7\u8535\u5EAB \xD7 \u6C34\u305F\u307E\u308A\uFF1A\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9");
          this.events.onFusionDiscovered("FUSION_FRIDGE_WATER");
        } else {
          this.spawnZone(f.id, "ice", f.x, f.y + 0.08, f.z, 7.5, 8, new THREE4.Vector3(), 8118527);
          this.vfx.spawnRing(f.x, f.y + 0.2, f.z, 8118527, 0.6, 7.5, 0.45);
        }
        break;
      }
      case "A-011": {
        this.vfx.spawnBurst(f.x + fx * 6, f.y + 1.1, f.z + fz * 6, 14015976, 10, 6);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 18 && Math.abs(t.y - f.y) < 2.5) {
            const dot = dx / (dist || 1) * fx + dz / (dist || 1) * fz;
            if (dot > 0.88) {
              const mult = Math.max(0.7, Math.min(2.3, dist / 6.5));
              this.applyHit(f, t, 14 * mult, 15 * mult, fx, 0.45, fz, aid, false);
              this.vfx.spawnFloatingText(t.x, t.y + 2.3, t.z, `${dist.toFixed(1)}m x${mult.toFixed(1)}`, "#d5dde8");
            }
          }
        }
        break;
      }
      case "A-012":
        f.umbrellaTimer = 4.5;
        f.vy = Math.max(f.vy, 9.8);
        f.grounded = false;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 11196671, 0.5, 4, 0.35);
        this.spawnWaterPuddle(f.id, f.x, f.y, f.z, 3.2, 16);
        break;
      case "A-013": {
        this.spawnTelegraph(f.x, f.y, f.z, 8.5, 16739125, 0.24);
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, 16739125, 0.8, 8.5, 0.42);
        this.vfx.addShake(0.45);
        const blastAt = (bx, bz) => {
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
            const dx = t.x - bx, dz = t.z - bz, dist = Math.hypot(dx, dz);
            if (dist < 8.5) {
              if (t.umbrellaTimer > 0) {
                t.vy = Math.max(t.vy, 14.5);
                t.spdBuffMult = Math.max(t.spdBuffMult, 1.35);
                t.spdBuffTimer = Math.max(t.spdBuffTimer, 4);
                this.events.onFusionDiscovered("FUSION_UMBRELLA_WIND");
                this.events.onInteraction("\u900F\u660E\u306A\u5098 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\uFF1A\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9");
              } else {
                this.applyHit(f, t, 15, 21, dx / (dist || 1), 0.55, dz / (dist || 1), aid, false);
              }
            }
          }
        };
        blastAt(f.x, f.z);
        for (const pr of this.portals) {
          const dA = Math.hypot(f.x - pr.a.x, f.z - pr.a.z);
          const dB = Math.hypot(f.x - pr.b.x, f.z - pr.b.z);
          if (dA < 6 || dB < 6) {
            const out = dA < dB ? pr.b : pr.a;
            this.vfx.spawnRing(out.x, out.y, out.z, 16739125, 0.8, 9, 0.45);
            blastAt(out.x, out.z);
            this.events.onFusionDiscovered("FUSION_DOOR_RADIO");
            this.events.onInteraction("\u884C\u304D\u5148\u306E\u306A\u3044\u6249 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\uFF1A\u5171\u9CF4\u7A7A\u9593\u7832");
            break;
          }
        }
        break;
      }
      case "A-014": {
        const repel = f.magnetRepelNext;
        f.magnetRepelNext = !f.magnetRepelNext;
        const col = repel ? 16729938 : 5155038;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, repel ? 0.8 : 9, repel ? 10.5 : 0.8, 0.4);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 11.5 && dist > 0.2) {
            const nx = dx / dist, nz = dz / dist;
            const onIce = this.zones.some((z) => (z.kind === "ice" || z.kind === "flash_freeze") && Math.hypot(t.x - z.x, t.z - z.z) < z.radius);
            const boost = onIce ? 2.1 : 1;
            if (onIce) this.events.onInteraction("\u51B7\u8535\u5EAB \xD7 \u78C1\u77F3\uFF1A\u6C37\u7D50\u8D85\u9AD8\u901F\u6ED1\u8D70");
            if (repel) {
              t.vx += nx * 19 * boost;
              t.vy += 4.5;
              t.vz += nz * 19 * boost;
            } else {
              t.vx -= nx * 18 * boost;
              t.vy += 3;
              t.vz -= nz * 18 * boost;
              this.registerPullSource(t, f.id);
            }
          }
        }
        break;
      }
      case "A-015": {
        const probeX = f.x + fx * 6.5, probeZ = f.z + fz * 6.5;
        const candidates = [...this.map?.platforms ?? [], ...this.chalkPlatforms];
        let best = null;
        let bestD = 9.5;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          const d = Math.hypot(p.x - probeX, p.z - probeZ);
          if (d < bestD) {
            bestD = d;
            best = p;
          }
        }
        if (best) {
          best.erasedTimer = 5;
          this.vfx.spawnBurst(best.x, best.y + 0.5, best.z, 15856629, 16, 7);
          if (best.isTemporary) this.events.onInteraction("\u6D88\u3057\u30B4\u30E0 \xD7 \u30C1\u30E7\u30FC\u30AF\uFF1A\u7A7A\u4E2D\u8DB3\u5834\u62B9\u6D88");
        }
        break;
      }
      case "A-016":
        this.spawnChalkPlatform(f.x + fx * 3.4, f.y + (f.grounded ? 1.4 : -0.4), f.z + fz * 3.4, 9.5);
        break;
      case "A-017":
        this.spawnProjectile(f, aid, "remote", fx, 0, fz, 17, 10, 11, 16731501);
        break;
      case "A-018": {
        let best = null;
        let bestD = 14;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) this.createTether(f, best, 6, 6.8);
        break;
      }
      case "A-019": {
        const existing = this.fighters.find((c) => c.isClone && c.ownerId === f.id);
        if (existing) existing.cloneLife = 0;
        f.hp = Math.max(10, f.hp - 10);
        this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}`, `${f.name} [\u5206\u8EAB]`, false, "A-001", 0, {
          isClone: true,
          ownerId: f.id,
          pos: new THREE4.Vector3(f.x + fx * 1.8, f.y + 0.5, f.z + fz * 1.8)
        });
        this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1, f.z + fz * 1.8, 12107980, 14, 6);
        break;
      }
      case "A-020":
        this.spawnZone(f.id, "gravity", f.x + fx * 6.5, f.y + 1.5, f.z + fz * 6.5, 6.5, 6, new THREE4.Vector3(fx * 12, 34, fz * 12), 10182117);
        break;
      case "A-021": {
        const slowPct = Math.floor(Math.random() * 31);
        this.spawnProjectile(
          f,
          aid,
          "dice_normal",
          fx,
          0.02,
          fz,
          24,
          8,
          10,
          11032055,
          0,
          { diceSlowPct: slowPct, life: 2.8 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 11032055, 0.3, 2.5, 0.25);
        break;
      }
      case "A-X01":
        f.reflectTimer = 2.8;
        f.reflectMulti = true;
        for (const off of [-0.35, 0, 0.35]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "mirror_bolt", Math.sin(ang), 0, Math.cos(ang), 25, 16, 17, 10416383);
        }
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 10416383, 0.5, 6, 0.4);
        break;
      case "A-X02":
        this.spawnZone(f.id, "singularity", f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 12, 4.8, new THREE4.Vector3(), 16726116);
        break;
      case "A-X03":
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE4.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 20;
          f.abilityCd = 1;
          this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 62932, 0.4, 3, 0.4);
          if (f.isPlayer) this.events.onToast("\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332\uFF1A\u73FE\u5728\u5EA7\u6A19\u3092\u523B\u5370");
        } else {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 62932, 14, 7);
          f.x = f.bookmarkPos.x;
          f.y = f.bookmarkPos.y + 0.3;
          f.z = f.bookmarkPos.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.bookmarkPos = null;
          f.bookmarkTimer = 0;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 62932, 0.5, 7, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d = Math.hypot(t.x - f.x, t.z - f.z);
            if (d < 6.5) this.applyHit(f, t, 16, 19, (t.x - f.x) / (d || 1), 0.6, (t.z - f.z) / (d || 1), aid, false);
          }
        }
        break;
      case "A-X04":
        f.superKnockbackReady = true;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711714, 0.5, 5.5, 0.45);
        if (f.isPlayer) this.events.onToast("\u767E\u500D\u30DC\u30BF\u30F3\u88C5\u586B\uFF1A\u6B21\u306E\u901A\u5E38\u653B\u6483\u304C\u6975\u9650\u5439\u98DB\u5316\uFF01");
        break;
      case "A-X05": {
        let best = null;
        let bestD = 26;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          const res = this.applyResistance(best, "warp");
          const tx = best.x, ty = best.y, tz = best.z;
          const tvx = best.vx, tvy = best.vy, tvz = best.vz;
          best.x = f.x;
          best.y = f.y;
          best.z = f.z;
          best.vx = f.vx * res;
          best.vy = f.vy;
          best.vz = f.vz * res;
          f.x = tx;
          f.y = ty;
          f.z = tz;
          f.vx = tvx;
          f.vy = tvy;
          f.vz = tvz;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711765, 0.4, 5, 0.4);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, 16711765, 0.4, 5, 0.4);
          if (f.isPlayer) this.events.onToast("ERROR // \u5EA7\u6A19\u30FB\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u7F6E\u63DB\u5B8C\u4E86");
        }
        break;
      }
      case "A-X06": {
        const baseAng = Math.atan2(fx, fz);
        const batchId = this.nextStarBatchId++;
        for (const off of [-0.12, 0, 0.12]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f,
            aid,
            "star",
            Math.sin(a),
            0,
            Math.cos(a),
            23,
            8,
            10,
            16777215,
            0,
            { batchId, scale: 0.9 }
          );
        }
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 16777215, 0.35, 3, 0.25);
        break;
      }
      case "A-X07": {
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast("\u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304C\u3042\u308A\u307E\u305B\u3093\uFF08\u5148\u306B[Q]\u3067\u6D74\u69FD\u3092\u53EC\u559A\uFF09");
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const col = getBathColorForTemp(tub.temp);
        this.spawnProjectile(
          f,
          aid,
          "bath_wave",
          fx,
          0,
          fz,
          22,
          10,
          18,
          col,
          0,
          { ox: tub.x + fx * 1.2, oy: tub.y + 1, oz: tub.z + fz * 1.2, bathTemp: tub.temp, scale: 1.45, life: 2.2 }
        );
        this.spawnWaterPuddle(f.id, tub.x + fx * 3.5, tub.y, tub.z + fz * 3.5, 3.2, 14);
        this.vfx.spawnBurst(tub.x, tub.y + 1, tub.z, col, 20, 10);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`\u304A\u6E6F\u3076\u3061\u307E\u3051\uFF01 (${tub.temp}\u2103)`);
        break;
      }
    }
  }
  performAwakenedAbility(f, aimYaw, aid, fx, fz, col) {
    this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 0.5, 6.5, 0.42);
    this.vfx.addShake(0.45);
    switch (aid) {
      case "A-001":
        for (const off of [-0.24, 0, 0.24]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 26, 17, 23, col);
        }
        break;
      case "A-002":
        f.reflectTimer = 3.2;
        f.reflectMulti = true;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 16 && d > 0.2) {
            this.spawnProjectile(f, aid, "mirror_bolt", dx / d, 0, dz / d, 27, 15, 19, col);
          }
        }
        break;
      case "A-003": {
        const targetTime = this.simTime - 3;
        let sample = f.history[0];
        for (const h of f.history) if (h.t <= targetTime) sample = h;
        if (sample) {
          const wasFalling = f.y < -2.2 && sample.y >= -0.5;
          f.x = sample.x;
          f.y = sample.y + 0.3;
          f.z = sample.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp + 15);
          if (wasFalling && f.isPlayer) this.events.onClockSurvive();
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 13 && t.history.length > 0) {
            const ts = t.history[0];
            t.x = ts.x;
            t.y = ts.y + 0.5;
            t.z = ts.z;
            this.applyHit(f, t, 14, 18, (t.x - f.x) / 4, 0.6, (t.z - f.z) / 4, aid, false);
          }
        }
        break;
      }
      case "A-004":
        this.vfx.spawnRing(f.x, f.y + 0.6, f.z, col, 1, 12, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) {
            t.zeroGTimer = 5;
            this.applyHit(f, t, 13, 21, dx / (d || 1), 1.15, dz / (d || 1), aid, false);
          }
        }
        break;
      case "A-005":
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.8, 14, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 13) {
            t.zeroGTimer = 3.5;
            this.applyHit(f, t, 24, 28, dx / (d || 1), 0.78, dz / (d || 1), aid, true);
          }
        }
        for (let k = 0; k < 6; k++) {
          const ang = k / 6 * Math.PI * 2;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 22, 16, 20, col);
        }
        break;
      case "A-006": {
        let best = null;
        let bestD = 22;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          f.x = best.x - Math.sin(best.yaw) * 2;
          f.y = best.y + 0.2;
          f.z = best.z - Math.cos(best.yaw) * 2;
          f.invulnTimer = 0.8;
          this.applyHit(f, best, 24, 24, Math.sin(best.yaw), 0.6, Math.cos(best.yaw), aid, false);
          this.vfx.spawnBurst(best.x, best.y + 1.2, best.z, col, 20, 10);
        }
        break;
      }
      case "A-007": {
        const exitPos = new THREE4.Vector3(f.x + fx * 15, f.y + 7.5, f.z + fz * 15);
        this.vfx.spawnRing(exitPos.x, exitPos.y, exitPos.z, col, 0.5, 6, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 9.5) {
            t.x = exitPos.x;
            t.y = exitPos.y;
            t.z = exitPos.z;
            this.applyHit(f, t, 15, 22, fx, 0.4, fz, aid, false);
          }
        }
        break;
      }
      case "A-008":
        f.phaseSafeTimer = 2.4;
        f.invulnTimer = 2.4;
        f.vx += fx * 18;
        f.vz += fz * 18;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 8.5) this.applyHit(f, t, 16, 20, dx / (d || 1), 0.6, dz / (d || 1), aid, false);
        }
        break;
      case "A-009": {
        const copied = f.copiedAnomalyId && f.copiedAnomalyId !== "A-009" ? f.copiedAnomalyId : "A-013";
        this.performAbility(f, aimYaw, copied);
        const bonusPool = ["A-010", "A-014", "A-020", "A-004"];
        const bonus = bonusPool[Math.floor(Math.random() * bonusPool.length)];
        this.performAbility(f, aimYaw, bonus);
        break;
      }
      case "A-010":
        this.spawnZone(f.id, "ice", f.x, f.y + 0.08, f.z, 11.5, 9.5, new THREE4.Vector3(), col);
        for (const off of [-0.5, -0.25, 0, 0.25, 0.5]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "cryo", Math.sin(ang), 0, Math.cos(ang), 24, 14, 19, col);
        }
        break;
      case "A-011":
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 1, 18, 0.45);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 22 && dx / (dist || 1) * fx + dz / (dist || 1) * fz > 0.1) {
            const mult = Math.max(1, Math.min(2.6, dist / 5.5));
            this.applyHit(f, t, 15 * mult, 16 * mult, dx / (dist || 1), 0.5, dz / (dist || 1), aid, false);
          }
        }
        break;
      case "A-012":
        f.umbrellaTimer = 5.5;
        f.vy = 14.5;
        f.grounded = false;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 9) this.applyHit(f, t, 15, 20, dx / (d || 1), 0.85, dz / (d || 1), aid, false);
        }
        break;
      case "A-013":
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 1, 12.5, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) this.applyHit(f, t, 19, 26, dx / (d || 1), 0.65, dz / (d || 1), aid, false);
        }
        for (let k = 0; k < 4; k++) {
          const ang = k / 4 * Math.PI * 2;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 22, 13, 18, col);
        }
        break;
      case "A-014":
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 1, 14, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 14 && d > 0.2) {
            this.applyHit(f, t, 16, 28, dx / d, 0.62, dz / d, aid, false);
          }
        }
        break;
      case "A-015": {
        const candidates = [...this.map?.platforms ?? [], ...this.chalkPlatforms];
        let erased = 0;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          if (Math.hypot(p.x - (f.x + fx * 7), p.z - (f.z + fz * 7)) < 13 && erased < 2) {
            p.erasedTimer = 6;
            erased++;
            this.vfx.spawnBurst(p.x, p.y + 0.5, p.z, col, 16, 7);
          }
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 11) {
            t.reflectTimer = 0;
            t.umbrellaTimer = 0;
            this.applyHit(f, t, 14, 18, fx, 0.5, fz, aid, false);
          }
        }
        break;
      }
      case "A-016":
        this.spawnChalkPlatform(f.x + fx * 3.5, f.y + 1.2, f.z + fz * 3.5, 12);
        this.spawnChalkPlatform(f.x + fx * 7.8, f.y + 3.4, f.z + fz * 7.8, 12);
        f.vy = Math.max(f.vy, 11.5);
        break;
      case "A-017":
        for (const off of [-0.32, 0, 0.32]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "remote", Math.sin(ang), 0, Math.cos(ang), 21, 13, 16, col);
        }
        break;
      case "A-018": {
        let count = 0;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || count >= 3) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 16) {
            this.createTether(f, t, 7, 5.5);
            count++;
          }
        }
        break;
      }
      case "A-019":
        for (const side of [-1.8, 1.8]) {
          this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}_${side}`, `${f.name} [\u899A\u9192\u5206\u8EAB]`, false, "A-001", 0, {
            isClone: true,
            isAwakened: true,
            ownerId: f.id,
            pos: new THREE4.Vector3(f.x + fx * 1.8 - fz * side, f.y + 0.5, f.z + fz * 1.8 + fx * side)
          });
        }
        break;
      case "A-020":
        this.spawnZone(f.id, "gravity", f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 9, 7, new THREE4.Vector3(fx * 24, 42, fz * 24), col);
        break;
      case "A-X01":
        f.reflectTimer = 3.5;
        f.reflectMulti = true;
        for (let k = 0; k < 6; k++) {
          const ang = Math.atan2(fx, fz) + (k - 2.5) * 0.28;
          this.spawnProjectile(f, aid, "mirror_bolt", Math.sin(ang), 0, Math.cos(ang), 28, 17, 19, col);
        }
        break;
      case "A-X02":
        this.spawnZone(f.id, "singularity", f.x + fx * 8.5, f.y + 2, f.z + fz * 8.5, 16, 5.2, new THREE4.Vector3(), col);
        break;
      case "A-X03":
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE4.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 25;
          f.abilityCd = 0.8;
          if (f.isPlayer) this.events.onToast("\u6539\u7AC4\u3055\u308C\u305F\u6B74\u53F2\uFF1A\u5EA7\u6A19\u523B\u5370");
        } else {
          const oldX = f.x, oldY = f.y, oldZ = f.z;
          f.x = f.bookmarkPos.x;
          f.y = f.bookmarkPos.y + 0.3;
          f.z = f.bookmarkPos.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = f.maxHp;
          f.bookmarkPos = null;
          f.bookmarkTimer = 0;
          this.vfx.spawnRing(oldX, oldY + 0.8, oldZ, col, 0.6, 8, 0.45);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.6, 8.5, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d1 = Math.hypot(t.x - f.x, t.z - f.z);
            const d2 = Math.hypot(t.x - oldX, t.z - oldZ);
            if (d1 < 8 || d2 < 8) this.applyHit(f, t, 20, 24, fx, 0.65, fz, aid, false);
          }
        }
        break;
      case "A-X04":
        f.superKnockbackReady = true;
        this.spawnProjectile(f, aid, "wave", fx, 0, fz, 28, 22, 32, col);
        if (f.isPlayer) this.events.onToast("\u4E00\u4E07\u500D\u30DC\u30BF\u30F3\u89E3\u653E\uFF01");
        break;
      case "A-X05": {
        let best = null;
        let bestD = 30;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          const tx = best.x, ty = best.y, tz = best.z;
          best.x = f.x;
          best.y = f.y;
          best.z = f.z;
          best.vy = -16;
          best.invertControlTimer = 5;
          f.x = tx;
          f.y = ty + 0.5;
          f.z = tz;
          f.vy = 6;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 0.5, 6, 0.45);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, col, 0.5, 6, 0.45);
          if (f.isPlayer) this.events.onToast("SYSTEM_OVERRIDE // \u5F37\u5236\u5EA7\u6A19\u6539\u7AC4");
        }
        break;
      }
      case "A-X06": {
        const baseAng = Math.atan2(fx, fz);
        f.starShotTimer = 3;
        for (let k = 0; k < 5; k++) {
          const randDeg = (Math.random() * 20 - 10) * (Math.PI / 180);
          const a = baseAng + randDeg;
          this.spawnProjectile(
            f,
            aid,
            "star_awk",
            Math.sin(a),
            0,
            Math.cos(a),
            18,
            8,
            9,
            16777215,
            0,
            { life: 3.1, maxDist: 7.2, scale: 1.05 }
          );
        }
        if (f.isPlayer) this.events.onToast("STAR SHOT\u5C55\u958B \u2014 [E]\u518D\u767A\u52D5\u3067CRYSTAL BURST\uFF01");
        break;
      }
      case "A-021": {
        const slowPct = 10 + Math.floor(Math.random() * 41);
        this.spawnProjectile(
          f,
          aid,
          "dice_awk",
          fx,
          0.02,
          fz,
          26,
          8,
          12,
          col,
          0,
          { diceSlowPct: slowPct, life: 3 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 16436245, 0.35, 3.2, 0.28);
        break;
      }
      case "A-X07": {
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast("\u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304C\u3042\u308A\u307E\u305B\u3093\uFF08\u5148\u306B[Q]\u3067\u6D74\u69FD\u3092\u53EC\u559A\uFF09");
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const wCol = getBathColorForTemp(tub.temp);
        const baseAng = Math.atan2(fx, fz);
        for (const off of [-0.34, 0, 0.34]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f,
            aid,
            "bath_wave",
            Math.sin(a),
            0,
            Math.cos(a),
            24,
            12,
            22,
            wCol,
            0,
            { ox: tub.x + Math.sin(a) * 1.2, oy: tub.y + 1, oz: tub.z + Math.cos(a) * 1.2, bathTemp: tub.temp, scale: 1.7, life: 2.5 }
          );
        }
        this.spawnWaterPuddle(f.id, tub.x + fx * 4, tub.y, tub.z + fz * 4, 4, 16);
        this.vfx.spawnBurst(tub.x, tub.y + 1.1, tub.z, wCol, 28, 12);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`\u899A\u9192\u304A\u6E6F\u3076\u3061\u307E\u3051\uFF1A\u5E83\u57DF\u6C34\u6D41\u767A\u5C04\uFF01 (${tub.temp}\u2103)`);
        break;
      }
    }
  }
  spawnChalkPlatform(cx, cy, cz, life) {
    if (this.chalkPlatforms.length >= 8) {
      const old = this.chalkPlatforms.shift();
      if (old?.mesh) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = new THREE4.Mesh(
      new THREE4.BoxGeometry(4.4, 0.5, 4.4),
      new THREE4.MeshStandardMaterial({
        color: 16777215,
        emissive: 14217471,
        emissiveIntensity: 0.55,
        roughness: 0.4
      })
    );
    mesh.position.set(cx, cy, cz);
    this.dynamicGroup.add(mesh);
    this.chalkPlatforms.push({
      id: `chalk_${Date.now()}_${Math.random()}`,
      x: cx,
      y: cy,
      z: cz,
      w: 4.4,
      h: 0.5,
      d: 4.4,
      erasable: true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isTemporary: true,
      tempLife: life,
      mesh
    });
    this.vfx.spawnBurst(cx, cy, cz, 16777215, 10, 4);
  }
  createTether(a, b, life, maxDist) {
    const geo = new THREE4.BufferGeometry().setFromPoints([
      new THREE4.Vector3(a.x, a.y + 1, a.z),
      new THREE4.Vector3(b.x, b.y + 1, b.z)
    ]);
    const line = new THREE4.Line(geo, new THREE4.LineBasicMaterial({ color: 16747586 }));
    this.dynamicGroup.add(line);
    this.tethers.push({ aId: a.id, bId: b.id, life, maxDist, line });
    this.vfx.spawnFloatingText(b.x, b.y + 2.2, b.z, "\u62D8\u675F\u63A5\u7D9A", "#ff8c42");
  }
  spawnZone(ownerId, kind, x, y, z, radius, life, gravityDir, colorHex) {
    let mesh;
    if (kind === "ice" || kind === "flash_freeze") {
      mesh = new THREE4.Mesh(
        new THREE4.CylinderGeometry(radius, radius, 0.14, 24),
        new THREE4.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: kind === "flash_freeze" ? 0.85 : 0.45,
          transparent: true,
          opacity: kind === "flash_freeze" ? 0.62 : 0.48,
          roughness: 0.1,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1
        })
      );
      y += 0.04 + this.zones.length % 6 * 0.018;
    } else if (kind === "singularity") {
      mesh = new THREE4.Mesh(
        new THREE4.IcosahedronGeometry(1.1, 1),
        new THREE4.MeshBasicMaterial({ color: 328200 })
      );
      const halo = new THREE4.Mesh(
        new THREE4.TorusGeometry(1.8, 0.12, 8, 24),
        new THREE4.MeshBasicMaterial({ color: colorHex })
      );
      mesh.add(halo);
    } else {
      mesh = new THREE4.Mesh(
        new THREE4.SphereGeometry(radius, 18, 12),
        new THREE4.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.18,
          wireframe: true
        })
      );
    }
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);
    this.zones.push({ ownerId, kind, x, y, z, radius, life, maxLife: life, gravityDir, mesh });
  }
  registerPullSource(target, sourceId) {
    if (!target.isPlayer) return;
    target.pullSources.set(sourceId, this.simTime);
    if (target.pullSources.size >= 3) {
      this.events.onUnlockAnomaly("A-X02");
    }
  }
  applyHit(attacker, target, damage, baseKnockback, dirX, dirY, dirZ, anomalyId, viaButton, hitTag = "normal") {
    if (this.mode === "LOBBY") return;
    if (!target.alive || target.invulnTimer > 0) return;
    const dmgReduce = target.dmgReduceTimer > 0 ? target.dmgReduceMult : 1;
    const finalDamage = damage * dmgReduce;
    if (target.hp - finalDamage <= 0 && target.equippedSupport === "SUP_SAFETY" && target.supportSafetyCd <= 0) {
      target.hp = 1;
      target.supportSafetyCd = 30;
      target.invulnTimer = Math.max(target.invulnTimer, 0.8);
      this.vfx.spawnRing(target.x, target.y + 1, target.z, 3462041, 0.4, 4.2, 0.35);
      this.vfx.spawnFloatingText(target.x, target.y + 2.3, target.z, "\u5B89\u5168\u88C5\u7F6E\u767A\u52D5\uFF01 HP1\u8010\u3048", "#34d399");
    } else {
      target.hp = Math.max(0, target.hp - finalDamage);
    }
    target.damageTaken += finalDamage;
    target.copiedAnomalyId = anomalyId;
    if (attacker) {
      target.lastHitBy = attacker.isClone && attacker.ownerId ? attacker.ownerId : attacker.id;
      target.lastHitTime = this.simTime;
      target.lastHitAnomaly = anomalyId;
      target.lastHitByButton = viaButton;
      target.lastHitTag = hitTag;
    }
    const damageMult = 1 + target.damageTaken / 100 * 1.35;
    const disasterMult = this.activeDisaster === "GRAVITY_COLLAPSE" ? 1.45 : 1;
    const bootsMult = target.equippedSupport === "SUP_BOOTS" ? 0.88 : 1;
    const totalKb = baseKnockback * damageMult * disasterMult * bootsMult;
    target.vx += dirX * totalKb;
    target.vy = Math.max(target.vy, dirY * totalKb * 0.55 + 3.5);
    target.vz += dirZ * totalKb;
    target.grounded = false;
    target.knockbackTimer = Math.min(0.85, 0.25 + totalKb * 0.015);
    target.ukemiWindow = target.equippedSupport === "SUP_BOOTS" ? 0.3 : 0.2;
    const heavy = totalKb > 22;
    this.vfx.spawnBurst(target.x, target.y + 1.1, target.z, heavy ? 15082543 : 16777215, heavy ? 16 : 8, heavy ? 11 : 7);
    this.vfx.spawnRing(target.x, target.y + 1, target.z, heavy ? 15082543 : 16777215, 0.4, heavy ? 4.5 : 2.6, 0.3);
    this.vfx.spawnFloatingText(target.x, target.y + 2.1, target.z, `-${Math.round(finalDamage)}`, heavy ? "#ff4752" : "#ffffff");
    if (attacker?.isPlayer || target.isPlayer) {
      this.audio.playHit(heavy);
      this.vfx.addShake(heavy ? 0.55 : 0.22);
      if (heavy) this.vfx.triggerHitstop(0.045);
    }
    if (target.hp <= 0) {
      this.eliminateFighter(target, false);
    }
  }
  eliminateFighter(victim, isRingOut) {
    if (!victim.alive) return;
    victim.alive = false;
    victim.deaths++;
    victim.streakKills = 0;
    victim.bountyStreak = 0;
    victim.lowHpKills = 0;
    if (victim.isPlayer) {
      victim.diceConsecSix = 0;
      victim.diceBetQUses = 0;
      victim.diceBetKills = 0;
      this.events.onDiceQuestProgress("bet_reset", 0);
      if (this.mode === "BOSS_RIFT") {
        this.bossFightDeaths++;
      }
    }
    victim.respawnTimer = victim.isPlayer ? 2 : 2.8;
    victim.root.visible = false;
    this.vfx.spawnBurst(victim.x, Math.max(victim.y + 1, -8), victim.z, 15082543, 26, 14, 1.35, 0.65);
    this.vfx.spawnRing(victim.x, Math.max(victim.y + 1, -8), victim.z, 15082543, 1, 9.5, 0.5);
    let killer;
    if (victim.lastHitBy && this.simTime - victim.lastHitTime < 9) {
      killer = this.fighters.find((f) => f.id === victim.lastHitBy);
    }
    if (killer && killer.id !== victim.id) {
      killer.kills++;
      killer.streakKills++;
      const prevSameKill = killer.recentVictimKills.get(victim.id) ?? -999;
      const isCollusionRepeat = this.simTime - prevSameKill < 25;
      killer.recentVictimKills.set(victim.id, this.simTime);
      if (!isCollusionRepeat) {
        killer.bountyStreak++;
        const tier = getBountyTier(killer.bountyStreak);
        if (tier && [5, 10, 20, 30, 50].includes(killer.bountyStreak)) {
          this.events.onToast(`\u8CDE\u91D1\u9996\u6307\u5B9A // ${killer.name} [${tier.rank}] \u5831\u916C\u500D\u7387 x${tier.multiplier.toFixed(1)}`);
        }
      }
      const aid = victim.lastHitAnomaly ?? killer.anomalyId;
      const aName = killer.isAwakened ? AWAKENING_MAP[aid]?.awakenedName ?? ANOMALY_MAP[aid]?.name ?? aid : ANOMALY_MAP[aid]?.name ?? aid;
      if (killer.isPlayer) {
        const bountyMult = getBountyTier(victim.bountyStreak)?.multiplier ?? 1;
        let xpGain = Math.round(25 * bountyMult);
        if (victim.isResearchTarget) {
          victim.isResearchTarget = false;
          xpGain += 55;
          this.events.onToast(`\u7814\u7A76\u5BFE\u8C61 ${victim.name} \u3092\u6483\u7834\uFF01 \u7279\u5225\u7814\u7A76\u30DC\u30FC\u30CA\u30B9 XP +55`);
        }
        this.events.onMasteryXp(aid, xpGain);
        if (victim.lastHitByButton) {
          this.playerButtonKillTimes.push(this.simTime);
          this.playerButtonKillTimes = this.playerButtonKillTimes.filter((t) => this.simTime - t <= 3.5);
          if (this.playerButtonKillTimes.length >= 2) {
            this.events.onUnlockAnomaly("A-X04");
          }
        }
        if (aid === "A-X06") {
          if (victim.lastHitTag === "x_slash") this.events.onXSlashKill();
          if (victim.lastHitTag === "star_interact") this.events.onStarInteractKill();
          if (killer.hp <= 10 && killer.alive) {
            killer.lowHpKills++;
            this.events.onLowHpSurvivalKills(killer.lowHpKills);
          }
        }
        if (killer.anomalyId === "A-021" && !killer.isAwakened) {
          if (this.simTime - killer.diceOneHurtTime <= 10) {
            this.events.onDiceQuestProgress("one_revenge", 1);
          }
          if (victim.slowTimer > 0 && victim.slowFromDice30 && victim.slowSourceId === killer.id) {
            this.events.onDiceQuestProgress("max_slow_ko", 1);
          }
          if (!killer.lastDiceWasAwakened && killer.lastDiceRoll !== null && killer.lastDiceRoll >= 1 && killer.lastDiceRoll <= 6 && this.simTime - killer.lastDiceRollTime <= 10) {
            this.events.onDiceQuestProgress("face_ko", killer.lastDiceRoll);
          }
          killer.diceBetKills++;
          this.events.onDiceQuestProgress("bet_update", Math.min(30, killer.diceBetQUses) + Math.min(20, killer.diceBetKills));
        }
      }
      this.events.onKill(killer.name, victim.name, aName, killer.isPlayer, aid, victim.lastHitByButton, isRingOut, killer.streakKills);
    } else {
      this.events.onKill("VOID", victim.name, isRingOut ? "\u5834\u5916\u843D\u4E0B" : "\u7570\u5E38\u5D29\u58CA", false, "VOID", false, isRingOut, 0);
    }
    if (victim.isPlayer || killer?.isPlayer) {
      this.audio.playRingOut();
      this.vfx.addShake(0.6);
    }
  }
  respawnFighter(f) {
    const sp = this.map ? this.map.spawns[Math.floor(Math.random() * this.map.spawns.length)] : new THREE4.Vector3(0, 3, 0);
    f.x = sp.x;
    f.y = sp.y + 1.2;
    f.z = sp.z;
    f.vx = 0;
    f.vy = 0;
    f.vz = 0;
    f.hp = f.maxHp;
    f.damageTaken = 0;
    f.alive = true;
    f.invulnTimer = 1.6;
    f.zeroGTimer = 0;
    f.invertControlTimer = 0;
    f.reflectTimer = 0;
    f.slowTimer = 0;
    f.slowStrength = 0;
    f.sealTimer = 0;
    f.airDashUsed = false;
    f.ledgeGrabTimer = 0;
    f.ledgeGrabPos = null;
    f.consecutiveLedgeGrabs = 0;
    f.history = [];
    this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 16777215, 0.4, 3.2, 0.35);
  }
  computeBotIntent(f, dt) {
    f.aiDecisionTimer -= dt;
    if (f.aiDecisionTimer <= 0) {
      f.aiDecisionTimer = 0.45 + Math.random() * 0.65;
      f.aiStrafeDir = Math.random() < 0.5 ? 1 : -1;
      let nearest = null;
      let bestD = 999;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (f.isClone && other.id === f.ownerId) continue;
        const d = Math.hypot(other.x - f.x, other.z - f.z);
        if (d < bestD) {
          bestD = d;
          nearest = other;
        }
      }
      f.aiTargetId = nearest?.id ?? null;
    }
    const distFromCenter = Math.hypot(f.x, f.z);
    if (distFromCenter > 26 || f.y < -1.5) {
      return {
        moveX: -f.x / (distFromCenter || 1),
        moveZ: -f.z / (distFromCenter || 1),
        jump: f.grounded && f.y < 0.2,
        dash: f.dashCd <= 0 && f.y < -1,
        attack: false,
        ability: f.anomalyId === "A-003" && f.y < -2,
        qSkill: false
      };
    }
    const target = this.fighters.find((t) => t.id === f.aiTargetId && t.alive);
    if (!target) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }
    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 1;
    const nx = dx / dist;
    const nz = dz / dist;
    const passive = this.mode === "TRAINING" && !f.isClone && f.damageTaken === 0;
    if (passive) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }
    const moveX = dist > 2.6 ? nx + -nz * 0.25 * f.aiStrafeDir : -nz * f.aiStrafeDir;
    const moveZ = dist > 2.6 ? nz + nx * 0.25 * f.aiStrafeDir : nx * f.aiStrafeDir;
    const attack = dist < 3.4 && f.attackCd <= 0;
    const ability = dist < 11.5 && f.abilityCd <= 0 && Math.random() < 0.04;
    const qSkill = (f.anomalyId === "A-021" || f.anomalyId === "A-X07" || f.anomalyId === "A-X06") && f.qCd <= 0 && Math.random() < 0.025;
    const dash = dist > 9 && dist < 16 && f.dashCd <= 0 && Math.random() < 0.02;
    const jump = f.grounded && (target.y > f.y + 1 || Math.random() < 8e-3);
    return { moveX, moveZ, jump, dash, attack, ability, qSkill };
  }
};

// public/anomaly/src/maps.ts
var THREE5 = __toESM(require("three"));
var MapBuilder = class {
  texLoader = new THREE5.TextureLoader();
  textures = {};
  pylonTemplate = null;
  constructor() {
    this.textures.facility = this.loadTiled("assets/textures/facility_floor.png", 1);
    this.textures.void = this.loadTiled("assets/textures/void_stone.png", 1);
    this.textures.city = this.loadTiled("assets/textures/city_asphalt.png", 1);
  }
  setPylonTemplate(obj) {
    this.pylonTemplate = obj;
  }
  getFacilityTexture() {
    return this.textures.facility;
  }
  getPylonTemplate() {
    return this.pylonTemplate;
  }
  loadTiled(path, repeat) {
    const tex = typeof document === "undefined" ? new THREE5.Texture() : this.texLoader.load(path);
    tex.colorSpace = THREE5.SRGBColorSpace;
    tex.wrapS = THREE5.RepeatWrapping;
    tex.wrapT = THREE5.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  }
  makeTexturedMat(baseTex, repeatX, repeatZ, tint = 16777215, roughness = 0.72, metalness = 0.18) {
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.wrapS = THREE5.RepeatWrapping;
    tex.wrapT = THREE5.RepeatWrapping;
    tex.repeat.set(Math.max(1, repeatX), Math.max(1, repeatZ));
    return new THREE5.MeshStandardMaterial({
      map: tex,
      color: tint,
      roughness,
      metalness
    });
  }
  addPlatform(group, platforms, id, x, y, z, w, h, d, mat, opts) {
    const geo = new THREE5.BoxGeometry(w, h, d);
    const mesh = new THREE5.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    if (opts?.edgeTrimColor !== void 0) {
      const trimMat = new THREE5.MeshStandardMaterial({
        color: opts.edgeTrimColor,
        emissive: opts.edgeTrimColor,
        emissiveIntensity: 0.55,
        roughness: 0.35
      });
      const trimGeo = new THREE5.BoxGeometry(w + 0.14, 0.14, d + 0.14);
      const trim = new THREE5.Mesh(trimGeo, trimMat);
      trim.position.y = h * 0.5 - 0.08;
      mesh.add(trim);
    }
    group.add(mesh);
    const box = {
      id,
      x,
      y,
      z,
      w,
      h,
      d,
      erasable: opts?.erasable ?? true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isHiddenGoal: opts?.isHiddenGoal ?? false,
      mesh
    };
    platforms.push(box);
    return box;
  }
  addPylon(group, x, y, z, scale = 1) {
    if (this.pylonTemplate) {
      const clone = this.pylonTemplate.clone(true);
      clone.position.set(x, y, z);
      clone.scale.setScalar(scale);
      clone.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      group.add(clone);
    } else {
      const m = new THREE5.Mesh(
        new THREE5.BoxGeometry(0.8 * scale, 2.8 * scale, 0.8 * scale),
        new THREE5.MeshStandardMaterial({ color: 2501427, roughness: 0.4, metalness: 0.6 })
      );
      m.position.set(x, y + 1.4 * scale, z);
      m.castShadow = true;
      group.add(m);
    }
  }
  addHiddenSpaceBeacon(group, platforms, pos) {
    const mat = new THREE5.MeshStandardMaterial({
      color: 1444372,
      emissive: 16711765,
      emissiveIntensity: 0.9,
      roughness: 0.25
    });
    this.addPlatform(group, platforms, "hidden_error_node", pos.x, pos.y - 0.5, pos.z, 5.5, 1, 5.5, mat, {
      erasable: false,
      isHiddenGoal: true,
      edgeTrimColor: 16711765
    });
    const ring = new THREE5.Mesh(
      new THREE5.TorusGeometry(2.1, 0.12, 10, 28),
      new THREE5.MeshBasicMaterial({ color: 16711765 })
    );
    ring.position.set(pos.x, pos.y + 1.8, pos.z);
    ring.name = "hiddenBeaconRing";
    group.add(ring);
  }
  build(mapId) {
    const group = new THREE5.Group();
    const platforms = [];
    const spawns = [];
    if (mapId === "CONTAINMENT_FACILITY") {
      const mainMat = this.makeTexturedMat(this.textures.facility, 6, 6, 14212838, 0.65, 0.28);
      this.addPlatform(group, platforms, "fac_core", 0, -1, 0, 28, 2, 28, mainMat, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      const wingMat = this.makeTexturedMat(this.textures.facility, 3, 2, 12831960, 0.62, 0.3);
      const wingCoords = [
        [0, -0.4, -22, 14, 12],
        // Observation Deck (North)
        [0, -1, 22, 14, 12],
        // Lab Bay (South)
        [-22, -0.7, 0, 12, 14],
        // Containment Chamber W
        [22, -0.7, 0, 12, 14]
        // Hazard Sector E
      ];
      wingCoords.forEach(([x, y, z, w, d], i) => {
        this.addPlatform(group, platforms, `fac_wing_${i}`, x, y, z, w, 1.8, d, wingMat, {
          erasable: true,
          edgeTrimColor: i === 3 ? 16731469 : 13687008
        });
      });
      const bridgeMat = new THREE5.MeshStandardMaterial({ color: 3159874, roughness: 0.45, metalness: 0.65 });
      this.addPlatform(group, platforms, "fac_br_n", 0, -0.7, -15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_s", 0, -1, 15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_w", -15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_e", 15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });
      const deckMat = new THREE5.MeshStandardMaterial({ color: 2435892, roughness: 0.4, metalness: 0.7 });
      this.addPlatform(group, platforms, "fac_upper_n", 0, 3.2, -24, 14, 0.9, 5, deckMat, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      this.addPlatform(group, platforms, "fac_step_1", -6.5, 1, -19.5, 3.2, 0.6, 3.2, deckMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_step_2", -6.5, 2.1, -22, 3.2, 0.6, 3.2, deckMat, { erasable: true });
      const pylonPts = [
        [-11, 0, -11],
        [11, 0, -11],
        [-11, 0, 11],
        [11, 0, 11],
        [-25, 0.2, -4],
        [25, 0.2, 4],
        [0, 3.65, -25.5]
      ];
      pylonPts.forEach(([x, y, z]) => this.addPylon(group, x, y, z, 1.15));
      const wallMat = new THREE5.MeshStandardMaterial({ color: 1316896, roughness: 0.8, metalness: 0.35 });
      for (let i = 0; i < 8; i++) {
        const ang = i / 8 * Math.PI * 2;
        const pillar = new THREE5.Mesh(new THREE5.BoxGeometry(6, 38, 6), wallMat);
        pillar.position.set(Math.cos(ang) * 46, 4, Math.sin(ang) * 46);
        group.add(pillar);
      }
      const hiddenGoalPos2 = new THREE5.Vector3(0, 11.5, -26);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos2);
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2;
        const r = i % 2 === 0 ? 9.5 : 19.5;
        spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 2.2, Math.sin(ang) * r));
      }
      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 1185309,
        fogColor: 1185309,
        fogDensity: 0.011,
        hiddenGoalPos: hiddenGoalPos2,
        gravityCycle: false
      };
    }
    if (mapId === "VOID_ISLANDS") {
      const stoneMain = this.makeTexturedMat(this.textures.void, 4, 4, 13817566, 0.82, 0.12);
      const stoneSat = this.makeTexturedMat(this.textures.void, 2, 2, 12765137, 0.84, 0.12);
      this.addPlatform(group, platforms, "void_center", 0, -1.5, 0, 20, 3, 20, stoneMain, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      for (let i = 0; i < 6; i++) {
        const ang = i / 6 * Math.PI * 2 + 0.3;
        const dist = 21.5;
        const ix = Math.cos(ang) * dist;
        const iz = Math.sin(ang) * dist;
        const iy = i % 2 === 0 ? 0.5 : -0.6;
        this.addPlatform(group, platforms, `void_isl_${i}`, ix, iy - 1.2, iz, 11, 2.4, 11, stoneSat, {
          erasable: true,
          edgeTrimColor: i % 2 === 0 ? 16777215 : 15082543
        });
        this.addPylon(group, ix, iy, iz, 1);
        const bx = Math.cos(ang) * 13.5;
        const bz = Math.sin(ang) * 13.5;
        const brMat = new THREE5.MeshStandardMaterial({
          color: 2764602,
          emissive: 15082543,
          emissiveIntensity: 0.3,
          roughness: 0.4
        });
        this.addPlatform(group, platforms, `void_br_${i}`, bx, iy * 0.5 - 0.5, bz, 4.2, 0.7, 4.2, brMat, {
          erasable: true
        });
      }
      const monoMat = new THREE5.MeshStandardMaterial({ color: 1645862, roughness: 0.8 });
      for (let i = 0; i < 12; i++) {
        const ang = i / 12 * Math.PI * 2;
        const m = new THREE5.Mesh(new THREE5.BoxGeometry(4, 14 + i % 3 * 6, 4), monoMat);
        m.position.set(Math.cos(ang) * 44, -6 + i % 4 * 5, Math.sin(ang) * 44);
        m.rotation.set(0.1 * i, ang, 0.08 * i);
        group.add(m);
      }
      const voidGrid = new THREE5.GridHelper(120, 30, 15082543, 2495514);
      voidGrid.position.y = -13.5;
      group.add(voidGrid);
      const hiddenGoalPos2 = new THREE5.Vector3(0, 12, 0);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos2);
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2;
        const r = i < 8 ? 7.5 : 21.5;
        spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 2.5, Math.sin(ang) * r));
      }
      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 790036,
        fogColor: 1053468,
        fogDensity: 0.012,
        hiddenGoalPos: hiddenGoalPos2,
        gravityCycle: false
      };
    }
    const cityMain = this.makeTexturedMat(this.textures.city, 5, 5, 14410476, 0.7, 0.22);
    const cityDeck = this.makeTexturedMat(this.textures.city, 3, 3, 12502996, 0.68, 0.25);
    this.addPlatform(group, platforms, "city_plaza", 0, -1.2, 0, 26, 2.4, 26, cityMain, {
      erasable: false,
      edgeTrimColor: 16777215
    });
    const roofs = [
      [-19, 1.2, -14, 12, 12],
      [19, 1.2, -14, 12, 12],
      [-19, 0.4, 15, 12, 12],
      [19, 0.4, 15, 12, 12]
    ];
    roofs.forEach(([x, y, z, w, d], i) => {
      this.addPlatform(group, platforms, `city_roof_${i}`, x, y - 1, z, w, 2, d, cityDeck, {
        erasable: true,
        edgeTrimColor: 15082543
      });
      this.addPylon(group, x + (i % 2 === 0 ? -3.5 : 3.5), y, z, 1.1);
    });
    const skyMat = new THREE5.MeshStandardMaterial({ color: 2896704, roughness: 0.45, metalness: 0.55 });
    this.addPlatform(group, platforms, "city_sky_n", 0, 1.6, -16, 24, 0.8, 5, skyMat, { erasable: true, edgeTrimColor: 15082543 });
    this.addPlatform(group, platforms, "city_sky_s", 0, 0.8, 16, 24, 0.8, 5, skyMat, { erasable: true });
    this.addPlatform(group, platforms, "city_step_w", -13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });
    this.addPlatform(group, platforms, "city_step_e", 13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });
    const bldgMat = new THREE5.MeshStandardMaterial({ color: 1382948, roughness: 0.75, metalness: 0.35 });
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * Math.PI * 2;
      const dist = 42 + i % 3 * 6;
      const h = 24 + i % 4 * 8;
      const tower = new THREE5.Mesh(new THREE5.BoxGeometry(7, h, 7), bldgMat);
      tower.position.set(Math.cos(ang) * dist, i % 2 === 0 ? -4 : 26, Math.sin(ang) * dist);
      group.add(tower);
    }
    const hiddenGoalPos = new THREE5.Vector3(0, 11.5, -16);
    this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos);
    for (let i = 0; i < 16; i++) {
      const ang = i / 16 * Math.PI * 2;
      const r = i % 2 === 0 ? 8.5 : 18;
      spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 3, Math.sin(ang) * r));
    }
    return {
      id: mapId,
      group,
      platforms,
      spawns,
      voidY: -15,
      skyColor: 1251620,
      fogColor: 1449259,
      fogDensity: 0.01,
      hiddenGoalPos,
      gravityCycle: true
    };
  }
};

// public/anomaly/src/online-server.ts
var import_ws = require("ws");
var import_node_crypto = require("node:crypto");
var blank = { moveX: 0, moveZ: 0, cameraYaw: 0, cameraPitch: 0, jumpPressed: false, dashPressed: false, ukemiPressed: false, attackPressed: false, abilityPressed: false, qPressed: false };
var keys = ["jumpPressed", "dashPressed", "ukemiPressed", "attackPressed", "abilityPressed", "qPressed"];
var maps = ["VOID_ISLANDS", "CONTAINMENT_FACILITY", "REVERSE_CITY"];
var supports = ["NONE", "SUP_PARACHUTE", "SUP_SAFETY", "SUP_BATTERY", "SUP_DETECTOR", "SUP_BOOTS", "SUP_LENS"];
var rooms = /* @__PURE__ */ new Map();
var noop = () => {
};
var proxy = (overrides = {}) => new Proxy(overrides, { get: (o, k) => k in o ? o[k] : noop });
var send = (ws, msg) => {
  if (ws?.readyState === 1 && ws.bufferedAmount < 512e3) ws.send(JSON.stringify(msg));
};
var code = () => (0, import_node_crypto.randomBytes)(4).toString("hex").toUpperCase();
function makeRoom(map, max, cpu) {
  const room = { code: code(), map, max, cpu, players: /* @__PURE__ */ new Map(), counter: 0, events: [], last: Date.now() };
  const event = (kind, ...args) => {
    if (room.events.length < 100) room.events.push({ kind, args });
  };
  room.sim = new BattleSimulation(new THREE6.Scene(), proxy({ hitstopTimer: 0, slowMoTimer: 0, spawnRing: (...a) => event("ring", ...a), spawnBurst: (...a) => event("burst", ...a), spawnFloatingText: (...a) => event("text", ...a) }), proxy(), proxy({
    onKill: (killer, victim, weapon) => event("kill", killer, victim, weapon),
    onToast: (msg) => event("toast", msg),
    onDisasterStart: (id) => event("toast", "\u7570\u5E38\u707D\u5BB3: " + id),
    onMiniEventStart: (id) => event("toast", "\u30A4\u30D9\u30F3\u30C8: " + id)
  }));
  room.sim.startMatch(new MapBuilder().build(map), "FREE_BATTLE", "A-001", false, 1, false);
  room.sim.removeOnlineFighter("player");
  rooms.set(room.code, room);
  return room;
}
function bots(r) {
  const wanted = r.cpu ? Math.max(0, r.max - r.players.size) : 0;
  const existing = r.sim.fighters.filter((f) => f.id.startsWith("cpu-"));
  while (existing.length > wanted) r.sim.removeOnlineFighter(existing.pop().id);
  while (existing.length < wanted) {
    const n = ++r.counter;
    existing.push(r.sim.addOnlineFighter("cpu-" + n, "CPU-" + n, ["A-001", "A-002", "A-012", "A-021", "A-010"][n % 5], false, n, false));
  }
}
function join(r, ws, msg) {
  if (r.players.size >= r.max) throw Error("\u30EB\u30FC\u30E0\u304C\u6E80\u54E1\u3067\u3059");
  const token = (0, import_node_crypto.randomBytes)(24).toString("hex"), id = "p-" + ++r.counter;
  const aid = typeof msg.anomalyId === "string" && Object.hasOwn(ANOMALY_MAP, msg.anomalyId) ? msg.anomalyId : "A-001";
  const name = "\u7814\u7A76\u54E1 " + r.counter;
  const p = { id, token, ws, input: { ...blank }, last: Date.now(), seq: 0 };
  r.players.set(token, p);
  ws.member = { r, p };
  r.last = Date.now();
  bots(r);
  r.sim.addOnlineFighter(id, name, aid, msg.awakened === true, r.counter, true, supports.includes(msg.support) ? msg.support : "NONE");
  send(ws, { type: "welcome", code: r.code, token, id, map: r.map, max: r.max, cpu: r.cpu, state: r.sim.onlineSnapshot() });
}
function leave(ws, immediate) {
  const m = ws.member;
  if (!m || m.p.ws !== ws) return;
  const { r, p } = m;
  ws.member = null;
  p.ws = null;
  p.input = { ...blank };
  p.last = Date.now();
  if (immediate) {
    r.players.delete(p.token);
    r.sim.removeOnlineFighter(p.id);
    bots(r);
  }
}
function installAnomalyOnline(server) {
  const wss = new import_ws.WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
  server.on("upgrade", (req, socket, head) => {
    if (req.url?.split("?")[0] !== "/anomaly/socket") {
      socket.destroy();
      return;
    }
    try {
      const origin = req.headers.origin;
      if (!origin || new URL(origin).host !== req.headers.host && new URL(origin).host !== req.headers["x-forwarded-host"]) throw Error();
    } catch {
      socket.destroy();
      return;
    }
    if (wss.clients.size >= 128) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });
  wss.on("connection", (ws) => {
    ws.alive = true;
    ws.on("pong", () => ws.alive = true);
    let count = 0, at = Date.now();
    const expire = setTimeout(() => {
      if (!ws.member) ws.close(1008, "join required");
    }, 1e4);
    expire.unref();
    ws.on("error", noop);
    ws.on("close", () => {
      clearTimeout(expire);
      leave(ws, false);
    });
    ws.on("message", (raw) => {
      try {
        const now = Date.now();
        if (now - at >= 1e3) {
          at = now;
          count = 0;
        }
        if (++count > 65) {
          ws.close(1008, "rate limit");
          return;
        }
        const m = JSON.parse(raw.toString());
        if (!m || typeof m !== "object") return;
        if (m.type === "create" && !ws.member) {
          if (rooms.size >= 8) throw Error("\u30B5\u30FC\u30D0\u30FC\u304C\u6DF7\u96D1\u3057\u3066\u3044\u307E\u3059");
          const max = Number(m.max);
          if (!maps.includes(m.map) || !Number.isInteger(max) || max < 2 || max > 16) throw Error("\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");
          join(makeRoom(m.map, max, m.cpu === true), ws, m);
        } else if (m.type === "join" && !ws.member) {
          const r = rooms.get(String(m.code).trim().toUpperCase());
          if (!r) throw Error("\u30EB\u30FC\u30E0\u304C\u3042\u308A\u307E\u305B\u3093");
          join(r, ws, m);
        } else if (m.type === "resume" && !ws.member) {
          const r = rooms.get(String(m.code));
          const p = r?.players.get(String(m.token));
          if (!p || now - p.last > 25e3) throw Error("\u518D\u63A5\u7D9A\u671F\u9650\u5207\u308C");
          if (p.ws && p.ws !== ws) p.ws.close(1e3, "replaced");
          p.ws = ws;
          p.last = now;
          p.input = { ...blank };
          ws.member = { r, p };
          send(ws, { type: "welcome", code: r.code, token: p.token, id: p.id, map: r.map, max: r.max, cpu: r.cpu, state: r.sim.onlineSnapshot() });
        } else if (m.type === "input" && ws.member) {
          const { p, r } = ws.member;
          if (p.ws !== ws) return;
          if (!Number.isInteger(m.seq) || m.seq <= p.seq) return;
          p.seq = m.seq;
          p.last = now;
          r.last = now;
          const v = m.input ?? {};
          const num = (x, limit) => typeof x === "number" && Number.isFinite(x) ? Math.max(-limit, Math.min(limit, x)) : 0;
          p.input = { ...p.input, moveX: num(v.moveX, 1), moveZ: num(v.moveZ, 1), cameraYaw: num(v.cameraYaw, 1e5) % (Math.PI * 2), cameraPitch: num(v.cameraPitch, 1.5) };
          for (const key of keys) p.input[key] = p.input[key] || v[key] === true;
        } else if (m.type === "bath" && ws.member) {
          const { r, p } = ws.member;
          if (r.sim.pendingBathChoice?.ownerId === p.id) r.sim.chooseBathTemp(m.index === 1 ? 1 : 0);
        } else if (m.type === "leave") {
          leave(ws, true);
          ws.close();
        }
      } catch (e) {
        send(ws, { type: "error", message: String(e.message ?? "\u901A\u4FE1\u30A8\u30E9\u30FC").slice(0, 120) });
      }
    });
  });
  let step = 0;
  const timer = setInterval(() => {
    const now = Date.now();
    step++;
    for (const [id, r] of rooms) {
      for (const [token, p] of r.players) if (now - p.last > 25e3) {
        p.ws?.close(1001, "timeout");
        r.players.delete(token);
        r.sim.removeOnlineFighter(p.id);
        bots(r);
      }
      if (!r.players.size) {
        if (now - r.last > 15e3) {
          r.sim.clearArena();
          rooms.delete(id);
        }
        continue;
      }
      try {
        const inputs = /* @__PURE__ */ new Map();
        for (const p of r.players.values()) {
          inputs.set(p.id, now - p.last < 1200 ? p.input : { ...blank });
        }
        r.sim.step(1 / 30, blank, inputs);
        for (const p of r.players.values()) for (const key of keys) p.input[key] = false;
        if (step % 2 === 0) {
          const state = r.sim.onlineSnapshot();
          const events = r.events.splice(0);
          for (const p of r.players.values()) send(p.ws, { type: "state", state, events, humans: r.players.size, ack: p.seq, bath: r.sim.pendingBathChoice?.ownerId === p.id ? r.sim.getBathChoiceState() : null });
        }
      } catch (e) {
        console.error("Anomaly room tick error", e);
        for (const p of r.players.values()) {
          send(p.ws, { type: "error", message: "\u30EB\u30FC\u30E0\u304C\u7D42\u4E86\u3057\u307E\u3057\u305F" });
          p.ws?.close(1011);
        }
        r.sim.clearArena();
        rooms.delete(id);
      }
    }
  }, 1e3 / 30);
  timer.unref();
  const ping = setInterval(() => {
    for (const ws of wss.clients) if (!ws.alive) ws.terminate();
    else {
      ws.alive = false;
      ws.ping();
    }
  }, 1e4);
  ping.unref();
  server.on("close", () => {
    clearInterval(timer);
    clearInterval(ping);
    wss.close();
  });
  return wss;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  installAnomalyOnline
});
