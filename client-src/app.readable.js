var ky = Object.defineProperty;
var Qy = (c, f, m) => f in c ? ky(c, f, { enumerable: true, configurable: true, writable: true, value: m }) : c[f] = m;
var gr = (c, f, m) => Qy(c, typeof f != "symbol" ? f + "" : f, m);
function Zy(c, f) {
  for (var m = 0; m < f.length; m++) {
    const o = f[m];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const p in o) if (p !== "default" && !(p in c)) {
        const T = Object.getOwnPropertyDescriptor(o, p);
        T && Object.defineProperty(c, p, T.get ? T : { enumerable: true, get: () => o[p] });
      }
    }
  }
  return Object.freeze(Object.defineProperty(c, Symbol.toStringTag, { value: "Module" }));
}
(function() {
  const f = document.createElement("link").relList;
  if (f && f.supports && f.supports("modulepreload")) return;
  for (const p of document.querySelectorAll('link[rel="modulepreload"]')) o(p);
  new MutationObserver((p) => {
    for (const T of p) if (T.type === "childList") for (const _ of T.addedNodes) _.tagName === "LINK" && _.rel === "modulepreload" && o(_);
  }).observe(document, { childList: true, subtree: true });
  function m(p) {
    const T = {};
    return p.integrity && (T.integrity = p.integrity), p.referrerPolicy && (T.referrerPolicy = p.referrerPolicy), p.crossOrigin === "use-credentials" ? T.credentials = "include" : p.crossOrigin === "anonymous" ? T.credentials = "omit" : T.credentials = "same-origin", T;
  }
  function o(p) {
    if (p.ep) return;
    p.ep = true;
    const T = m(p);
    fetch(p.href, T);
  }
})();
function Ky(c) {
  return c && c.__esModule && Object.prototype.hasOwnProperty.call(c, "default") ? c.default : c;
}
var Fo = { exports: {} }, Oi = {};
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var yg;
function Jy() {
  if (yg) return Oi;
  yg = 1;
  var c = /* @__PURE__ */ Symbol.for("react.transitional.element"), f = /* @__PURE__ */ Symbol.for("react.fragment");
  function m(o, p, T) {
    var _ = null;
    if (T !== void 0 && (_ = "" + T), p.key !== void 0 && (_ = "" + p.key), "key" in p) {
      T = {};
      for (var A in p) A !== "key" && (T[A] = p[A]);
    } else T = p;
    return p = T.ref, { $$typeof: c, type: o, key: _, ref: p !== void 0 ? p : null, props: T };
  }
  return Oi.Fragment = f, Oi.jsx = m, Oi.jsxs = m, Oi;
}
var pg;
function $y() {
  return pg || (pg = 1, Fo.exports = Jy()), Fo.exports;
}
var r = $y(), Io = { exports: {} }, Ri = {}, Wo = { exports: {} }, Po = {};
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var bg;
function Fy() {
  return bg || (bg = 1, (function(c) {
    function f(G, ce) {
      var L = G.length;
      G.push(ce);
      e: for (; 0 < L; ) {
        var te = L - 1 >>> 1, C = G[te];
        if (0 < p(C, ce)) G[te] = ce, G[L] = C, L = te;
        else break e;
      }
    }
    function m(G) {
      return G.length === 0 ? null : G[0];
    }
    function o(G) {
      if (G.length === 0) return null;
      var ce = G[0], L = G.pop();
      if (L !== ce) {
        G[0] = L;
        e: for (var te = 0, C = G.length, k = C >>> 1; te < k; ) {
          var fe = 2 * (te + 1) - 1, De = G[fe], v = fe + 1, V = G[v];
          if (0 > p(De, L)) v < C && 0 > p(V, De) ? (G[te] = V, G[v] = L, te = v) : (G[te] = De, G[fe] = L, te = fe);
          else if (v < C && 0 > p(V, L)) G[te] = V, G[v] = L, te = v;
          else break e;
        }
      }
      return ce;
    }
    function p(G, ce) {
      var L = G.sortIndex - ce.sortIndex;
      return L !== 0 ? L : G.id - ce.id;
    }
    if (c.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var T = performance;
      c.unstable_now = function() {
        return T.now();
      };
    } else {
      var _ = Date, A = _.now();
      c.unstable_now = function() {
        return _.now() - A;
      };
    }
    var X = [], D = [], M = 1, g = null, q = 3, J = false, W = false, K = false, Q = false, P = typeof setTimeout == "function" ? setTimeout : null, F = typeof clearTimeout == "function" ? clearTimeout : null, ne = typeof setImmediate < "u" ? setImmediate : null;
    function Y(G) {
      for (var ce = m(D); ce !== null; ) {
        if (ce.callback === null) o(D);
        else if (ce.startTime <= G) o(D), ce.sortIndex = ce.expirationTime, f(X, ce);
        else break;
        ce = m(D);
      }
    }
    function oe(G) {
      if (K = false, Y(G), !W) if (m(X) !== null) W = true, Z || (Z = true, ie());
      else {
        var ce = m(D);
        ce !== null && Ve(oe, ce.startTime - G);
      }
    }
    var Z = false, ee = -1, $ = 5, ve = -1;
    function be() {
      return Q ? true : !(c.unstable_now() - ve < $);
    }
    function Re() {
      if (Q = false, Z) {
        var G = c.unstable_now();
        ve = G;
        var ce = true;
        try {
          e: {
            W = false, K && (K = false, F(ee), ee = -1), J = true;
            var L = q;
            try {
              t: {
                for (Y(G), g = m(X); g !== null && !(g.expirationTime > G && be()); ) {
                  var te = g.callback;
                  if (typeof te == "function") {
                    g.callback = null, q = g.priorityLevel;
                    var C = te(g.expirationTime <= G);
                    if (G = c.unstable_now(), typeof C == "function") {
                      g.callback = C, Y(G), ce = true;
                      break t;
                    }
                    g === m(X) && o(X), Y(G);
                  } else o(X);
                  g = m(X);
                }
                if (g !== null) ce = true;
                else {
                  var k = m(D);
                  k !== null && Ve(oe, k.startTime - G), ce = false;
                }
              }
              break e;
            } finally {
              g = null, q = L, J = false;
            }
            ce = void 0;
          }
        } finally {
          ce ? ie() : Z = false;
        }
      }
    }
    var ie;
    if (typeof ne == "function") ie = function() {
      ne(Re);
    };
    else if (typeof MessageChannel < "u") {
      var lt = new MessageChannel(), it = lt.port2;
      lt.port1.onmessage = Re, ie = function() {
        it.postMessage(null);
      };
    } else ie = function() {
      P(Re, 0);
    };
    function Ve(G, ce) {
      ee = P(function() {
        G(c.unstable_now());
      }, ce);
    }
    c.unstable_IdlePriority = 5, c.unstable_ImmediatePriority = 1, c.unstable_LowPriority = 4, c.unstable_NormalPriority = 3, c.unstable_Profiling = null, c.unstable_UserBlockingPriority = 2, c.unstable_cancelCallback = function(G) {
      G.callback = null;
    }, c.unstable_forceFrameRate = function(G) {
      0 > G || 125 < G ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : $ = 0 < G ? Math.floor(1e3 / G) : 5;
    }, c.unstable_getCurrentPriorityLevel = function() {
      return q;
    }, c.unstable_next = function(G) {
      switch (q) {
        case 1:
        case 2:
        case 3:
          var ce = 3;
          break;
        default:
          ce = q;
      }
      var L = q;
      q = ce;
      try {
        return G();
      } finally {
        q = L;
      }
    }, c.unstable_requestPaint = function() {
      Q = true;
    }, c.unstable_runWithPriority = function(G, ce) {
      switch (G) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          G = 3;
      }
      var L = q;
      q = G;
      try {
        return ce();
      } finally {
        q = L;
      }
    }, c.unstable_scheduleCallback = function(G, ce, L) {
      var te = c.unstable_now();
      switch (typeof L == "object" && L !== null ? (L = L.delay, L = typeof L == "number" && 0 < L ? te + L : te) : L = te, G) {
        case 1:
          var C = -1;
          break;
        case 2:
          C = 250;
          break;
        case 5:
          C = 1073741823;
          break;
        case 4:
          C = 1e4;
          break;
        default:
          C = 5e3;
      }
      return C = L + C, G = { id: M++, callback: ce, priorityLevel: G, startTime: L, expirationTime: C, sortIndex: -1 }, L > te ? (G.sortIndex = L, f(D, G), m(X) === null && G === m(D) && (K ? (F(ee), ee = -1) : K = true, Ve(oe, L - te))) : (G.sortIndex = C, f(X, G), W || J || (W = true, Z || (Z = true, ie()))), G;
    }, c.unstable_shouldYield = be, c.unstable_wrapCallback = function(G) {
      var ce = q;
      return function() {
        var L = q;
        q = ce;
        try {
          return G.apply(this, arguments);
        } finally {
          q = L;
        }
      };
    };
  })(Po)), Po;
}
var xg;
function Iy() {
  return xg || (xg = 1, Wo.exports = Fy()), Wo.exports;
}
var ef = { exports: {} }, Me = {};
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Sg;
function Wy() {
  if (Sg) return Me;
  Sg = 1;
  var c = /* @__PURE__ */ Symbol.for("react.transitional.element"), f = /* @__PURE__ */ Symbol.for("react.portal"), m = /* @__PURE__ */ Symbol.for("react.fragment"), o = /* @__PURE__ */ Symbol.for("react.strict_mode"), p = /* @__PURE__ */ Symbol.for("react.profiler"), T = /* @__PURE__ */ Symbol.for("react.consumer"), _ = /* @__PURE__ */ Symbol.for("react.context"), A = /* @__PURE__ */ Symbol.for("react.forward_ref"), X = /* @__PURE__ */ Symbol.for("react.suspense"), D = /* @__PURE__ */ Symbol.for("react.memo"), M = /* @__PURE__ */ Symbol.for("react.lazy"), g = /* @__PURE__ */ Symbol.for("react.activity"), q = /* @__PURE__ */ Symbol.for("react.view_transition"), J = Symbol.iterator;
  function W(v) {
    return v === null || typeof v != "object" ? null : (v = J && v[J] || v["@@iterator"], typeof v == "function" ? v : null);
  }
  var K = { isMounted: function() {
    return false;
  }, enqueueForceUpdate: function() {
  }, enqueueReplaceState: function() {
  }, enqueueSetState: function() {
  } }, Q = Object.assign, P = {};
  function F(v, V, de) {
    this.props = v, this.context = V, this.refs = P, this.updater = de || K;
  }
  F.prototype.isReactComponent = {}, F.prototype.setState = function(v, V) {
    if (typeof v != "object" && typeof v != "function" && v != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
    this.updater.enqueueSetState(this, v, V, "setState");
  }, F.prototype.forceUpdate = function(v) {
    this.updater.enqueueForceUpdate(this, v, "forceUpdate");
  };
  function ne() {
  }
  ne.prototype = F.prototype;
  function Y(v, V, de) {
    this.props = v, this.context = V, this.refs = P, this.updater = de || K;
  }
  var oe = Y.prototype = new ne();
  oe.constructor = Y, Q(oe, F.prototype), oe.isPureReactComponent = true;
  var Z = Array.isArray;
  function ee() {
  }
  var $ = { H: null, A: null, T: null, S: null }, ve = Object.prototype.hasOwnProperty;
  function be(v, V, de) {
    var me = de.ref;
    return { $$typeof: c, type: v, key: V, ref: me !== void 0 ? me : null, props: de };
  }
  function Re(v, V) {
    return be(v.type, V, v.props);
  }
  function ie(v) {
    return typeof v == "object" && v !== null && v.$$typeof === c;
  }
  function lt(v) {
    var V = { "=": "=0", ":": "=2" };
    return "$" + v.replace(/[=:]/g, function(de) {
      return V[de];
    });
  }
  var it = /\/+/g;
  function Ve(v, V) {
    return typeof v == "object" && v !== null && v.key != null ? lt("" + v.key) : V.toString(36);
  }
  function G(v) {
    switch (v.status) {
      case "fulfilled":
        return v.value;
      case "rejected":
        throw v.reason;
      default:
        switch (typeof v.status == "string" ? v.then(ee, ee) : (v.status = "pending", v.then(function(V) {
          v.status === "pending" && (v.status = "fulfilled", v.value = V);
        }, function(V) {
          v.status === "pending" && (v.status = "rejected", v.reason = V);
        })), v.status) {
          case "fulfilled":
            return v.value;
          case "rejected":
            throw v.reason;
        }
    }
    throw v;
  }
  function ce(v, V, de, me, Ge) {
    var _e = typeof v;
    (_e === "undefined" || _e === "boolean") && (v = null);
    var qe = false;
    if (v === null) qe = true;
    else switch (_e) {
      case "bigint":
      case "string":
      case "number":
        qe = true;
        break;
      case "object":
        switch (v.$$typeof) {
          case c:
          case f:
            qe = true;
            break;
          case M:
            return qe = v._init, ce(qe(v._payload), V, de, me, Ge);
        }
    }
    if (qe) return Ge = Ge(v), qe = me === "" ? "." + Ve(v, 0) : me, Z(Ge) ? (de = "", qe != null && (de = qe.replace(it, "$&/") + "/"), ce(Ge, V, de, "", function(ae) {
      return ae;
    })) : Ge != null && (ie(Ge) && (Ge = Re(Ge, de + (Ge.key == null || v && v.key === Ge.key ? "" : ("" + Ge.key).replace(it, "$&/") + "/") + qe)), V.push(Ge)), 1;
    qe = 0;
    var le = me === "" ? "." : me + ":";
    if (Z(v)) for (var w = 0; w < v.length; w++) me = v[w], _e = le + Ve(me, w), qe += ce(me, V, de, _e, Ge);
    else if (w = W(v), typeof w == "function") for (v = w.call(v), w = 0; !(me = v.next()).done; ) me = me.value, _e = le + Ve(me, w++), qe += ce(me, V, de, _e, Ge);
    else if (_e === "object") {
      if (typeof v.then == "function") return ce(G(v), V, de, me, Ge);
      throw V = String(v), Error("Objects are not valid as a React child (found: " + (V === "[object Object]" ? "object with keys {" + Object.keys(v).join(", ") + "}" : V) + "). If you meant to render a collection of children, use an array instead.");
    }
    return qe;
  }
  function L(v, V, de) {
    if (v == null) return v;
    var me = [], Ge = 0;
    return ce(v, me, "", "", function(_e) {
      return V.call(de, _e, Ge++);
    }), me;
  }
  function te(v) {
    if (v._status === -1) {
      var V = v._result, de = V();
      de.then(function(me) {
        (v._status === 0 || v._status === -1) && (v._status = 1, v._result = me, de.status === void 0 && (de.status = "fulfilled", de.value = me));
      }, function(me) {
        (v._status === 0 || v._status === -1) && (v._status = 2, v._result = me, de.status === void 0 && (de.status = "rejected", de.reason = me));
      }), v._status === -1 && (v._status = 0, v._result = de);
    }
    if (v._status === 1) return v._result.default;
    throw v._result;
  }
  var C = typeof reportError == "function" ? reportError : function(v) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var V = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof v == "object" && v !== null && typeof v.message == "string" ? String(v.message) : String(v), error: v });
      if (!window.dispatchEvent(V)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", v);
      return;
    }
    console.error(v);
  };
  function k(v) {
    var V = $.T, de = {};
    de.types = V !== null ? V.types : null, $.T = de;
    try {
      var me = v(), Ge = $.S;
      Ge !== null && Ge(de, me), typeof me == "object" && me !== null && typeof me.then == "function" && me.then(ee, C);
    } catch (_e) {
      C(_e);
    } finally {
      V !== null && de.types !== null && (V.types = de.types), $.T = V;
    }
  }
  function fe(v) {
    var V = $.T;
    if (V !== null) {
      var de = V.types;
      de === null ? V.types = [v] : de.indexOf(v) === -1 && de.push(v);
    } else k(fe.bind(null, v));
  }
  var De = { map: L, forEach: function(v, V, de) {
    L(v, function() {
      V.apply(this, arguments);
    }, de);
  }, count: function(v) {
    var V = 0;
    return L(v, function() {
      V++;
    }), V;
  }, toArray: function(v) {
    return L(v, function(V) {
      return V;
    }) || [];
  }, only: function(v) {
    if (!ie(v)) throw Error("React.Children.only expected to receive a single React element child.");
    return v;
  } };
  return Me.Activity = g, Me.Children = De, Me.Component = F, Me.Fragment = m, Me.Profiler = p, Me.PureComponent = Y, Me.StrictMode = o, Me.Suspense = X, Me.ViewTransition = q, Me.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = $, Me.__COMPILER_RUNTIME = { __proto__: null, c: function(v) {
    return $.H.useMemoCache(v);
  } }, Me.addTransitionType = fe, Me.cache = function(v) {
    return function() {
      return v.apply(null, arguments);
    };
  }, Me.cacheSignal = function() {
    return null;
  }, Me.cloneElement = function(v, V, de) {
    if (v == null) throw Error("The argument must be a React element, but you passed " + v + ".");
    var me = Q({}, v.props), Ge = v.key;
    if (V != null) for (_e in V.key !== void 0 && (Ge = "" + V.key), V) !ve.call(V, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && V.ref === void 0 || (me[_e] = V[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) me.children = de;
    else if (1 < _e) {
      for (var qe = Array(_e), le = 0; le < _e; le++) qe[le] = arguments[le + 2];
      me.children = qe;
    }
    return be(v.type, Ge, me);
  }, Me.createContext = function(v) {
    return v = { $$typeof: _, _currentValue: v, _currentValue2: v, _threadCount: 0, Provider: null, Consumer: null }, v.Provider = v, v.Consumer = { $$typeof: T, _context: v }, v;
  }, Me.createElement = function(v, V, de) {
    var me, Ge = {}, _e = null;
    if (V != null) for (me in V.key !== void 0 && (_e = "" + V.key), V) ve.call(V, me) && me !== "key" && me !== "__self" && me !== "__source" && (Ge[me] = V[me]);
    var qe = arguments.length - 2;
    if (qe === 1) Ge.children = de;
    else if (1 < qe) {
      for (var le = Array(qe), w = 0; w < qe; w++) le[w] = arguments[w + 2];
      Ge.children = le;
    }
    if (v && v.defaultProps) for (me in qe = v.defaultProps, qe) Ge[me] === void 0 && (Ge[me] = qe[me]);
    return be(v, _e, Ge);
  }, Me.createRef = function() {
    return { current: null };
  }, Me.forwardRef = function(v) {
    return { $$typeof: A, render: v };
  }, Me.isValidElement = ie, Me.lazy = function(v) {
    return { $$typeof: M, _payload: { _status: -1, _result: v }, _init: te };
  }, Me.memo = function(v, V) {
    return { $$typeof: D, type: v, compare: V === void 0 ? null : V };
  }, Me.startTransition = k, Me.unstable_useCacheRefresh = function() {
    return $.H.useCacheRefresh();
  }, Me.use = function(v) {
    return $.H.use(v);
  }, Me.useActionState = function(v, V, de) {
    return $.H.useActionState(v, V, de);
  }, Me.useCallback = function(v, V) {
    return $.H.useCallback(v, V);
  }, Me.useContext = function(v) {
    return $.H.useContext(v);
  }, Me.useDebugValue = function() {
  }, Me.useDeferredValue = function(v, V) {
    return $.H.useDeferredValue(v, V);
  }, Me.useEffect = function(v, V) {
    return $.H.useEffect(v, V);
  }, Me.useEffectEvent = function(v) {
    return $.H.useEffectEvent(v);
  }, Me.useId = function() {
    return $.H.useId();
  }, Me.useImperativeHandle = function(v, V, de) {
    return $.H.useImperativeHandle(v, V, de);
  }, Me.useInsertionEffect = function(v, V) {
    return $.H.useInsertionEffect(v, V);
  }, Me.useLayoutEffect = function(v, V) {
    return $.H.useLayoutEffect(v, V);
  }, Me.useMemo = function(v, V) {
    return $.H.useMemo(v, V);
  }, Me.useOptimistic = function(v, V) {
    return $.H.useOptimistic(v, V);
  }, Me.useReducer = function(v, V, de) {
    return $.H.useReducer(v, V, de);
  }, Me.useRef = function(v) {
    return $.H.useRef(v);
  }, Me.useState = function(v) {
    return $.H.useState(v);
  }, Me.useSyncExternalStore = function(v, V, de) {
    return $.H.useSyncExternalStore(v, V, de);
  }, Me.useTransition = function() {
    return $.H.useTransition();
  }, Me.version = "19.3.1", Me;
}
var Tg;
function hf() {
  return Tg || (Tg = 1, ef.exports = Wy()), ef.exports;
}
var tf = { exports: {} }, Ft = {};
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Ng;
function Py() {
  if (Ng) return Ft;
  Ng = 1;
  var c = hf();
  function f(M) {
    var g = "https://react.dev/errors/" + M;
    if (1 < arguments.length) {
      g += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var q = 2; q < arguments.length; q++) g += "&args[]=" + encodeURIComponent(arguments[q]);
    }
    return "Minified React error #" + M + "; visit " + g + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function m() {
  }
  var o = { d: { f: m, r: function() {
    throw Error(f(522));
  }, D: m, C: m, L: m, m, X: m, S: m, M: m }, p: 0, findDOMNode: null }, p = /* @__PURE__ */ Symbol.for("react.portal"), T = /* @__PURE__ */ Symbol.for("react.recoverable"), _ = /* @__PURE__ */ Symbol.for("react.optimistic_key");
  function A(M, g, q) {
    var J = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return { $$typeof: p, key: J == null ? null : J === _ ? _ : "" + J, children: M, containerInfo: g, implementation: q };
  }
  var X = c.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function D(M, g) {
    if (M === "font") return "";
    if (typeof g == "string") return g === "use-credentials" ? g : "";
  }
  return Ft.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Ft.browser = function(M) {
    return { $$typeof: T, _reason: M };
  }, Ft.createPortal = function(M, g) {
    var q = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!g || g.nodeType !== 1 && g.nodeType !== 9 && g.nodeType !== 11) throw Error(f(299));
    return A(M, g, null, q);
  }, Ft.flushSync = function(M) {
    var g = X.T, q = o.p;
    try {
      if (X.T = null, o.p = 2, M) return M();
    } finally {
      X.T = g, o.p = q, o.d.f();
    }
  }, Ft.preconnect = function(M, g) {
    typeof M == "string" && (g ? (g = g.crossOrigin, g = typeof g == "string" ? g === "use-credentials" ? g : "" : void 0) : g = null, o.d.C(M, g));
  }, Ft.prefetchDNS = function(M) {
    typeof M == "string" && o.d.D(M);
  }, Ft.preinit = function(M, g) {
    if (typeof M == "string" && g && typeof g.as == "string") {
      var q = g.as, J = D(q, g.crossOrigin), W = typeof g.integrity == "string" ? g.integrity : void 0, K = typeof g.fetchPriority == "string" ? g.fetchPriority : void 0;
      q === "style" ? o.d.S(M, typeof g.precedence == "string" ? g.precedence : void 0, { crossOrigin: J, integrity: W, fetchPriority: K }) : q === "script" && o.d.X(M, { crossOrigin: J, integrity: W, fetchPriority: K, nonce: typeof g.nonce == "string" ? g.nonce : void 0 });
    }
  }, Ft.preinitModule = function(M, g) {
    if (typeof M == "string") if (typeof g == "object" && g !== null) {
      if (g.as == null || g.as === "script") {
        var q = D(g.as, g.crossOrigin);
        o.d.M(M, { crossOrigin: q, integrity: typeof g.integrity == "string" ? g.integrity : void 0, nonce: typeof g.nonce == "string" ? g.nonce : void 0, fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0 });
      }
    } else g == null && o.d.M(M);
  }, Ft.preload = function(M, g) {
    if (typeof M == "string" && typeof g == "object" && g !== null && typeof g.as == "string") {
      var q = g.as, J = D(q, g.crossOrigin);
      o.d.L(M, q, { crossOrigin: J, integrity: typeof g.integrity == "string" ? g.integrity : void 0, nonce: typeof g.nonce == "string" ? g.nonce : void 0, type: typeof g.type == "string" ? g.type : void 0, fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0, referrerPolicy: typeof g.referrerPolicy == "string" ? g.referrerPolicy : void 0, imageSrcSet: typeof g.imageSrcSet == "string" ? g.imageSrcSet : void 0, imageSizes: typeof g.imageSizes == "string" ? g.imageSizes : void 0, media: typeof g.media == "string" ? g.media : void 0 });
    }
  }, Ft.preloadModule = function(M, g) {
    if (typeof M == "string") if (g) {
      var q = D(g.as, g.crossOrigin);
      o.d.m(M, { as: typeof g.as == "string" && g.as !== "script" ? g.as : void 0, crossOrigin: q, integrity: typeof g.integrity == "string" ? g.integrity : void 0, nonce: typeof g.nonce == "string" ? g.nonce : void 0, fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0 });
    } else o.d.m(M);
  }, Ft.requestFormReset = function(M) {
    o.d.r(M);
  }, Ft.unstable_batchedUpdates = function(M, g) {
    return M(g);
  }, Ft.useFormState = function(M, g, q) {
    return X.H.useFormState(M, g, q);
  }, Ft.useFormStatus = function() {
    return X.H.useHostTransitionStatus();
  }, Ft.version = "19.3.1", Ft;
}
var Eg;
function e1() {
  if (Eg) return tf.exports;
  Eg = 1;
  function c() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(c);
    } catch (f) {
      console.error(f);
    }
  }
  return c(), tf.exports = Py(), tf.exports;
}
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var zg;
function t1() {
  if (zg) return Ri;
  zg = 1;
  var c = Iy(), f = hf(), m = e1();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var l = 2; l < arguments.length; l++) t += "&args[]=" + encodeURIComponent(arguments[l]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function p(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function T(e) {
    for (var t = e, l = t; l && !l.alternate; ) t = l, (t.flags & 4098) !== 0 && (e = t.return), l = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function _(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function A(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function X(e) {
    if (T(e) !== e) throw Error(o(188));
  }
  function D(e) {
    var t = e.alternate;
    if (!t) {
      if (t = T(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var l = e, a = t; ; ) {
      var n = l.return;
      if (n === null) break;
      var u = n.alternate;
      if (u === null) {
        if (a = n.return, a !== null) {
          l = a;
          continue;
        }
        break;
      }
      if (n.child === u.child) {
        for (u = n.child; u; ) {
          if (u === l) return X(n), e;
          if (u === a) return X(n), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (l.return !== a.return) l = n, a = u;
      else {
        for (var i = false, s = n.child; s; ) {
          if (s === l) {
            i = true, l = n, a = u;
            break;
          }
          if (s === a) {
            i = true, a = n, l = u;
            break;
          }
          s = s.sibling;
        }
        if (!i) {
          for (s = u.child; s; ) {
            if (s === l) {
              i = true, l = u, a = n;
              break;
            }
            if (s === a) {
              i = true, a = u, l = n;
              break;
            }
            s = s.sibling;
          }
          if (!i) throw Error(o(189));
        }
      }
      if (l.alternate !== a) throw Error(o(190));
    }
    if (l.tag !== 3) throw Error(o(188));
    return l.stateNode.current === l ? e : t;
  }
  function M(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = M(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function g(e, t, l, a, n, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && l(e, a, n, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && g(e.child, t, l, a, n, u)) return true;
      e = e.sibling;
    }
    return false;
  }
  function q(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function J(e) {
    var t = false;
    for (e = e.return; e !== null && (e.tag === 4 && (t = true), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); ) e = e.return;
    return t;
  }
  function W(e) {
    var t = [null, null], l = q(e);
    return l === null || K(t, e, l.child, { foundSelf: false }), t;
  }
  function K(e, t, l, a) {
    for (; l !== null; ) {
      if (l === t) a.foundSelf = true;
      else if (l.tag === 5 || l.tag === 27 || l.tag === 6) {
        if (a.foundSelf) return e[1] = l, true;
        e[0] = l;
      } else if ((l.tag !== 22 || l.memoizedState === null) && K(e, t, l.child, a)) return true;
      l = l.sibling;
    }
    return false;
  }
  function Q(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var P = null, F = null;
  function ne(e, t, l) {
    return e === l ? true : e === t ? (P = e, true) : false;
  }
  function Y(e, t, l) {
    return e === l ? (F = e, false) : e === t ? (F !== null && (P = e), true) : false;
  }
  function oe(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function Z(e, t, l) {
    for (var a = 0, n = e; n; n = l(n)) a++;
    n = 0;
    for (var u = t; u; u = l(u)) n++;
    for (; 0 < a - n; ) e = l(e), a--;
    for (; 0 < n - a; ) t = l(t), n--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate) return e;
      e = l(e), t = l(t);
    }
    return null;
  }
  var ee = Object.assign, $ = /* @__PURE__ */ Symbol.for("react.element"), ve = /* @__PURE__ */ Symbol.for("react.transitional.element"), be = /* @__PURE__ */ Symbol.for("react.portal"), Re = /* @__PURE__ */ Symbol.for("react.fragment"), ie = /* @__PURE__ */ Symbol.for("react.strict_mode"), lt = /* @__PURE__ */ Symbol.for("react.profiler"), it = /* @__PURE__ */ Symbol.for("react.consumer"), Ve = /* @__PURE__ */ Symbol.for("react.context"), G = /* @__PURE__ */ Symbol.for("react.forward_ref"), ce = /* @__PURE__ */ Symbol.for("react.suspense"), L = /* @__PURE__ */ Symbol.for("react.suspense_list"), te = /* @__PURE__ */ Symbol.for("react.memo"), C = /* @__PURE__ */ Symbol.for("react.lazy"), k = /* @__PURE__ */ Symbol.for("react.activity"), fe = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), De = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), v = /* @__PURE__ */ Symbol.for("react.view_transition"), V = /* @__PURE__ */ Symbol.for("react.recoverable"), de = Symbol.iterator;
  function me(e) {
    return e === null || typeof e != "object" ? null : (e = de && e[de] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Ge = /* @__PURE__ */ Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.$$typeof === Ge ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Re:
        return "Fragment";
      case lt:
        return "Profiler";
      case ie:
        return "StrictMode";
      case ce:
        return "Suspense";
      case L:
        return "SuspenseList";
      case k:
        return "Activity";
      case v:
        return "ViewTransition";
    }
    if (typeof e == "object") switch (e.$$typeof) {
      case be:
        return "Portal";
      case Ve:
        return e.displayName || "Context";
      case it:
        return (e._context.displayName || "Context") + ".Consumer";
      case G:
        var t = e.render;
        return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
      case te:
        return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
      case C:
        t = e._payload, e = e._init;
        try {
          return _e(e(t));
        } catch {
        }
    }
    return null;
  }
  var qe = Array.isArray, le = f.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, w = m.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ae = { pending: false, data: null, method: null, action: null }, ze = [], he = -1;
  function je(e) {
    return { current: e };
  }
  function $e(e) {
    0 > he || (e.current = ze[he], ze[he] = null, he--);
  }
  function xe(e, t) {
    he++, ze[he] = e.current, e.current = t;
  }
  var Ce = je(null), Ae = je(null), Pe = je(null), et = je(null);
  function pt(e, t) {
    switch (xe(Pe, t), xe(Ae, e), xe(Ce, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? jh(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI) t = jh(t), e = Ch(t, e);
        else switch (e) {
          case "svg":
            e = 1;
            break;
          case "math":
            e = 2;
            break;
          default:
            e = 0;
        }
    }
    $e(Ce), xe(Ce, e);
  }
  function bt() {
    $e(Ce), $e(Ae), $e(Pe);
  }
  function cl(e) {
    var t = e.memoizedState;
    t !== null && (_u._currentValue = t.memoizedState, xe(et, e)), t = Ce.current;
    var l = Ch(t, e.type);
    t !== l && (xe(Ae, e), xe(Ce, l));
  }
  function mt(e) {
    Ae.current === e && ($e(Ce), $e(Ae)), et.current === e && ($e(et), _u._currentValue = ae);
  }
  var Sl, Fe;
  function Tl(e) {
    if (Sl === void 0) try {
      throw Error();
    } catch (l) {
      var t = l.stack.trim().match(/\n( *(at )?)/);
      Sl = t && t[1] || "", Fe = -1 < l.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < l.stack.indexOf("@") ? "@unknown:0:0" : "";
    }
    return `
` + Sl + e + Fe;
  }
  var ft = false;
  function Bn(e, t) {
    if (!e || ft) return "";
    ft = true;
    var l = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = { DetermineComponentFrameRoot: function() {
        try {
          if (t) {
            var R = function() {
              throw Error();
            };
            if (Object.defineProperty(R.prototype, "props", { set: function() {
              throw Error();
            } }), typeof Reflect == "object" && Reflect.construct) {
              try {
                Reflect.construct(R, []);
              } catch (I) {
                var b = I;
              }
              Reflect.construct(e, [], R);
            } else {
              try {
                R.call();
              } catch (I) {
                b = I;
              }
              R = false;
              try {
                var E = Object.getOwnPropertyDescriptor(e.prototype, "props");
                Object.defineProperty(e.prototype, "props", { configurable: true, set: function() {
                  throw Error();
                } }), R = true, new e();
              } finally {
                R && (E !== void 0 ? Object.defineProperty(e.prototype, "props", E) : delete e.prototype.props);
              }
            }
          } else {
            try {
              throw Error();
            } catch (I) {
              b = I;
            }
            (R = e()) && typeof R.catch == "function" && R.catch(function() {
            });
          }
        } catch (I) {
          if (I && b && typeof I.stack == "string") return [I.stack, b.stack];
        }
        return [null, null];
      } };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var n = Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot, "name");
      n && n.configurable && Object.defineProperty(a.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
      var u = a.DetermineComponentFrameRoot(), i = u[0], s = u[1];
      if (i && s) {
        var h = i.split(`
`), S = s.split(`
`);
        for (n = a = 0; a < h.length && !h[a].includes("DetermineComponentFrameRoot"); ) a++;
        for (; n < S.length && !S[n].includes("DetermineComponentFrameRoot"); ) n++;
        if (a === h.length || n === S.length) for (a = h.length - 1, n = S.length - 1; 1 <= a && 0 <= n && h[a] !== S[n]; ) n--;
        for (; 1 <= a && 0 <= n; a--, n--) if (h[a] !== S[n]) {
          if (a !== 1 || n !== 1) do
            if (a--, n--, 0 > n || h[a] !== S[n]) {
              var z = `
` + h[a].replace(" at new ", " at ");
              return e.displayName && z.includes("<anonymous>") && (z = z.replace("<anonymous>", e.displayName)), z;
            }
          while (1 <= a && 0 <= n);
          break;
        }
      }
    } finally {
      ft = false, Error.prepareStackTrace = l;
    }
    return (l = e ? e.displayName || e.name : "") ? Tl(l) : "";
  }
  function pa(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Tl(e.type);
      case 16:
        return Tl("Lazy");
      case 13:
        return e.child !== t && t !== null ? Tl("Suspense Fallback") : Tl("Suspense");
      case 19:
        return Tl("SuspenseList");
      case 0:
      case 15:
        return Bn(e.type, false);
      case 11:
        return Bn(e.type.render, false);
      case 1:
        return Bn(e.type, true);
      case 31:
        return Tl("Activity");
      case 30:
        return Tl("ViewTransition");
      default:
        return "";
    }
  }
  function Uu(e) {
    try {
      var t = "", l = null;
      do
        t += pa(e, l), l = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var Ol = Object.prototype.hasOwnProperty, ba = c.unstable_scheduleCallback, an = c.unstable_cancelCallback, Hu = c.unstable_shouldYield, Yi = c.unstable_requestPaint, Xt = c.unstable_now, qu = c.unstable_getCurrentPriorityLevel, Li = c.unstable_ImmediatePriority, Bu = c.unstable_UserBlockingPriority, nn = c.unstable_NormalPriority, Yn = c.unstable_LowPriority, Yu = c.unstable_IdlePriority, un = c.log, St = c.unstable_setDisableYieldValue, xa = null, kt = null;
  function Vl(e) {
    if (typeof un == "function" && St(e), kt && typeof kt.setStrictMode == "function") try {
      kt.setStrictMode(xa, e);
    } catch {
    }
  }
  var It = Math.clz32 ? Math.clz32 : Cr, Ie = Math.log, Ln = Math.LN2;
  function Cr(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Ie(e) / Ln | 0) | 0;
  }
  var cn = 256, Ht = 262144, rn = 4194304;
  function Nl(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function Vn(e, t, l) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var n = 0, u = e.suspendedLanes, i = e.pingedLanes;
    e = e.warmLanes;
    var s = a & 134217727;
    return s !== 0 ? (a = s & ~u, a !== 0 ? n = Nl(a) : (i &= s, i !== 0 ? n = Nl(i) : l || (l = s & ~e, l !== 0 && (n = Nl(l))))) : (s = a & ~u, s !== 0 ? n = Nl(s) : i !== 0 ? n = Nl(i) : l || (l = a & ~e, l !== 0 && (n = Nl(l)))), n === 0 ? 0 : t !== 0 && t !== n && (t & u) === 0 && (u = n & -n, l = t & -t, u >= l || u === 32 && (l & 4194048) !== 0) ? t : n;
  }
  function sn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Vi(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var l = e.entangledLanes;
    if (l !== 0) for (e = e.entanglements, l &= t; 0 < l; ) {
      var a = 31 - It(l), n = 1 << a;
      t |= e[a], l &= ~n;
    }
    return t;
  }
  function _r(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Gi() {
    var e = rn;
    return rn <<= 1, (rn & 62914560) === 0 && (rn = 4194304), e;
  }
  function Sa(e) {
    for (var t = [], l = 0; 31 > l; l++) t.push(e);
    return t;
  }
  function on(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Mr(e, t, l, a, n, u) {
    var i = e.pendingLanes;
    e.pendingLanes = l, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= l, e.entangledLanes &= l, e.errorRecoveryDisabledLanes &= l, e.shellSuspendCounter = 0;
    var s = e.entanglements, h = e.expirationTimes, S = e.hiddenUpdates;
    for (l = i & ~l; 0 < l; ) {
      var z = 31 - It(l), R = 1 << z;
      s[z] = 0, h[z] = -1;
      var b = S[z];
      if (b !== null) for (S[z] = null, z = 0; z < b.length; z++) {
        var E = b[z];
        E !== null && (E.lane &= -536870913);
      }
      l &= ~R;
    }
    a !== 0 && Gn(e, a, 0), u !== 0 && n === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(i & ~t));
  }
  function Gn(e, t, l) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - It(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | l & 261930;
  }
  function Xn(e, t) {
    var l = e.entangledLanes |= t;
    for (e = e.entanglements; l; ) {
      var a = 31 - It(l), n = 1 << a;
      n & t | e[a] & t && (e[a] |= t), l &= ~n;
    }
  }
  function Xi(e, t) {
    var l = t & -t;
    return l = (l & 42) !== 0 ? 1 : Lu(l), (l & (e.suspendedLanes | t)) !== 0 ? 0 : l;
  }
  function Lu(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function Vu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function ki() {
    var e = w.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : og(e.type));
  }
  function Ta(e, t) {
    var l = w.p;
    try {
      return w.p = e, t();
    } finally {
      w.p = l;
    }
  }
  var Rl = Math.random().toString(36).slice(2), Ct = "__reactFiber$" + Rl, Wt = "__reactProps$" + Rl, Na = "__reactContainer$" + Rl, Qi = "__reactEvents$" + Rl, Ar = "__reactListeners$" + Rl, Zi = "__reactHandles$" + Rl, kn = "__reactResources$" + Rl, fn = "__reactMarker$" + Rl, Qn = "__reactLoad$" + Rl;
  function dn(e) {
    delete e[Ct], delete e[Wt], delete e[Ar], delete e[Zi];
  }
  function Pt(e) {
    var t;
    if (t = e[Ct]) return t;
    for (var l = e.parentNode; l; ) {
      if (t = l[Na] || l[Ct]) {
        if (l = t.alternate, t.child !== null || l !== null && l.child !== null) for (e = kh(e); e !== null; ) {
          if (l = e[Ct]) return l;
          e = kh(e);
        }
        return t;
      }
      e = l, l = e.parentNode;
    }
    return null;
  }
  function Ea(e) {
    if (e = e[Ct] || e[Na]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
    }
    return null;
  }
  function la(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function za(e) {
    var t = e[kn];
    return t || (t = e[kn] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function ct(e) {
    e[fn] = true;
  }
  function Ki(e) {
    e[Qn] = void 0;
  }
  var Zn = /* @__PURE__ */ new Set(), Ji = {};
  function ml(e, t) {
    ja(e, t), ja(e + "Capture", t);
  }
  function ja(e, t) {
    for (Ji[e] = t, e = 0; e < t.length; e++) Zn.add(t[e]);
  }
  var wr = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), d = {}, H = {};
  function B(e) {
    return Ol.call(H, e) ? true : Ol.call(d, e) ? false : wr.test(e) ? H[e] = true : (d[e] = true, false);
  }
  var U = false;
  function Te() {
    var e = U;
    return U = false, e;
  }
  function Ee(e, t, l) {
    if (B(t)) if (l === null) e.removeAttribute(t);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
          e.removeAttribute(t);
          return;
        case "boolean":
          var a = t.toLowerCase().slice(0, 5);
          if (a !== "data-" && a !== "aria-") {
            e.removeAttribute(t);
            return;
          }
      }
      e.setAttribute(t, l);
    }
  }
  function we(e, t, l) {
    if (l === null) e.removeAttribute(t);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, l);
    }
  }
  function ge(e, t, l, a) {
    if (a === null) e.removeAttribute(l);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(l);
          return;
      }
      e.setAttributeNS(t, l, a);
    }
  }
  function Oe(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Tt(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Rt(e, t, l) {
    var a = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var n = a.get, u = a.set;
      return Object.defineProperty(e, t, { configurable: true, get: function() {
        return n.call(this);
      }, set: function(i) {
        l = "" + i, u.call(this, i);
      } }), Object.defineProperty(e, t, { enumerable: a.enumerable }), { getValue: function() {
        return l;
      }, setValue: function(i) {
        l = "" + i;
      }, stopTracking: function() {
        e._valueTracker = null, delete e[t];
      } };
    }
  }
  function Gl(e) {
    if (!e._valueTracker) {
      var t = Tt(e) ? "checked" : "value";
      e._valueTracker = Rt(e, t, "" + e[t]);
    }
  }
  function Kn(e) {
    if (!e) return false;
    var t = e._valueTracker;
    if (!t) return true;
    var l = t.getValue(), a = "";
    return e && (a = Tt(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== l ? (t.setValue(e), true) : false;
  }
  var Jn = /[\n"\\]/g;
  function Se(e) {
    return e.replace(Jn, function(t) {
      return "\\" + t.charCodeAt(0).toString(16) + " ";
    });
  }
  function rt(e, t, l, a, n, u, i, s) {
    e.name = "", i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" ? e.type = i : e.removeAttribute("type"), t != null ? i === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Oe(t)) : e.value !== "" + Oe(t) && (e.value = "" + Oe(t)) : i !== "submit" && i !== "reset" || e.removeAttribute("value"), t != null ? i === "number" && e.value == t ? zt(e, Oe(e.value)) : zt(e, Oe(t)) : l != null ? zt(e, Oe(l)) : a != null && e.removeAttribute("value"), n == null && u != null && (e.defaultChecked = !!u), n != null && (e.checked = n && typeof n != "function" && typeof n != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Oe(s) : e.removeAttribute("name");
  }
  function qt(e, t, l, a, n, u, i, s) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || l != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        Gl(e);
        return;
      }
      l = l != null ? "" + Oe(l) : "", t = t != null ? "" + Oe(t) : l, s || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? n, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = s ? e.checked : !!a, e.defaultChecked = !!a, i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" && (e.name = i), Gl(e);
  }
  function zt(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Dt(e, t, l, a) {
    if (e = e.options, t) {
      t = {};
      for (var n = 0; n < l.length; n++) t["$" + l[n]] = true;
      for (l = 0; l < e.length; l++) n = t.hasOwnProperty("$" + e[l].value), e[l].selected !== n && (e[l].selected = n), n && a && (e[l].defaultSelected = true);
    } else {
      for (l = "" + Oe(l), t = null, n = 0; n < e.length; n++) {
        if (e[n].value === l) {
          e[n].selected = true, a && (e[n].defaultSelected = true);
          return;
        }
        t !== null || e[n].disabled || (t = e[n]);
      }
      t !== null && (t.selected = true);
    }
  }
  function Dl(e, t, l) {
    if (t != null && (t = "" + Oe(t), t !== e.value && (e.value = t), l == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = l != null ? "" + Oe(l) : "";
  }
  function mn(e, t, l, a) {
    if (t == null) {
      if (a != null) {
        if (l != null) throw Error(o(92));
        if (qe(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        l = a;
      }
      l == null && (l = ""), t = l;
    }
    l = Oe(t), e.defaultValue = l, a = e.textContent, a === l && a !== "" && a !== null && (e.value = a), Gl(e);
  }
  function aa(e, t) {
    if (t) {
      var l = e.firstChild;
      if (l && l === e.lastChild && l.nodeType === 3) {
        l.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var $i = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
  function Gu(e, t, l) {
    var a = t.indexOf("--") === 0;
    l == null || typeof l == "boolean" || l === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, l) : typeof l != "number" || l === 0 || $i.has(t) ? t === "float" ? e.cssFloat = l : e[t] = ("" + l).trim() : e[t] = l + "px";
  }
  function Xu(e, t, l) {
    if (t != null && typeof t != "object") throw Error(o(62));
    if (e = e.style, l != null) {
      for (var a in l) !l.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", U = true);
      for (var n in t) a = t[n], t.hasOwnProperty(n) && l[n] !== a && (Gu(e, n, a), U = true);
    } else for (var u in t) t.hasOwnProperty(u) && Gu(e, u, t[u]);
  }
  function $n(e) {
    if (e.indexOf("-") === -1) return false;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return false;
      default:
        return true;
    }
  }
  var Fi = /* @__PURE__ */ new Map([["acceptCharset", "accept-charset"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"], ["crossOrigin", "crossorigin"], ["accentHeight", "accent-height"], ["alignmentBaseline", "alignment-baseline"], ["arabicForm", "arabic-form"], ["baselineShift", "baseline-shift"], ["capHeight", "cap-height"], ["clipPath", "clip-path"], ["clipRule", "clip-rule"], ["colorInterpolation", "color-interpolation"], ["colorInterpolationFilters", "color-interpolation-filters"], ["colorProfile", "color-profile"], ["colorRendering", "color-rendering"], ["dominantBaseline", "dominant-baseline"], ["enableBackground", "enable-background"], ["fillOpacity", "fill-opacity"], ["fillRule", "fill-rule"], ["floodColor", "flood-color"], ["floodOpacity", "flood-opacity"], ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontSizeAdjust", "font-size-adjust"], ["fontStretch", "font-stretch"], ["fontStyle", "font-style"], ["fontVariant", "font-variant"], ["fontWeight", "font-weight"], ["glyphName", "glyph-name"], ["glyphOrientationHorizontal", "glyph-orientation-horizontal"], ["glyphOrientationVertical", "glyph-orientation-vertical"], ["horizAdvX", "horiz-adv-x"], ["horizOriginX", "horiz-origin-x"], ["imageRendering", "image-rendering"], ["letterSpacing", "letter-spacing"], ["lightingColor", "lighting-color"], ["markerEnd", "marker-end"], ["markerMid", "marker-mid"], ["markerStart", "marker-start"], ["maskType", "mask-type"], ["overlinePosition", "overline-position"], ["overlineThickness", "overline-thickness"], ["paintOrder", "paint-order"], ["panose-1", "panose-1"], ["pointerEvents", "pointer-events"], ["renderingIntent", "rendering-intent"], ["shapeRendering", "shape-rendering"], ["stopColor", "stop-color"], ["stopOpacity", "stop-opacity"], ["strikethroughPosition", "strikethrough-position"], ["strikethroughThickness", "strikethrough-thickness"], ["strokeDasharray", "stroke-dasharray"], ["strokeDashoffset", "stroke-dashoffset"], ["strokeLinecap", "stroke-linecap"], ["strokeLinejoin", "stroke-linejoin"], ["strokeMiterlimit", "stroke-miterlimit"], ["strokeOpacity", "stroke-opacity"], ["strokeWidth", "stroke-width"], ["textAnchor", "text-anchor"], ["textDecoration", "text-decoration"], ["textRendering", "text-rendering"], ["transformOrigin", "transform-origin"], ["underlinePosition", "underline-position"], ["underlineThickness", "underline-thickness"], ["unicodeBidi", "unicode-bidi"], ["unicodeRange", "unicode-range"], ["unitsPerEm", "units-per-em"], ["vAlphabetic", "v-alphabetic"], ["vHanging", "v-hanging"], ["vIdeographic", "v-ideographic"], ["vMathematical", "v-mathematical"], ["vectorEffect", "vector-effect"], ["vertAdvY", "vert-adv-y"], ["vertOriginX", "vert-origin-x"], ["vertOriginY", "vert-origin-y"], ["wordSpacing", "word-spacing"], ["writingMode", "writing-mode"], ["xmlnsXlink", "xmlns:xlink"], ["xHeight", "x-height"]]), Ii = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function hn(e) {
    return Ii.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function ye() {
  }
  var st = null;
  function Be(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var _t = null, Xl = null;
  function Ca(e) {
    var t = Ea(e);
    if (t && (e = t.stateNode)) {
      var l = e[Wt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (rt(e, l.value, l.defaultValue, l.defaultValue, l.checked, l.defaultChecked, l.type, l.name), t = l.name, l.type === "radio" && t != null) {
            for (l = e; l.parentNode; ) l = l.parentNode;
            for (l = l.querySelectorAll('input[name="' + Se("" + t) + '"][type="radio"]'), t = 0; t < l.length; t++) {
              var a = l[t];
              if (a !== e && a.form === e.form) {
                var n = a[Wt] || null;
                if (!n) throw Error(o(90));
                rt(a, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name);
              }
            }
            for (t = 0; t < l.length; t++) a = l[t], a.form === e.form && Kn(a);
          }
          break e;
        case "textarea":
          Dl(e, l.value, l.defaultValue);
          break e;
        case "select":
          t = l.value, t != null && Dt(e, !!l.multiple, t, false);
      }
    }
  }
  var gn = false;
  function Sf(e, t, l) {
    if (gn) return e(t, l);
    gn = true;
    try {
      var a = e(t);
      return a;
    } finally {
      if (gn = false, (_t !== null || Xl !== null) && (Ic(), _t && (t = _t, e = Xl, Xl = _t = null, Ca(t), e))) for (t = 0; t < e.length; t++) Ca(e[t]);
    }
  }
  function ku(e, t) {
    var l = e.stateNode;
    if (l === null) return null;
    var a = l[Wt] || null;
    if (a === null) return null;
    l = a[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (a = !a.disabled) || (e = e.type, a = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !a;
        break e;
      default:
        e = false;
    }
    if (e) return null;
    if (l && typeof l != "function") throw Error(o(231, t, typeof l));
    return l;
  }
  var na = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Or = false;
  if (na) try {
    var Qu = {};
    Object.defineProperty(Qu, "passive", { get: function() {
      Or = true;
    } }), window.addEventListener("test", Qu, Qu), window.removeEventListener("test", Qu, Qu);
  } catch {
    Or = false;
  }
  var _a = null, Rr = null, Wi = null;
  function Tf() {
    if (Wi) return Wi;
    var e, t = Rr, l = t.length, a, n = "value" in _a ? _a.value : _a.textContent, u = n.length;
    for (e = 0; e < l && t[e] === n[e]; e++) ;
    var i = l - e;
    for (a = 1; a <= i && t[l - a] === n[u - a]; a++) ;
    return Wi = n.slice(e, 1 < a ? 1 - a : void 0);
  }
  function Pi(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function ec() {
    return true;
  }
  function Nf() {
    return false;
  }
  function ll(e) {
    function t(l, a, n, u, i) {
      this._reactName = l, this._targetInst = n, this.type = a, this.nativeEvent = u, this.target = i, this.currentTarget = null;
      for (var s in e) e.hasOwnProperty(s) && (l = e[s], this[s] = l ? l(u) : u[s]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === false) ? ec : Nf, this.isPropagationStopped = Nf, this;
    }
    return ee(t.prototype, { preventDefault: function() {
      this.defaultPrevented = true;
      var l = this.nativeEvent;
      l && (l.preventDefault ? l.preventDefault() : typeof l.returnValue != "unknown" && (l.returnValue = false), this.isDefaultPrevented = ec);
    }, stopPropagation: function() {
      var l = this.nativeEvent;
      l && (l.stopPropagation ? l.stopPropagation() : typeof l.cancelBubble != "unknown" && (l.cancelBubble = true), this.isPropagationStopped = ec);
    }, persist: function() {
    }, isPersistent: ec }), t;
  }
  var Ma = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
    return e.timeStamp || Date.now();
  }, defaultPrevented: 0, isTrusted: 0 }, tc = ll(Ma), Zu = ee({}, Ma, { view: 0, detail: 0 }), g0 = ll(Zu), Dr, Ur, Ku, lc = ee({}, Zu, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: qr, button: 0, buttons: 0, relatedTarget: function(e) {
    return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
  }, movementX: function(e) {
    return "movementX" in e ? e.movementX : (e !== Ku && (Ku && e.type === "mousemove" ? (Dr = e.screenX - Ku.screenX, Ur = e.screenY - Ku.screenY) : Ur = Dr = 0, Ku = e), Dr);
  }, movementY: function(e) {
    return "movementY" in e ? e.movementY : Ur;
  } }), Ef = ll(lc), v0 = ee({}, lc, { dataTransfer: 0 }), y0 = ll(v0), p0 = ee({}, Zu, { relatedTarget: 0 }), Hr = ll(p0), b0 = ee({}, Ma, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), x0 = ll(b0), S0 = ee({}, Ma, { clipboardData: function(e) {
    return "clipboardData" in e ? e.clipboardData : window.clipboardData;
  } }), T0 = ll(S0), N0 = ee({}, Ma, { data: 0 }), zf = ll(N0), E0 = { Esc: "Escape", Spacebar: " ", Left: "ArrowLeft", Up: "ArrowUp", Right: "ArrowRight", Down: "ArrowDown", Del: "Delete", Win: "OS", Menu: "ContextMenu", Apps: "ContextMenu", Scroll: "ScrollLock", MozPrintableKey: "Unidentified" }, z0 = { 8: "Backspace", 9: "Tab", 12: "Clear", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 19: "Pause", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 45: "Insert", 46: "Delete", 112: "F1", 113: "F2", 114: "F3", 115: "F4", 116: "F5", 117: "F6", 118: "F7", 119: "F8", 120: "F9", 121: "F10", 122: "F11", 123: "F12", 144: "NumLock", 145: "ScrollLock", 224: "Meta" }, j0 = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function C0(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = j0[e]) ? !!t[e] : false;
  }
  function qr() {
    return C0;
  }
  var _0 = ee({}, Zu, { key: function(e) {
    if (e.key) {
      var t = E0[e.key] || e.key;
      if (t !== "Unidentified") return t;
    }
    return e.type === "keypress" ? (e = Pi(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? z0[e.keyCode] || "Unidentified" : "";
  }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: qr, charCode: function(e) {
    return e.type === "keypress" ? Pi(e) : 0;
  }, keyCode: function(e) {
    return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  }, which: function(e) {
    return e.type === "keypress" ? Pi(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  } }), M0 = ll(_0), A0 = ee({}, lc, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), jf = ll(A0), w0 = ee({}, Ma, { submitter: 0 }), O0 = ll(w0), R0 = ee({}, Zu, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: qr }), D0 = ll(R0), U0 = ee({}, Ma, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), H0 = ll(U0), q0 = ee({}, lc, { deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  }, deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  }, deltaZ: 0, deltaMode: 0 }), B0 = ll(q0), Y0 = ee({}, Ma, { newState: 0, oldState: 0, source: 0 }), L0 = ll(Y0), V0 = [9, 13, 27, 32], Br = na && "CompositionEvent" in window, Ju = null;
  na && "documentMode" in document && (Ju = document.documentMode);
  var G0 = na && "TextEvent" in window && !Ju, Cf = na && (!Br || Ju && 8 < Ju && 11 >= Ju), _f = " ", Mf = false;
  function Af(e, t) {
    switch (e) {
      case "keyup":
        return V0.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return true;
      default:
        return false;
    }
  }
  function wf(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var Fn = false;
  function X0(e, t) {
    switch (e) {
      case "compositionend":
        return wf(t);
      case "keypress":
        return t.which !== 32 ? null : (Mf = true, _f);
      case "textInput":
        return e = t.data, e === _f && Mf ? null : e;
      default:
        return null;
    }
  }
  function k0(e, t) {
    if (Fn) return e === "compositionend" || !Br && Af(e, t) ? (e = Tf(), Wi = Rr = _a = null, Fn = false, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length) return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Cf && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Q0 = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
  function Of(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Q0[e.type] : t === "textarea";
  }
  function Rf(e, t, l, a) {
    _t ? Xl ? Xl.push(a) : Xl = [a] : _t = a, t = ar(t, "onChange"), 0 < t.length && (l = new tc("onChange", "change", null, l, a), e.push({ event: l, listeners: t }));
  }
  var $u = null, Fu = null;
  function Z0(e) {
    xh(e, 0);
  }
  function ac(e) {
    var t = la(e);
    if (Kn(t)) return e;
  }
  function Df(e, t) {
    if (e === "change") return t;
  }
  var Uf = false;
  if (na) {
    var Yr;
    if (na) {
      var Lr = "oninput" in document;
      if (!Lr) {
        var Hf = document.createElement("div");
        Hf.setAttribute("oninput", "return;"), Lr = typeof Hf.oninput == "function";
      }
      Yr = Lr;
    } else Yr = false;
    Uf = Yr && (!document.documentMode || 9 < document.documentMode);
  }
  function qf() {
    $u && ($u.detachEvent("onpropertychange", Bf), Fu = $u = null);
  }
  function Bf(e) {
    if (e.propertyName === "value" && ac(Fu)) {
      var t = [];
      Rf(t, Fu, e, Be(e)), Sf(Z0, t);
    }
  }
  function K0(e, t, l) {
    e === "focusin" ? (qf(), $u = t, Fu = l, $u.attachEvent("onpropertychange", Bf)) : e === "focusout" && qf();
  }
  function J0(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown") return ac(Fu);
  }
  function $0(e, t) {
    if (e === "click") return ac(t);
  }
  function F0(e, t) {
    if (e === "input" || e === "change") return ac(t);
  }
  function I0(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var hl = typeof Object.is == "function" ? Object.is : I0;
  function Iu(e, t) {
    if (hl(e, t)) return true;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null) return false;
    var l = Object.keys(e), a = Object.keys(t);
    if (l.length !== a.length) return false;
    for (a = 0; a < l.length; a++) {
      var n = l[a];
      if (!Ol.call(t, n) || !hl(e[n], t[n])) return false;
    }
    return true;
  }
  function Vr(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Yf(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Lf(e, t) {
    var l = Yf(e);
    e = 0;
    for (var a; l; ) {
      if (l.nodeType === 3) {
        if (a = e + l.textContent.length, e <= t && a >= t) return { node: l, offset: t - e };
        e = a;
      }
      e: {
        for (; l; ) {
          if (l.nextSibling) {
            l = l.nextSibling;
            break e;
          }
          l = l.parentNode;
        }
        l = void 0;
      }
      l = Yf(l);
    }
  }
  function Vf(e, t) {
    return e && t ? e === t ? true : e && e.nodeType === 3 ? false : t && t.nodeType === 3 ? Vf(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : false : false;
  }
  function Gf(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Vr(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var l = typeof t.contentWindow.location.href == "string";
      } catch {
        l = false;
      }
      if (l) e = t.contentWindow;
      else break;
      t = Vr(e.document);
    }
    return t;
  }
  function Gr(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var W0 = na && "documentMode" in document && 11 >= document.documentMode, In = null, Xr = null, Wu = null, kr = false;
  function Xf(e, t, l) {
    var a = l.window === l ? l.document : l.nodeType === 9 ? l : l.ownerDocument;
    kr || In == null || In !== Vr(a) || (a = In, "selectionStart" in a && Gr(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = { anchorNode: a.anchorNode, anchorOffset: a.anchorOffset, focusNode: a.focusNode, focusOffset: a.focusOffset }), Wu && Iu(Wu, a) || (Wu = a, a = ar(Xr, "onSelect"), 0 < a.length && (t = new tc("onSelect", "select", null, t, l), e.push({ event: t, listeners: a }), t.target = In)));
  }
  function vn(e, t) {
    var l = {};
    return l[e.toLowerCase()] = t.toLowerCase(), l["Webkit" + e] = "webkit" + t, l["Moz" + e] = "moz" + t, l;
  }
  var Wn = { animationend: vn("Animation", "AnimationEnd"), animationiteration: vn("Animation", "AnimationIteration"), animationstart: vn("Animation", "AnimationStart"), transitionrun: vn("Transition", "TransitionRun"), transitionstart: vn("Transition", "TransitionStart"), transitioncancel: vn("Transition", "TransitionCancel"), transitionend: vn("Transition", "TransitionEnd") }, Qr = {}, kf = {};
  na && (kf = document.createElement("div").style, "AnimationEvent" in window || (delete Wn.animationend.animation, delete Wn.animationiteration.animation, delete Wn.animationstart.animation), "TransitionEvent" in window || delete Wn.transitionend.transition);
  function yn(e) {
    if (Qr[e]) return Qr[e];
    if (!Wn[e]) return e;
    var t = Wn[e], l;
    for (l in t) if (t.hasOwnProperty(l) && l in kf) return Qr[e] = t[l];
    return e;
  }
  var Qf = yn("animationend"), Zf = yn("animationiteration"), Kf = yn("animationstart"), P0 = yn("transitionrun"), ev = yn("transitionstart"), tv = yn("transitioncancel"), Jf = yn("transitionend"), $f = /* @__PURE__ */ new Map(), Zr = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
  Zr.push("scrollEnd");
  function Ul(e, t) {
    $f.set(e, t), ml(t, [e]);
  }
  var lv = 0;
  function ua(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Yl.identifierPrefix;
    var l = lv++;
    return e = "_" + e + "t_" + l.toString(32) + "_", t.autoName = e;
  }
  function Ff(e) {
    if (e == null || typeof e == "string") return e;
    var t = null, l = pu;
    if (l !== null) for (var a = 0; a < l.length; a++) {
      var n = e[l[a]];
      if (n != null) {
        if (n === "none") return "none";
        t = t == null ? n : t + (" " + n);
      }
    }
    return t ?? e.default;
  }
  function ia(e, t) {
    return e = Ff(e), t = Ff(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var nc = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e), error: e });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, El = [], Pn = 0, Kr = 0;
  function uc() {
    for (var e = Pn, t = Kr = Pn = 0; t < e; ) {
      var l = El[t];
      El[t++] = null;
      var a = El[t];
      El[t++] = null;
      var n = El[t];
      El[t++] = null;
      var u = El[t];
      if (El[t++] = null, a !== null && n !== null) {
        var i = a.pending;
        i === null ? n.next = n : (n.next = i.next, i.next = n), a.pending = n;
      }
      u !== 0 && If(l, n, u);
    }
  }
  function ic(e, t, l, a) {
    El[Pn++] = e, El[Pn++] = t, El[Pn++] = l, El[Pn++] = a, Kr |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function Jr(e, t, l, a) {
    return ic(e, t, l, a), cc(e);
  }
  function pn(e, t) {
    return ic(e, null, null, t), cc(e);
  }
  function If(e, t, l) {
    e.lanes |= l;
    var a = e.alternate;
    a !== null && (a.lanes |= l);
    for (var n = false, u = e.return; u !== null; ) u.childLanes |= l, a = u.alternate, a !== null && (a.childLanes |= l), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (n = true)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, n && t !== null && (n = 31 - It(l), e = u.hiddenUpdates, a = e[n], a === null ? e[n] = [t] : a.push(t), t.lane = l | 536870912), u) : null;
  }
  function cc(e) {
    if (50 < xi) throw xi = 0, Fc = null, Error(o(185));
    for (var t = e.return; t !== null; ) e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var eu = {};
  function av(e, t, l, a) {
    this.tag = e, this.key = l, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function rl(e, t, l, a) {
    return new av(e, t, l, a);
  }
  function $r(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function ca(e, t) {
    var l = e.alternate;
    return l === null ? (l = rl(e.tag, t, e.key, e.mode), l.elementType = e.elementType, l.type = e.type, l.stateNode = e.stateNode, l.alternate = e, e.alternate = l) : (l.pendingProps = t, l.type = e.type, l.flags = 0, l.subtreeFlags = 0, l.deletions = null), l.flags = e.flags & 1206910976, l.childLanes = e.childLanes, l.lanes = e.lanes, l.child = e.child, l.memoizedProps = e.memoizedProps, l.memoizedState = e.memoizedState, l.updateQueue = e.updateQueue, t = e.dependencies, l.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, l.sibling = e.sibling, l.index = e.index, l.ref = e.ref, l.refCleanup = e.refCleanup, l;
  }
  function Wf(e, t) {
    e.flags &= 1206910978;
    var l = e.alternate;
    return l === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = l.childLanes, e.lanes = l.lanes, e.child = l.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = l.memoizedProps, e.memoizedState = l.memoizedState, e.updateQueue = l.updateQueue, e.type = l.type, t = l.dependencies, e.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }), e;
  }
  function rc(e, t, l, a, n, u) {
    var i = 0;
    if (a = e, typeof a == "function") $r(a) && (i = 1);
    else if (typeof a == "string") i = wy(e, l, Ce.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else e: switch (a) {
      case k:
        return e = rl(31, l, t, n), e.elementType = k, e.lanes = u, e;
      case Re:
        return bn(l.children, n, u, t);
      case ie:
        i = 8, n |= 24;
        break;
      case lt:
        return e = rl(12, l, t, n | 2), e.elementType = lt, e.lanes = u, e;
      case ce:
        return e = rl(13, l, t, n), e.elementType = ce, e.lanes = u, e;
      case L:
        return e = rl(19, l, t, n), e.elementType = L, e.lanes = u, e;
      case fe:
      case v:
        return e = n | 32, e = rl(30, l, t, e), e.elementType = v, e.lanes = u, e.stateNode = { autoName: null, paired: null, clones: null, ref: null }, e;
      default:
        if (typeof a == "object" && a !== null) switch (a.$$typeof) {
          case Ve:
            i = 10;
            break e;
          case it:
            i = 9;
            break e;
          case G:
            i = 11;
            break e;
          case te:
            i = 14;
            break e;
          case C:
            i = 16, a = null;
            break e;
        }
        i = 29, l = Error(o(130, e === null ? "null" : typeof e, "")), a = null;
    }
    return t = rl(i, l, t, n), t.elementType = e, t.type = a, t.lanes = u, t;
  }
  function bn(e, t, l, a) {
    return e = rl(7, e, a, t), e.lanes = l, e;
  }
  function Fr(e, t, l) {
    return e = rl(6, e, null, t), e.lanes = l, e;
  }
  function Pf(e) {
    var t = rl(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Ir(e, t, l) {
    return t = rl(4, e.children !== null ? e.children : [], e.key, t), t.lanes = l, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
  }
  var ed = /* @__PURE__ */ new WeakMap();
  function zl(e, t) {
    if (typeof e == "object" && e !== null) {
      var l = ed.get(e);
      return l !== void 0 ? l : (t = { value: e, source: t, stack: Uu(t) }, ed.set(e, t), t);
    }
    return { value: e, source: t, stack: Uu(t) };
  }
  var tu = [], lu = 0, sc = null, Pu = 0, jl = [], Cl = 0, Aa = null, kl = 1, Ql = "";
  function ra(e, t) {
    tu[lu++] = Pu, tu[lu++] = sc, sc = e, Pu = t;
  }
  function td(e, t, l) {
    jl[Cl++] = kl, jl[Cl++] = Ql, jl[Cl++] = Aa, Aa = e;
    var a = kl;
    e = Ql;
    var n = 32 - It(a) - 1;
    a &= ~(1 << n), l += 1;
    var u = 32 - It(t) + n;
    if (30 < u) {
      var i = n - n % 5;
      u = (a & (1 << i) - 1).toString(32), a >>= i, n -= i, kl = 1 << 32 - It(t) + n | l << n | a, Ql = u + e;
    } else kl = 1 << u | l << n | a, Ql = e;
  }
  function oc(e) {
    e.return !== null && (ra(e, 1), td(e, 1, 0));
  }
  function Wr(e) {
    for (; e === sc; ) sc = tu[--lu], tu[lu] = null, Pu = tu[--lu], tu[lu] = null;
    for (; e === Aa; ) Aa = jl[--Cl], jl[Cl] = null, Ql = jl[--Cl], jl[Cl] = null, kl = jl[--Cl], jl[Cl] = null;
  }
  function ld(e, t) {
    jl[Cl++] = kl, jl[Cl++] = Ql, jl[Cl++] = Aa, kl = t.id, Ql = t.overflow, Aa = e;
  }
  var Bt = null, ht = null, Le = false, wa = null, _l = false, Pr = Error(o(519));
  function Oa(e) {
    var t = Error(o(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
    throw ei(zl(t, e)), Pr;
  }
  function ad(e) {
    var t = e.stateNode, l = e.type, a = e.memoizedProps;
    switch (t[Ct] = e, t[Wt] = a, l) {
      case "dialog":
        ke("cancel", t), ke("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ke("load", t);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Ti.length; l++) ke(Ti[l], t);
        break;
      case "source":
        ke("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ke("error", t), ke("load", t);
        break;
      case "details":
        ke("toggle", t);
        break;
      case "input":
        ke("invalid", t), qt(t, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, true);
        break;
      case "select":
        ke("invalid", t);
        break;
      case "textarea":
        ke("invalid", t), mn(t, a.value, a.defaultValue, a.children);
    }
    l = a.children, typeof l != "string" && typeof l != "number" && typeof l != "bigint" || t.textContent === "" + l || a.suppressHydrationWarning === true || Eh(t.textContent, l) ? (a.popover != null && (ke("beforetoggle", t), ke("toggle", t)), a.onScroll != null && ke("scroll", t), a.onScrollEnd != null && ke("scrollend", t), a.onClick != null && (t.onclick = ye), t = true) : t = false, t || Oa(e, true);
  }
  function fc(e) {
    for (Bt = e.return; Bt; ) switch (Bt.tag) {
      case 5:
      case 31:
      case 13:
        _l = false;
        return;
      case 27:
      case 3:
        _l = true;
        return;
      default:
        Bt = Bt.return;
    }
  }
  function au(e) {
    if (e !== Bt) return false;
    if (!Le) return fc(e), Le = true, false;
    var t = e.tag, l;
    if ((l = t !== 3 && t !== 27) && ((l = t === 5) && (l = e.type, l = !(l !== "form" && l !== "button") || Ao(e.type, e.memoizedProps)), l = !l), l && ht && Oa(e), fc(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ht = Xh(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ht = Xh(e);
    } else t === 27 ? (t = ht, Ja(e.type) ? (e = Yo, Yo = null, ht = e) : ht = t) : ht = Bt ? Al(e.stateNode.nextSibling) : null;
    return true;
  }
  function xn() {
    ht = Bt = null, Le = false;
  }
  function es() {
    var e = wa;
    return e !== null && (fl === null ? fl = e : fl.push.apply(fl, e), wa = null), e;
  }
  function ei(e) {
    wa === null ? wa = [e] : wa.push(e);
  }
  var ts = je(null), Sn = null, sa = null;
  function Ra(e, t, l) {
    xe(ts, t._currentValue), t._currentValue = l;
  }
  function oa(e) {
    e._currentValue = ts.current, $e(ts);
  }
  function dc(e, t, l) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === l) break;
      e = e.return;
    }
  }
  function ls(e, t, l, a) {
    var n = e.child;
    for (n !== null && (n.return = e); n !== null; ) {
      var u = n.dependencies;
      if (u !== null) {
        var i = n.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var s = u;
          u = n;
          for (var h = 0; h < t.length; h++) if (s.context === t[h]) {
            u.lanes |= l, s = u.alternate, s !== null && (s.lanes |= l), dc(u.return, l, e), a || (i = null);
            break e;
          }
          u = s.next;
        }
      } else if (n.tag === 18) {
        if (i = n.return, i === null) throw Error(o(341));
        i.lanes |= l, u = i.alternate, u !== null && (u.lanes |= l), dc(i, l, e), i = null;
      } else n.tag === 13 && n.memoizedState !== null && n.memoizedState.dehydrated === null ? (n.lanes |= l, i = n.alternate, i !== null && (i.lanes |= l), dc(n.return, l, e), i = n.child, i = i !== null ? i.sibling : null) : i = n.child;
      if (i !== null) i.return = n;
      else for (i = n; i !== null; ) {
        if (i === e) {
          i = null;
          break;
        }
        if (n = i.sibling, n !== null) {
          n.return = i.return, i = n;
          break;
        }
        i = i.return;
      }
      n = i;
    }
  }
  function Tn(e, t, l, a) {
    e = null;
    for (var n = t, u = false; n !== null; ) {
      if (!u) {
        if ((n.flags & 524288) !== 0) u = true;
        else if ((n.flags & 262144) !== 0) break;
      }
      if (n.tag === 10) {
        var i = n.alternate;
        if (i === null) throw Error(o(387));
        if (i = i.memoizedProps, i !== null) {
          var s = n.type;
          hl(n.pendingProps.value, i.value) || (e !== null ? e.push(s) : e = [s]);
        }
      } else if (n === et.current) {
        if (i = n.alternate, i === null) throw Error(o(387));
        i.memoizedState.memoizedState !== n.memoizedState.memoizedState && (e !== null ? e.push(_u) : e = [_u]);
      }
      n = n.return;
    }
    return e !== null && ls(t, e, l, a), t.flags |= 262144, e !== null;
  }
  function mc(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!hl(e.context._currentValue, e.memoizedValue)) return true;
      e = e.next;
    }
    return false;
  }
  function Nn(e) {
    Sn = e, sa = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Qt(e) {
    return nd(Sn, e);
  }
  function hc(e, t) {
    return Sn === null && Nn(e), nd(e, t);
  }
  function nd(e, t) {
    var l = t._currentValue;
    if (t = { context: t, memoizedValue: l, next: null }, sa === null) {
      if (e === null) throw Error(o(308));
      sa = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else sa = sa.next = t;
    return l;
  }
  var nv = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = { aborted: false, addEventListener: function(l, a) {
      e.push(a);
    } };
    this.abort = function() {
      t.aborted = true, e.forEach(function(l) {
        return l();
      });
    };
  }, uv = c.unstable_scheduleCallback, iv = c.unstable_NormalPriority, Mt = { $$typeof: Ve, Consumer: null, Provider: null, _currentValue: null, _currentValue2: null, _threadCount: 0 };
  function as() {
    return { controller: new nv(), data: /* @__PURE__ */ new Map(), refCount: 0 };
  }
  function ti(e) {
    e.refCount--, e.refCount === 0 && uv(iv, function() {
      e.controller.abort();
    });
  }
  function ud(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var l = e.transitionTypes;
      for (l === null && (l = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        l.indexOf(a) === -1 && l.push(a);
      }
    }
  }
  var li = null;
  function cv(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var ai = null, ns = 0, En = 0, nu = null;
  function rv(e, t) {
    if (ai === null) {
      var l = ai = [];
      ns = 0, En = So(), nu = { status: "pending", value: void 0, then: function(a) {
        l.push(a);
      } };
    }
    return ns++, t.then(id, id), t;
  }
  function id() {
    if (--ns === 0 && (li = null, ai !== null)) {
      nu !== null && (nu.status = "fulfilled");
      var e = ai;
      ai = null, En = 0, nu = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function sv(e, t) {
    var l = [], a = { status: "pending", value: null, reason: null, then: function(n) {
      l.push(n);
    } };
    return e.then(function() {
      a.status = "fulfilled", a.value = t;
      for (var n = 0; n < l.length; n++) (0, l[n])(t);
    }, function(n) {
      for (a.status = "rejected", a.reason = n, n = 0; n < l.length; n++) (0, l[n])(void 0);
    }), a;
  }
  var cd = le.S;
  le.S = function(e, t) {
    if (Pm = Xt(), typeof t == "object" && t !== null && typeof t.then == "function" && rv(e, t), li !== null) for (var l = Tu; l !== null; ) ud(l, li), l = l.next;
    if (l = e.types, l !== null) {
      for (var a = Tu; a !== null; ) ud(a, l), a = a.next;
      if (En !== 0) {
        a = li, a === null && (a = li = []);
        for (var n = 0; n < l.length; n++) {
          var u = l[n];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    cd !== null && cd(e, t);
  };
  var zn = je(null);
  function us() {
    var e = zn.current;
    return e !== null ? e : dt.pooledCache;
  }
  function gc(e, t) {
    t === null ? xe(zn, zn.current) : xe(zn, t.pool);
  }
  function rd() {
    var e = us();
    return e === null ? null : { parent: Mt._currentValue, pool: e };
  }
  var uu = Error(o(460)), is = Error(o(474)), vc = Error(o(542)), yc = { then: function() {
  } };
  function sd(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function od(e, t, l) {
    switch (l = e[l], l === void 0 ? e.push(t) : l !== t && (t.then(ye, ye), t = l), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, dd(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(ye, ye);
        else {
          if (e = dt, e !== null && 100 < e.shellSuspendCounter) throw Error(o(482));
          e = t, e.status = "pending", e.then(function(a) {
            if (t.status === "pending") {
              var n = t;
              n.status = "fulfilled", n.value = a;
            }
          }, function(a) {
            if (t.status === "pending") {
              var n = t;
              n.status = "rejected", n.reason = a;
            }
          });
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, dd(e), e;
        }
        throw Cn = t, uu;
    }
  }
  function jn(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (l) {
      throw l !== null && typeof l == "object" && typeof l.then == "function" ? (Cn = l, uu) : l;
    }
  }
  var Cn = null;
  function fd() {
    if (Cn === null) throw Error(o(459));
    var e = Cn;
    return Cn = null, e;
  }
  function dd(e) {
    if (e === uu || e === vc) throw Error(o(483));
  }
  var iu = null, ni = 0;
  function pc(e) {
    var t = ni;
    return ni += 1, iu === null && (iu = []), od(iu, e, t);
  }
  function Da(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function bc(e, t) {
    throw t.$$typeof === $ ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(o(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
  }
  function md(e) {
    function t(x, y) {
      if (e) {
        var N = x.deletions;
        N === null ? (x.deletions = [y], x.flags |= 16) : N.push(y);
      }
    }
    function l(x, y) {
      if (!e) return null;
      for (; y !== null; ) t(x, y), y = y.sibling;
      return null;
    }
    function a(x) {
      for (var y = /* @__PURE__ */ new Map(); x !== null; ) x.key === null ? y.set(x.index, x) : y.set(x.key, x), x = x.sibling;
      return y;
    }
    function n(x, y) {
      return x = ca(x, y), x.index = 0, x.sibling = null, x;
    }
    function u(x, y, N) {
      return x.index = N, e ? (N = x.alternate, N !== null ? (N = N.index, N < y ? (x.flags |= 2, y) : N) : (x.flags |= 134217730, y)) : (x.flags |= 1048576, y);
    }
    function i(x) {
      return e && x.alternate === null && (x.flags |= 134217730), x;
    }
    function s(x, y, N, O) {
      return y === null || y.tag !== 6 ? (y = Fr(N, x.mode, O), y.return = x, y) : (y = n(y, N), y.return = x, y);
    }
    function h(x, y, N, O) {
      var ue = N.type;
      return ue === Re ? (x = z(x, y, N.props.children, O, N.key), Da(x, N), x) : y !== null && (y.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === C && jn(ue) === y.type) ? (y = n(y, N.props), Da(y, N), y.return = x, y) : (y = rc(N.type, N.key, N.props, null, x.mode, O), Da(y, N), y.return = x, y);
    }
    function S(x, y, N, O) {
      return y === null || y.tag !== 4 || y.stateNode.containerInfo !== N.containerInfo || y.stateNode.implementation !== N.implementation ? (y = Ir(N, x.mode, O), y.return = x, y) : (y = n(y, N.children || []), y.return = x, y);
    }
    function z(x, y, N, O, ue) {
      return y === null || y.tag !== 7 ? (y = bn(N, x.mode, O, ue), y.return = x, y) : (y = n(y, N), y.return = x, y);
    }
    function R(x, y, N) {
      if (typeof y == "string" && y !== "" || typeof y == "number" || typeof y == "bigint") return y = Fr("" + y, x.mode, N), y.return = x, y;
      if (typeof y == "object" && y !== null) {
        switch (y.$$typeof) {
          case ve:
            return N = rc(y.type, y.key, y.props, null, x.mode, N), Da(N, y), N.return = x, N;
          case be:
            return y = Ir(y, x.mode, N), y.return = x, y;
          case C:
            return y = jn(y), R(x, y, N);
        }
        if (qe(y) || me(y)) return y = bn(y, x.mode, N, null), y.return = x, y;
        if (typeof y.then == "function") return R(x, pc(y), N);
        if (y.$$typeof === Ve) return R(x, hc(x, y), N);
        bc(x, y);
      }
      return null;
    }
    function b(x, y, N, O) {
      var ue = y !== null ? y.key : null;
      if (typeof N == "string" && N !== "" || typeof N == "number" || typeof N == "bigint") return ue !== null ? null : s(x, y, "" + N, O);
      if (typeof N == "object" && N !== null) {
        switch (N.$$typeof) {
          case ve:
            return N.key === ue ? h(x, y, N, O) : null;
          case be:
            return N.key === ue ? S(x, y, N, O) : null;
          case C:
            return N = jn(N), b(x, y, N, O);
        }
        if (qe(N) || me(N)) return ue !== null ? null : z(x, y, N, O, null);
        if (typeof N.then == "function") return b(x, y, pc(N), O);
        if (N.$$typeof === Ve) return b(x, y, hc(x, N), O);
        bc(x, N);
      }
      return null;
    }
    function E(x, y, N, O, ue) {
      if (typeof O == "string" && O !== "" || typeof O == "number" || typeof O == "bigint") return x = x.get(N) || null, s(y, x, "" + O, ue);
      if (typeof O == "object" && O !== null) {
        switch (O.$$typeof) {
          case ve:
            return x = x.get(O.key === null ? N : O.key) || null, h(y, x, O, ue);
          case be:
            return x = x.get(O.key === null ? N : O.key) || null, S(y, x, O, ue);
          case C:
            return O = jn(O), E(x, y, N, O, ue);
        }
        if (qe(O) || me(O)) return x = x.get(N) || null, z(y, x, O, ue, null);
        if (typeof O.then == "function") return E(x, y, N, pc(O), ue);
        if (O.$$typeof === Ve) return E(x, y, N, hc(y, O), ue);
        bc(y, O);
      }
      return null;
    }
    function I(x, y, N, O) {
      for (var ue = null, Ze = null, pe = y, Ne = y = 0, Ot = null; pe !== null && Ne < N.length; Ne++) {
        pe.index > Ne ? (Ot = pe, pe = null) : Ot = pe.sibling;
        var Je = b(x, pe, N[Ne], O);
        if (Je === null) {
          pe === null && (pe = Ot);
          break;
        }
        e && pe && Je.alternate === null && t(x, pe), y = u(Je, y, Ne), Ze === null ? ue = Je : Ze.sibling = Je, Ze = Je, pe = Ot;
      }
      if (Ne === N.length) return l(x, pe), Le && ra(x, Ne), ue;
      if (pe === null) {
        for (; Ne < N.length; Ne++) pe = R(x, N[Ne], O), pe !== null && (y = u(pe, y, Ne), Ze === null ? ue = pe : Ze.sibling = pe, Ze = pe);
        return Le && ra(x, Ne), ue;
      }
      for (pe = a(pe); Ne < N.length; Ne++) Ot = E(pe, x, Ne, N[Ne], O), Ot !== null && (e && (Je = Ot.alternate, Je !== null && pe.delete(Je.key === null ? Ne : Je.key)), y = u(Ot, y, Ne), Ze === null ? ue = Ot : Ze.sibling = Ot, Ze = Ot);
      return e && pe.forEach(function(Pa) {
        return t(x, Pa);
      }), Le && ra(x, Ne), ue;
    }
    function re(x, y, N, O) {
      if (N == null) throw Error(o(151));
      for (var ue = null, Ze = null, pe = y, Ne = y = 0, Ot = null, Je = N.next(); pe !== null && !Je.done; Ne++, Je = N.next()) {
        pe.index > Ne ? (Ot = pe, pe = null) : Ot = pe.sibling;
        var Pa = b(x, pe, Je.value, O);
        if (Pa === null) {
          pe === null && (pe = Ot);
          break;
        }
        e && pe && Pa.alternate === null && t(x, pe), y = u(Pa, y, Ne), Ze === null ? ue = Pa : Ze.sibling = Pa, Ze = Pa, pe = Ot;
      }
      if (Je.done) return l(x, pe), Le && ra(x, Ne), ue;
      if (pe === null) {
        for (; !Je.done; Ne++, Je = N.next()) Je = R(x, Je.value, O), Je !== null && (y = u(Je, y, Ne), Ze === null ? ue = Je : Ze.sibling = Je, Ze = Je);
        return Le && ra(x, Ne), ue;
      }
      for (pe = a(pe); !Je.done; Ne++, Je = N.next()) Je = E(pe, x, Ne, Je.value, O), Je !== null && (e && (Ot = Je.alternate, Ot !== null && pe.delete(Ot.key === null ? Ne : Ot.key)), y = u(Je, y, Ne), Ze === null ? ue = Je : Ze.sibling = Je, Ze = Je);
      return e && pe.forEach(function(Xy) {
        return t(x, Xy);
      }), Le && ra(x, Ne), ue;
    }
    function He(x, y, N, O) {
      if (typeof N == "object" && N !== null && N.type === Re && N.key === null && N.props.ref === void 0 && (N = N.props.children), typeof N == "object" && N !== null) {
        switch (N.$$typeof) {
          case ve:
            e: {
              for (var ue = N.key; y !== null; ) {
                if (y.key === ue) {
                  if (ue = N.type, ue === Re) {
                    if (y.tag === 7) {
                      l(x, y.sibling), O = n(y, N.props.children), Da(O, N), O.return = x, x = O;
                      break e;
                    }
                  } else if (y.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === C && jn(ue) === y.type) {
                    l(x, y.sibling), O = n(y, N.props), Da(O, N), O.return = x, x = O;
                    break e;
                  }
                  l(x, y);
                  break;
                } else t(x, y);
                y = y.sibling;
              }
              N.type === Re ? (O = bn(N.props.children, x.mode, O, N.key), Da(O, N), O.return = x, x = O) : (O = rc(N.type, N.key, N.props, null, x.mode, O), Da(O, N), O.return = x, x = O);
            }
            return i(x);
          case be:
            e: {
              for (ue = N.key; y !== null; ) {
                if (y.key === ue) if (y.tag === 4 && y.stateNode.containerInfo === N.containerInfo && y.stateNode.implementation === N.implementation) {
                  l(x, y.sibling), O = n(y, N.children || []), O.return = x, x = O;
                  break e;
                } else {
                  l(x, y);
                  break;
                }
                else t(x, y);
                y = y.sibling;
              }
              O = Ir(N, x.mode, O), O.return = x, x = O;
            }
            return i(x);
          case C:
            return N = jn(N), He(x, y, N, O);
        }
        if (qe(N)) return I(x, y, N, O);
        if (me(N)) {
          if (ue = me(N), typeof ue != "function") throw Error(o(150));
          return N = ue.call(N), re(x, y, N, O);
        }
        if (typeof N.then == "function") return He(x, y, pc(N), O);
        if (N.$$typeof === Ve) return He(x, y, hc(x, N), O);
        bc(x, N);
      }
      return typeof N == "string" && N !== "" || typeof N == "number" || typeof N == "bigint" ? (N = "" + N, y !== null && y.tag === 6 ? (l(x, y.sibling), O = n(y, N), O.return = x, x = O) : (l(x, y), O = Fr(N, x.mode, O), O.return = x, x = O), i(x)) : l(x, y);
    }
    return function(x, y, N, O) {
      try {
        ni = 0;
        var ue = He(x, y, N, O);
        return iu = null, ue;
      } catch (pe) {
        if (pe === uu || pe === vc) throw pe;
        var Ze = rl(29, pe, null, x.mode);
        return Ze.lanes = O, Ze.return = x, Ze;
      } finally {
      }
    };
  }
  var _n = md(true), hd = md(false), Ua = false;
  function cs(e) {
    e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, lanes: 0, hiddenCallbacks: null }, callbacks: null };
  }
  function rs(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, callbacks: null });
  }
  function Ha(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function qa(e, t, l) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (We & 2) !== 0) {
      var n = a.pending;
      return n === null ? t.next = t : (t.next = n.next, n.next = t), a.pending = t, t = cc(e), If(e, null, l), t;
    }
    return ic(e, a, t, l), cc(e);
  }
  function ui(e, t, l) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (l & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, l |= a, t.lanes = l, Xn(e, l);
    }
  }
  function ss(e, t) {
    var l = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, l === a)) {
      var n = null, u = null;
      if (l = l.firstBaseUpdate, l !== null) {
        do {
          var i = { lane: l.lane, tag: l.tag, payload: l.payload, callback: null, next: null };
          u === null ? n = u = i : u = u.next = i, l = l.next;
        } while (l !== null);
        u === null ? n = u = t : u = u.next = t;
      } else n = u = t;
      l = { baseState: a.baseState, firstBaseUpdate: n, lastBaseUpdate: u, shared: a.shared, callbacks: a.callbacks }, e.updateQueue = l;
      return;
    }
    e = l.lastBaseUpdate, e === null ? l.firstBaseUpdate = t : e.next = t, l.lastBaseUpdate = t;
  }
  var os = false;
  function ii() {
    if (os) {
      var e = nu;
      if (e !== null) throw e;
    }
  }
  function ci(e, t, l, a) {
    os = false;
    var n = e.updateQueue;
    Ua = false;
    var u = n.firstBaseUpdate, i = n.lastBaseUpdate, s = n.shared.pending;
    if (s !== null) {
      n.shared.pending = null;
      var h = s, S = h.next;
      h.next = null, i === null ? u = S : i.next = S, i = h;
      var z = e.alternate;
      z !== null && (z = z.updateQueue, s = z.lastBaseUpdate, s !== i && (s === null ? z.firstBaseUpdate = S : s.next = S, z.lastBaseUpdate = h));
    }
    if (u !== null) {
      var R = n.baseState;
      i = 0, z = S = h = null, s = u;
      do {
        var b = s.lane & -536870913, E = b !== s.lane;
        if (E ? (Qe & b) === b : (a & b) === b) {
          b !== 0 && b === En && (os = true), z !== null && (z = z.next = { lane: 0, tag: s.tag, payload: s.payload, callback: null, next: null });
          e: {
            var I = e, re = s;
            b = t;
            var He = l;
            switch (re.tag) {
              case 1:
                if (I = re.payload, typeof I == "function") {
                  R = I.call(He, R, b);
                  break e;
                }
                R = I;
                break e;
              case 3:
                I.flags = I.flags & -65537 | 128;
              case 0:
                if (I = re.payload, b = typeof I == "function" ? I.call(He, R, b) : I, b == null) break e;
                R = ee({}, R, b);
                break e;
              case 2:
                Ua = true;
            }
          }
          b = s.callback, b !== null && (e.flags |= 64, E && (e.flags |= 8192), E = n.callbacks, E === null ? n.callbacks = [b] : E.push(b));
        } else E = { lane: b, tag: s.tag, payload: s.payload, callback: s.callback, next: null }, z === null ? (S = z = E, h = R) : z = z.next = E, i |= b;
        if (s = s.next, s === null) {
          if (s = n.shared.pending, s === null) break;
          E = s, s = E.next, E.next = null, n.lastBaseUpdate = E, n.shared.pending = null;
        }
      } while (true);
      z === null && (h = R), n.baseState = h, n.firstBaseUpdate = S, n.lastBaseUpdate = z, u === null && (n.shared.lanes = 0), ka |= i, e.lanes = i, e.memoizedState = R;
    }
  }
  function gd(e, t) {
    if (typeof e != "function") throw Error(o(191, e));
    e.call(t);
  }
  function vd(e, t) {
    var l = e.callbacks;
    if (l !== null) for (e.callbacks = null, e = 0; e < l.length; e++) gd(l[e], t);
  }
  var Ba = je(null), xc = je(0);
  function yd(e, t) {
    e = ga, xe(xc, e), xe(Ba, t), ga = e | t.baseLanes;
  }
  function fs() {
    xe(xc, ga), xe(Ba, Ba.current);
  }
  function ds() {
    ga = xc.current, $e(Ba), $e(xc);
  }
  var Zt = je(null), el = null;
  function Ya(e) {
    var t = e.alternate;
    xe(Kt, Kt.current & 1), xe(Zt, e), el === null && (t === null || Ba.current !== null || t.memoizedState !== null) && (el = e);
  }
  function ms(e) {
    xe(Kt, Kt.current), xe(Zt, e), el === null && (el = e);
  }
  function pd(e) {
    e.tag === 22 ? (xe(Kt, Kt.current), xe(Zt, e), el === null && (el = e)) : La();
  }
  function La() {
    xe(Kt, Kt.current), xe(Zt, Zt.current);
  }
  function gl(e) {
    $e(Zt), el === e && (el = null), $e(Kt);
  }
  var Kt = je(0);
  function ri(e, t) {
    xe(Zt, Zt.current), xe(Kt, t);
  }
  function hs(e) {
    $e(Kt), $e(Zt), el === e && (el = null);
  }
  function Sc(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var l = t.memoizedState;
        if (l !== null && (l = l.dehydrated, l === null || qo(l) || Bo(l))) return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var fa = 0, Ue = null, ot = null, At = null, Tc = false, cu = false, Mn = false, Nc = 0, si = 0, ru = null, ov = 0;
  function Nt() {
    throw Error(o(321));
  }
  function gs(e, t) {
    if (t === null) return false;
    for (var l = 0; l < t.length && l < e.length; l++) if (!hl(e[l], t[l])) return false;
    return true;
  }
  function vs(e, t, l, a, n, u) {
    return fa = u, Ue = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, le.H = e === null || e.memoizedState === null ? tm : lm, Mn = false, u = l(a, n), Mn = false, cu && (u = xd(t, l, a, n)), bd(e), u;
  }
  function bd(e) {
    le.H = Ac;
    var t = ot !== null && ot.next !== null;
    if (fa = 0, At = ot = Ue = null, Tc = false, si = 0, ru = null, t) throw Error(o(300));
    e === null || wt || (e = e.dependencies, e !== null && mc(e) && (wt = true));
  }
  function xd(e, t, l, a) {
    Ue = e;
    var n = 0;
    do {
      if (cu && (ru = null), si = 0, cu = false, 25 <= n) throw Error(o(301));
      if (n += 1, At = ot = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      le.H = pv, u = t(l, a);
    } while (cu);
    return u;
  }
  function fv() {
    var e = le.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? oi(t) : t, e = e.useState()[0], (ot !== null ? ot.memoizedState : null) !== e && (Ue.flags |= 1024), t;
  }
  function ys() {
    var e = Nc !== 0;
    return Nc = 0, e;
  }
  function ps(e, t, l) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l;
  }
  function bs(e) {
    if (Tc) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Tc = false;
    }
    fa = 0, At = ot = Ue = null, cu = false, si = Nc = 0, ru = null;
  }
  function al() {
    var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return At === null ? Ue.memoizedState = At = e : At = At.next = e, At;
  }
  function jt() {
    if (ot === null) {
      var e = Ue.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = ot.next;
    var t = At === null ? Ue.memoizedState : At.next;
    if (t !== null) At = t, ot = e;
    else {
      if (e === null) throw Ue.alternate === null ? Error(o(467)) : Error(o(310));
      ot = e, e = { memoizedState: ot.memoizedState, baseState: ot.baseState, baseQueue: ot.baseQueue, queue: ot.queue, next: null }, At === null ? Ue.memoizedState = At = e : At = At.next = e;
    }
    return At;
  }
  function Ec() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function oi(e) {
    var t = si;
    return si += 1, ru === null && (ru = []), e = od(ru, e, t), t = Ue, (At === null ? t.memoizedState : At.next) === null && (t = t.alternate, le.H = t === null || t.memoizedState === null ? tm : lm), e;
  }
  function zc(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return oi(e);
      if (e.$$typeof === V) return;
      if (e.$$typeof === Ve) return Qt(e);
    }
    throw Error(o(438, String(e)));
  }
  function xs(e) {
    var t = null, l = Ue.updateQueue;
    if (l !== null && (t = l.memoCache), t == null) {
      var a = Ue.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = { data: a.data.map(function(n) {
        return n.slice();
      }), index: 0 })));
    }
    if (t == null && (t = { data: [], index: 0 }), l === null && (l = Ec(), Ue.updateQueue = l), l.memoCache = t, l = t.data[t.index], l === void 0) for (l = t.data[t.index] = Array(e), a = 0; a < e; a++) l[a] = De;
    return t.index++, l;
  }
  function da(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function jc(e) {
    var t = jt();
    return Ss(t, ot, e);
  }
  function Ss(e, t, l) {
    var a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = l;
    var n = e.baseQueue, u = a.pending;
    if (u !== null) {
      if (n !== null) {
        var i = n.next;
        n.next = u.next, u.next = i;
      }
      t.baseQueue = n = u, a.pending = null;
    }
    if (u = e.baseState, n === null) e.memoizedState = u;
    else {
      t = n.next;
      var s = i = null, h = null, S = t, z = false;
      do {
        var R = S.lane & -536870913;
        if (R !== S.lane ? (Qe & R) === R : (fa & R) === R) {
          var b = S.revertLane;
          if (b === 0) h !== null && (h = h.next = { lane: 0, revertLane: 0, gesture: null, action: S.action, hasEagerState: S.hasEagerState, eagerState: S.eagerState, next: null }), R === En && (z = true);
          else if ((fa & b) === b) {
            S = S.next, b === En && (z = true);
            continue;
          } else R = { lane: 0, revertLane: S.revertLane, gesture: null, action: S.action, hasEagerState: S.hasEagerState, eagerState: S.eagerState, next: null }, h === null ? (s = h = R, i = u) : h = h.next = R, Ue.lanes |= b, ka |= b;
          R = S.action, Mn && l(u, R), u = S.hasEagerState ? S.eagerState : l(u, R);
        } else b = { lane: R, revertLane: S.revertLane, gesture: S.gesture, action: S.action, hasEagerState: S.hasEagerState, eagerState: S.eagerState, next: null }, h === null ? (s = h = b, i = u) : h = h.next = b, Ue.lanes |= R, ka |= R;
        S = S.next;
      } while (S !== null && S !== t);
      if (h === null ? i = u : h.next = s, !hl(u, e.memoizedState) && (wt = true, z && (l = nu, l !== null))) throw l;
      e.memoizedState = u, e.baseState = i, e.baseQueue = h, a.lastRenderedState = u;
    }
    return n === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function Ts(e) {
    var t = jt(), l = t.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = e;
    var a = l.dispatch, n = l.pending, u = t.memoizedState;
    if (n !== null) {
      l.pending = null;
      var i = n = n.next;
      do
        u = e(u, i.action), i = i.next;
      while (i !== n);
      hl(u, t.memoizedState) || (wt = true), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), l.lastRenderedState = u;
    }
    return [u, a];
  }
  function Sd(e, t, l) {
    var a = Ue, n = jt(), u = Le;
    if (u) {
      if (l === void 0) throw Error(o(407));
      l = l();
    } else l = t();
    var i = !hl((ot || n).memoizedState, l);
    if (i && (n.memoizedState = l, wt = true), n = n.queue, zs(Ed.bind(null, a, n, e), [e]), e = n.getSnapshot !== t || i || At !== null && (At.memoizedState.tag & 1) !== 0, su(e ? 9 : 8, { destroy: void 0 }, Nd.bind(null, a, n, l, t), null), e) {
      if (a.flags |= 2048, dt === null) throw Error(o(349));
      u || (fa & 127) !== 0 || Td(a, t, l);
    }
    return l;
  }
  function Td(e, t, l) {
    e.flags |= 16384, e = { getSnapshot: t, value: l }, t = Ue.updateQueue, t === null ? (t = Ec(), Ue.updateQueue = t, t.stores = [e]) : (l = t.stores, l === null ? t.stores = [e] : l.push(e));
  }
  function Nd(e, t, l, a) {
    t.value = l, t.getSnapshot = a, zd(t) && jd(e);
  }
  function Ed(e, t, l) {
    return l(function() {
      zd(t) && jd(e);
    });
  }
  function zd(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var l = t();
      return !hl(e, l);
    } catch {
      return true;
    }
  }
  function jd(e) {
    var t = pn(e, 2);
    t !== null && dl(t, e, 2);
  }
  function Ns(e) {
    var t = al();
    if (typeof e == "function") {
      var l = e;
      if (e = l(), Mn) {
        Vl(true);
        try {
          l();
        } finally {
          Vl(false);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: da, lastRenderedState: e }, t;
  }
  function Cd(e, t, l, a) {
    return e.baseState = l, Ss(e, ot, typeof a == "function" ? a : da);
  }
  function dv(e, t, l, a, n) {
    if (Mc(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var u = { payload: n, action: e, next: null, isTransition: true, status: "pending", value: null, reason: null, listeners: [], then: function(i) {
        u.listeners.push(i);
      } };
      le.T !== null ? l(true) : u.isTransition = false, a(u), l = t.pending, l === null ? (u.next = t.pending = u, _d(t, u)) : (u.next = l.next, t.pending = l.next = u);
    }
  }
  function _d(e, t) {
    var l = t.action, a = t.payload, n = e.state;
    if (t.isTransition) {
      var u = le.T, i = {};
      i.types = u !== null ? u.types : null, le.T = i;
      try {
        var s = l(n, a), h = le.S;
        h !== null && h(i, s), Md(e, t, s);
      } catch (S) {
        Es(e, t, S);
      } finally {
        u !== null && i.types !== null && (u.types = i.types), le.T = u;
      }
    } else try {
      u = l(n, a), Md(e, t, u);
    } catch (S) {
      Es(e, t, S);
    }
  }
  function Md(e, t, l) {
    l !== null && typeof l == "object" && typeof l.then == "function" ? l.then(function(a) {
      Ad(e, t, a);
    }, function(a) {
      return Es(e, t, a);
    }) : Ad(e, t, l);
  }
  function Ad(e, t, l) {
    t.status = "fulfilled", t.value = l, wd(t), e.state = l, t = e.pending, t !== null && (l = t.next, l === t ? e.pending = null : (l = l.next, t.next = l, _d(e, l)));
  }
  function Es(e, t, l) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = l, wd(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function wd(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Od(e, t) {
    return t;
  }
  function Rd(e, t) {
    if (Le) {
      var l = dt.formState;
      if (l !== null) {
        e: {
          var a = Ue;
          if (Le) {
            if (ht) {
              t: {
                for (var n = ht, u = _l; n.nodeType !== 8; ) {
                  if (!u) {
                    n = null;
                    break t;
                  }
                  if (n = Al(n.nextSibling), n === null) {
                    n = null;
                    break t;
                  }
                }
                u = n.data, n = u === "F!" || u === "F" ? n : null;
              }
              if (n) {
                ht = Al(n.nextSibling), a = n.data === "F!";
                break e;
              }
            }
            Oa(a);
          }
          a = false;
        }
        a && (t = l[0]);
      }
    }
    return l = al(), l.memoizedState = l.baseState = t, a = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Od, lastRenderedState: t }, l.queue = a, l = Wd.bind(null, Ue, a), a.dispatch = l, a = Ns(false), u = As.bind(null, Ue, false, a.queue), a = al(), n = { state: t, dispatch: null, action: e, pending: null }, a.queue = n, l = dv.bind(null, Ue, n, u, l), n.dispatch = l, a.memoizedState = e, [t, l, false];
  }
  function Dd(e) {
    var t = jt();
    return Ud(t, ot, e);
  }
  function Ud(e, t, l) {
    if (t = Ss(e, t, Od)[0], e = jc(da)[0], typeof t == "object" && t !== null && typeof t.then == "function") try {
      var a = oi(t);
    } catch (i) {
      throw i === uu ? vc : i;
    }
    else a = t;
    t = jt();
    var n = t.queue, u = n.dispatch;
    return l !== t.memoizedState && (Ue.flags |= 2048, su(9, { destroy: void 0 }, mv.bind(null, n, l), null)), [a, u, e];
  }
  function mv(e, t) {
    e.action = t;
  }
  function Hd(e) {
    var t = jt(), l = ot;
    if (l !== null) return Ud(t, l, e);
    jt(), t = t.memoizedState, l = jt();
    var a = l.queue.dispatch;
    return l.memoizedState = e, [t, a, false];
  }
  function su(e, t, l, a) {
    return e = { tag: e, create: l, deps: a, inst: t, next: null }, t = Ue.updateQueue, t === null && (t = Ec(), Ue.updateQueue = t), l = t.lastEffect, l === null ? t.lastEffect = e.next = e : (a = l.next, l.next = e, e.next = a, t.lastEffect = e), e;
  }
  function qd() {
    return jt().memoizedState;
  }
  function Cc(e, t, l, a) {
    var n = al();
    Ue.flags |= e, n.memoizedState = su(1 | t, { destroy: void 0 }, l, a === void 0 ? null : a);
  }
  function _c(e, t, l, a) {
    var n = jt();
    a = a === void 0 ? null : a;
    var u = n.memoizedState.inst;
    ot !== null && a !== null && gs(a, ot.memoizedState.deps) ? n.memoizedState = su(t, u, l, a) : (Ue.flags |= e, n.memoizedState = su(1 | t, u, l, a));
  }
  function Bd(e, t) {
    Cc(8390656, 8, e, t);
  }
  function zs(e, t) {
    _c(2048, 8, e, t);
  }
  function hv(e) {
    Ue.flags |= 4;
    var t = Ue.updateQueue;
    if (t === null) t = Ec(), Ue.updateQueue = t, t.events = [e];
    else {
      var l = t.events;
      l === null ? t.events = [e] : l.push(e);
    }
  }
  function Yd(e) {
    var t = jt().memoizedState;
    return hv({ ref: t, nextImpl: e }), function() {
      if ((We & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Ld(e, t) {
    return _c(4, 2, e, t);
  }
  function Vd(e, t) {
    return _c(4, 4, e, t);
  }
  function Gd(e, t) {
    if (typeof t == "function") {
      e = e();
      var l = t(e);
      return function() {
        typeof l == "function" ? l() : t(null);
      };
    }
    if (t != null) return e = e(), t.current = e, function() {
      t.current = null;
    };
  }
  function Xd(e, t, l) {
    l = l != null ? l.concat([e]) : null, _c(4, 4, Gd.bind(null, t, e), l);
  }
  function js() {
  }
  function kd(e, t) {
    var l = jt();
    t = t === void 0 ? null : t;
    var a = l.memoizedState;
    return t !== null && gs(t, a[1]) ? a[0] : (l.memoizedState = [e, t], e);
  }
  function Qd(e, t) {
    var l = jt();
    t = t === void 0 ? null : t;
    var a = l.memoizedState;
    if (t !== null && gs(t, a[1])) return a[0];
    if (a = e(), Mn) {
      Vl(true);
      try {
        e();
      } finally {
        Vl(false);
      }
    }
    return l.memoizedState = [a, t], a;
  }
  function Cs(e, t, l) {
    return l === void 0 || (fa & 1073741824) !== 0 && (Qe & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = l, e = th(), Ue.lanes |= e, ka |= e, l);
  }
  function Zd(e, t, l, a) {
    return hl(l, t) ? l : Ba.current !== null ? (e = Cs(e, l, a), hl(e, t) || (wt = true), e) : (fa & 106) === 0 || (fa & 1073741824) !== 0 && (Qe & 261930) === 0 ? (wt = true, e.memoizedState = l) : (e = th(), Ue.lanes |= e, ka |= e, t);
  }
  function Kd(e, t, l, a, n) {
    var u = w.p;
    w.p = u !== 0 && 8 > u ? u : 8;
    var i = le.T, s = {};
    s.types = i !== null ? i.types : null, le.T = s, As(e, false, t, l);
    try {
      var h = n(), S = le.S;
      if (S !== null && S(s, h), h !== null && typeof h == "object" && typeof h.then == "function") {
        var z = sv(h, a);
        fi(e, t, z, bl(e));
      } else fi(e, t, a, bl(e));
    } catch (R) {
      fi(e, t, { then: function() {
      }, status: "rejected", reason: R }, bl());
    } finally {
      w.p = u, i !== null && s.types !== null && (i.types = s.types), le.T = i;
    }
  }
  function gv() {
  }
  function _s(e, t, l, a) {
    if (e.tag !== 5) throw Error(o(476));
    var n = Jd(e).queue;
    Kd(e, n, t, ae, l === null ? gv : function() {
      return $d(e), l(a);
    });
  }
  function Jd(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = { memoizedState: ae, baseState: ae, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: da, lastRenderedState: ae }, next: null };
    var l = {};
    return t.next = { memoizedState: l, baseState: l, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: da, lastRenderedState: l }, next: null }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function $d(e) {
    var t = Jd(e);
    t.next === null && (t = e.alternate.memoizedState), fi(e, t.next.queue, {}, bl());
  }
  function Ms() {
    return Qt(_u);
  }
  function Fd() {
    return jt().memoizedState;
  }
  function Id() {
    return jt().memoizedState;
  }
  function vv(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var l = bl();
          e = Ha(l);
          var a = qa(t, e, l);
          a !== null && (dl(a, t, l), ui(a, t, l)), t = { cache: as() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function yv(e, t, l) {
    var a = bl();
    l = { lane: a, revertLane: 0, gesture: null, action: l, hasEagerState: false, eagerState: null, next: null }, Mc(e) ? Pd(t, l) : (l = Jr(e, t, l, a), l !== null && (dl(l, e, a), em(l, t, a)));
  }
  function Wd(e, t, l) {
    var a = bl();
    fi(e, t, l, a);
  }
  function fi(e, t, l, a) {
    var n = { lane: a, revertLane: 0, gesture: null, action: l, hasEagerState: false, eagerState: null, next: null };
    if (Mc(e)) Pd(t, n);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null)) try {
        var i = t.lastRenderedState, s = u(i, l);
        if (n.hasEagerState = true, n.eagerState = s, hl(s, i)) return ic(e, t, n, 0), dt === null && uc(), false;
      } catch {
      } finally {
      }
      if (l = Jr(e, t, n, a), l !== null) return dl(l, e, a), em(l, t, a), true;
    }
    return false;
  }
  function As(e, t, l, a) {
    if (a = { lane: 2, revertLane: So(), gesture: null, action: a, hasEagerState: false, eagerState: null, next: null }, Mc(e)) {
      if (t) throw Error(o(479));
    } else t = Jr(e, l, a, 2), t !== null && dl(t, e, 2);
  }
  function Mc(e) {
    var t = e.alternate;
    return e === Ue || t !== null && t === Ue;
  }
  function Pd(e, t) {
    cu = Tc = true;
    var l = e.pending;
    l === null ? t.next = t : (t.next = l.next, l.next = t), e.pending = t;
  }
  function em(e, t, l) {
    if ((l & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, l |= a, t.lanes = l, Xn(e, l);
    }
  }
  var Ac = { readContext: Qt, use: zc, useCallback: Nt, useContext: Nt, useEffect: Nt, useImperativeHandle: Nt, useLayoutEffect: Nt, useInsertionEffect: Nt, useMemo: Nt, useReducer: Nt, useRef: Nt, useState: Nt, useDebugValue: Nt, useDeferredValue: Nt, useTransition: Nt, useSyncExternalStore: Nt, useId: Nt, useHostTransitionStatus: Nt, useFormState: Nt, useActionState: Nt, useOptimistic: Nt, useMemoCache: Nt, useCacheRefresh: Nt, useEffectEvent: Nt }, tm = { readContext: Qt, use: zc, useCallback: function(e, t) {
    return al().memoizedState = [e, t === void 0 ? null : t], e;
  }, useContext: Qt, useEffect: Bd, useImperativeHandle: function(e, t, l) {
    l = l != null ? l.concat([e]) : null, Cc(4194308, 4, Gd.bind(null, t, e), l);
  }, useLayoutEffect: function(e, t) {
    return Cc(4194308, 4, e, t);
  }, useInsertionEffect: function(e, t) {
    Cc(4, 2, e, t);
  }, useMemo: function(e, t) {
    var l = al();
    t = t === void 0 ? null : t;
    var a = e();
    if (Mn) {
      Vl(true);
      try {
        e();
      } finally {
        Vl(false);
      }
    }
    return l.memoizedState = [a, t], a;
  }, useReducer: function(e, t, l) {
    var a = al();
    if (l !== void 0) {
      var n = l(t);
      if (Mn) {
        Vl(true);
        try {
          l(t);
        } finally {
          Vl(false);
        }
      }
    } else n = t;
    return a.memoizedState = a.baseState = n, e = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: n }, a.queue = e, e = e.dispatch = yv.bind(null, Ue, e), [a.memoizedState, e];
  }, useRef: function(e) {
    var t = al();
    return e = { current: e }, t.memoizedState = e;
  }, useState: function(e) {
    e = Ns(e);
    var t = e.queue, l = Wd.bind(null, Ue, t);
    return t.dispatch = l, [e.memoizedState, l];
  }, useDebugValue: js, useDeferredValue: function(e, t) {
    var l = al();
    return Cs(l, e, t);
  }, useTransition: function() {
    var e = Ns(false);
    return e = Kd.bind(null, Ue, e.queue, true, false), al().memoizedState = e, [false, e];
  }, useSyncExternalStore: function(e, t, l) {
    var a = Ue, n = al();
    if (Le) {
      if (l === void 0) throw Error(o(407));
      l = l();
    } else {
      if (l = t(), dt === null) throw Error(o(349));
      (Qe & 127) !== 0 || Td(a, t, l);
    }
    n.memoizedState = l;
    var u = { value: l, getSnapshot: t };
    return n.queue = u, Bd(Ed.bind(null, a, u, e), [e]), a.flags |= 2048, su(9, { destroy: void 0 }, Nd.bind(null, a, u, l, t), null), l;
  }, useId: function() {
    var e = al(), t = dt.identifierPrefix;
    if (Le) {
      var l = Ql, a = kl;
      l = (a & ~(1 << 32 - It(a) - 1)).toString(32) + l, t = "_" + t + "R_" + l, l = Nc++, 0 < l && (t += "H" + l.toString(32)), t += "_";
    } else l = ov++, t = "_" + t + "r_" + l.toString(32) + "_";
    return e.memoizedState = t;
  }, useHostTransitionStatus: Ms, useFormState: Rd, useActionState: Rd, useOptimistic: function(e) {
    var t = al();
    t.memoizedState = t.baseState = e;
    var l = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: null, lastRenderedState: null };
    return t.queue = l, t = As.bind(null, Ue, true, l), l.dispatch = t, [e, t];
  }, useMemoCache: xs, useCacheRefresh: function() {
    return al().memoizedState = vv.bind(null, Ue);
  }, useEffectEvent: function(e) {
    var t = al(), l = { impl: e };
    return t.memoizedState = l, function() {
      if ((We & 2) !== 0) throw Error(o(440));
      return l.impl.apply(void 0, arguments);
    };
  } }, lm = { readContext: Qt, use: zc, useCallback: kd, useContext: Qt, useEffect: zs, useImperativeHandle: Xd, useInsertionEffect: Ld, useLayoutEffect: Vd, useMemo: Qd, useReducer: jc, useRef: qd, useState: function() {
    return jc(da);
  }, useDebugValue: js, useDeferredValue: function(e, t) {
    var l = jt();
    return Zd(l, ot.memoizedState, e, t);
  }, useTransition: function() {
    var e = jc(da)[0], t = jt().memoizedState;
    return [typeof e == "boolean" ? e : oi(e), t];
  }, useSyncExternalStore: Sd, useId: Fd, useHostTransitionStatus: Ms, useFormState: Dd, useActionState: Dd, useOptimistic: function(e, t) {
    var l = jt();
    return Cd(l, ot, e, t);
  }, useMemoCache: xs, useCacheRefresh: Id, useEffectEvent: Yd }, pv = { readContext: Qt, use: zc, useCallback: kd, useContext: Qt, useEffect: zs, useImperativeHandle: Xd, useInsertionEffect: Ld, useLayoutEffect: Vd, useMemo: Qd, useReducer: Ts, useRef: qd, useState: function() {
    return Ts(da);
  }, useDebugValue: js, useDeferredValue: function(e, t) {
    var l = jt();
    return ot === null ? Cs(l, e, t) : Zd(l, ot.memoizedState, e, t);
  }, useTransition: function() {
    var e = Ts(da)[0], t = jt().memoizedState;
    return [typeof e == "boolean" ? e : oi(e), t];
  }, useSyncExternalStore: Sd, useId: Fd, useHostTransitionStatus: Ms, useFormState: Hd, useActionState: Hd, useOptimistic: function(e, t) {
    var l = jt();
    return ot !== null ? Cd(l, ot, e, t) : (l.baseState = e, [e, l.queue.dispatch]);
  }, useMemoCache: xs, useCacheRefresh: Id, useEffectEvent: Yd };
  function ws(e, t, l, a) {
    t = e.memoizedState, l = l(a, t), l = l == null ? t : ee({}, t, l), e.memoizedState = l, e.lanes === 0 && (e.updateQueue.baseState = l);
  }
  var Os = { enqueueSetState: function(e, t, l) {
    e = e._reactInternals;
    var a = bl(), n = Ha(a);
    n.payload = t, l != null && (n.callback = l), t = qa(e, n, a), t !== null && (dl(t, e, a), ui(t, e, a));
  }, enqueueReplaceState: function(e, t, l) {
    e = e._reactInternals;
    var a = bl(), n = Ha(a);
    n.tag = 1, n.payload = t, l != null && (n.callback = l), t = qa(e, n, a), t !== null && (dl(t, e, a), ui(t, e, a));
  }, enqueueForceUpdate: function(e, t) {
    e = e._reactInternals;
    var l = bl(), a = Ha(l);
    a.tag = 2, t != null && (a.callback = t), t = qa(e, a, l), t !== null && (dl(t, e, l), ui(t, e, l));
  } };
  function am(e, t, l, a, n, u, i) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, u, i) : t.prototype && t.prototype.isPureReactComponent ? !Iu(l, a) || !Iu(n, u) : true;
  }
  function nm(e, t, l, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(l, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(l, a), t.state !== e && Os.enqueueReplaceState(t, t.state, null);
  }
  function An(e, t) {
    var l = t;
    if ("ref" in t) {
      l = {};
      for (var a in t) a !== "ref" && (l[a] = t[a]);
    }
    if (e = e.defaultProps) {
      l === t && (l = ee({}, l));
      for (var n in e) l[n] === void 0 && (l[n] = e[n]);
    }
    return l;
  }
  function um(e) {
    nc(e);
  }
  function im(e) {
    console.error(e);
  }
  function cm(e) {
    nc(e);
  }
  function wc(e, t) {
    try {
      var l = e.onUncaughtError;
      l(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function rm(e, t, l) {
    try {
      var a = e.onCaughtError;
      a(l.value, { componentStack: l.stack, errorBoundary: t.tag === 1 ? t.stateNode : null });
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  function Rs(e, t, l) {
    return l = Ha(l), l.tag = 3, l.payload = { element: null }, l.callback = function() {
      wc(e, t);
    }, l;
  }
  function sm(e) {
    return e = Ha(e), e.tag = 3, e;
  }
  function om(e, t, l, a) {
    var n = l.type.getDerivedStateFromError;
    if (typeof n == "function") {
      var u = a.value;
      e.payload = function() {
        return n(u);
      }, e.callback = function() {
        rm(t, l, a);
      };
    }
    var i = l.stateNode;
    i !== null && typeof i.componentDidCatch == "function" && (e.callback = function() {
      rm(t, l, a), typeof n != "function" && (Qa === null ? Qa = /* @__PURE__ */ new Set([this]) : Qa.add(this));
      var s = a.stack;
      this.componentDidCatch(a.value, { componentStack: s !== null ? s : "" });
    });
  }
  function bv(e, t, l, a, n) {
    if (l.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = l.alternate, t !== null && Tn(t, l, n, true), l = Zt.current, l !== null) {
        switch (l.tag) {
          case 31:
          case 13:
          case 19:
            return el === null ? Wc() : l.alternate === null && Et === 0 && (Et = 3), l.flags &= -257, l.flags |= 65536, l.lanes = n, a === yc ? l.flags |= 16384 : (t = l.updateQueue, t === null ? l.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), po(e, a, n)), false;
          case 22:
            return l.flags |= 65536, a === yc ? l.flags |= 16384 : (t = l.updateQueue, t === null ? (t = { transitions: null, markerInstances: null, retryQueue: /* @__PURE__ */ new Set([a]) }, l.updateQueue = t) : (l = t.retryQueue, l === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : l.add(a)), po(e, a, n)), false;
        }
        throw Error(o(435, l.tag));
      }
      return po(e, a, n), Wc(), false;
    }
    if (Le) return t = Zt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = n, a !== Pr && (e = Error(o(422), { cause: a }), ei(zl(e, l)))) : (a !== Pr && (t = Error(o(423), { cause: a }), ei(zl(t, l))), e = e.current.alternate, e.flags |= 65536, n &= -n, e.lanes |= n, a = zl(a, l), n = Rs(e.stateNode, a, n), ss(e, n), Et !== 4 && (Et = 2)), false;
    var u = Error(o(520), { cause: a });
    if (u = zl(u, l), bi === null ? bi = [u] : bi.push(u), Et !== 4 && (Et = 2), t === null) return true;
    a = zl(a, l), l = t;
    do {
      switch (l.tag) {
        case 3:
          return l.flags |= 65536, e = n & -n, l.lanes |= e, e = Rs(l.stateNode, a, e), ss(l, e), false;
        case 1:
          if (t = l.type, u = l.stateNode, (l.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Qa === null || !Qa.has(u)))) return l.flags |= 65536, n &= -n, l.lanes |= n, n = sm(n), om(n, e, l, a), ss(l, n), false;
          break;
        case 22:
          if (l.memoizedState !== null) return l.flags |= 65536, false;
      }
      l = l.return;
    } while (l !== null);
    return false;
  }
  var Ds = Error(o(461)), wt = false;
  function Ut(e, t, l, a) {
    t.child = e === null ? hd(t, null, l, a) : _n(t, e.child, l, a);
  }
  function fm(e, t, l, a, n) {
    l = l.render;
    var u = t.ref;
    if ("ref" in a) {
      var i = {};
      for (var s in a) s !== "ref" && (i[s] = a[s]);
    } else i = a;
    return Nn(t), a = vs(e, t, l, i, u, n), s = ys(), e !== null && !wt ? (ps(e, t, n), ma(e, t, n)) : (Le && s && oc(t), t.flags |= 1, Ut(e, t, a, n), t.child);
  }
  function dm(e, t, l, a, n) {
    if (e === null) {
      var u = l.type;
      return typeof u == "function" && !$r(u) && u.defaultProps === void 0 && l.compare === null ? (t.tag = 15, t.type = u, mm(e, t, u, a, n)) : (e = rc(l.type, null, a, t, t.mode, n), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Gs(e, n)) {
      var i = u.memoizedProps;
      if (l = l.compare, l = l !== null ? l : Iu, l(i, a) && e.ref === t.ref) return ma(e, t, n);
    }
    return t.flags |= 1, e = ca(u, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function mm(e, t, l, a, n) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Iu(u, a) && e.ref === t.ref) if (wt = false, t.pendingProps = a = u, Gs(e, n)) (e.flags & 131072) !== 0 && (wt = true);
      else return t.lanes = e.lanes, ma(e, t, n);
    }
    return Us(e, t, l, a, n);
  }
  function hm(e, t, l, a) {
    var n = a.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | l : l, e !== null) {
          for (a = t.child = e.child, n = 0; a !== null; ) n = n | a.lanes | a.childLanes, a = a.sibling;
          a = n & ~u;
        } else a = 0, t.child = null;
        return gm(e, t, u, l, a);
      }
      if ((l & 536870912) !== 0) t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && gc(t, u !== null ? u.cachePool : null), u !== null ? yd(t, u) : fs(), pd(t);
      else return a = t.lanes = 536870912, gm(e, t, u !== null ? u.baseLanes | l : l, l, a);
    } else u !== null ? (gc(t, u.cachePool), yd(t, u), La(), t.memoizedState = null) : (e !== null && gc(t, null), fs(), La());
    return Ut(e, t, n, l), t.child;
  }
  function di(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), t.sibling;
  }
  function gm(e, t, l, a, n) {
    var u = us();
    return u = u === null ? null : { parent: Mt._currentValue, pool: u }, t.memoizedState = { baseLanes: l, cachePool: u }, e !== null && gc(t, null), fs(), pd(t), e !== null && Tn(e, t, a, true), t.childLanes = n, null;
  }
  function Oc(e, t) {
    return t = Rc({ mode: t.mode, children: t.children }, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function vm(e, t, l) {
    return _n(t, e.child, null, l), e = Oc(t, t.pendingProps), e.flags |= 2, gl(t), t.memoizedState = null, e;
  }
  function xv(e, t, l) {
    var a = t.pendingProps, n = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Le) {
        if (a.mode === "hidden") return e = Oc(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, di(null, e);
        if (ms(t), (e = ht) ? (e = Gh(e, _l), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = { dehydrated: e, treeContext: Aa !== null ? { id: kl, overflow: Ql } : null, retryLane: 536870912, hydrationErrors: null }, l = Pf(e), l.return = t, t.child = l, Bt = t, ht = null)) : e = null, e === null) throw Oa(t);
        return t.lanes = 536870912, null;
      }
      return Oc(t, a);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var i = u.dehydrated;
      if (ms(t), n) if (t.flags & 256) t.flags &= -257, t = vm(e, t, l);
      else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
      else throw Error(o(558));
      else if (wt || Tn(e, t, l, false), n = (l & e.childLanes) !== 0, wt || n) {
        if (Ba.current === null) {
          if (a = dt, a !== null && (i = Xi(a, l), i !== 0 && i !== u.retryLane)) throw u.retryLane = i, pn(e, i), dl(a, e, i), Ds;
          Wc();
        }
        t = vm(e, t, l);
      } else e = u.treeContext, ht = Al(i.nextSibling), Bt = t, Le = true, wa = null, _l = false, e !== null && ld(t, e), t = Oc(t, a), t.flags |= 134221824;
      return t;
    }
    return e = ca(e.child, { mode: a.mode, children: a.children }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function ou(e, t) {
    var l = t.ref;
    if (l === null) e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof l != "function" && typeof l != "object") throw Error(o(284));
      (e === null || e.ref !== l) && (t.flags |= 4194816);
    }
  }
  function Us(e, t, l, a, n) {
    return Nn(t), l = vs(e, t, l, a, void 0, n), a = ys(), e !== null && !wt ? (ps(e, t, n), ma(e, t, n)) : (Le && a && oc(t), t.flags |= 1, Ut(e, t, l, n), t.child);
  }
  function ym(e, t, l, a, n, u) {
    return Nn(t), t.updateQueue = null, l = xd(t, a, l, n), bd(e), a = ys(), e !== null && !wt ? (ps(e, t, u), ma(e, t, u)) : (Le && a && oc(t), t.flags |= 1, Ut(e, t, l, u), t.child);
  }
  function pm(e, t, l, a, n) {
    if (Nn(t), t.stateNode === null) {
      var u = eu, i = l.contextType;
      typeof i == "object" && i !== null && (u = Qt(i)), u = new l(a, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = Os, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = a, u.state = t.memoizedState, u.refs = {}, cs(t), i = l.contextType, u.context = typeof i == "object" && i !== null ? Qt(i) : eu, u.state = t.memoizedState, i = l.getDerivedStateFromProps, typeof i == "function" && (ws(t, l, i, a), u.state = t.memoizedState), typeof l.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (i = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), i !== u.state && Os.enqueueReplaceState(u, u.state, null), ci(t, a, u, n), ii(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = true;
    } else if (e === null) {
      u = t.stateNode;
      var s = t.memoizedProps, h = An(l, s);
      u.props = h;
      var S = u.context, z = l.contextType;
      i = eu, typeof z == "object" && z !== null && (i = Qt(z));
      var R = l.getDerivedStateFromProps;
      z = typeof R == "function" || typeof u.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, z || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (s || S !== i) && nm(t, u, a, i), Ua = false;
      var b = t.memoizedState;
      u.state = b, ci(t, a, u, n), ii(), S = t.memoizedState, s || b !== S || Ua ? (typeof R == "function" && (ws(t, l, R, a), S = t.memoizedState), (h = Ua || am(t, l, h, a, b, S, i)) ? (z || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = S), u.props = a, u.state = S, u.context = i, a = h) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = false);
    } else {
      u = t.stateNode, rs(e, t), i = t.memoizedProps, z = An(l, i), u.props = z, R = t.pendingProps, b = u.context, S = l.contextType, h = eu, typeof S == "object" && S !== null && (h = Qt(S)), s = l.getDerivedStateFromProps, (S = typeof s == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (i !== R || b !== h) && nm(t, u, a, h), Ua = false, b = t.memoizedState, u.state = b, ci(t, a, u, n), ii();
      var E = t.memoizedState;
      i !== R || b !== E || Ua || e !== null && e.dependencies !== null && mc(e.dependencies) ? (typeof s == "function" && (ws(t, l, s, a), E = t.memoizedState), (z = Ua || am(t, l, z, a, b, E, h) || e !== null && e.dependencies !== null && mc(e.dependencies)) ? (S || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(a, E, h), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(a, E, h)), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || i === e.memoizedProps && b === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && b === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = E), u.props = a, u.state = E, u.context = h, a = z) : (typeof u.componentDidUpdate != "function" || i === e.memoizedProps && b === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && b === e.memoizedState || (t.flags |= 1024), a = false);
    }
    return u = a, ou(e, t), a = (t.flags & 128) !== 0, u || a ? (u = t.stateNode, l = a && typeof l.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && a ? (t.child = _n(t, e.child, null, n), t.child = _n(t, null, l, n)) : Ut(e, t, l, n), t.memoizedState = u.state, e = t.child) : e = ma(e, t, n), e;
  }
  function bm(e, t, l, a) {
    return xn(), t.flags |= 256, Ut(e, t, l, a), t.child;
  }
  var Hs = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function qs(e) {
    return { baseLanes: e, cachePool: rd() };
  }
  function Bs(e, t, l) {
    return e = e !== null ? e.childLanes & ~l : 0, t && (e |= pl), e;
  }
  function xm(e, t, l) {
    var a = t.pendingProps, n = false, u = (t.flags & 128) !== 0, i;
    if ((i = u) || (i = e !== null && e.memoizedState === null ? false : (Kt.current & 2) !== 0), i && (n = true, t.flags &= -129), i = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Le) {
        if (n ? Ya(t) : La(), (e = ht) ? (e = Gh(e, _l), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = { dehydrated: e, treeContext: Aa !== null ? { id: kl, overflow: Ql } : null, retryLane: 536870912, hydrationErrors: null }, l = Pf(e), l.return = t, t.child = l, Bt = t, ht = null)) : e = null, e === null) throw Oa(t);
        return Bo(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = a.children, a = a.fallback, n ? (La(), n = t.mode, u = Rc({ mode: "hidden", children: u }, n), a = bn(a, n, l, null), u.return = t, a.return = t, u.sibling = a, t.child = u, a = t.child, a.memoizedState = qs(l), a.childLanes = Bs(e, i, l), t.memoizedState = Hs, di(null, a)) : (Ya(t), Ys(t, u));
    }
    var s = e.memoizedState;
    if (s !== null) {
      var h = s.dehydrated;
      if (h !== null) return Sv(e, t, u, i, a, h, s, l);
    }
    return n ? (La(), n = a.fallback, u = t.mode, s = e.child, h = s.sibling, a = ca(s, { mode: "hidden", children: a.children }), a.subtreeFlags = s.subtreeFlags & 1206910976, h !== null ? n = ca(h, n) : (n = bn(n, u, l, null), n.flags |= 2), n.return = t, a.return = t, a.sibling = n, t.child = a, di(null, a), a = t.child, n = e.child.memoizedState, n === null ? n = qs(l) : (u = n.cachePool, u !== null ? (s = Mt._currentValue, u = u.parent !== s ? { parent: s, pool: s } : u) : u = rd(), n = { baseLanes: n.baseLanes | l, cachePool: u }), a.memoizedState = n, a.childLanes = Bs(e, i, l), t.memoizedState = Hs, di(e.child, a)) : (Ya(t), l = e.child, e = l.sibling, l = ca(l, { mode: "visible", children: a.children }), l.return = t, l.sibling = null, e !== null && (i = t.deletions, i === null ? (t.deletions = [e], t.flags |= 16) : i.push(e)), t.child = l, t.memoizedState = null, l);
  }
  function Ys(e, t) {
    return t = Rc({ mode: "visible", children: t }, e.mode), t.return = e, e.child = t;
  }
  function Rc(e, t) {
    return e = rl(22, e, null, t), e.lanes = 0, e;
  }
  function Dc(e, t, l) {
    return _n(t, e.child, null, l), e = Ys(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
  }
  function Sv(e, t, l, a, n, u, i, s) {
    if (l) return t.flags & 256 ? (Ya(t), t.flags &= -257, Dc(e, t, s)) : t.memoizedState !== null ? (La(), t.child = e.child, t.flags |= 128, null) : (La(), u = n.fallback, i = t.mode, n = Rc({ mode: "visible", children: n.children }, i), u = bn(u, i, s, null), u.flags |= 2, n.return = t, u.return = t, n.sibling = u, t.child = n, _n(t, e.child, null, s), n = t.child, n.memoizedState = qs(s), n.childLanes = Bs(e, a, s), t.memoizedState = Hs, di(null, n));
    if (Ya(t), Bo(u)) {
      if (a = u.nextSibling && u.nextSibling.dataset, a) var h = a.dgst;
      return a = h, a !== "" && (n = Error(o(419)), n.stack = "", n.digest = a, ei({ value: n, source: null, stack: null })), Dc(e, t, s);
    }
    if (wt || Tn(e, t, s, false), a = (s & e.childLanes) !== 0, wt || a) {
      if (Ba.current !== null) return Dc(e, t, s);
      if (a = dt, a !== null && (n = Xi(a, s), n !== 0 && n !== i.retryLane)) throw i.retryLane = n, pn(e, n), dl(a, e, n), Ds;
      return qo(u) || Wc(), Dc(e, t, s);
    }
    return qo(u) ? (t.flags |= 192, t.child = e.child, null) : (e = i.treeContext, ht = Al(u.nextSibling), Bt = t, Le = true, wa = null, _l = false, e !== null && ld(t, e), t = Ys(t, n.children), t.flags |= 134221824, t);
  }
  function Sm(e, t, l) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), dc(e.return, t, l);
  }
  function Tm(e) {
    for (var t = null; e !== null; ) {
      var l = e.alternate;
      l !== null && Sc(l) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Uc(e, t, l, a, n, u) {
    var i = e.memoizedState;
    i === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: a, tail: l, tailMode: n, treeForkCount: u } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = a, i.tail = l, i.tailMode = n, i.treeForkCount = u);
  }
  function Ls(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var l = t.sibling;
      t.sibling = e.child, e.child = t, t = l;
    }
  }
  function Vs(e, t, l) {
    var a = t.pendingProps, n = a.revealOrder, u = a.tail;
    a = a.children;
    var i = Kt.current;
    if (t.flags & 128) return ri(t, i), null;
    var s = (i & 2) !== 0;
    if (s ? (i = i & 1 | 2, t.flags |= 128) : i &= 1, ri(t, i), n === "backwards" && e !== null ? (Ls(e), Ut(e, t, a, l), Ls(e)) : Ut(e, t, a, l), a = Le ? Pu : 0, !s && e !== null && (e.flags & 128) !== 0) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && Sm(e, l, t);
      else if (e.tag === 19) Sm(e, l, t);
      else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break e;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) break e;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    switch (n) {
      case "backwards":
        l = Tm(t.child), l === null ? (n = t.child, t.child = null) : (n = l.sibling, l.sibling = null, Ls(t)), Uc(t, true, n, null, u, a);
        break;
      case "unstable_legacy-backwards":
        for (l = null, n = t.child, t.child = null; n !== null; ) {
          if (e = n.alternate, e !== null && Sc(e) === null) {
            t.child = n;
            break;
          }
          e = n.sibling, n.sibling = l, l = n, n = e;
        }
        Uc(t, true, l, null, u, a);
        break;
      case "together":
        Uc(t, false, null, null, void 0, a);
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        l = Tm(t.child), l === null ? (n = t.child, t.child = null) : (n = l.sibling, l.sibling = null), Uc(t, false, n, l, u, a);
    }
    return t.child;
  }
  function Nm(e, t, l) {
    var a = t.pendingProps;
    return Ra(t, t.type, a.value), Ut(e, t, a.children, l), t.child;
  }
  function ma(e, t, l) {
    if (e !== null && (t.dependencies = e.dependencies), ka |= t.lanes, (l & t.childLanes) === 0) if (e !== null) {
      if (Tn(e, t, l, false), (l & t.childLanes) === 0) return null;
    } else return null;
    if (e !== null && t.child !== e.child) throw Error(o(153));
    if (t.child !== null) {
      for (e = t.child, l = ca(e, e.pendingProps), t.child = l, l.return = t; e.sibling !== null; ) e = e.sibling, l = l.sibling = ca(e, e.pendingProps), l.return = t;
      l.sibling = null;
    }
    return t.child;
  }
  function Gs(e, t) {
    return (e.lanes & t) !== 0 ? true : (e = e.dependencies, !!(e !== null && mc(e)));
  }
  function Tv(e, t, l) {
    switch (t.tag) {
      case 3:
        pt(t, t.stateNode.containerInfo), Ra(t, Mt, e.memoizedState.cache), xn();
        break;
      case 27:
      case 5:
        cl(t);
        break;
      case 4:
        pt(t, t.stateNode.containerInfo);
        break;
      case 10:
        Ra(t, t.type, t.memoizedProps.value);
        break;
      case 31:
        if (t.memoizedState !== null) return t.flags |= 128, ms(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return Ya(t), t.flags |= 128, null;
          a = Tn(e, t, l, false);
          var n = t.child.childLanes;
          return a || (l & n) !== 0 ? xm(e, t, l) : (Ya(t), e = ma(e, t, l), e !== null ? e.sibling : null);
        }
        Ya(t);
        break;
      case 19:
        if (t.flags & 128) return Vs(e, t, l);
        if (n = (e.flags & 128) !== 0, a = (l & t.childLanes) !== 0, a || (Tn(e, t, l, false), a = (l & t.childLanes) !== 0), n) {
          if (a) return Vs(e, t, l);
          t.flags |= 128;
        }
        if (n = t.memoizedState, n !== null && (n.rendering = null, n.tail = null, n.lastEffect = null), ri(t, Kt.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, hm(e, t, l, t.pendingProps);
      case 24:
        Ra(t, Mt, e.memoizedState.cache);
    }
    return ma(e, t, l);
  }
  function Em(e, t, l) {
    if (e !== null) if (e.memoizedProps !== t.pendingProps) wt = true;
    else {
      if (!Gs(e, l) && (t.flags & 128) === 0) return wt = false, Tv(e, t, l);
      wt = (e.flags & 131072) !== 0;
    }
    else wt = false, Le && (t.flags & 1048576) !== 0 && td(t, Pu, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = jn(t.elementType), t.type = e, typeof e == "function") $r(e) ? (a = An(e, a), t.tag = 1, t = pm(null, t, e, a, l)) : (t.tag = 0, t = Us(null, t, e, a, l));
          else {
            if (e != null) {
              var n = e.$$typeof;
              if (n === G) {
                t.tag = 11, t = fm(null, t, e, a, l);
                break e;
              } else if (n === te) {
                t.tag = 14, t = dm(null, t, e, a, l);
                break e;
              } else if (n === Ve) {
                t.tag = 10, t.type = e, t = Nm(null, t, l);
                break e;
              }
            }
            throw t = _e(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return Us(e, t, t.type, t.pendingProps, l);
      case 1:
        return a = t.type, n = An(a, t.pendingProps), pm(e, t, a, n, l);
      case 3:
        e: {
          if (pt(t, t.stateNode.containerInfo), e === null) throw Error(o(387));
          a = t.pendingProps;
          var u = t.memoizedState;
          n = u.element, rs(e, t), ci(t, a, null, l);
          var i = t.memoizedState;
          if (a = i.cache, Ra(t, Mt, a), a !== u.cache && ls(t, [Mt], l, true), ii(), a = i.element, u.isDehydrated) if (u = { element: a, isDehydrated: false, cache: i.cache }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
            t = bm(e, t, a, l);
            break e;
          } else if (a !== n) {
            n = zl(Error(o(424)), t), ei(n), t = bm(e, t, a, l);
            break e;
          } else {
            switch (e = t.stateNode.containerInfo, e.nodeType) {
              case 9:
                e = e.body;
                break;
              default:
                e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
            }
            for (ht = Al(e.firstChild), Bt = t, Le = true, wa = null, _l = true, l = hd(t, null, a, l), t.child = l; l; ) l.flags = l.flags & -3 | 134221824, l = l.sibling;
          }
          else {
            if (xn(), a === n) {
              t = ma(e, t, l);
              break e;
            }
            Ut(e, t, a, l);
          }
          t = t.child;
        }
        return t;
      case 26:
        return ou(e, t), e === null ? (l = $h(t.type, null, t.pendingProps, null)) ? t.memoizedState = l : Le || (t.stateNode = _h(t.type, t.pendingProps, Pe.current, t)) : t.memoizedState = $h(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
      case 27:
        return cl(t), e === null && Le && (a = t.stateNode = Qh(t.type, t.pendingProps, Pe.current), Bt = t, _l = true, n = ht, Ja(t.type) ? (Yo = n, ht = Al(a.firstChild)) : ht = n), Ut(e, t, t.pendingProps.children, l), ou(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Le && ((n = a = ht) && (a = vy(a, t.type, t.pendingProps, _l), a !== null ? (t.stateNode = a, Bt = t, ht = Al(a.firstChild), _l = false, n = true) : n = false), n || Oa(t)), cl(t), n = t.type, u = t.pendingProps, i = e !== null ? e.memoizedProps : null, a = u.children, Ao(n, u) ? a = null : i !== null && Ao(n, i) && (t.flags |= 32), t.memoizedState !== null && (n = vs(e, t, fv, null, null, l), _u._currentValue = n), ou(e, t), Ut(e, t, a, l), t.child;
      case 6:
        return e === null && Le && ((e = l = ht) && (l = yy(l, t.pendingProps, _l), l !== null ? (t.stateNode = l, Bt = t, ht = null, e = true) : e = false), e || Oa(t)), null;
      case 13:
        return xm(e, t, l);
      case 4:
        return pt(t, t.stateNode.containerInfo), a = t.pendingProps, e === null ? t.child = _n(t, null, a, l) : Ut(e, t, a, l), t.child;
      case 11:
        return fm(e, t, t.type, t.pendingProps, l);
      case 7:
        return a = t.pendingProps, ou(e, t), Ut(e, t, a, l), t.child;
      case 8:
        return Ut(e, t, t.pendingProps.children, l), t.child;
      case 12:
        return Ut(e, t, t.pendingProps.children, l), t.child;
      case 10:
        return Nm(e, t, l);
      case 9:
        return n = t.type._context, a = t.pendingProps.children, Nn(t), n = Qt(n), a = a(n), t.flags |= 1, Ut(e, t, a, l), t.child;
      case 14:
        return dm(e, t, t.type, t.pendingProps, l);
      case 15:
        return mm(e, t, t.type, t.pendingProps, l);
      case 19:
        return Vs(e, t, l);
      case 31:
        return xv(e, t, l);
      case 22:
        return hm(e, t, l, t.pendingProps);
      case 24:
        return Nn(t), a = Qt(Mt), e === null ? (n = us(), n === null && (n = dt, u = as(), n.pooledCache = u, u.refCount++, u !== null && (n.pooledCacheLanes |= l), n = u), t.memoizedState = { parent: a, cache: n }, cs(t), Ra(t, Mt, n)) : ((e.lanes & l) !== 0 && (rs(e, t), ci(t, null, null, l), ii()), n = e.memoizedState, u = t.memoizedState, n.parent !== a ? (n = { parent: a, cache: a }, t.memoizedState = n, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = n), Ra(t, Mt, a)) : (a = u.cache, Ra(t, Mt, a), a !== n.cache && ls(t, [Mt], l, true))), Ut(e, t, t.pendingProps.children, l), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = { autoName: null, paired: null, clones: null, ref: null }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Le && oc(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : ou(e, t), Ut(e, t, a.children, l), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function ha(e) {
    e.flags |= 4;
  }
  function Xs(e, t, l, a, n) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = l === null ? Ph(t, a) : Ph(t, a) && (a.src !== l.src || a.srcSet !== l.srcSet)), u) {
      if (e.flags |= 16777216, (n & 335544128) === n) if (e.stateNode.complete) e.flags |= 8192;
      else if (uh()) e.flags |= 8192;
      else throw Cn = yc, is;
    } else e.flags &= -16777217;
  }
  function zm(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0) e.flags &= -16777217;
    else if (e.flags |= 16777216, !eg(t)) if (uh()) e.flags |= 8192;
    else throw Cn = yc, is;
  }
  function Hc(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? Gi() : 536870912, e.lanes |= t, gu |= t);
  }
  function mi(e, t) {
    if (!Le) switch (e.tailMode) {
      case "visible":
        break;
      case "collapsed":
        for (var l = e.tail, a = null; l !== null; ) l.alternate !== null && (a = l), l = l.sibling;
        a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null;
        break;
      default:
        for (t = e.tail, l = null; t !== null; ) t.alternate !== null && (l = t), t = t.sibling;
        l === null ? e.tail = null : l.sibling = null;
    }
  }
  function gt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, l = 0, a = 0;
    if (t) for (var n = e.child; n !== null; ) l |= n.lanes | n.childLanes, a |= n.subtreeFlags & 1206910976, a |= n.flags & 1206910976, n.return = e, n = n.sibling;
    else for (n = e.child; n !== null; ) l |= n.lanes | n.childLanes, a |= n.subtreeFlags, a |= n.flags, n.return = e, n = n.sibling;
    return e.subtreeFlags |= a, e.childLanes = l, t;
  }
  function Nv(e, t, l) {
    var a = t.pendingProps;
    switch (Wr(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return gt(t), null;
      case 1:
        return gt(t), null;
      case 3:
        return l = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), oa(Mt), bt(), l.pendingContext && (l.context = l.pendingContext, l.pendingContext = null), (e === null || e.child === null) && (au(t) ? ha(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, es())), gt(t), null;
      case 26:
        var n = t.type, u = t.memoizedState;
        return e === null ? (ha(t), u !== null ? (gt(t), zm(t, u)) : (gt(t), Xs(t, n, null, a, l))) : u ? u !== e.memoizedState ? (ha(t), gt(t), zm(t, u)) : (gt(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && ha(t), gt(t), Xs(t, n, e, a, l)), null;
      case 27:
        if (mt(t), l = Pe.current, n = t.type, e !== null && t.stateNode != null) e.memoizedProps !== a && ha(t);
        else {
          if (!a) {
            if (t.stateNode === null) throw Error(o(166));
            return gt(t), t.subtreeFlags &= -33554433, null;
          }
          e = Ce.current, au(t) ? ad(t) : (e = Qh(n, a, l), t.stateNode = e, ha(t));
        }
        return gt(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (mt(t), n = t.type, e !== null && t.stateNode != null) e.memoizedProps !== a && ha(t);
        else {
          if (!a) {
            if (t.stateNode === null) throw Error(o(166));
            return gt(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = Ce.current, au(t)) ad(t);
          else {
            var i = Ei(Pe.current);
            switch (u) {
              case 1:
                u = i.createElementNS("http://www.w3.org/2000/svg", n);
                break;
              case 2:
                u = i.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                break;
              default:
                switch (n) {
                  case "svg":
                    u = i.createElementNS("http://www.w3.org/2000/svg", n);
                    break;
                  case "math":
                    u = i.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                    break;
                  case "script":
                    u = i.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(u.firstChild);
                    break;
                  case "select":
                    u = typeof a.is == "string" ? i.createElement("select", { is: a.is }) : i.createElement("select"), a.multiple ? u.multiple = true : a.size && (u.size = a.size);
                    break;
                  default:
                    u = typeof a.is == "string" ? i.createElement(n, { is: a.is }) : i.createElement(n);
                }
            }
            u[Ct] = t, u[Wt] = a;
            e: for (i = t.child; i !== null; ) {
              if (i.tag === 5 || i.tag === 6) u.appendChild(i.stateNode);
              else if (i.tag !== 4 && i.tag !== 27 && i.child !== null) {
                i.child.return = i, i = i.child;
                continue;
              }
              if (i === t) break e;
              for (; i.sibling === null; ) {
                if (i.return === null || i.return === t) break e;
                i = i.return;
              }
              i.sibling.return = i.return, i = i.sibling;
            }
            t.stateNode = u;
            e: switch ($t(u, n, a), n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                a = !!a.autoFocus;
                break e;
              case "img":
                a = true;
                break e;
              default:
                a = false;
            }
            a && ha(t);
          }
        }
        return gt(t), t.subtreeFlags &= -33554433, Xs(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, l), null;
      case 6:
        if (e && t.stateNode != null) e.memoizedProps !== a && ha(t);
        else {
          if (typeof a != "string" && t.stateNode === null) throw Error(o(166));
          if (e = Pe.current, au(t)) {
            if (e = t.stateNode, l = t.memoizedProps, a = null, n = Bt, n !== null) switch (n.tag) {
              case 27:
              case 5:
                a = n.memoizedProps;
            }
            e[Ct] = t, e = !!(e.nodeValue === l || a !== null && a.suppressHydrationWarning === true || Eh(e.nodeValue, l)), e || Oa(t, true);
          } else e = Ei(e).createTextNode(a), e[Ct] = t, t.stateNode = e;
        }
        return gt(t), null;
      case 31:
        if (l = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = au(t), l !== null) {
            if (e === null) {
              if (!a) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[Ct] = t;
            } else xn(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            gt(t), e = false;
          } else l = es(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = l), e = true;
          if (!e) return t.flags & 256 ? (gl(t), t) : (gl(t), null);
          if ((t.flags & 128) !== 0) throw Error(o(558));
        }
        return gt(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (n = au(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!n) throw Error(o(318));
              if (n = t.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(o(317));
              n[Ct] = t;
            } else xn(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            gt(t), n = false;
          } else n = es(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), n = true;
          if (!n) return t.flags & 256 ? (gl(t), t) : (gl(t), null);
        }
        return gl(t), (t.flags & 128) !== 0 ? (t.lanes = l, t) : (l = a !== null, e = e !== null && e.memoizedState !== null, l && (a = t.child, n = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (n = a.alternate.memoizedState.cachePool.pool), u = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (u = a.memoizedState.cachePool.pool), u !== n && (a.flags |= 2048)), l !== e && l && (t.child.flags |= 8192), Hc(t, t.updateQueue), gt(t), null);
      case 4:
        return bt(), e === null && zo(t.stateNode.containerInfo), t.flags |= 67108864, gt(t), null;
      case 10:
        return oa(t.type), gt(t), null;
      case 19:
        if (hs(t), a = t.memoizedState, a === null) return gt(t), null;
        if (n = (t.flags & 128) !== 0, u = a.rendering, u === null) if (n) mi(a, false);
        else {
          if (Et !== 0 || e !== null && (e.flags & 128) !== 0) for (e = t.child; e !== null; ) {
            if (u = Sc(e), u !== null) {
              for (t.flags |= 128, mi(a, false), e = u.updateQueue, t.updateQueue = e, Hc(t, e), t.subtreeFlags = 0, e = l, l = t.child; l !== null; ) Wf(l, e), l = l.sibling;
              return ri(t, Kt.current & 1 | 2), Le && ra(t, a.treeForkCount), t.child;
            }
            e = e.sibling;
          }
          a.tail !== null && Xt() > Jc && (t.flags |= 128, n = true, mi(a, false), t.lanes = 4194304);
        }
        else {
          if (!n) if (e = Sc(u), e !== null) {
            if (t.flags |= 128, n = true, e = e.updateQueue, t.updateQueue = e, Hc(t, e), mi(a, true), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !u.alternate && !Le) return gt(t), null;
          } else 2 * Xt() - a.renderingStartTime > Jc && l !== 536870912 && (t.flags |= 128, n = true, mi(a, false), t.lanes = 4194304);
          a.isBackwards ? (u.sibling = t.child, t.child = u) : (e = a.last, e !== null ? e.sibling = u : t.child = u, a.last = u);
        }
        if (a.tail !== null) {
          e = a.tail;
          e: {
            for (l = e; l !== null; ) {
              if (l.alternate !== null) {
                l = false;
                break e;
              }
              l = l.sibling;
            }
            l = true;
          }
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Xt(), e.sibling = null, u = Kt.current, u = n ? u & 1 | 2 : u & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !l || Le ? ri(t, u) : (l = u, xe(Zt, t), xe(Kt, l), el === null && (el = t)), Le && ra(t, a.treeForkCount), e;
        }
        return gt(t), null;
      case 22:
      case 23:
        return gl(t), ds(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (l & 536870912) !== 0 && (t.flags & 128) === 0 && (gt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : gt(t), l = t.updateQueue, l !== null && Hc(t, l.retryQueue), l = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (l = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== l && (t.flags |= 2048), e !== null && $e(zn), null;
      case 24:
        return l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), oa(Mt), gt(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, gt(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function Ev(e, t) {
    switch (Wr(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return oa(Mt), bt(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return mt(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (gl(t), t.alternate === null) throw Error(o(340));
          xn();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (gl(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null) throw Error(o(340));
          xn();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return hs(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return bt(), null;
      case 10:
        return oa(t.type), null;
      case 22:
      case 23:
        return gl(t), ds(), e !== null && $e(zn), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return oa(Mt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function jm(e, t) {
    switch (Wr(t), t.tag) {
      case 3:
        oa(Mt), bt();
        break;
      case 26:
      case 27:
      case 5:
        mt(t);
        break;
      case 4:
        bt();
        break;
      case 31:
        t.memoizedState !== null && gl(t);
        break;
      case 13:
        gl(t);
        break;
      case 19:
        hs(t);
        break;
      case 10:
        oa(t.type);
        break;
      case 22:
      case 23:
        gl(t), ds(), e !== null && $e(zn);
        break;
      case 24:
        oa(Mt);
    }
  }
  function hi(e, t) {
    try {
      var l = t.updateQueue, a = l !== null ? l.lastEffect : null;
      if (a !== null) {
        var n = a.next;
        l = n;
        do {
          if ((l.tag & e) === e) {
            a = void 0;
            var u = l.create, i = l.inst;
            a = u(), i.destroy = a;
          }
          l = l.next;
        } while (l !== n);
      }
    } catch (s) {
      nt(t, t.return, s);
    }
  }
  function Va(e, t, l) {
    try {
      var a = t.updateQueue, n = a !== null ? a.lastEffect : null;
      if (n !== null) {
        var u = n.next;
        a = u;
        do {
          if ((a.tag & e) === e) {
            var i = a.inst, s = i.destroy;
            if (s !== void 0) {
              i.destroy = void 0, n = t;
              var h = l, S = s;
              try {
                S();
              } catch (z) {
                nt(n, h, z);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (z) {
      nt(t, t.return, z);
    }
  }
  function Cm(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var l = e.stateNode;
      try {
        vd(t, l);
      } catch (a) {
        nt(e, e.return, a);
      }
    }
  }
  function _m(e, t, l) {
    l.props = An(e.type, e.memoizedProps), l.state = e.memoizedState;
    try {
      l.componentWillUnmount();
    } catch (a) {
      nt(e, t, a);
    }
  }
  function Zl(e, t) {
    try {
      var l = e.ref;
      if (l !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var a = e.stateNode;
            break;
          case 30:
            var n = e.stateNode, u = ua(e.memoizedProps, n);
            (n.ref === null || n.ref.name !== u) && (n.ref = Uh(u)), a = n.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var i = new xl(e);
              g(e.child, false, hy, i, void 0, void 0), e.stateNode = i;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof l == "function" ? e.refCleanup = l(a) : l.current = a;
      }
    } catch (s) {
      nt(e, t, s);
    }
  }
  function Jt(e, t) {
    var l = e.ref, a = e.refCleanup;
    if (l !== null) if (typeof a == "function") try {
      a();
    } catch (n) {
      nt(e, t, n);
    } finally {
      e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
    }
    else if (typeof l == "function") try {
      l(null);
    } catch (n) {
      nt(e, t, n);
    }
    else l.current = null;
  }
  function qc(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var l = 0; l < t.length; l++) Vh(e.stateNode, t[l]);
  }
  function Mm(e) {
    for (var t = e.return; t !== null && (Qs(t) && Vh(e.stateNode, t.stateNode), !ks(t)); ) t = t.return;
  }
  function gi(e) {
    for (var t = e.return; t !== null && (Qs(t) && gy(e.stateNode, t.stateNode), !ks(t)); ) t = t.return;
  }
  function ks(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Qs(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Zs(e) {
    var t = e.type, l = e.memoizedProps, a = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          l.autoFocus && a.focus();
          break e;
        case "img":
          l.src ? a.src = l.src : l.srcSet && (a.srcset = l.srcSet);
      }
    } catch (n) {
      nt(e, e.return, n);
    }
  }
  function Ks(e, t, l) {
    try {
      var a = e.stateNode;
      Fv(a, e.type, l, t), a[Wt] = t;
    } catch (n) {
      nt(e, e.return, n);
    }
  }
  function Am(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ja(e.type) || e.tag === 4;
  }
  function Js(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Am(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Ja(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function $s(e, t, l, a) {
    var n = e.tag;
    if (n === 5 || n === 6) n = e.stateNode, t ? (l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l).insertBefore(n, t) : (t = l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l, t.appendChild(n), l = l._reactRootContainer, l != null || t.onclick !== null || (t.onclick = ye)), qc(e, a), U = true;
    else if (n !== 4 && (n === 27 && (qc(e, a), a = null, Ja(e.type) && (l = e.stateNode, t = null)), e = e.child, e !== null)) for ($s(e, t, l, a), e = e.sibling; e !== null; ) $s(e, t, l, a), e = e.sibling;
  }
  function Bc(e, t, l, a) {
    var n = e.tag;
    if (n === 5 || n === 6) n = e.stateNode, t ? l.insertBefore(n, t) : l.appendChild(n), qc(e, a), U = true;
    else if (n !== 4 && (n === 27 && (qc(e, a), a = null, Ja(e.type) && (l = e.stateNode)), e = e.child, e !== null)) for (Bc(e, t, l, a), e = e.sibling; e !== null; ) Bc(e, t, l, a), e = e.sibling;
  }
  function wm(e) {
    var t = e.stateNode, l = e.memoizedProps;
    try {
      for (var a = e.type, n = t.attributes; n.length; ) t.removeAttributeNode(n[0]);
      $t(t, a, l), t[Ct] = e, t[Wt] = l;
    } catch (u) {
      nt(e, e.return, u);
    }
  }
  var Yc = false, vl = null;
  function Om(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Yc = true);
  }
  var Kl = null;
  function Rm() {
    var e = Kl;
    return Kl = null, e;
  }
  var sl = 0;
  function fu(e, t, l, a, n) {
    return sl = 0, Dm(e.child, t, l, a, n);
  }
  function Dm(e, t, l, a, n) {
    for (var u = false; e !== null; ) {
      if (e.tag === 5) {
        var i = e.stateNode;
        if (a !== null) {
          var s = Ro(i);
          a.push(s), s.view && (u = true);
        } else u || Ro(i).view && (u = true);
        Yc = true, Rh(i, sl === 0 ? t : t + "_" + sl, l), sl++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && n || Dm(e.child, t, l, a, n) && (u = true));
      e = e.sibling;
    }
    return u;
  }
  function Jl(e, t) {
    for (; e !== null; ) e.tag === 5 ? Dh(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Jl(e.child, t)), e = e.sibling;
  }
  function Lc(e) {
    if ((e.subtreeFlags & 18874368) !== 0) for (e = e.child; e !== null; ) {
      if ((e.tag !== 22 || e.memoizedState === null) && (Lc(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
        var t = e.memoizedProps;
        if (t.name == null || t.name === "auto") throw Error(o(544));
        var l = t.name;
        t = ia(t.default, t.share), t !== "none" && (fu(e, l, t, null, false) || Jl(e.child, false));
      }
      e = e.sibling;
    }
  }
  function Fs(e, t) {
    if (e.tag === 30) {
      var l = e.stateNode, a = e.memoizedProps, n = ua(a, l), u = ia(a.default, l.paired ? a.share : a.enter);
      u !== "none" ? fu(e, n, u, null, false) ? (Lc(e), l.paired || t || bu(e, a.onEnter)) : Jl(e.child, false) : Lc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0) for (e = e.child; e !== null; ) Fs(e, t), e = e.sibling;
    else Lc(e);
  }
  function Is(e) {
    if (vl !== null && vl.size !== 0) {
      var t = vl;
      if ((e.subtreeFlags & 18874368) !== 0) for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var l = e.memoizedProps, a = l.name;
            if (a != null && a !== "auto") {
              var n = t.get(a);
              if (n !== void 0) {
                var u = ia(l.default, l.share);
                if (u !== "none" && (fu(e, a, u, null, false) ? (u = e.stateNode, n.paired = u, u.paired = n, bu(e, l.onShare)) : Jl(e.child, false)), t.delete(a), t.size === 0) break;
              }
            }
          }
          Is(e);
        }
        e = e.sibling;
      }
    }
  }
  function Ws(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, l = ua(t, e.stateNode), a = vl !== null ? vl.get(l) : void 0, n = ia(t.default, a !== void 0 ? t.share : t.exit);
      n !== "none" && (fu(e, l, n, null, false) ? a !== void 0 ? (n = e.stateNode, a.paired = n, n.paired = a, vl.delete(l), bu(e, t.onShare)) : bu(e, t.onExit) : Jl(e.child, false)), vl !== null && Is(e);
    } else if ((e.subtreeFlags & 33554432) !== 0) for (e = e.child; e !== null; ) Ws(e), e = e.sibling;
    else vl !== null && Is(e);
  }
  function Um(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, l = ua(t, e.stateNode);
        t = ia(t.default, t.update), e.flags &= -5, t !== "none" && fu(e, l, t, e.memoizedState = [], false);
      } else (e.subtreeFlags & 33554432) !== 0 && Um(e);
      e = e.sibling;
    }
  }
  function Ps(e) {
    if ((e.subtreeFlags & 18874368) !== 0) for (e = e.child; e !== null; ) {
      if (e.tag !== 22 || e.memoizedState === null) {
        if (e.tag === 30 && (e.flags & 18874368) !== 0) {
          var t = e.stateNode;
          t.paired !== null && (t.paired = null, Jl(e.child, false));
        }
        Ps(e);
      }
      e = e.sibling;
    }
  }
  function Vc(e) {
    if (e.tag === 30) e.stateNode.paired = null, Jl(e.child, false), Ps(e);
    else if ((e.subtreeFlags & 33554432) !== 0) for (e = e.child; e !== null; ) Vc(e), e = e.sibling;
    else Ps(e);
  }
  function Hm(e) {
    for (e = e.child; e !== null; ) e.tag === 30 ? Jl(e.child, false) : (e.subtreeFlags & 33554432) !== 0 && Hm(e), e = e.sibling;
  }
  function eo(e, t, l, a, n, u, i) {
    for (var s = false; t !== null; ) {
      if (t.tag === 5) {
        var h = t.stateNode;
        if (u !== null && sl < u.length) {
          var S = u[sl], z = Ro(h);
          (S.view || z.view) && (s = true);
          var R;
          if (R = (e.flags & 4) === 0) if (z.clip) R = true;
          else {
            R = S.rect;
            var b = z.rect;
            R = R.y !== b.y || R.x !== b.x || R.height !== b.height || R.width !== b.width;
          }
          R && (e.flags |= 4), z.abs ? z = !S.abs : (S = S.rect, z = z.rect, z = S.height !== z.height || S.width !== z.width), z && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Rh(h, sl === 0 ? l : l + "_" + sl, n), s && (e.flags & 4) !== 0 || (Kl === null && (Kl = []), Kl.push(h, sl === 0 ? a : a + "_" + sl, t.memoizedProps)), sl++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && i ? e.flags |= t.flags & 32 : eo(e, t.child, l, a, n, u, i) && (s = true));
      t = t.sibling;
    }
    return s;
  }
  function qm(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var l = e.memoizedProps, a = e.stateNode, n = ua(l, a), u = ia(l.default, l.update), i;
        i = e.memoizedState, e.memoizedState = null, a = e;
        var s = e.child;
        sl = 0, n = eo(a, s, n, n, u, i, false), (e.flags & 4) !== 0 && n && bu(e, l.onUpdate);
      } else (e.subtreeFlags & 33554432) !== 0 && qm(e);
      e = e.sibling;
    }
  }
  var Yt = false, tt = false, $l = false, to = false, Bm = typeof WeakSet == "function" ? WeakSet : Set, Lt = null, Fl = false, vi = false, Gc = false, lo = false;
  function zv(e, t, l) {
    if (e = e.containerInfo, _o = Mu, e = Gf(e), Gr(e)) {
      if ("selectionStart" in e) var a = { start: e.selectionStart, end: e.selectionEnd };
      else e: {
        a = (a = e.ownerDocument) && a.defaultView || window;
        var n = a.getSelection && a.getSelection();
        if (n && n.rangeCount !== 0) {
          a = n.anchorNode;
          var u = n.anchorOffset, i = n.focusNode;
          n = n.focusOffset;
          try {
            a.nodeType, i.nodeType;
          } catch {
            a = null;
            break e;
          }
          var s = 0, h = -1, S = -1, z = 0, R = 0, b = e, E = null;
          t: for (; ; ) {
            for (var I; b !== a || u !== 0 && b.nodeType !== 3 || (h = s + u), b !== i || n !== 0 && b.nodeType !== 3 || (S = s + n), b.nodeType === 3 && (s += b.nodeValue.length), (I = b.firstChild) !== null; ) E = b, b = I;
            for (; ; ) {
              if (b === e) break t;
              if (E === a && ++z === u && (h = s), E === i && ++R === n && (S = s), (I = b.nextSibling) !== null) break;
              b = E, E = b.parentNode;
            }
            b = I;
          }
          a = h === -1 || S === -1 ? null : { start: h, end: S };
        } else a = null;
      }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Mo = { focusedElem: e, selectionRange: a }, Mu = false, l = (l & 335544064) === l, Lt = t, t = l ? 9270 : 1024; Lt !== null; ) {
      if (e = Lt, l && (a = e.deletions, a !== null)) for (u = 0; u < a.length; u++) l && Ws(a[u]);
      if (e.alternate === null && (e.flags & 2) !== 0) l && Om(e), Xc(l);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && l && Ws(a), Xc(l);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            l && Om(e), Xc(l);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, Lt = a) : (l && Um(e), Xc(l));
      }
    }
    vl = null;
  }
  function Xc(e) {
    for (; Lt !== null; ) {
      var t = Lt, l = e, a = t.alternate, n = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((n & 1024) !== 0 && a !== null) {
            l = void 0, n = a.memoizedProps, a = a.memoizedState;
            var u = t.stateNode;
            try {
              var i = An(t.type, n);
              l = u.getSnapshotBeforeUpdate(i, a), u.__reactInternalSnapshotBeforeUpdate = l;
            } catch (s) {
              nt(t, t.return, s);
            }
          }
          break;
        case 3:
          if ((n & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, l = a.nodeType, l === 9) Ho(a);
            else if (l === 1) switch (a.nodeName) {
              case "HEAD":
              case "HTML":
              case "BODY":
                Ho(a);
                break;
              default:
                a.textContent = "";
            }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          l && a !== null && (l = ua(a.memoizedProps, a.stateNode), n = t.memoizedProps, n = ia(n.default, n.update), n !== "none" && fu(a, l, n, a.memoizedState = [], true));
          break;
        default:
          if ((n & 1024) !== 0) throw Error(o(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, Lt = a;
        break;
      }
      Lt = t.return;
    }
  }
  function Ym(e, t, l) {
    var a = l.flags;
    switch (l.tag) {
      case 0:
      case 11:
      case 15:
        Il(e, l), a & 4 && hi(5, l);
        break;
      case 1:
        if (Il(e, l), a & 4) if (e = l.stateNode, t === null) try {
          e.componentDidMount();
        } catch (i) {
          nt(l, l.return, i);
        }
        else {
          var n = An(l.type, t.memoizedProps);
          t = t.memoizedState;
          try {
            e.componentDidUpdate(n, t, e.__reactInternalSnapshotBeforeUpdate);
          } catch (i) {
            nt(l, l.return, i);
          }
        }
        a & 64 && Cm(l), a & 512 && Zl(l, l.return);
        break;
      case 3:
        if (Il(e, l), a & 64 && (e = l.updateQueue, e !== null)) {
          if (t = null, l.child !== null) switch (l.child.tag) {
            case 27:
            case 5:
              t = l.child.stateNode;
              break;
            case 1:
              t = l.child.stateNode;
          }
          try {
            vd(e, t);
          } catch (i) {
            nt(l, l.return, i);
          }
        }
        break;
      case 27:
        t === null && a & 4 && wm(l);
      case 26:
      case 5:
        Il(e, l), t === null && a & 4 && Zs(l), a & 512 && Zl(l, l.return);
        break;
      case 12:
        Il(e, l);
        break;
      case 31:
        Il(e, l), a & 4 && Xm(e, l);
        break;
      case 13:
        Il(e, l), a & 4 && km(e, l), a & 64 && (e = l.memoizedState, e !== null && (e = e.dehydrated, e !== null && (l = qv.bind(null, l), py(e, l))));
        break;
      case 22:
        if (a = l.memoizedState !== null || Yt, !a) {
          var u = t !== null && t.memoizedState !== null || tt;
          t = Yt, n = tt, Yt = a, (tt = u) && !n ? (a = 2, (l.subtreeFlags & 8772) !== 0 && (a |= 1), Bl(e, l, a)) : Il(e, l), Yt = t, tt = n;
        }
        break;
      case 30:
        Il(e, l), a & 512 && Zl(l, l.return);
        break;
      case 7:
        a & 512 && Zl(l, l.return);
      default:
        Il(e, l);
    }
  }
  function ao(e, t) {
    for (e = e.child; e !== null; ) Lm(e, t), e = e.sibling;
  }
  function Lm(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var l = e.stateNode;
          if (t) {
            var a = l.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var n = e.stateNode, u = e.memoizedProps.style, i = u != null && u.hasOwnProperty("display") ? u.display : null;
            n.style.display = i == null || typeof i == "boolean" ? "" : ("" + i).trim();
          }
        } catch (h) {
          nt(e, e.return, h);
        }
        no(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, U = true;
        } catch (h) {
          nt(e, e.return, h);
        }
        break;
      case 18:
        try {
          var s = e.stateNode;
          t ? Oh(s, true) : Oh(e.stateNode, false);
        } catch (h) {
          nt(e, e.return, h);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && ao(e, t);
        break;
      default:
        ao(e, t);
    }
  }
  function no(e, t) {
    if (e.subtreeFlags & 67108864) for (e = e.child; e !== null; ) {
      e: {
        var l = e, a = t;
        switch (l.tag) {
          case 4:
            Lm(l, a);
            break e;
          case 22:
            l.memoizedState === null && no(l, a);
            break e;
          default:
            no(l, a);
        }
      }
      e = e.sibling;
    }
  }
  function Vm(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Vm(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && dn(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var yt = null, ol = false;
  function Hl(e, t, l) {
    for (l = l.child; l !== null; ) Gm(e, t, l), l = l.sibling;
  }
  function Gm(e, t, l) {
    if (kt && typeof kt.onCommitFiberUnmount == "function") try {
      kt.onCommitFiberUnmount(xa, l);
    } catch {
    }
    switch (l.tag) {
      case 26:
        tt || Jt(l, t), Hl(e, t, l), l.memoizedState ? l.memoizedState.count-- : l.stateNode && !tt && (l = l.stateNode, l.parentNode.removeChild(l));
        break;
      case 27:
        tt || Jt(l, t), gi(l);
        var a = yt, n = ol;
        Ja(l.type) && (yt = l.stateNode, ol = false), Hl(e, t, l), Zh(l.stateNode, l.type, l.memoizedProps), yt = a, ol = n;
        break;
      case 5:
        tt || Jt(l, t), gi(l);
      case 6:
        if (l.tag === 6 && gi(l), a = yt, n = ol, yt = null, Hl(e, t, l), yt = a, ol = n, yt !== null) if (ol) try {
          (yt.nodeType === 9 ? yt.body : yt.nodeName === "HTML" ? yt.ownerDocument.body : yt).removeChild(l.stateNode), U = true;
        } catch (u) {
          nt(l, t, u);
        }
        else try {
          yt.removeChild(l.stateNode), U = true;
        } catch (u) {
          nt(l, t, u);
        }
        break;
      case 18:
        yt !== null && (ol ? (e = yt, wh(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, l.stateNode), Au(e)) : wh(yt, l.stateNode));
        break;
      case 4:
        a = yt, n = ol, yt = l.stateNode.containerInfo, ol = true, Hl(e, t, l), yt = a, ol = n;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Va(2, l, t), tt || Va(4, l, t), Hl(e, t, l);
        break;
      case 1:
        tt || (Jt(l, t), a = l.stateNode, typeof a.componentWillUnmount == "function" && _m(l, t, a)), Hl(e, t, l);
        break;
      case 21:
        Hl(e, t, l);
        break;
      case 22:
        tt = (a = tt) || l.memoizedState !== null, Hl(e, t, l), tt = a;
        break;
      case 30:
        Jt(l, t), Hl(e, t, l);
        break;
      case 7:
        tt || Jt(l, t), Hl(e, t, l);
        break;
      default:
        Hl(e, t, l);
    }
  }
  function Xm(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Au(e);
      } catch (l) {
        nt(t, t.return, l);
      }
    }
  }
  function km(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
      Au(e);
    } catch (l) {
      nt(t, t.return, l);
    }
  }
  function jv(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Bm()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Bm()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function kc(e, t) {
    var l = jv(e);
    t.forEach(function(a) {
      if (!l.has(a)) {
        l.add(a);
        var n = Bv.bind(null, e, a);
        a.then(n, n);
      }
    });
  }
  function nl(e, t, l) {
    var a = t.deletions;
    if (a !== null) for (var n = 0; n < a.length; n++) {
      var u = a[n], i = e, s = t, h = s;
      e: for (; h !== null; ) {
        switch (h.tag) {
          case 27:
            if (Ja(h.type)) {
              yt = h.stateNode, ol = false;
              break e;
            }
            break;
          case 5:
            yt = h.stateNode, ol = false;
            break e;
          case 3:
          case 4:
            yt = h.stateNode.containerInfo, ol = true;
            break e;
        }
        h = h.return;
      }
      if (yt === null) throw Error(o(160));
      Gm(i, s, u), yt = null, ol = false, i = u.alternate, i !== null && (i.return = null), u.return = null;
    }
    if (t.subtreeFlags & 13886) for (t = t.child; t !== null; ) Qm(t, e, l), t = t.sibling;
  }
  var ql = null;
  function Qm(e, t, l) {
    var a = e.alternate, n = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (n & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null)) for (var u = 0; u < a.length; u++) {
          var i = a[u];
          i.ref.impl = i.nextImpl;
        }
        nl(t, e, l), ul(e), n & 4 && (Va(3, e, e.return), hi(3, e), Va(5, e, e.return));
        break;
      case 1:
        nl(t, e, l), ul(e), n & 512 && (tt || a === null || Jt(a, a.return)), n & 64 && Yt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (l = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = l === null ? t : l.concat(t))));
        break;
      case 26:
        if (u = ql, nl(t, e, l), ul(e), n & 512 && (tt || a === null || Jt(a, a.return)), n & 4) if (n = a !== null ? a.memoizedState : null, l = e.memoizedState, a === null) if (l === null) if (e.stateNode === null) if (Yt) e.stateNode = _h(e.type, e.memoizedProps, t.containerInfo, e);
        else {
          e: {
            t = e.type, l = e.memoizedProps, n = u.ownerDocument || u;
            t: switch (t) {
              case "title":
                a = n.getElementsByTagName("title")[0], (!a || a[fn] || a[Ct] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = n.createElement(t), n.head.insertBefore(a, n.querySelector("head > title"))), $t(a, t, l), a[Ct] = e, ct(a), t = a;
                break e;
              case "link":
                if (u = Wh("link", "href", n).get(t + (l.href || ""))) {
                  for (i = 0; i < u.length; i++) if (a = u[i], a.getAttribute("href") === (l.href == null || l.href === "" ? null : l.href) && a.getAttribute("rel") === (l.rel == null ? null : l.rel) && a.getAttribute("title") === (l.title == null ? null : l.title) && a.getAttribute("crossorigin") === (l.crossOrigin == null ? null : l.crossOrigin)) {
                    u.splice(i, 1);
                    break t;
                  }
                }
                a = n.createElement(t), $t(a, t, l), n.head.appendChild(a);
                break;
              case "meta":
                if (u = Wh("meta", "content", n).get(t + (l.content || ""))) {
                  for (i = 0; i < u.length; i++) if (a = u[i], a.getAttribute("content") === (l.content == null ? null : "" + l.content) && a.getAttribute("name") === (l.name == null ? null : l.name) && a.getAttribute("property") === (l.property == null ? null : l.property) && a.getAttribute("http-equiv") === (l.httpEquiv == null ? null : l.httpEquiv) && a.getAttribute("charset") === (l.charSet == null ? null : l.charSet)) {
                    u.splice(i, 1);
                    break t;
                  }
                }
                a = n.createElement(t), $t(a, t, l), n.head.appendChild(a);
                break;
              default:
                throw Error(o(468, t));
            }
            a[Ct] = e, ct(a), t = a;
          }
          e.stateNode = t;
        }
        else Yt || Xo(u, e.type, e.stateNode);
        else e.stateNode = Ih(u, l, e.memoizedProps);
        else n !== l ? (n === null ? (t = a.stateNode, t === null || tt || t.parentNode.removeChild(t)) : n.count--, l === null ? Yt || Xo(u, e.type, e.stateNode) : Ih(u, l, e.memoizedProps)) : l === null && e.stateNode !== null && Ks(e, e.memoizedProps, a.memoizedProps);
        break;
      case 27:
        nl(t, e, l), ul(e), n & 512 && (tt || a === null || Jt(a, a.return)), a !== null && n & 4 && Ks(e, e.memoizedProps, a.memoizedProps);
        break;
      case 5:
        if (u = $l, $l = false, nl(t, e, l), $l = u, ul(e), n & 512 && (tt || a === null || Jt(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            aa(t, ""), U = true;
          } catch (z) {
            nt(e, e.return, z);
          }
        }
        n & 4 && e.stateNode != null && (t = e.memoizedProps, Ks(e, t, a !== null ? a.memoizedProps : t)), n & 1024 && (to = true);
        break;
      case 6:
        if (nl(t, e, l), ul(e), n & 4) {
          if (e.stateNode === null) throw Error(o(162));
          t = e.memoizedProps, l = e.stateNode;
          try {
            l.nodeValue = t, U = true;
          } catch (z) {
            nt(e, e.return, z);
          }
        }
        break;
      case 3:
        if (U = false, ur = null, u = ql, ql = zi(t.containerInfo), nl(t, e, l), ql = u, ul(e), n & 4 && a !== null && a.memoizedState.isDehydrated) try {
          Au(t.containerInfo);
        } catch (z) {
          nt(e, e.return, z);
        }
        to && (to = false, Zm(e)), U = false;
        break;
      case 4:
        n = $l, $l = Yt, a = Te(), u = ql, ql = zi(e.stateNode.containerInfo), nl(t, e, l), ul(e), ql = u, U && vi && (Gc = true), U = a, $l = n;
        break;
      case 12:
        nl(t, e, l), ul(e);
        break;
      case 31:
        nl(t, e, l), ul(e), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, kc(e, t)));
        break;
      case 13:
        nl(t, e, l), ul(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (Kc = Xt()), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, kc(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, i = a !== null && a.memoizedState !== null;
        var s = Yt, h = tt, S = $l;
        Yt = s || u, $l = S || u, tt = h || i, nl(t, e, l), tt = h, $l = S, Yt = s, ul(e), n & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || a === null || i || Yt || tt || (t = i || tt, l = Yt, a = tt, Yt = u || Yt, tt = t, Ga(e, 2), Yt = l, tt = a), !u && $l || ao(e, u)), n & 4 && (t = e.updateQueue, t !== null && (l = t.retryQueue, l !== null && (t.retryQueue = null, kc(e, l))));
        break;
      case 19:
        nl(t, e, l), ul(e), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, kc(e, t)));
        break;
      case 30:
        n & 512 && (tt || a === null || Jt(a, a.return)), n = Te(), u = vi, i = (l & 335544064) === l, s = e.memoizedProps, vi = i && ia(s.default, s.update) !== "none", nl(t, e, l), ul(e), i && a !== null && U && (e.flags |= 4), vi = u, U = n;
        break;
      case 21:
        break;
      case 7:
        n & 512 && (tt || a === null || Jt(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        nl(t, e, l), ul(e);
    }
  }
  function ul(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var l, a = e.return; a !== null; ) {
          if (Am(a)) {
            l = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var n = e.return; n !== null; ) {
          if (Qs(n)) {
            var u = n.stateNode;
            a === null ? a = [u] : a.push(u);
          }
          if (ks(n)) break;
          n = n.return;
        }
        var i = a;
        if (l == null) throw Error(o(160));
        switch (l.tag) {
          case 27:
            var s = l.stateNode, h = Js(e);
            Bc(e, h, s, i);
            break;
          case 5:
            var S = l.stateNode;
            l.flags & 32 && (aa(S, ""), l.flags &= -33);
            var z = Js(e);
            Bc(e, z, S, i);
            break;
          case 3:
          case 4:
            var R = l.stateNode.containerInfo, b = Js(e);
            $s(e, b, R, i);
            break;
          default:
            throw Error(o(161));
        }
      } catch (E) {
        nt(e, e.return, E);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Zm(e) {
    if (e.subtreeFlags & 1024) for (e = e.child; e !== null; ) {
      var t = e;
      Zm(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Mu = true, t.reset(), Mu = false), e = e.sibling;
    }
  }
  function du(e, t) {
    if (t.subtreeFlags & 9270) for (t = t.child; t !== null; ) Km(t, e), t = t.sibling;
    else qm(t);
  }
  function Km(e, t) {
    var l = e.alternate;
    if (l === null) Fs(e, false);
    else switch (e.tag) {
      case 3:
        if (lo = Fl = false, Rm(), du(t, e), !Fl && !Gc) {
          if (e = Kl, e !== null) for (var a = 0; a < e.length; a += 3) {
            l = e[a];
            var n = e[a + 1];
            Dh(l, e[a + 2]), l = l.ownerDocument.documentElement, l !== null && l.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(" + n + ")" });
          }
          e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({ opacity: [0, 0], pointerEvents: ["none", "none"] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition-group(root)" }), e.animate({ width: [0, 0], height: [0, 0] }, { duration: 0, fill: "forwards", pseudoElement: "::view-transition" })), lo = true;
        }
        Kl = null;
        break;
      case 5:
        du(t, e);
        break;
      case 4:
        a = Fl, Fl = false, du(t, e), Fl && (Gc = true), Fl = a;
        break;
      case 22:
        e.memoizedState === null && (l.memoizedState !== null ? Fs(e, false) : du(t, e));
        break;
      case 30:
        a = Fl, n = Rm(), Fl = false, du(t, e), Fl && (e.flags |= 4);
        var u = e.memoizedProps, i = e.stateNode;
        t = ua(u, i), i = ua(l.memoizedProps, i);
        var s = ia(u.default, u.update);
        s === "none" ? t = false : (u = l.memoizedState, l.memoizedState = null, l = e.child, sl = 0, t = eo(e, l, t, i, s, u, true), sl !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (bu(e, e.memoizedProps.onUpdate), Kl = n) : n !== null && (n.push.apply(n, Kl), Kl = n), Fl = (e.flags & 32) !== 0 ? true : a;
        break;
      default:
        du(t, e);
    }
  }
  function Il(e, t) {
    if (t.subtreeFlags & 8772) for (t = t.child; t !== null; ) Ym(e, t.alternate, t), t = t.sibling;
  }
  function Ga(e, t) {
    for (e = e.child; e !== null; ) {
      var l = e, a = t;
      switch (l.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Va(4, l, l.return), Ga(l, a);
          break;
        case 1:
          Jt(l, l.return);
          var n = l.stateNode;
          typeof n.componentWillUnmount == "function" && _m(l, l.return, n), Ga(l, a);
          break;
        case 27:
          (a & 2) !== 0 && Zh(l.stateNode, l.type, l.memoizedProps);
        case 5:
          Jt(l, l.return), l.tag !== 5 && l.tag !== 27 || gi(l), Ga(l, a);
          break;
        case 6:
          gi(l);
          break;
        case 26:
          Jt(l, l.return), n = l.stateNode, l.memoizedState !== null || n === null || tt || n.parentNode.removeChild(n), Ga(l, a);
          break;
        case 22:
          l.memoizedState === null && Ga(l, a);
          break;
        case 30:
          Jt(l, l.return), Ga(l, a);
          break;
        case 7:
          Jt(l, l.return);
        default:
          Ga(l, a);
      }
      e = e.sibling;
    }
  }
  function Bl(e, t, l) {
    for (l = (t.subtreeFlags & 8772) !== 0 ? l : l & -2, t = t.child; t !== null; ) {
      var a = t.alternate, n = e, u = t, i = u.flags, s = (l & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Bl(n, u, l), hi(4, u);
          break;
        case 1:
          if (Bl(n, u, l), a = u, n = a.stateNode, typeof n.componentDidMount == "function") try {
            n.componentDidMount();
          } catch (z) {
            nt(a, a.return, z);
          }
          if (a = u, n = a.updateQueue, n !== null) {
            var h = a.stateNode;
            try {
              var S = n.shared.hiddenCallbacks;
              if (S !== null) for (n.shared.hiddenCallbacks = null, n = 0; n < S.length; n++) gd(S[n], h);
            } catch (z) {
              nt(a, a.return, z);
            }
          }
          s && i & 64 && Cm(u), Zl(u, u.return);
          break;
        case 27:
          (l & 2) !== 0 && wm(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || Mm(u), Bl(n, u, l), s && a === null && i & 4 && Zs(u), Zl(u, u.return);
          break;
        case 6:
          Mm(u);
          break;
        case 26:
          h = u.stateNode, u.memoizedState !== null || h === null || Yt || Xo(zi(h.ownerDocument), u.type, h), Bl(n, u, l), s && a === null && i & 4 && Zs(u), Zl(u, u.return);
          break;
        case 12:
          Bl(n, u, l);
          break;
        case 31:
          Bl(n, u, l), s && i & 4 && Xm(n, u);
          break;
        case 13:
          Bl(n, u, l), s && i & 4 && km(n, u);
          break;
        case 22:
          u.memoizedState === null && Bl(n, u, l), Zl(u, u.return);
          break;
        case 30:
          Bl(n, u, l), Zl(u, u.return);
          break;
        case 7:
          Zl(u, u.return);
        default:
          Bl(n, u, l);
      }
      t = t.sibling;
    }
  }
  function uo(e, t) {
    var l = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (l = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== l && (e != null && e.refCount++, l != null && ti(l));
  }
  function io(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && ti(e));
  }
  function Ml(e, t, l, a) {
    var n = (l & 335544064) === l;
    if (t.subtreeFlags & (n ? 10262 : 10256)) for (t = t.child; t !== null; ) Jm(e, t, l, a), t = t.sibling;
    else n && Hm(t);
  }
  function Jm(e, t, l, a) {
    var n = (l & 335544064) === l;
    n && t.alternate === null && t.return !== null && t.return.alternate !== null && Vc(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Ml(e, t, l, a), u & 2048 && hi(9, t);
        break;
      case 1:
        Ml(e, t, l, a);
        break;
      case 3:
        Ml(e, t, l, a), n && lo && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && ti(u)));
        break;
      case 12:
        if (u & 2048) {
          Ml(e, t, l, a), u = t.stateNode;
          try {
            var i = t.memoizedProps, s = i.id, h = i.onPostCommit;
            typeof h == "function" && h(s, t.alternate === null ? "mount" : "update", u.passiveEffectDuration, -0);
          } catch (S) {
            nt(t, t.return, S);
          }
        } else Ml(e, t, l, a);
        break;
      case 31:
        Ml(e, t, l, a);
        break;
      case 13:
        Ml(e, t, l, a);
        break;
      case 23:
        break;
      case 22:
        i = t.stateNode, s = t.alternate, t.memoizedState !== null ? (n && s !== null && s.memoizedState === null && Vc(s), i._visibility & 2 ? Ml(e, t, l, a) : yi(e, t)) : (n && s !== null && s.memoizedState !== null && Vc(t), i._visibility & 2 ? Ml(e, t, l, a) : (i._visibility |= 2, mu(e, t, l, a, (t.subtreeFlags & 10256) !== 0 || false))), u & 2048 && uo(s, t);
        break;
      case 24:
        Ml(e, t, l, a), u & 2048 && io(t.alternate, t);
        break;
      case 30:
        n && (u = t.alternate, u !== null && (Jl(u.child, true), Jl(t.child, true))), Ml(e, t, l, a);
        break;
      default:
        Ml(e, t, l, a);
    }
  }
  function mu(e, t, l, a, n) {
    for (n = n && ((t.subtreeFlags & 10256) !== 0 || false), t = t.child; t !== null; ) {
      var u = e, i = t, s = l, h = a, S = i.flags;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          mu(u, i, s, h, n), hi(8, i);
          break;
        case 23:
          break;
        case 22:
          var z = i.stateNode;
          i.memoizedState !== null ? z._visibility & 2 ? mu(u, i, s, h, n) : yi(u, i) : (z._visibility |= 2, mu(u, i, s, h, n)), n && S & 2048 && uo(i.alternate, i);
          break;
        case 24:
          mu(u, i, s, h, n), n && S & 2048 && io(i.alternate, i);
          break;
        default:
          mu(u, i, s, h, n);
      }
      t = t.sibling;
    }
  }
  function yi(e, t) {
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) {
      var l = e, a = t, n = a.flags;
      switch (a.tag) {
        case 22:
          yi(l, a), n & 2048 && uo(a.alternate, a);
          break;
        case 24:
          yi(l, a), n & 2048 && io(a.alternate, a);
          break;
        default:
          yi(l, a);
      }
      t = t.sibling;
    }
  }
  var wn = 8192;
  function On(e, t, l) {
    if (e.subtreeFlags & wn) for (e = e.child; e !== null; ) $m(e, t, l), e = e.sibling;
  }
  function $m(e, t, l) {
    switch (e.tag) {
      case 26:
        On(e, t, l), e.flags & wn && (e.memoizedState !== null ? Oy(l, ql, e.memoizedState, e.memoizedProps) : (e = e.stateNode, (t & 335544128) === t && lg(l, e)));
        break;
      case 5:
        On(e, t, l), e.flags & wn && (e = e.stateNode, (t & 335544128) === t && lg(l, e));
        break;
      case 3:
      case 4:
        var a = ql;
        ql = zi(e.stateNode.containerInfo), On(e, t, l), ql = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = wn, wn = 16777216, On(e, t, l), wn = a) : On(e, t, l));
        break;
      case 30:
        if ((e.flags & wn) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var n = e.stateNode;
          n.paired = null, vl === null && (vl = /* @__PURE__ */ new Map()), vl.set(a, n);
        }
        On(e, t, l);
        break;
      default:
        On(e, t, l);
    }
  }
  function Fm(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function pi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null) for (var l = 0; l < t.length; l++) {
        var a = t[l];
        Lt = a, Wm(a, e);
      }
      Fm(e);
    }
    if (e.subtreeFlags & 10256) for (e = e.child; e !== null; ) Im(e), e = e.sibling;
  }
  function Im(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        pi(e), e.flags & 2048 && Va(9, e, e.return);
        break;
      case 3:
        pi(e);
        break;
      case 12:
        pi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Qc(e)) : pi(e);
        break;
      default:
        pi(e);
    }
  }
  function Qc(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null) for (var l = 0; l < t.length; l++) {
        var a = t[l];
        Lt = a, Wm(a, e);
      }
      Fm(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Va(8, t, t.return), Qc(t);
          break;
        case 22:
          l = t.stateNode, l._visibility & 2 && (l._visibility &= -3, Qc(t));
          break;
        default:
          Qc(t);
      }
      e = e.sibling;
    }
  }
  function Wm(e, t) {
    for (; Lt !== null; ) {
      var l = Lt;
      switch (l.tag) {
        case 0:
        case 11:
        case 15:
          Va(8, l, t);
          break;
        case 23:
        case 22:
          if (l.memoizedState !== null && l.memoizedState.cachePool !== null) {
            var a = l.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          ti(l.memoizedState.cache);
      }
      if (a = l.child, a !== null) a.return = l, Lt = a;
      else e: for (l = e; Lt !== null; ) {
        a = Lt;
        var n = a.sibling, u = a.return;
        if (Vm(a), a === l) {
          Lt = null;
          break e;
        }
        if (n !== null) {
          n.return = u, Lt = n;
          break e;
        }
        Lt = u;
      }
    }
  }
  var Cv = { getCacheForType: function(e) {
    var t = Qt(Mt), l = t.data.get(e);
    return l === void 0 && (l = e(), t.data.set(e, l)), l;
  }, cacheSignal: function() {
    return Qt(Mt).controller.signal;
  } }, _v = typeof WeakMap == "function" ? WeakMap : Map, We = 0, dt = null, Xe = null, Qe = 0, at = 0, yl = null, Xa = false, hu = false, co = false, ga = 0, Et = 0, ka = 0, Rn = 0, Zc = 0, pl = 0, gu = 0, bi = null, fl = null, ro = false, Kc = 0, Pm = 0, Jc = 1 / 0, $c = null, Qa = null, xt = 0, Yl = null, Dn = null, Wl = 0, so = 0, oo = null, eh = null, vu = null, yu = null, pu = null, xi = 0, Fc = null;
  function bl() {
    return (We & 2) !== 0 && Qe !== 0 ? Qe & -Qe : le.T !== null ? So() : ki();
  }
  function th() {
    if (pl === 0) if ((Qe & 536870912) === 0 || Le) {
      var e = Ht;
      Ht <<= 1, (Ht & 3932160) === 0 && (Ht = 262144), pl = e;
    } else pl = 536870912;
    return e = Zt.current, e !== null && (e.flags |= 32), pl;
  }
  function bu(e, t) {
    if (t != null) {
      var l = e.stateNode, a = l.ref;
      a === null && (a = l.ref = Uh(ua(e.memoizedProps, l))), yu === null && (yu = []), yu.push(t.bind(null, a));
    }
  }
  function dl(e, t, l) {
    (e === dt && (at === 2 || at === 9) || e.cancelPendingCommit !== null) && (xu(e, 0), Za(e, Qe, pl, false)), on(e, l), ((We & 2) === 0 || e !== dt) && (e === dt && ((We & 2) === 0 && (Rn |= l), Et === 4 && Za(e, Qe, pl, false)), Pl(e));
  }
  function lh(e, t, l) {
    if ((We & 6) !== 0) throw Error(o(327));
    var a = !l && (t & 127) === 0 && (t & e.expiredLanes) === 0 || sn(e, t), n = a ? wv(e, t) : mo(e, t, true), u = a;
    do {
      if (n === 0) {
        hu && !a && Za(e, t, 0, false);
        break;
      } else {
        if (l = e.current.alternate, u && !Mv(l)) {
          n = mo(e, t, false), u = false;
          continue;
        }
        if (n === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u) var i = 0;
          else i = e.pendingLanes & -536870913, i = i !== 0 ? i : i & 536870912 ? 536870912 : 0;
          if (i !== 0) {
            t = i;
            e: {
              var s = e;
              n = bi;
              var h = s.current.memoizedState.isDehydrated;
              if (h && (xu(s, i).flags |= 256), i = mo(s, i, false), i !== 2 && i !== 6) {
                if (co && !h) {
                  s.errorRecoveryDisabledLanes |= u, Rn |= u, n = 4;
                  break e;
                }
                u = fl, fl = n, u !== null && (fl === null ? fl = u : fl.push.apply(fl, u));
              }
              n = i;
            }
            if (u = false, n !== 2) continue;
          }
        }
        if (n === 1) {
          xu(e, 0), Za(e, t, 0, true);
          break;
        }
        e: {
          switch (a = e, u = n, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t) break;
            case 6:
              Za(a, t, pl, !Xa);
              break e;
            case 2:
              fl = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (n = Kc + 300 - Xt(), 10 < n)) {
            if (Za(a, t, pl, !Xa), Vn(a, 0, true) !== 0) break e;
            Wl = t, a.timeoutHandle = Oo(ah.bind(null, a, l, fl, $c, ro, t, pl, Rn, gu, Xa, u, "Throttled", -0, 0), n);
            break e;
          }
          ah(a, l, fl, $c, ro, t, pl, Rn, gu, Xa, u, null, -0, 0);
        }
      }
      break;
    } while (true);
    Pl(e);
  }
  function ah(e, t, l, a, n, u, i, s, h, S, z, R, b, E) {
    e.timeoutHandle = -1;
    var I = t.subtreeFlags, re = (u & 335544064) === u;
    if (R = null, (re || I & 8192 || (I & 16785408) === 16785408) && (R = { stylesheets: null, count: 0, imgCount: 0, imgBytes: 0, suspenseyImages: [], waitingForImages: true, waitingForViewTransition: false, unsuspend: ye }, vl = null, $m(t, u, R), re && (I = R, re = e.containerInfo, re = (re.nodeType === 9 ? re : re.ownerDocument).__reactViewTransition, re != null && (I.count++, I.waitingForViewTransition = true, I = _i.bind(I), re.finished.then(I, I))), I = (u & 62914560) === u ? Kc - Xt() : (u & 4194048) === u ? Pm - Xt() : 0, I = Ry(R, I), I !== null)) {
      Wl = u, e.cancelPendingCommit = I(fh.bind(null, e, t, u, l, a, n, i, s, h, S, z, R, null, b, E)), Za(e, u, i, !S);
      return;
    }
    fh(e, t, u, l, a, n, i, s, h, S, z, R);
  }
  function Mv(e) {
    for (var t = e; ; ) {
      var l = t.tag;
      if ((l === 0 || l === 11 || l === 15) && t.flags & 16384 && (l = t.updateQueue, l !== null && (l = l.stores, l !== null))) for (var a = 0; a < l.length; a++) {
        var n = l[a], u = n.getSnapshot;
        n = n.value;
        try {
          if (!hl(u(), n)) return false;
        } catch {
          return false;
        }
      }
      if (l = t.child, t.subtreeFlags & 16384 && l !== null) l.return = t, t = l;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return true;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return true;
  }
  function Za(e, t, l, a) {
    t = Vi(e, t), t &= ~Zc, t &= ~Rn, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var n = t; 0 < n; ) {
      var u = 31 - It(n), i = 1 << u;
      a[u] = -1, n &= ~i;
    }
    l !== 0 && Gn(e, l, t);
  }
  function Ic() {
    return (We & 6) === 0 ? (Si(0), false) : true;
  }
  function fo() {
    if (Xe !== null) {
      if (at === 0) var e = Xe.return;
      else e = Xe, sa = Sn = null, bs(e), iu = null, ni = 0, e = Xe;
      for (; e !== null; ) jm(e.alternate, e), e = e.return;
      Xe = null;
    }
  }
  function xu(e, t) {
    var l = e.timeoutHandle;
    return l !== -1 && (e.timeoutHandle = -1, Pv(l)), l = e.cancelPendingCommit, l !== null && (e.cancelPendingCommit = null, l()), Wl = 0, fo(), dt = e, Xe = l = ca(e.current, null), Qe = t, at = 0, yl = null, Xa = false, hu = sn(e, t), co = false, gu = pl = Zc = Rn = ka = Et = 0, fl = bi = null, ro = false, ga = Vi(e, t), uc(), l;
  }
  function nh(e, t) {
    Ue = null, le.H = Ac, t === uu || t === vc ? (t = fd(), at = 3) : t === is ? (t = fd(), at = 4) : at = t === Ds ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, yl = t, Xe === null && (Et = 1, wc(e, zl(t, e.current)));
  }
  function uh() {
    var e = Zt.current;
    return e === null ? true : (Qe & 4194048) === Qe ? el === null : (Qe & 62914560) === Qe || (Qe & 536870912) !== 0 ? e === el : false;
  }
  function ih() {
    var e = le.H;
    return le.H = Ac, e === null ? Ac : e;
  }
  function ch() {
    var e = le.A;
    return le.A = Cv, e;
  }
  function Wc() {
    Et = 4, Xa || (Qe & 4194048) !== Qe && Zt.current !== null || (hu = true), (ka & 134217727) === 0 && (Rn & 134217727) === 0 || dt === null || Za(dt, Qe, pl, false);
  }
  function mo(e, t, l) {
    var a = We;
    We |= 2;
    var n = ih(), u = ch();
    (dt !== e || Qe !== t) && ($c = null, xu(e, t)), t = false;
    var i = Et;
    e: do
      try {
        if (at !== 0 && Xe !== null) {
          var s = Xe, h = yl;
          switch (at) {
            case 8:
              fo(), i = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Zt.current === null && (t = true);
              var S = at;
              if (at = 0, yl = null, Su(e, s, h, S), l && hu) {
                i = 0;
                break e;
              }
              break;
            default:
              S = at, at = 0, yl = null, Su(e, s, h, S);
          }
        }
        Av(), i = Et;
        break;
      } catch (z) {
        nh(e, z);
      }
    while (true);
    return t && e.shellSuspendCounter++, sa = Sn = null, We = a, le.H = n, le.A = u, Xe === null && (dt = null, Qe = 0, uc()), i;
  }
  function Av() {
    for (; Xe !== null; ) rh(Xe);
  }
  function wv(e, t) {
    var l = We;
    We |= 2;
    var a = ih(), n = ch();
    dt !== e || Qe !== t ? ($c = null, Jc = Xt() + 500, xu(e, t)) : hu = sn(e, t);
    e: do
      try {
        if (at !== 0 && Xe !== null) {
          t = Xe;
          var u = yl;
          t: switch (at) {
            case 1:
              at = 0, yl = null, Su(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (sd(u)) {
                at = 0, yl = null, sh(t);
                break;
              }
              t = function() {
                at !== 2 && at !== 9 || dt !== e || (at = 7), Pl(e);
              }, u.then(t, t);
              break e;
            case 3:
              at = 7;
              break e;
            case 4:
              at = 5;
              break e;
            case 7:
              sd(u) ? (at = 0, yl = null, sh(t)) : (at = 0, yl = null, Su(e, t, u, 7));
              break;
            case 5:
              var i = null;
              switch (Xe.tag) {
                case 26:
                  i = Xe.memoizedState;
                case 5:
                case 27:
                  var s = Xe;
                  if (i ? eg(i) : s.stateNode.complete) {
                    at = 0, yl = null;
                    var h = s.sibling;
                    if (h !== null) Xe = h;
                    else {
                      var S = s.return;
                      S !== null ? (Xe = S, Pc(S)) : Xe = null;
                    }
                    break t;
                  }
              }
              at = 0, yl = null, Su(e, t, u, 5);
              break;
            case 6:
              at = 0, yl = null, Su(e, t, u, 6);
              break;
            case 8:
              fo(), Et = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        Ov();
        break;
      } catch (z) {
        nh(e, z);
      }
    while (true);
    return sa = Sn = null, le.H = a, le.A = n, We = l, Xe !== null ? 0 : (dt = null, Qe = 0, uc(), Et);
  }
  function Ov() {
    for (; Xe !== null && !Hu(); ) rh(Xe);
  }
  function rh(e) {
    var t = Em(e.alternate, e, ga);
    e.memoizedProps = e.pendingProps, t === null ? Pc(e) : Xe = t;
  }
  function sh(e) {
    var t = e, l = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = ym(l, t, t.pendingProps, t.type, void 0, Qe);
        break;
      case 11:
        t = ym(l, t, t.pendingProps, t.type.render, t.ref, Qe);
        break;
      case 5:
        bs(t);
        var a = t;
        a === Bt && (Le ? (fc(a), a.tag === 5 && a.stateNode != null && (ht = a.stateNode)) : (fc(a), Le = true));
      default:
        jm(l, t), t = Xe = Wf(t, ga), t = Em(l, t, ga);
    }
    e.memoizedProps = e.pendingProps, t === null ? Pc(e) : Xe = t;
  }
  function Su(e, t, l, a) {
    sa = Sn = null, bs(t), iu = null, ni = 0;
    var n = t.return;
    try {
      if (bv(e, n, t, l, Qe)) {
        Et = 1, wc(e, zl(l, e.current)), Xe = null;
        return;
      }
    } catch (u) {
      if (n !== null) throw Xe = n, u;
      Et = 1, wc(e, zl(l, e.current)), Xe = null;
      return;
    }
    t.flags & 32768 ? (Le || a === 1 ? e = true : hu || (Qe & 536870912) !== 0 ? e = false : (Xa = e = true, (a === 2 || a === 9 || a === 3 || a === 6) && (a = Zt.current, a !== null && a.tag === 13 && (a.flags |= 16384))), oh(t, e)) : Pc(t);
  }
  function Pc(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        oh(t, Xa);
        return;
      }
      e = t.return;
      var l = Nv(t.alternate, t, ga);
      if (l !== null) {
        Xe = l;
        return;
      }
      if (t = t.sibling, t !== null) {
        Xe = t;
        return;
      }
      Xe = t = e;
    } while (t !== null);
    Et === 0 && (Et = 5);
  }
  function oh(e, t) {
    do {
      var l = Ev(e.alternate, e);
      if (l !== null) {
        l.flags &= 32767, Xe = l;
        return;
      }
      if (l = e.return, l !== null && (l.flags |= 32768, l.subtreeFlags = 0, l.deletions = null), !t && (e = e.sibling, e !== null)) {
        Xe = e;
        return;
      }
      Xe = e = l;
    } while (e !== null);
    Et = 6, Xe = null;
  }
  function fh(e, t, l, a, n, u, i, s, h, S, z, R) {
    e.cancelPendingCommit = null;
    do
      er();
    while (xt !== 0);
    if ((We & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === dt && (Xe = dt = null, Qe = 0), Dn = t, Yl = e, Wl = l, oo = n, eh = a, Rv(e, t, l, i, s, h, R);
    }
  }
  function Rv(e, t, l, a, n, u, i) {
    var s = t.lanes | t.childLanes;
    if (so = s, s |= Kr, Mr(e, l, s, a, n, u), yu = null, (l & 335544064) === l ? (pu = cv(e), a = 10262) : (pu = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Yv(nn, function() {
      return yo(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Yc = false, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = le.T, le.T = null, n = w.p, w.p = 2, u = We, We |= 4;
      try {
        zv(e, t, l);
      } finally {
        We = u, w.p = n, le.T = a;
      }
    }
    xt = 1, Yc ? vu = uy(i, e.containerInfo, pu, ho, go, Uv, vo, yo, Dv) : (ho(), go(), vo());
  }
  function Dv(e) {
    if (xt !== 0) {
      var t = Yl.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function Uv() {
    xt === 3 && (xt = 0, Km(Dn, Yl), xt = 4);
  }
  function ho() {
    if (xt === 1) {
      xt = 0;
      var e = Yl, t = Dn, l = Wl, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = le.T, le.T = null;
        var n = w.p;
        w.p = 2;
        var u = We;
        We |= 4;
        try {
          vi = Gc = false, Qm(t, e, l), l = Mo;
          var i = Gf(e.containerInfo), s = l.focusedElem, h = l.selectionRange;
          if (i !== s && s && s.ownerDocument && Vf(s.ownerDocument.documentElement, s)) {
            if (h !== null && Gr(s)) {
              var S = h.start, z = h.end;
              if (z === void 0 && (z = S), "selectionStart" in s) s.selectionStart = S, s.selectionEnd = Math.min(z, s.value.length);
              else {
                var R = s.ownerDocument || document, b = R && R.defaultView || window;
                if (b.getSelection) {
                  var E = b.getSelection(), I = s.textContent.length, re = Math.min(h.start, I), He = h.end === void 0 ? re : Math.min(h.end, I);
                  !E.extend && re > He && (i = He, He = re, re = i);
                  var x = Lf(s, re), y = Lf(s, He);
                  if (x && y && (E.rangeCount !== 1 || E.anchorNode !== x.node || E.anchorOffset !== x.offset || E.focusNode !== y.node || E.focusOffset !== y.offset)) {
                    var N = R.createRange();
                    N.setStart(x.node, x.offset), E.removeAllRanges(), re > He ? (E.addRange(N), E.extend(y.node, y.offset)) : (N.setEnd(y.node, y.offset), E.addRange(N));
                  }
                }
              }
            }
            for (R = [], E = s; E = E.parentNode; ) E.nodeType === 1 && R.push({ element: E, left: E.scrollLeft, top: E.scrollTop });
            for (typeof s.focus == "function" && s.focus(), s = 0; s < R.length; s++) {
              var O = R[s];
              O.element.scrollLeft = O.left, O.element.scrollTop = O.top;
            }
          }
          Mu = !!_o, Mo = _o = null;
        } finally {
          We = u, w.p = n, le.T = a;
        }
      }
      e.current = t, xt = 2;
    }
  }
  function go() {
    if (xt === 2) {
      xt = 0;
      var e = Yl, t = Dn, l = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || l) {
        l = le.T, le.T = null;
        var a = w.p;
        w.p = 2;
        var n = We;
        We |= 4;
        try {
          Ym(e, t.alternate, t);
        } finally {
          We = n, w.p = a, le.T = l;
        }
      }
      xt = 3;
    }
  }
  function vo() {
    if (xt === 4 || xt === 3) {
      xt = 0;
      var e = vu;
      vu = null, Yi();
      var t = Yl, l = Dn, a = Wl, n = eh, u = (a & 335544064) === a ? 10262 : 10256;
      if ((l.subtreeFlags & u) !== 0 || (l.flags & u) !== 0 ? xt = 5 : (xt = 0, Dn = Yl = null, dh(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (Qa = null), Vu(a), l = l.stateNode, kt && typeof kt.onCommitFiberRoot == "function") try {
        kt.onCommitFiberRoot(xa, l, void 0, (l.current.flags & 128) === 128);
      } catch {
      }
      if (n !== null) {
        l = le.T, u = w.p, w.p = 2, le.T = null;
        try {
          for (var i = t.onRecoverableError, s = 0; s < n.length; s++) {
            var h = n[s];
            i(h.value, { componentStack: h.stack });
          }
        } finally {
          le.T = l, w.p = u;
        }
      }
      if (n = yu, i = pu, pu = null, n !== null && (yu = null, i === null && (i = []), e !== null)) for (h = 0; h < n.length; h++) l = (0, n[h])(i), l !== void 0 && e.finished.finally(l);
      (Wl & 3) !== 0 && er(), Pl(t), u = t.pendingLanes, (a & 261930) !== 0 && (u & 42) !== 0 ? t === Fc ? xi++ : (xi = 0, Fc = t) : (xi = 0, Fc = null), Si(0);
    }
  }
  function dh(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, ti(t)));
  }
  function er() {
    return vu !== null && (vu.skipTransition(), vu = null), ho(), go(), vo(), yo();
  }
  function yo() {
    if (xt !== 5) return false;
    var e = Yl, t = so;
    so = 0;
    var l = Vu(Wl), a = le.T, n = w.p;
    try {
      w.p = 32 > l ? 32 : l, le.T = null, l = oo, oo = null;
      var u = Yl, i = Wl;
      if (xt = 0, Dn = Yl = null, Wl = 0, (We & 6) !== 0) throw Error(o(331));
      var s = We;
      if (We |= 4, Im(u.current), Jm(u, u.current, i, l), We = s, Si(0, false), kt && typeof kt.onPostCommitFiberRoot == "function") try {
        kt.onPostCommitFiberRoot(xa, u);
      } catch {
      }
      return true;
    } finally {
      w.p = n, le.T = a, dh(e, t);
    }
  }
  function mh(e, t, l) {
    t = zl(l, t), t = Rs(e.stateNode, t, 2), e = qa(e, t, 2), e !== null && (on(e, 2), Pl(e));
  }
  function nt(e, t, l) {
    if (e.tag === 3) mh(e, e, l);
    else for (; t !== null; ) {
      if (t.tag === 3) {
        mh(t, e, l);
        break;
      } else if (t.tag === 1) {
        var a = t.stateNode;
        if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Qa === null || !Qa.has(a))) {
          e = zl(l, e), l = sm(2), a = qa(t, l, 2), a !== null && (om(l, a, t, e), on(a, 2), Pl(a));
          break;
        }
      }
      t = t.return;
    }
  }
  function po(e, t, l) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new _v();
      var n = /* @__PURE__ */ new Set();
      a.set(t, n);
    } else n = a.get(t), n === void 0 && (n = /* @__PURE__ */ new Set(), a.set(t, n));
    n.has(l) || (co = true, n.add(l), e = Hv.bind(null, e, t, l), t.then(e, e));
  }
  function Hv(e, t, l) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & l, e.warmLanes &= ~l, dt === e && (Qe & l) === l && ((Et === 4 || Et === 3 && (Qe & 62914560) === Qe && 300 > Xt() - Kc) && (We & 2) === 0 ? xu(e, 0) : Zc |= l, gu === Qe && (gu = 0)), Pl(e);
  }
  function hh(e, t) {
    t === 0 && (t = Gi()), e = pn(e, t), e !== null && (on(e, t), Pl(e));
  }
  function qv(e) {
    var t = e.memoizedState, l = 0;
    t !== null && (l = t.retryLane), hh(e, l);
  }
  function Bv(e, t) {
    var l = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, n = e.memoizedState;
        n !== null && (l = n.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    a !== null && a.delete(t), hh(e, l);
  }
  function Yv(e, t) {
    return ba(e, t);
  }
  var Tu = null, Nu = null, bo = false, tr = false, xo = false, Ka = 0;
  function Pl(e) {
    e !== Nu && e.next === null && (Nu === null ? Tu = Nu = e : Nu = Nu.next = e), tr = true, bo || (bo = true, Vv());
  }
  function Si(e, t) {
    if (!xo && tr) {
      xo = true;
      do
        for (var l = false, a = Tu; a !== null; ) {
          if (e !== 0) {
            var n = a.pendingLanes;
            if (n === 0) var u = 0;
            else {
              var i = a.suspendedLanes, s = a.pingedLanes;
              u = (1 << 31 - It(42 | e) + 1) - 1, u &= n & ~(i & ~s), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (l = true, ph(a, u));
          } else u = Qe, u = Vn(a, a === dt ? u : 0, a.cancelPendingCommit !== null || a.timeoutHandle !== -1), (u & 3) === 0 || sn(a, u) || (l = true, ph(a, u));
          a = a.next;
        }
      while (l);
      xo = false;
    }
  }
  function Lv() {
    gh();
  }
  function gh() {
    tr = bo = false;
    var e = 0;
    Ka !== 0 && Wv() && (e = Ka);
    for (var t = Xt(), l = null, a = Tu; a !== null; ) {
      var n = a.next, u = vh(a, t);
      u === 0 ? (a.next = null, l === null ? Tu = n : l.next = n, n === null && (Nu = l)) : (l = a, (e !== 0 || (u & 3) !== 0) && (tr = true)), a = n;
    }
    xt !== 0 && xt !== 5 || Si(e), Ka !== 0 && (Ka = 0);
  }
  function vh(e, t) {
    for (var l = e.suspendedLanes, a = e.pingedLanes, n = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var i = 31 - It(u), s = 1 << i, h = n[i];
      h === -1 ? ((s & l) === 0 || (s & a) !== 0) && (n[i] = _r(s, t)) : h <= t && (e.expiredLanes |= s), u &= ~s;
    }
    if (t = dt, l = Qe, l = Vn(e, e === t ? l : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), a = e.callbackNode, l === 0 || e === t && (at === 2 || at === 9) || e.cancelPendingCommit !== null) return a !== null && a !== null && an(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((l & 3) === 0 || sn(e, l)) {
      if (t = l & -l, t === e.callbackPriority) return t;
      switch (a !== null && an(a), Vu(l)) {
        case 2:
        case 8:
          l = Bu;
          break;
        case 32:
          l = nn;
          break;
        case 268435456:
          l = Yu;
          break;
        default:
          l = nn;
      }
      return a = yh.bind(null, e), l = ba(l, a), e.callbackPriority = t, e.callbackNode = l, t;
    }
    return a !== null && a !== null && an(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function yh(e, t) {
    if (xt !== 0 && xt !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
    var l = e.callbackNode;
    if (er() && e.callbackNode !== l) return null;
    var a = Qe;
    return a = Vn(e, e === dt ? a : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), a === 0 ? null : (lh(e, a, t), vh(e, Xt()), e.callbackNode != null && e.callbackNode === l ? yh.bind(null, e) : null);
  }
  function ph(e, t) {
    if (er()) return null;
    lh(e, t, true);
  }
  function Vv() {
    ey(function() {
      (We & 6) !== 0 ? ba(Li, Lv) : gh();
    });
  }
  function So() {
    if (Ka === 0) {
      var e = En;
      e === 0 && (e = cn, cn <<= 1, (cn & 261888) === 0 && (cn = 256)), Ka = e;
    }
    return Ka;
  }
  function bh(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : hn(e);
  }
  function Gv(e, t, l, a, n) {
    if (t === "submit" && l && l.stateNode === n) {
      var u = bh((n[Wt] || null).action), i = a.submitter;
      i && (t = (t = i[Wt] || null) ? bh(t.formAction) : i.getAttribute("formAction"), t !== null && (u = t, i = null));
      var s = new tc("action", "action", null, a, n);
      e.push({ event: s, listeners: [{ instance: null, listener: function() {
        if (a.defaultPrevented) {
          if (Ka !== 0) {
            var h = new FormData(n, i);
            _s(l, { pending: true, data: h, method: n.method, action: u }, null, h);
          }
        } else typeof u == "function" && (s.preventDefault(), h = new FormData(n, i), _s(l, { pending: true, data: h, method: n.method, action: u }, u, h));
      }, currentTarget: n }] });
    }
  }
  for (var To = 0; To < Zr.length; To++) {
    var No = Zr[To], Xv = No.toLowerCase(), kv = No[0].toUpperCase() + No.slice(1);
    Ul(Xv, "on" + kv);
  }
  Ul(Qf, "onAnimationEnd"), Ul(Zf, "onAnimationIteration"), Ul(Kf, "onAnimationStart"), Ul("dblclick", "onDoubleClick"), Ul("focusin", "onFocus"), Ul("focusout", "onBlur"), Ul(P0, "onTransitionRun"), Ul(ev, "onTransitionStart"), Ul(tv, "onTransitionCancel"), Ul(Jf, "onTransitionEnd"), ja("onMouseEnter", ["mouseout", "mouseover"]), ja("onMouseLeave", ["mouseout", "mouseover"]), ja("onPointerEnter", ["pointerout", "pointerover"]), ja("onPointerLeave", ["pointerout", "pointerover"]), ml("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), ml("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), ml("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]), ml("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), ml("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), ml("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var Ti = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Qv = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Ti));
  function xh(e, t) {
    t = (t & 4) !== 0;
    for (var l = 0; l < e.length; l++) {
      var a = e[l], n = a.event;
      a = a.listeners;
      e: {
        var u = void 0;
        if (t) for (var i = a.length - 1; 0 <= i; i--) {
          var s = a[i], h = s.instance, S = s.currentTarget;
          if (s = s.listener, h !== u && n.isPropagationStopped()) break e;
          u = s, n.currentTarget = S;
          try {
            u(n);
          } catch (z) {
            nc(z);
          }
          n.currentTarget = null, u = h;
        }
        else for (i = 0; i < a.length; i++) {
          if (s = a[i], h = s.instance, S = s.currentTarget, s = s.listener, h !== u && n.isPropagationStopped()) break e;
          u = s, n.currentTarget = S;
          try {
            u(n);
          } catch (z) {
            nc(z);
          }
          n.currentTarget = null, u = h;
        }
      }
    }
  }
  function ke(e, t) {
    var l = t[Qi];
    l === void 0 && (l = t[Qi] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    l.has(a) || (Sh(t, e, 2, false), l.add(a));
  }
  function Eo(e, t, l) {
    var a = 0;
    t && (a |= 4), Sh(l, e, a, t);
  }
  var lr = "_reactListening" + Math.random().toString(36).slice(2);
  function zo(e) {
    if (!e[lr]) {
      e[lr] = true, Zn.forEach(function(l) {
        l !== "selectionchange" && (Qv.has(l) || Eo(l, false, e), Eo(l, true, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[lr] || (t[lr] = true, Eo("selectionchange", false, t));
    }
  }
  function Sh(e, t, l, a) {
    switch (og(t)) {
      case 2:
        var n = qy;
        break;
      case 8:
        n = By;
        break;
      default:
        n = Qo;
    }
    l = n.bind(null, t, l, e), n = void 0, !Or || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (n = true), a ? n !== void 0 ? e.addEventListener(t, l, { capture: true, passive: n }) : e.addEventListener(t, l, true) : n !== void 0 ? e.addEventListener(t, l, { passive: n }) : e.addEventListener(t, l, false);
  }
  function jo(e, t, l, a, n) {
    var u = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null) e: for (; ; ) {
      if (a === null) return;
      var i = a.tag;
      if (i === 3 || i === 4) {
        var s = a.stateNode.containerInfo;
        if (s === n) break;
        if (i === 4) for (i = a.return; i !== null; ) {
          var h = i.tag;
          if ((h === 3 || h === 4) && i.stateNode.containerInfo === n) return;
          i = i.return;
        }
        for (; s !== null; ) {
          if (i = Pt(s), i === null) return;
          if (h = i.tag, h === 5 || h === 6 || h === 26 || h === 27) {
            a = u = i;
            continue e;
          }
          s = s.parentNode;
        }
      }
      a = a.return;
    }
    Sf(function() {
      var S = u, z = Be(l), R = [];
      e: {
        var b = $f.get(e);
        if (b !== void 0) {
          var E = tc, I = e;
          switch (e) {
            case "keypress":
              if (Pi(l) === 0) break e;
            case "keydown":
            case "keyup":
              E = M0;
              break;
            case "focusin":
              I = "focus", E = Hr;
              break;
            case "focusout":
              I = "blur", E = Hr;
              break;
            case "beforeblur":
            case "afterblur":
              E = Hr;
              break;
            case "click":
              if (l.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              E = Ef;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              E = y0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              E = D0;
              break;
            case Qf:
            case Zf:
            case Kf:
              E = x0;
              break;
            case Jf:
              E = H0;
              break;
            case "scroll":
            case "scrollend":
              E = g0;
              break;
            case "wheel":
              E = B0;
              break;
            case "copy":
            case "cut":
            case "paste":
              E = T0;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              E = jf;
              break;
            case "submit":
              E = O0;
              break;
            case "toggle":
            case "beforetoggle":
              E = L0;
          }
          var re = (t & 4) !== 0, He = !re && (e === "scroll" || e === "scrollend"), x = re ? b !== null ? b + "Capture" : null : b;
          re = [];
          for (var y = S, N; y !== null; ) {
            var O = y;
            if (N = O.stateNode, O = O.tag, O !== 5 && O !== 26 && O !== 27 || N === null || x === null || (O = ku(y, x), O != null && re.push(Ni(y, O, N))), He) break;
            y = y.return;
          }
          0 < re.length && (b = new E(b, I, null, l, z), R.push({ event: b, listeners: re }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (E = e === "mouseover" || e === "pointerover", b = e === "mouseout" || e === "pointerout", E && l !== st && (I = l.relatedTarget || l.fromElement) && (Pt(I) || I[Na])) break e;
          (b || E) && (I = z.window === z ? z : (E = z.ownerDocument) ? E.defaultView || E.parentWindow : window, b ? (E = l.relatedTarget || l.toElement, b = S, E = E ? Pt(E) : null, E !== null && (He = T(E), re = E.tag, E !== He || re !== 5 && re !== 27 && re !== 6) && (E = null)) : (b = null, E = S), b !== E && (re = Ef, O = "onMouseLeave", x = "onMouseEnter", y = "mouse", (e === "pointerout" || e === "pointerover") && (re = jf, O = "onPointerLeave", x = "onPointerEnter", y = "pointer"), He = b == null ? I : la(b), N = E == null ? I : la(E), I = new re(O, y + "leave", b, l, z), I.target = He, I.relatedTarget = N, O = null, Pt(z) === S && (re = new re(x, y + "enter", E, l, z), re.target = N, re.relatedTarget = He, O = re), He = O, re = b && E ? Z(b, E, Zv) : null, b !== null && Th(R, I, b, re, false), E !== null && He !== null && Th(R, He, E, re, true)));
        }
        e: {
          if (b = S ? la(S) : window, E = b.nodeName && b.nodeName.toLowerCase(), E === "select" || E === "input" && b.type === "file") var ue = Df;
          else if (Of(b)) if (Uf) ue = F0;
          else {
            ue = J0;
            var Ze = K0;
          }
          else E = b.nodeName, !E || E.toLowerCase() !== "input" || b.type !== "checkbox" && b.type !== "radio" ? S && $n(S.elementType) && (ue = Df) : ue = $0;
          if (ue && (ue = ue(e, S))) {
            Rf(R, ue, l, z);
            break e;
          }
          Ze && Ze(e, b, S);
        }
        switch (Ze = S ? la(S) : window, e) {
          case "focusin":
            (Of(Ze) || Ze.contentEditable === "true") && (In = Ze, Xr = S, Wu = null);
            break;
          case "focusout":
            Wu = Xr = In = null;
            break;
          case "mousedown":
            kr = true;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            kr = false, Xf(R, l, z);
            break;
          case "selectionchange":
            if (W0) break;
          case "keydown":
          case "keyup":
            Xf(R, l, z);
        }
        var pe;
        if (Br) e: {
          switch (e) {
            case "compositionstart":
              var Ne = "onCompositionStart";
              break e;
            case "compositionend":
              Ne = "onCompositionEnd";
              break e;
            case "compositionupdate":
              Ne = "onCompositionUpdate";
              break e;
          }
          Ne = void 0;
        }
        else Fn ? Af(e, l) && (Ne = "onCompositionEnd") : e === "keydown" && l.keyCode === 229 && (Ne = "onCompositionStart");
        Ne && (Cf && l.locale !== "ko" && (Fn || Ne !== "onCompositionStart" ? Ne === "onCompositionEnd" && Fn && (pe = Tf()) : (_a = z, Rr = "value" in _a ? _a.value : _a.textContent, Fn = true)), Ze = ar(S, Ne), 0 < Ze.length && (Ne = new zf(Ne, e, null, l, z), R.push({ event: Ne, listeners: Ze }), pe ? Ne.data = pe : (pe = wf(l), pe !== null && (Ne.data = pe)))), (pe = G0 ? X0(e, l) : k0(e, l)) && (Ne = ar(S, "onBeforeInput"), 0 < Ne.length && (Ze = new zf("onBeforeInput", "beforeinput", null, l, z), R.push({ event: Ze, listeners: Ne }), Ze.data = pe)), Gv(R, e, S, l, z);
      }
      xh(R, t);
    });
  }
  function Ni(e, t, l) {
    return { instance: e, listener: t, currentTarget: l };
  }
  function ar(e, t) {
    for (var l = t + "Capture", a = []; e !== null; ) {
      var n = e, u = n.stateNode;
      if (n = n.tag, n !== 5 && n !== 26 && n !== 27 || u === null || (n = ku(e, l), n != null && a.unshift(Ni(e, n, u)), n = ku(e, t), n != null && a.push(Ni(e, n, u))), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function Zv(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Th(e, t, l, a, n) {
    for (var u = t._reactName, i = []; l !== null && l !== a; ) {
      var s = l, h = s.alternate, S = s.stateNode;
      if (s = s.tag, h !== null && h === a) break;
      s !== 5 && s !== 26 && s !== 27 || S === null || (h = S, n ? (S = ku(l, u), S != null && i.unshift(Ni(l, S, h))) : n || (S = ku(l, u), S != null && i.push(Ni(l, S, h)))), l = l.return;
    }
    i.length !== 0 && e.push({ event: t, listeners: i });
  }
  var Kv = /\r\n?/g, Jv = /\u0000|\uFFFD/g;
  function Nh(e) {
    return (typeof e == "string" ? e : "" + e).replace(Kv, `
`).replace(Jv, "");
  }
  function Eh(e, t) {
    return t = Nh(t), Nh(e) === t;
  }
  function ut(e, t, l, a, n, u) {
    switch (l) {
      case "children":
        if (typeof a == "string") t === "body" || t === "textarea" && a === "" || aa(e, a);
        else if (typeof a == "number" || typeof a == "bigint") t !== "body" && aa(e, "" + a);
        else return;
        break;
      case "className":
        we(e, "class", a);
        break;
      case "tabIndex":
        we(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        we(e, l, a);
        break;
      case "style":
        Xu(e, a, u);
        return;
      case "data":
        if (t !== "object") {
          we(e, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (t !== "a" || l !== "href")) {
          e.removeAttribute(l);
          break;
        }
        if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(l);
          break;
        }
        a = hn(a), e.setAttribute(l, a);
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          e.setAttribute(l, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
          break;
        } else typeof u == "function" && (l === "formAction" ? (t !== "input" && ut(e, t, "name", n.name, n, null), ut(e, t, "formEncType", n.formEncType, n, null), ut(e, t, "formMethod", n.formMethod, n, null), ut(e, t, "formTarget", n.formTarget, n, null)) : (ut(e, t, "encType", n.encType, n, null), ut(e, t, "method", n.method, n, null), ut(e, t, "target", n.target, n, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(l);
          break;
        }
        a = hn(a), e.setAttribute(l, a);
        break;
      case "onClick":
        a != null && (e.onclick = ye);
        return;
      case "onScroll":
        a != null && ke("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ke("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a)) throw Error(o(61));
          if (l = a.__html, l != null) {
            if (n.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== l && (e.innerHTML = l);
          }
        }
        break;
      case "multiple":
        e.multiple = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "muted":
        e.muted = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (a == null || typeof a == "function" || typeof a == "boolean" || typeof a == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        l = hn(a), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", l);
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, "") : e.removeAttribute(l);
        break;
      case "capture":
      case "download":
        a === true ? e.setAttribute(l, "") : a !== false && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(l) : e.setAttribute(l, a);
        break;
      case "popover":
        ke("beforetoggle", e), ke("toggle", e), Ee(e, "popover", a);
        break;
      case "xlinkActuate":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:actuate", a);
        break;
      case "xlinkArcrole":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", a);
        break;
      case "xlinkRole":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:role", a);
        break;
      case "xlinkShow":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:show", a);
        break;
      case "xlinkTitle":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:title", a);
        break;
      case "xlinkType":
        ge(e, "http://www.w3.org/1999/xlink", "xlink:type", a);
        break;
      case "xmlBase":
        ge(e, "http://www.w3.org/XML/1998/namespace", "xml:base", a);
        break;
      case "xmlLang":
        ge(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", a);
        break;
      case "xmlSpace":
        ge(e, "http://www.w3.org/XML/1998/namespace", "xml:space", a);
        break;
      case "is":
        Ee(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < l.length) || l[0] !== "o" && l[0] !== "O" || l[1] !== "n" && l[1] !== "N") l = Fi.get(l) || l, Ee(e, l, a);
        else return;
    }
    U = true;
  }
  function Co(e, t, l, a, n, u) {
    switch (l) {
      case "style":
        Xu(e, a, u);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a)) throw Error(o(61));
          if (l = a.__html, l != null) {
            if (n.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== l && (e.innerHTML = l);
          }
        }
        break;
      case "children":
        if (typeof a == "string") aa(e, a);
        else if (typeof a == "number" || typeof a == "bigint") aa(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && ke("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ke("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = ye);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!Ji.hasOwnProperty(l)) e: {
          if (l[0] === "o" && l[1] === "n" && (n = l.endsWith("Capture"), u = l.slice(2, n ? l.length - 7 : void 0), t = e[Wt] || null, t = t != null ? t[l] : null, typeof t == "function" && e.removeEventListener(u, t, n), typeof a == "function")) {
            typeof t != "function" && t !== null && (l in e ? e[l] = null : e.hasAttribute(l) && e.removeAttribute(l)), e.addEventListener(u, a, n);
            break e;
          }
          U = true, l in e ? e[l] = a : a === true ? e.setAttribute(l, "") : Ee(e, l, a);
        }
        return;
    }
    U = true;
  }
  function $t(e, t, l) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        ke("error", e), ke("load", e);
        var a = false, n = false, u;
        for (u in l) if (l.hasOwnProperty(u)) {
          var i = l[u];
          if (i != null) switch (u) {
            case "src":
              a = true;
              break;
            case "srcSet":
              n = true;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(o(137, t));
            default:
              ut(e, t, u, i, l, null);
          }
        }
        n && ut(e, t, "srcSet", l.srcSet, l, null), a && ut(e, t, "src", l.src, l, null);
        return;
      case "input":
        ke("invalid", e);
        var s = u = i = n = null, h = null, S = null;
        for (a in l) if (l.hasOwnProperty(a)) {
          var z = l[a];
          if (z != null) switch (a) {
            case "name":
              n = z;
              break;
            case "type":
              i = z;
              break;
            case "checked":
              h = z;
              break;
            case "defaultChecked":
              S = z;
              break;
            case "value":
              u = z;
              break;
            case "defaultValue":
              s = z;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (z != null) throw Error(o(137, t));
              break;
            default:
              ut(e, t, a, z, l, null);
          }
        }
        qt(e, u, s, h, S, i, n, false);
        return;
      case "select":
        ke("invalid", e), a = i = u = null;
        for (n in l) if (l.hasOwnProperty(n) && (s = l[n], s != null)) switch (n) {
          case "value":
            u = s;
            break;
          case "defaultValue":
            i = s;
            break;
          case "multiple":
            a = s;
          default:
            ut(e, t, n, s, l, null);
        }
        t = u, l = i, e.multiple = !!a, t != null ? Dt(e, !!a, t, false) : l != null && Dt(e, !!a, l, true);
        return;
      case "textarea":
        ke("invalid", e), u = n = a = null;
        for (i in l) if (l.hasOwnProperty(i) && (s = l[i], s != null)) switch (i) {
          case "value":
            a = s;
            break;
          case "defaultValue":
            n = s;
            break;
          case "children":
            u = s;
            break;
          case "dangerouslySetInnerHTML":
            if (s != null) throw Error(o(91));
            break;
          default:
            ut(e, t, i, s, l, null);
        }
        mn(e, a, n, u);
        return;
      case "option":
        for (h in l) if (l.hasOwnProperty(h) && (a = l[h], a != null)) switch (h) {
          case "selected":
            e.selected = a && typeof a != "function" && typeof a != "symbol";
            break;
          default:
            ut(e, t, h, a, l, null);
        }
        return;
      case "dialog":
        ke("beforetoggle", e), ke("toggle", e), ke("cancel", e), ke("close", e);
        break;
      case "iframe":
      case "object":
        ke("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Ti.length; a++) ke(Ti[a], e);
        break;
      case "image":
        ke("error", e), ke("load", e);
        break;
      case "details":
        ke("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        ke("error", e), ke("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (S in l) if (l.hasOwnProperty(S) && (a = l[S], a != null)) switch (S) {
          case "children":
          case "dangerouslySetInnerHTML":
            throw Error(o(137, t));
          default:
            ut(e, t, S, a, l, null);
        }
        return;
      default:
        if ($n(t)) {
          for (z in l) l.hasOwnProperty(z) && (a = l[z], a !== void 0 && Co(e, t, z, a, l, void 0));
          return;
        }
    }
    for (s in l) l.hasOwnProperty(s) && (a = l[s], a != null && ut(e, t, s, a, l, null));
  }
  var $v = {};
  function Fv(e, t, l, a) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var n = null, u = null, i = null, s = null, h = null, S = null, z = null;
        for (E in l) {
          var R = l[E];
          if (l.hasOwnProperty(E) && R != null) switch (E) {
            case "checked":
              break;
            case "value":
              break;
            case "defaultValue":
              h = R;
            default:
              a.hasOwnProperty(E) || ut(e, t, E, null, a, R);
          }
        }
        for (var b in a) {
          var E = a[b];
          if (R = l[b], a.hasOwnProperty(b) && (E != null || R != null)) switch (b) {
            case "type":
              E !== R && (U = true), u = E;
              break;
            case "name":
              E !== R && (U = true), n = E;
              break;
            case "checked":
              E !== R && (U = true), S = E;
              break;
            case "defaultChecked":
              E !== R && (U = true), z = E;
              break;
            case "value":
              E !== R && (U = true), i = E;
              break;
            case "defaultValue":
              E !== R && (U = true), s = E;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (E != null) throw Error(o(137, t));
              break;
            default:
              E !== R && ut(e, t, b, E, a, R);
          }
        }
        rt(e, i, s, h, S, z, u, n);
        return;
      case "select":
        E = i = s = b = null;
        for (u in l) if (h = l[u], l.hasOwnProperty(u) && h != null) switch (u) {
          case "value":
            break;
          case "multiple":
            E = h;
          default:
            a.hasOwnProperty(u) || ut(e, t, u, null, a, h);
        }
        for (n in a) if (u = a[n], h = l[n], a.hasOwnProperty(n) && (u != null || h != null)) switch (n) {
          case "value":
            u !== h && (U = true), b = u;
            break;
          case "defaultValue":
            u !== h && (U = true), s = u;
            break;
          case "multiple":
            u !== h && (U = true), i = u;
          default:
            u !== h && ut(e, t, n, u, a, h);
        }
        t = s, l = i, a = E, b != null ? Dt(e, !!l, b, false) : !!a != !!l && (t != null ? Dt(e, !!l, t, true) : Dt(e, !!l, l ? [] : "", false));
        return;
      case "textarea":
        E = b = null;
        for (s in l) if (n = l[s], l.hasOwnProperty(s) && n != null && !a.hasOwnProperty(s)) switch (s) {
          case "value":
            break;
          case "children":
            break;
          default:
            ut(e, t, s, null, a, n);
        }
        for (i in a) if (n = a[i], u = l[i], a.hasOwnProperty(i) && (n != null || u != null)) switch (i) {
          case "value":
            n !== u && (U = true), b = n;
            break;
          case "defaultValue":
            n !== u && (U = true), E = n;
            break;
          case "children":
            break;
          case "dangerouslySetInnerHTML":
            if (n != null) throw Error(o(91));
            break;
          default:
            n !== u && ut(e, t, i, n, a, u);
        }
        Dl(e, b, E);
        return;
      case "option":
        for (var I in l) if (b = l[I], l.hasOwnProperty(I) && b != null && !a.hasOwnProperty(I)) switch (I) {
          case "selected":
            e.selected = false;
            break;
          default:
            ut(e, t, I, null, a, b);
        }
        for (h in a) if (b = a[h], E = l[h], a.hasOwnProperty(h) && b !== E && (b != null || E != null)) switch (h) {
          case "selected":
            b !== E && (U = true), e.selected = b && typeof b != "function" && typeof b != "symbol";
            break;
          default:
            ut(e, t, h, b, a, E);
        }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var re in l) b = l[re], l.hasOwnProperty(re) && b != null && !a.hasOwnProperty(re) && ut(e, t, re, null, a, b);
        for (S in a) if (b = a[S], E = l[S], a.hasOwnProperty(S) && b !== E && (b != null || E != null)) switch (S) {
          case "children":
          case "dangerouslySetInnerHTML":
            if (b != null) throw Error(o(137, t));
            break;
          default:
            ut(e, t, S, b, a, E);
        }
        return;
      default:
        if ($n(t)) {
          for (var He in l) b = l[He], l.hasOwnProperty(He) && b !== void 0 && !a.hasOwnProperty(He) && Co(e, t, He, void 0, a, b);
          for (z in a) b = a[z], E = l[z], !a.hasOwnProperty(z) || b === E || b === void 0 && E === void 0 || Co(e, t, z, b, a, E);
          return;
        }
    }
    for (var x in l) b = l[x], l.hasOwnProperty(x) && b != null && !a.hasOwnProperty(x) && ut(e, t, x, null, a, b);
    for (R in a) b = a[R], E = l[R], !a.hasOwnProperty(R) || b === E || b == null && E == null || ut(e, t, R, b, a, E);
  }
  function zh(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return true;
      default:
        return false;
    }
  }
  function Iv() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, l = performance.getEntriesByType("resource"), a = 0; a < l.length; a++) {
        var n = l[a], u = n.transferSize, i = n.initiatorType, s = n.duration;
        if (u && s && zh(i)) {
          for (i = 0, s = n.responseEnd, a += 1; a < l.length; a++) {
            var h = l[a], S = h.startTime;
            if (S > s) break;
            var z = h.transferSize, R = h.initiatorType;
            z && zh(R) && (h = h.responseEnd, i += z * (h < s ? 1 : (s - S) / (h - S)));
          }
          if (--a, t += 8 * (u + i) / (n.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var _o = null, Mo = null;
  function Ei(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function jh(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Ch(e, t) {
    if (e === 0) switch (t) {
      case "svg":
        return 1;
      case "math":
        return 2;
      default:
        return 0;
    }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function _h(e, t, l, a) {
    return l = Ei(l).createElement(e), l[Ct] = a, l[Wt] = t, $t(l, e, t), ct(l), l;
  }
  function Ao(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var wo = null;
  function Wv() {
    var e = window.event;
    return e && e.type === "popstate" ? e === wo ? false : (wo = e, true) : (wo = null, false);
  }
  var Oo = typeof setTimeout == "function" ? setTimeout : void 0, Pv = typeof clearTimeout == "function" ? clearTimeout : void 0, Mh = typeof Promise == "function" ? Promise : void 0, Ah = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Oo, ey = typeof queueMicrotask == "function" ? queueMicrotask : typeof Mh < "u" ? function(e) {
    return Mh.resolve(null).then(e).catch(ty);
  } : Oo;
  function ty(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ja(e) {
    return e === "head";
  }
  function wh(e, t) {
    var l = t, a = 0;
    do {
      var n = l.nextSibling;
      if (e.removeChild(l), n && n.nodeType === 8) if (l = n.data, l === "/$" || l === "/&") {
        if (a === 0) {
          e.removeChild(n), Au(t);
          return;
        }
        a--;
      } else if (l === "$" || l === "$?" || l === "$~" || l === "$!" || l === "&") a++;
      else if (l === "html") Lo(e.ownerDocument.documentElement);
      else if (l === "head") {
        l = e.ownerDocument.head, Lo(l);
        for (var u = l.firstChild; u; ) {
          var i = u.nextSibling, s = u.nodeName;
          u[fn] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && u.rel.toLowerCase() === "stylesheet" || l.removeChild(u), u = i;
        }
      } else l === "body" && Lo(e.ownerDocument.body);
      l = n;
    } while (l);
    Au(t);
  }
  function Oh(e, t) {
    var l = e;
    e = 0;
    do {
      var a = l.nextSibling;
      if (l.nodeType === 1 ? t ? (l._stashedDisplay = l.style.display, l.style.display = "none") : (l.style.display = l._stashedDisplay || "", l.getAttribute("style") === "" && l.removeAttribute("style")) : l.nodeType === 3 && (t ? (l._stashedText = l.nodeValue, l.nodeValue = "") : l.nodeValue = l._stashedText || ""), a && a.nodeType === 8) if (l = a.data, l === "/$") {
        if (e === 0) break;
        e--;
      } else l !== "$" && l !== "$?" && l !== "$~" && l !== "$!" || e++;
      l = a;
    } while (l);
  }
  function Rh(e, t, l) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, l != null && (e.style.viewTransitionClass = l), l = getComputedStyle(e), l.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else for (var n = a = 0; n < t.length; n++) {
        var u = t[n];
        0 < u.width && 0 < u.height && a++;
      }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + l.paddingTop, e.marginBottom = "-" + l.paddingBottom);
    }
  }
  function Dh(e, t) {
    e = e.style, t = t.style;
    var l = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), l = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (l = t.display, e.display = l == null || typeof l == "boolean" ? "" : l, l = t.margin, l != null ? e.margin = l : (l = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = l == null || typeof l == "boolean" ? "" : l, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function ly(e, t, l) {
    return l = l.ownerDocument.defaultView, { rect: e, abs: t.position === "absolute" || t.position === "fixed", clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px", view: 0 <= e.bottom && 0 <= e.right && e.top <= l.innerHeight && e.left <= l.innerWidth };
  }
  function Ro(e) {
    var t = e.getBoundingClientRect(), l = getComputedStyle(e);
    return ly(t, l, e);
  }
  function ay(e) {
    return e.documentElement.clientHeight;
  }
  function ny(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function uy(e, t, l, a, n, u, i, s, h) {
    var S = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var z = S.startViewTransition({ update: function() {
        var b = S.defaultView, E = b.navigation && b.navigation.transition, I = S.fonts.status;
        a();
        var re = [];
        if (I === "loaded" && (ay(S), S.fonts.status === "loading" && re.push(S.fonts.ready)), I = re.length, e !== null) for (var He = e.suspenseyImages, x = 0, y = 0; y < He.length; y++) {
          var N = He[y];
          if (!N.complete) {
            var O = N.getBoundingClientRect();
            if (0 < O.bottom && 0 < O.right && O.top < b.innerHeight && O.left < b.innerWidth) {
              if (x += tg(N), x > ir) {
                re.length = I;
                break;
              }
              N = new Promise(ny.bind(N)), re.push(N);
            }
          }
        }
        if (0 < re.length) return b = Promise.race([Promise.all(re), new Promise(function(ue) {
          return setTimeout(ue, 500);
        })]).then(n, n), (E ? Promise.allSettled([E.finished, b]) : b).then(u, u);
        if (n(), E) return E.finished.then(u, u);
        u();
      }, types: l });
      S.__reactViewTransition = z;
      var R = [];
      return z.ready.then(function() {
        for (var b = S.documentElement.getAnimations({ subtree: true }), E = 0; E < b.length; E++) {
          var I = b[E], re = I.effect, He = re.pseudoElement;
          if (He != null && He.startsWith("::view-transition")) {
            R.push(I), I = re.getKeyframes();
            for (var x = He = void 0, y = true, N = 0; N < I.length; N++) {
              var O = I[N], ue = O.width;
              if (He === void 0) He = ue;
              else if (He !== ue) {
                y = false;
                break;
              }
              if (ue = O.height, x === void 0) x = ue;
              else if (x !== ue) {
                y = false;
                break;
              }
              delete O.width, delete O.height, O.transform === "none" && delete O.transform;
            }
            y && He !== void 0 && x !== void 0 && (re.setKeyframes(I), y = getComputedStyle(re.target, re.pseudoElement), y.width !== He || y.height !== x) && (y = I[0], y.width = He, y.height = x, y = I[I.length - 1], y.width = He, y.height = x, re.setKeyframes(I));
          }
        }
        i();
      }, function(b) {
        S.__reactViewTransition === z && (S.__reactViewTransition = null);
        try {
          if (typeof b == "object" && b !== null) switch (b.name) {
            case "InvalidStateError":
              (b.message === "View transition was skipped because document visibility state is hidden." || b.message === "Skipping view transition because document visibility state has become hidden." || b.message === "Skipping view transition because viewport size changed." || b.message === "Transition was aborted because of invalid state") && (b = null);
          }
          b !== null && h(b);
        } finally {
          a(), n(), i();
        }
      }), z.finished.finally(function() {
        for (var b = 0; b < R.length; b++) R[b].cancel();
        S.__reactViewTransition === z && (S.__reactViewTransition = null), s();
      }), z;
    } catch {
      return a(), n(), i(), null;
    }
  }
  function Un(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Un.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : ee({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Un.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, l = e.getAnimations({ subtree: true }), a = [], n = 0; n < l.length; n++) {
      var u = l[n].effect;
      u !== null && u.target === e && u.pseudoElement === t && a.push(l[n]);
    }
    return a;
  }, Un.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Uh(e) {
    return { name: e, group: new Un("group", e), imagePair: new Un("image-pair", e), old: new Un("old", e), new: new Un("new", e) };
  }
  function xl(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  xl.prototype.addEventListener = function(e, t, l) {
    var a = null, n = null;
    if (!(l != null && typeof l != "boolean" && (a = l.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (qh(u, e, t, l) === -1) {
        var i = this, s = t;
        l != null && typeof l != "boolean" && l.once === true && (s = function(h) {
          i.removeEventListener(e, t, l), typeof t == "function" ? t.call(this, h) : t.handleEvent(h);
        }), a !== null && (n = i.removeEventListener.bind(i, e, t, l), a.addEventListener("abort", n, { once: true }), n = a.removeEventListener.bind(a, "abort", n)), a = Eu(l), u.push({ type: e, listener: t, optionsOrUseCapture: l, attachedListener: s, cleanup: n }), g(this._fragmentFiber.child, false, iy, e, s, a);
      }
      this._eventListeners = u;
    }
  };
  function iy(e, t, l, a) {
    return Q(e).addEventListener(t, l, a), false;
  }
  xl.prototype.removeEventListener = function(e, t, l) {
    var a = this._eventListeners;
    if (a !== null && (t = qh(a, e, t, l), t !== -1)) {
      var n = a[t];
      l = n.attachedListener;
      var u = n.cleanup;
      n = Eu(n.optionsOrUseCapture), g(this._fragmentFiber.child, false, cy, e, l, n), a.splice(t, 1), u !== null && u();
    }
  };
  function cy(e, t, l, a) {
    return Q(e).removeEventListener(t, l, a), false;
  }
  function Eu(e) {
    return e != null && typeof e != "boolean" && (e.once === true || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Hh(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function qh(e, t, l, a) {
    if (e.length === 0) return -1;
    a = Hh(a);
    for (var n = 0; n < e.length; n++) {
      var u = e[n];
      if (u.type === t && u.listener === l && Hh(u.optionsOrUseCapture) === a) return n;
    }
    return -1;
  }
  xl.prototype.dispatchEvent = function(e) {
    var t = q(this._fragmentFiber);
    if (t === null) return true;
    t = Q(t);
    var l = this._eventListeners;
    if (l !== null && 0 < l.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (l) for (var n = 0; n < l.length; n++) {
        var u = l[n];
        a.addEventListener(u.type, u.attachedListener, Eu(u.optionsOrUseCapture));
      }
      if (t.appendChild(a), e = a.dispatchEvent(e), l) for (n = 0; n < l.length; n++) u = l[n], a.removeEventListener(u.type, u.attachedListener, Eu(u.optionsOrUseCapture));
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, xl.prototype.focus = function(e) {
    g(this._fragmentFiber.child, true, Bh, e, void 0, void 0);
  };
  function Bh(e, t) {
    return e.tag === 6 ? false : (e = Q(e), by(e, t));
  }
  xl.prototype.focusLast = function(e) {
    var t = [];
    g(this._fragmentFiber.child, true, Do, t, void 0, void 0);
    for (var l = t.length - 1; 0 <= l && !Bh(t[l], e); l--) ;
  };
  function Do(e, t) {
    return t.push(e), false;
  }
  xl.prototype.blur = function() {
    var e = q(this._fragmentFiber);
    e !== null && (e = Q(e), e = Ei(e).activeElement, e !== null && g(this._fragmentFiber.child, false, ry, e, void 0, void 0));
  };
  function ry(e, t) {
    return e.tag === 6 ? false : (e = Q(e), e === t || e.contains(t) ? (t.blur(), true) : false);
  }
  xl.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), g(this._fragmentFiber.child, false, sy, e, void 0, void 0);
  };
  function sy(e, t) {
    return e.tag === 6 || (e = Q(e), t.observe(e)), false;
  }
  xl.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), g(this._fragmentFiber.child, false, oy, e, void 0, void 0);
      for (var l = t = 0; l < Ll.length; l++) {
        var a = Ll[l];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : Ll[t++] = a;
      }
      Ll.length = t;
    }
  };
  function oy(e, t) {
    return e.tag === 6 || (e = Q(e), t.unobserve(e)), false;
  }
  var Ll = [], Uo = false;
  function fy(e, t, l) {
    Ll.push({ fragmentInstance: e, observer: t, instance: l }), Uo || (Uo = true, xy(function() {
      Uo = false;
      var a = Ll;
      Ll = [];
      for (var n = 0; n < a.length; n++) {
        var u = a[n];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  xl.prototype.getClientRects = function() {
    var e = [];
    return g(this._fragmentFiber.child, false, dy, e, void 0, void 0), e;
  };
  function dy(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var l = e.ownerDocument.createRange();
      l.selectNodeContents(e), t.push.apply(t, l.getClientRects());
    } else e = Q(e), t.push.apply(t, e.getClientRects());
    return false;
  }
  xl.prototype.getRootNode = function(e) {
    var t = q(this._fragmentFiber);
    return t === null ? this : Q(t).getRootNode(e);
  }, xl.prototype.compareDocumentPosition = function(e) {
    var t = q(this._fragmentFiber);
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var l = [];
    g(this._fragmentFiber.child, false, Do, l, void 0, void 0);
    var a = Q(t);
    if (l.length === 0) {
      if (l = a, J(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
            t = t.return;
          }
          t = null;
        }
        t != null && (l = t);
      }
      t = this._fragmentFiber;
      var n = a = l.compareDocumentPosition(e);
      return l === e ? n = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (l = W(t)[1], l === null ? n = Node.DOCUMENT_POSITION_PRECEDING : (e = Q(l).compareDocumentPosition(e), n = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), n |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = Q(l[0]), n = Q(l[l.length - 1]);
    var u = J(this._fragmentFiber) ? t.parentElement : a;
    if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var i = t.compareDocumentPosition(e), s = n.compareDocumentPosition(e), h = i & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return s = a && u && i & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || u && n === e || h || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !u && n === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : i, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || my(t, this._fragmentFiber, l[0], l[l.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function my(e, t, l, a, n) {
    var u = Pt(n);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (l = !!u) e: {
        for (; u !== null; ) {
          if (u.tag === 7 && (u === t || u.alternate === t)) {
            l = true;
            break e;
          }
          u = u.return;
        }
        l = false;
      }
      return l;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null) return u = n.ownerDocument, n === u || n === u.documentElement || n === u.body;
      e: {
        for (u = t, t = q(t); u !== null; ) {
          if (!(u.tag !== 5 && u.tag !== 3 && u.tag !== 27 || u !== t && u.alternate !== t)) {
            u = true;
            break e;
          }
          u = u.return;
        }
        u = false;
      }
      return u;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === l) && (t = Z(l, u, oe), t === null ? t = false : (g(t, true, ne, u, l), u = P, P = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === a) && (t = Z(a, u, oe), t === null ? t = false : (g(t, true, Y, u, a), u = P, F = P = null, t = u !== null)), t) : false;
  }
  function Yh(e, t) {
    var l = e.ownerDocument.createRange();
    l.selectNodeContents(e), e = l.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
  }
  xl.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    g(this._fragmentFiber.child, false, Do, t, void 0, void 0);
    var l = e !== false;
    if (t.length === 0) {
      var a = W(this._fragmentFiber);
      if (a = l ? a[1] || a[0] || q(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = Q(a), Yh(e, l);
        return;
      }
      if (a = Q(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          l = "host" in a ? a.host : null, l !== null && l.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = l ? t.length - 1 : 0; a !== (l ? -1 : t.length); ) {
      var n = t[a];
      n.tag === 6 ? (n = Q(n), Yh(n, l)) : Q(n).scrollIntoView(e), a += l ? -1 : 1;
    }
  };
  function hy(e, t) {
    return e = Q(e), Lh(e, t), false;
  }
  function Lh(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Vh(e, t) {
    var l = t._eventListeners;
    if (l !== null) for (var a = 0; a < l.length; a++) {
      var n = l[a];
      e.addEventListener(n.type, n.attachedListener, Eu(n.optionsOrUseCapture));
    }
    e.nodeType !== 3 && (l = t._observers, l !== null && l.forEach(function(u) {
      for (var i = 0, s = 0; s < Ll.length; s++) {
        var h = Ll[s];
        (h.fragmentInstance !== t || h.observer !== u || h.instance !== e) && (Ll[i++] = h);
      }
      Ll.length = i, u.observe(e);
    }), Lh(e, t));
  }
  function gy(e, t) {
    var l = t._eventListeners;
    if (l !== null) for (var a = 0; a < l.length; a++) {
      var n = l[a];
      e.removeEventListener(n.type, n.attachedListener, Eu(n.optionsOrUseCapture));
    }
    e.nodeType !== 3 && (l = t._observers, l !== null && l.forEach(function(u) {
      typeof u.rootMargin == "string" ? fy(t, u, e) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Ho(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var l = t;
      switch (t = t.nextSibling, l.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Ho(l), dn(l);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (l.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(l);
    }
  }
  function vy(e, t, l, a) {
    for (; e.nodeType === 1; ) {
      var n = l;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
      } else if (a) {
        if (!e[fn]) switch (t) {
          case "meta":
            if (!e.hasAttribute("itemprop")) break;
            return e;
          case "link":
            if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence")) break;
            if (u !== n.rel || e.getAttribute("href") !== (n.href == null || n.href === "" ? null : n.href) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin) || e.getAttribute("title") !== (n.title == null ? null : n.title)) break;
            return e;
          case "style":
            if (e.hasAttribute("data-precedence")) break;
            return e;
          case "script":
            if (u = e.getAttribute("src"), (u !== (n.src == null ? null : n.src) || e.getAttribute("type") !== (n.type == null ? null : n.type) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
            return e;
          default:
            return e;
        }
      } else if (t === "input" && e.type === "hidden") {
        var u = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && e.getAttribute("name") === u) return e;
      } else return e;
      if (e = Al(e.nextSibling), e === null) break;
    }
    return null;
  }
  function yy(e, t, l) {
    if (t === "") return null;
    for (; e.nodeType !== 3; ) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !l || (e = Al(e.nextSibling), e === null)) return null;
    return e;
  }
  function Gh(e, t) {
    for (; e.nodeType !== 8; ) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Al(e.nextSibling), e === null)) return null;
    return e;
  }
  function qo(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Bo(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function py(e, t) {
    var l = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || l.readyState !== "loading") t();
    else {
      var a = function() {
        t(), l.removeEventListener("DOMContentLoaded", a);
      };
      l.addEventListener("DOMContentLoaded", a), e._reactRetry = a;
    }
  }
  function Al(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var Yo = null;
  function Xh(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var l = e.data;
        if (l === "/$" || l === "/&") {
          if (t === 0) return Al(e.nextSibling);
          t--;
        } else l !== "$" && l !== "$!" && l !== "$?" && l !== "$~" && l !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function kh(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var l = e.data;
        if (l === "$" || l === "$!" || l === "$?" || l === "$~" || l === "&") {
          if (t === 0) return e;
          t--;
        } else l !== "/$" && l !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function by(e, t) {
    function l() {
      a = true;
    }
    if (e.ownerDocument.activeElement === e) return true;
    var a = false;
    try {
      e.ownerDocument.addEventListener("focus", l, true), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", l, true);
    }
    return a;
  }
  function xy(e) {
    Ah(function() {
      Ah(function(t) {
        return e(t);
      });
    });
  }
  function Qh(e, t, l) {
    switch (t = Ei(l), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(o(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(o(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(o(454));
        return e;
      default:
        throw Error(o(451));
    }
  }
  function Zh(e, t, l) {
    for (var a in l) {
      var n = l[a];
      l.hasOwnProperty(a) && n != null && ut(e, t, a, null, $v, n);
    }
    l.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === ye && (e.onclick = null), dn(e);
  }
  function Lo(e) {
    for (var t = e.attributes; t.length; ) e.removeAttributeNode(t[0]);
    dn(e);
  }
  var wl = /* @__PURE__ */ new Map(), Kh = /* @__PURE__ */ new Set();
  function zi(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var va = w.d;
  w.d = { f: Sy, r: Ty, D: Ny, C: Ey, L: zy, m: jy, X: _y, S: Cy, M: My };
  function Sy() {
    var e = va.f(), t = Ic();
    return e || t;
  }
  function Ty(e) {
    var t = Ea(e);
    t !== null && t.tag === 5 && t.type === "form" ? $d(t) : va.r(e);
  }
  var zu = typeof document > "u" ? null : document;
  function Jh(e, t, l) {
    var a = zu;
    if (a && typeof t == "string" && t) {
      var n = Se(t);
      n = 'link[rel="' + e + '"][href="' + n + '"]', typeof l == "string" && (n += '[crossorigin="' + l + '"]'), Kh.has(n) || (Kh.add(n), e = { rel: e, crossOrigin: l, href: t }, a.querySelector(n) === null && (t = a.createElement("link"), $t(t, "link", e), ct(t), a.head.appendChild(t)));
    }
  }
  function Ny(e) {
    va.D(e), Jh("dns-prefetch", e, null);
  }
  function Ey(e, t) {
    va.C(e, t), Jh("preconnect", e, t);
  }
  function zy(e, t, l) {
    va.L(e, t, l);
    var a = zu;
    if (a && e && t) {
      var n = 'link[rel="preload"][as="' + Se(t) + '"]';
      t === "image" && l && l.imageSrcSet ? (n += '[imagesrcset="' + Se(l.imageSrcSet) + '"]', typeof l.imageSizes == "string" && (n += '[imagesizes="' + Se(l.imageSizes) + '"]')) : n += '[href="' + Se(e) + '"]';
      var u = n;
      switch (t) {
        case "style":
          u = ju(e);
          break;
        case "script":
          u = Cu(e);
      }
      if (!(wl.has(u) || (e = ee({ rel: "preload", href: t === "image" && l && l.imageSrcSet ? void 0 : e, as: t }, l), wl.set(u, e), a.querySelector(n) !== null || t === "style" && a.querySelector(ji(u)) || t === "script" && a.querySelector(Ci(u))))) {
        var i = a.createElement("link");
        $t(i, "link", e), t === "style" && (i[Qn] = true, i.onload = i.onerror = function() {
          Ki(i);
        }), ct(i), a.head.appendChild(i);
      }
    }
  }
  function jy(e, t) {
    va.m(e, t);
    var l = zu;
    if (l && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", n = 'link[rel="modulepreload"][as="' + Se(a) + '"][href="' + Se(e) + '"]', u = n;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = Cu(e);
      }
      if (!wl.has(u) && (e = ee({ rel: "modulepreload", href: e }, t), wl.set(u, e), l.querySelector(n) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (l.querySelector(Ci(u))) return;
        }
        a = l.createElement("link"), $t(a, "link", e), ct(a), l.head.appendChild(a);
      }
    }
  }
  function Cy(e, t, l) {
    va.S(e, t, l);
    var a = zu;
    if (a && e) {
      var n = za(a).hoistableStyles, u = ju(e);
      t = t || "default";
      var i = n.get(u);
      if (!i) {
        var s = { loading: 0, preload: null };
        if (i = a.querySelector(ji(u))) s.loading = 5;
        else {
          e = ee({ rel: "stylesheet", href: e, "data-precedence": t }, l), (l = wl.get(u)) && Vo(e, l);
          var h = i = a.createElement("link");
          ct(h), $t(h, "link", e), h._p = new Promise(function(S, z) {
            h.onload = S, h.onerror = z;
          }), h.addEventListener("load", function() {
            s.loading |= 1;
          }), h.addEventListener("error", function() {
            s.loading |= 2;
          }), s.loading |= 4, nr(i, t, a);
        }
        i = { type: "stylesheet", instance: i, count: 1, state: s }, n.set(u, i);
      }
    }
  }
  function _y(e, t) {
    va.X(e, t);
    var l = zu;
    if (l && e) {
      var a = za(l).hoistableScripts, n = Cu(e), u = a.get(n);
      u || (u = l.querySelector(Ci(n)), u || (e = ee({ src: e, async: true }, t), (t = wl.get(n)) && Go(e, t), u = l.createElement("script"), ct(u), $t(u, "link", e), l.head.appendChild(u)), u = { type: "script", instance: u, count: 1, state: null }, a.set(n, u));
    }
  }
  function My(e, t) {
    va.M(e, t);
    var l = zu;
    if (l && e) {
      var a = za(l).hoistableScripts, n = Cu(e), u = a.get(n);
      u || (u = l.querySelector(Ci(n)), u || (e = ee({ src: e, async: true, type: "module" }, t), (t = wl.get(n)) && Go(e, t), u = l.createElement("script"), ct(u), $t(u, "link", e), l.head.appendChild(u)), u = { type: "script", instance: u, count: 1, state: null }, a.set(n, u));
    }
  }
  function $h(e, t, l, a) {
    var n = (n = Pe.current) ? zi(n) : null;
    if (!n) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof l.precedence == "string" && typeof l.href == "string" ? (l = ju(l.href), t = za(n).hoistableStyles, a = t.get(l), a || (a = { type: "style", instance: null, count: 0, state: null }, t.set(l, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (l.rel === "stylesheet" && typeof l.href == "string" && typeof l.precedence == "string") {
          e = ju(l.href);
          var u = za(n).hoistableStyles, i = u.get(e);
          if (i || (n = n.ownerDocument || n, i = { type: "stylesheet", instance: null, count: 0, state: { loading: 0, preload: null } }, u.set(e, i), (u = n.querySelector(ji(e))) ? u._p || (i.instance = u, i.state.loading = 5) : (u = wl.get(e), u || (u = { rel: "preload", as: "style", href: l.href, crossOrigin: l.crossOrigin, integrity: l.integrity, media: l.media, hrefLang: l.hrefLang, referrerPolicy: l.referrerPolicy }, wl.set(e, u)), Ay(n, e, u, i.state))), t && a === null) throw Error(o(528, ""));
          return i;
        }
        if (t && a !== null) throw Error(o(529, ""));
        return null;
      case "script":
        return t = l.async, l = l.src, typeof l == "string" && t && typeof t != "function" && typeof t != "symbol" ? (l = Cu(l), t = za(n).hoistableScripts, a = t.get(l), a || (a = { type: "script", instance: null, count: 0, state: null }, t.set(l, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function ju(e) {
    return 'href="' + Se(e) + '"';
  }
  function ji(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Fh(e) {
    return ee({}, e, { "data-precedence": e.precedence, precedence: null });
  }
  function Ay(e, t, l, a) {
    if (t = e.querySelector('link[rel="preload"][as="style"][' + t + "]")) {
      if (t[Qn] !== true) {
        a.loading = 1;
        return;
      }
    } else t = e.createElement("link"), t[Qn] = true, t.onload = t.onerror = Ki.bind(null, t), $t(t, "link", l), ct(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function Cu(e) {
    return '[src="' + Se(e) + '"]';
  }
  function Ci(e) {
    return "script[async]" + e;
  }
  function Ih(e, t, l) {
    if (t.count++, t.instance === null) switch (t.type) {
      case "style":
        var a = e.querySelector('style[data-href~="' + Se(l.href) + '"]');
        if (a) return t.instance = a, ct(a), a;
        var n = ee({}, l, { "data-href": l.href, "data-precedence": l.precedence, href: null, precedence: null });
        return a = (e.ownerDocument || e).createElement("style"), ct(a), $t(a, "style", n), nr(a, l.precedence, e), t.instance = a;
      case "stylesheet":
        n = ju(l.href);
        var u = e.querySelector(ji(n));
        if (u) return t.state.loading |= 4, t.instance = u, ct(u), u;
        a = Fh(l), (n = wl.get(n)) && Vo(a, n), u = (e.ownerDocument || e).createElement("link"), ct(u);
        var i = u;
        return i._p = new Promise(function(s, h) {
          i.onload = s, i.onerror = h;
        }), $t(u, "link", a), t.state.loading |= 4, nr(u, l.precedence, e), t.instance = u;
      case "script":
        return u = Cu(l.src), (n = e.querySelector(Ci(u))) ? (t.instance = n, ct(n), n) : (a = l, (n = wl.get(u)) && (a = ee({}, l), Go(a, n)), e = e.ownerDocument || e, n = e.createElement("script"), ct(n), $t(n, "link", a), e.head.appendChild(n), t.instance = n);
      case "void":
        return null;
      default:
        throw Error(o(443, t.type));
    }
    else t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, nr(a, l.precedence, e));
    return t.instance;
  }
  function nr(e, t, l) {
    for (var a = l.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), n = a.length ? a[a.length - 1] : null, u = n, i = 0; i < a.length; i++) {
      var s = a[i];
      if (s.dataset.precedence === t) u = s;
      else if (u !== n) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = l.nodeType === 9 ? l.head : l, t.insertBefore(e, t.firstChild));
  }
  function Vo(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Go(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var ur = null;
  function Wh(e, t, l) {
    if (ur === null) {
      var a = /* @__PURE__ */ new Map(), n = ur = /* @__PURE__ */ new Map();
      n.set(l, a);
    } else n = ur, a = n.get(l), a || (a = /* @__PURE__ */ new Map(), n.set(l, a));
    if (a.has(e)) return a;
    for (a.set(e, null), l = l.getElementsByTagName(e), n = 0; n < l.length; n++) {
      var u = l[n];
      if (!(u[fn] || u[Ct] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var i = u.getAttribute(t) || "";
        i = e + i;
        var s = a.get(i);
        s ? s.push(u) : a.set(i, [u]);
      }
    }
    return a;
  }
  function Xo(e, t, l) {
    e = e.ownerDocument || e, e.head.insertBefore(l, t === "title" ? e.querySelector("head > title") : null);
  }
  function wy(e, t, l) {
    if (l === 1 || t.itemProp != null) return false;
    switch (e) {
      case "meta":
      case "title":
        return true;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
        return true;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return true;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return true;
    }
    return false;
  }
  function Ph(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function eg(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function tg(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function lg(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += tg(t), e.suspenseyImages.push(t)), e = Dy.bind(e), t.decode().then(e, e));
  }
  function Oy(e, t, l, a) {
    if (l.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== false) && (l.state.loading & 4) === 0) {
      if (l.instance === null) {
        var n = ju(a.href), u = t.querySelector(ji(n));
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = _i.bind(e), t.then(e, e)), l.state.loading |= 4, l.instance = u, ct(u);
          return;
        }
        u = t.ownerDocument || t, a = Fh(a), (n = wl.get(n)) && Vo(a, n), u = u.createElement("link"), ct(u);
        var i = u;
        i._p = new Promise(function(s, h) {
          i.onload = s, i.onerror = h;
        }), $t(u, "link", a), l.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(l, t), (t = l.state.preload) && (l.state.loading & 3) === 0 && (e.count++, l = _i.bind(e), t.addEventListener("load", l), t.addEventListener("error", l));
    }
  }
  var ir = 0;
  function Ry(e, t) {
    return e.stylesheets && e.count === 0 && rr(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(l) {
      var a = setTimeout(function() {
        if (e.stylesheets && rr(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && ir === 0 && (ir = 62500 * Iv());
      var n = setTimeout(function() {
        if (e.waitingForImages = false, e.count === 0 && (e.stylesheets && rr(e, e.stylesheets), e.unsuspend)) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, (e.imgBytes > ir ? 50 : 800) + t);
      return e.unsuspend = l, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(n);
      };
    } : null;
  }
  function ag(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) rr(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function _i() {
    this.count--, ag(this);
  }
  function Dy() {
    this.imgCount--, ag(this);
  }
  var cr = null;
  function rr(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, cr = /* @__PURE__ */ new Map(), t.forEach(Uy, e), cr = null, _i.call(e));
  }
  function Uy(e, t) {
    if (!(t.state.loading & 4)) {
      var l = cr.get(e);
      if (l) var a = l.get(null);
      else {
        l = /* @__PURE__ */ new Map(), cr.set(e, l);
        for (var n = e.querySelectorAll("link[data-precedence],style[data-precedence]"), u = 0; u < n.length; u++) {
          var i = n[u];
          (i.nodeName === "LINK" || i.getAttribute("media") !== "not all") && (l.set(i.dataset.precedence, i), a = i);
        }
        a && l.set(null, a);
      }
      n = t.instance, i = n.getAttribute("data-precedence"), u = l.get(i) || a, u === a && l.set(null, n), l.set(i, n), this.count++, a = _i.bind(this), n.addEventListener("load", a), n.addEventListener("error", a), u ? u.parentNode.insertBefore(n, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(n, e.firstChild)), t.state.loading |= 4;
    }
  }
  var _u = { $$typeof: Ve, Provider: null, Consumer: null, _currentValue: ae, _currentValue2: ae, _threadCount: 0 };
  function Hy(e, t, l, a, n, u, i, s, h) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Sa(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Sa(0), this.hiddenUpdates = Sa(null), this.identifierPrefix = a, this.onUncaughtError = n, this.onCaughtError = u, this.onRecoverableError = i, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = h, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function ng(e, t, l, a, n, u, i, s, h, S, z, R) {
    return e = new Hy(e, t, l, i, h, S, z, R, s), t = 1, u === true && (t |= 24), u = rl(3, null, null, t), e.current = u, u.stateNode = e, t = as(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = { element: a, isDehydrated: l, cache: t }, cs(u), e;
  }
  function ug(e) {
    return e ? (e = eu, e) : eu;
  }
  function ig(e, t, l, a, n, u) {
    n = ug(n), a.context === null ? a.context = n : a.pendingContext = n, a = Ha(t), a.payload = { element: l }, u = u === void 0 ? null : u, u !== null && (a.callback = u), l = qa(e, a, t), l !== null && (dl(l, e, t), ui(l, e, t));
  }
  function cg(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var l = e.retryLane;
      e.retryLane = l !== 0 && l < t ? l : t;
    }
  }
  function ko(e, t) {
    cg(e, t), (e = e.alternate) && cg(e, t);
  }
  function rg(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = pn(e, 67108864);
      t !== null && dl(t, e, 67108864), ko(e, 67108864);
    }
  }
  function sg(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = bl();
      t = Lu(t);
      var l = pn(e, t);
      l !== null && dl(l, e, t), ko(e, t);
    }
  }
  var Mu = true;
  function qy(e, t, l, a) {
    var n = le.T;
    le.T = null;
    var u = w.p;
    try {
      w.p = 2, Qo(e, t, l, a);
    } finally {
      w.p = u, le.T = n;
    }
  }
  function By(e, t, l, a) {
    var n = le.T;
    le.T = null;
    var u = w.p;
    try {
      w.p = 8, Qo(e, t, l, a);
    } finally {
      w.p = u, le.T = n;
    }
  }
  function Qo(e, t, l, a) {
    if (Mu) {
      var n = Zo(a);
      if (n === null) jo(e, t, a, sr, l), fg(e, a);
      else if (Ly(n, e, t, l, a)) a.stopPropagation();
      else if (fg(e, a), t & 4 && -1 < Yy.indexOf(e)) {
        for (; n !== null; ) {
          var u = Ea(n);
          if (u !== null) switch (u.tag) {
            case 3:
              if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                var i = Nl(u.pendingLanes);
                if (i !== 0) {
                  var s = u;
                  for (s.pendingLanes |= 2, s.entangledLanes |= 2; i; ) {
                    var h = 1 << 31 - It(i);
                    s.entanglements[1] |= h, i &= ~h;
                  }
                  Pl(u), (We & 6) === 0 && (Jc = Xt() + 500, Si(0));
                }
              }
              break;
            case 31:
            case 13:
              s = pn(u, 2), s !== null && dl(s, u, 2), Ic(), ko(u, 2);
          }
          if (u = Zo(a), u === null && jo(e, t, a, sr, l), u === n) break;
          n = u;
        }
        n !== null && a.stopPropagation();
      } else jo(e, t, a, null, l);
    }
  }
  function Zo(e) {
    return e = Be(e), Ko(e);
  }
  var sr = null;
  function Ko(e) {
    if (sr = null, e = Pt(e), e !== null) {
      var t = T(e);
      if (t === null) e = null;
      else {
        var l = t.tag;
        if (l === 13) {
          if (e = _(t), e !== null) return e;
          e = null;
        } else if (l === 31) {
          if (e = A(t), e !== null) return e;
          e = null;
        } else if (l === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return sr = e, null;
  }
  function og(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (qu()) {
          case Li:
            return 2;
          case Bu:
            return 8;
          case nn:
          case Yn:
            return 32;
          case Yu:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Jo = false, $a = null, Fa = null, Ia = null, Mi = /* @__PURE__ */ new Map(), Ai = /* @__PURE__ */ new Map(), Wa = [], Yy = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
  function fg(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        $a = null;
        break;
      case "dragenter":
      case "dragleave":
        Fa = null;
        break;
      case "mouseover":
      case "mouseout":
        Ia = null;
        break;
      case "pointerover":
      case "pointerout":
        Mi.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Ai.delete(t.pointerId);
    }
  }
  function wi(e, t, l, a, n, u) {
    return e === null || e.nativeEvent !== u ? (e = { blockedOn: t, domEventName: l, eventSystemFlags: a, nativeEvent: u, targetContainers: [n] }, t !== null && (t = Ea(t), t !== null && rg(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, n !== null && t.indexOf(n) === -1 && t.push(n), e);
  }
  function Ly(e, t, l, a, n) {
    switch (t) {
      case "focusin":
        return $a = wi($a, e, t, l, a, n), true;
      case "dragenter":
        return Fa = wi(Fa, e, t, l, a, n), true;
      case "mouseover":
        return Ia = wi(Ia, e, t, l, a, n), true;
      case "pointerover":
        var u = n.pointerId;
        return Mi.set(u, wi(Mi.get(u) || null, e, t, l, a, n)), true;
      case "gotpointercapture":
        return u = n.pointerId, Ai.set(u, wi(Ai.get(u) || null, e, t, l, a, n)), true;
    }
    return false;
  }
  function dg(e) {
    var t = Pt(e.target);
    if (t !== null) {
      var l = T(t);
      if (l !== null) {
        if (t = l.tag, t === 13) {
          if (t = _(l), t !== null) {
            e.blockedOn = t, Ta(e.priority, function() {
              sg(l);
            });
            return;
          }
        } else if (t === 31) {
          if (t = A(l), t !== null) {
            e.blockedOn = t, Ta(e.priority, function() {
              sg(l);
            });
            return;
          }
        } else if (t === 3 && l.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = l.tag === 3 ? l.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function or(e) {
    if (e.blockedOn !== null) return false;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var l = Zo(e.nativeEvent);
      if (l === null) {
        l = e.nativeEvent;
        var a = new l.constructor(l.type, l);
        st = a, l.target.dispatchEvent(a), st = null;
      } else return t = Ea(l), t !== null && rg(t), e.blockedOn = l, false;
      t.shift();
    }
    return true;
  }
  function mg(e, t, l) {
    or(e) && l.delete(t);
  }
  function Vy() {
    Jo = false, $a !== null && or($a) && ($a = null), Fa !== null && or(Fa) && (Fa = null), Ia !== null && or(Ia) && (Ia = null), Mi.forEach(mg), Ai.forEach(mg);
  }
  function fr(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Jo || (Jo = true, c.unstable_scheduleCallback(c.unstable_NormalPriority, Vy)));
  }
  var dr = null;
  function hg(e) {
    dr !== e && (dr = e, c.unstable_scheduleCallback(c.unstable_NormalPriority, function() {
      dr === e && (dr = null);
      for (var t = 0; t < e.length; t += 3) {
        var l = e[t], a = e[t + 1], n = e[t + 2];
        if (typeof a != "function") {
          if (Ko(a || l) === null) continue;
          break;
        }
        var u = Ea(l);
        u !== null && (e.splice(t, 3), t -= 3, _s(u, { pending: true, data: n, method: l.method, action: a }, a, n));
      }
    }));
  }
  function Au(e) {
    function t(h) {
      return fr(h, e);
    }
    $a !== null && fr($a, e), Fa !== null && fr(Fa, e), Ia !== null && fr(Ia, e), Mi.forEach(t), Ai.forEach(t);
    for (var l = 0; l < Wa.length; l++) {
      var a = Wa[l];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < Wa.length && (l = Wa[0], l.blockedOn === null); ) dg(l), l.blockedOn === null && Wa.shift();
    if (l = (e.ownerDocument || e).$$reactFormReplay, l != null) for (a = 0; a < l.length; a += 3) {
      var n = l[a], u = l[a + 1], i = n[Wt] || null;
      if (typeof u == "function") i || hg(l);
      else if (i) {
        var s = null;
        if (u && u.hasAttribute("formAction")) {
          if (n = u, i = u[Wt] || null) s = i.formAction;
          else if (Ko(n) !== null) continue;
        } else s = i.action;
        typeof s == "function" ? l[a + 1] = s : (l.splice(a, 3), a -= 3), hg(l);
      }
    }
  }
  function gg() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({ handler: function() {
        return new Promise(function(i) {
          return n = i;
        });
      }, focusReset: "manual", scroll: "manual" });
    }
    function t() {
      n !== null && (n(), n = null), a || setTimeout(l, 20);
    }
    function l() {
      if (!a && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, { state: u.getState(), info: "react-transition", history: "replace" });
      }
    }
    if (typeof navigation == "object") {
      var a = false, n = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(l, 100), function() {
        a = true, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), n !== null && (n(), n = null);
      };
    }
  }
  function $o(e) {
    this._internalRoot = e;
  }
  mr.prototype.render = $o.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var l = t.current, a = bl();
    ig(l, a, e, t, null, null);
  }, mr.prototype.unmount = $o.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      ig(e.current, 2, null, e, null, null), Ic(), t[Na] = null;
    }
  };
  function mr(e) {
    this._internalRoot = e;
  }
  mr.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = ki();
      e = { blockedOn: null, target: e, priority: t };
      for (var l = 0; l < Wa.length && t !== 0 && t < Wa[l].priority; l++) ;
      Wa.splice(l, 0, e), l === 0 && dg(e);
    }
  };
  var vg = f.version;
  if (vg !== "19.3.1") throw Error(o(527, vg, "19.3.1"));
  w.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0) throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = D(t), e = e !== null ? M(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var Gy = { bundleType: 0, version: "19.3.1", rendererPackageName: "react-dom", currentDispatcherRef: le, reconcilerVersion: "19.3.1" };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var hr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!hr.isDisabled && hr.supportsFiber) try {
      xa = hr.inject(Gy), kt = hr;
    } catch {
    }
  }
  return Ri.createRoot = function(e, t) {
    if (!p(e)) throw Error(o(299));
    var l = false, a = "", n = um, u = im, i = cm;
    return t != null && (t.unstable_strictMode === true && (l = true), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (n = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), t = ng(e, 1, false, null, null, l, a, null, n, u, i, gg), e[Na] = t.current, zo(e), new $o(t);
  }, Ri.hydrateRoot = function(e, t, l) {
    if (!p(e)) throw Error(o(299));
    var a = false, n = "", u = um, i = im, s = cm, h = null;
    return l != null && (l.unstable_strictMode === true && (a = true), l.identifierPrefix !== void 0 && (n = l.identifierPrefix), l.onUncaughtError !== void 0 && (u = l.onUncaughtError), l.onCaughtError !== void 0 && (i = l.onCaughtError), l.onRecoverableError !== void 0 && (s = l.onRecoverableError), l.formState !== void 0 && (h = l.formState)), t = ng(e, 1, true, t, l ?? null, a, n, h, u, i, s, gg), t.context = ug(null), l = t.current, a = bl(), a = Lu(a), n = Ha(a), n.callback = null, qa(l, n, a), l = a, t.current.lanes = l, on(t, l), Pl(t), e[Na] = t.current, zo(e), new mr(t);
  }, Ri.version = "19.3.1", Ri;
}
var jg;
function l1() {
  if (jg) return Io.exports;
  jg = 1;
  function c() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(c);
    } catch (f) {
      console.error(f);
    }
  }
  return c(), Io.exports = t1(), Io.exports;
}
var a1 = l1(), j = hf();
const n1 = Ky(j), u1 = Zy({ __proto__: null, default: n1 }, [j]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const i1 = (c) => c.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Zg = (...c) => c.filter((f, m, o) => !!f && f.trim() !== "" && o.indexOf(f) === m).join(" ").trim();
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var c1 = { xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const r1 = j.forwardRef(({ color: c = "currentColor", size: f = 24, strokeWidth: m = 2, absoluteStrokeWidth: o, className: p = "", children: T, iconNode: _, ...A }, X) => j.createElement("svg", { ref: X, ...c1, width: f, height: f, stroke: c, strokeWidth: o ? Number(m) * 24 / Number(f) : m, className: Zg("lucide", p), ...A }, [..._.map(([D, M]) => j.createElement(D, M)), ...Array.isArray(T) ? T : [T]]));
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ke = (c, f) => {
  const m = j.forwardRef(({ className: o, ...p }, T) => j.createElement(r1, { ref: T, iconNode: f, className: Zg(`lucide-${i1(c)}`, o), ...p }));
  return m.displayName = `${c}`, m;
};
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const s1 = Ke("ArrowDown", [["path", { d: "M12 5v14", key: "s699le" }], ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const gf = Ke("ArrowLeft", [["path", { d: "m12 19-7-7 7-7", key: "1l729n" }], ["path", { d: "M19 12H5", key: "x3x0zl" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const o1 = Ke("ArrowRight", [["path", { d: "M5 12h14", key: "1ays0h" }], ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const f1 = Ke("ArrowUp", [["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }], ["path", { d: "M12 19V5", key: "x0mq9r" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const vr = Ke("BookOpenCheck", [["path", { d: "M12 21V7", key: "gj6g52" }], ["path", { d: "m16 12 2 2 4-4", key: "mdajum" }], ["path", { d: "M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3", key: "8arnkb" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Kg = Ke("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const d1 = Ke("ChevronDown", [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const m1 = Ke("Download", [["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }], ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }], ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const h1 = Ke("Eraser", [["path", { d: "m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21", key: "182aya" }], ["path", { d: "M22 21H7", key: "t4ddhn" }], ["path", { d: "m5 11 9 9", key: "1mo9qw" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Jg = Ke("Hand", [["path", { d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2", key: "1fvzgz" }], ["path", { d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2", key: "1kc0my" }], ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8", key: "10h0bg" }], ["path", { d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15", key: "1s1gnw" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const yr = Ke("KeyRound", [["path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z", key: "1s6t7t" }], ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const g1 = Ke("Link2", [["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }], ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }], ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const xr = Ke("LockKeyhole", [["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }], ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }], ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const v1 = Ke("LogIn", [["path", { d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4", key: "u53s6r" }], ["polyline", { points: "10 17 15 12 10 7", key: "1ail0h" }], ["line", { x1: "15", x2: "3", y1: "12", y2: "12", key: "v6grx8" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const y1 = Ke("LogOut", [["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }], ["polyline", { points: "16 17 21 12 16 7", key: "1gabdz" }], ["line", { x1: "21", x2: "9", y1: "12", y2: "12", key: "1uyos4" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const p1 = Ke("MessageSquare", [["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Cg = Ke("MicOff", [["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }], ["path", { d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2", key: "80xlxr" }], ["path", { d: "M5 10v2a7 7 0 0 0 12 5", key: "p2k8kg" }], ["path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33", key: "1gzdoj" }], ["path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12", key: "r2i35w" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const lf = Ke("Mic", [["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "131961" }], ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const _g = Ke("MonitorUp", [["path", { d: "m9 10 3-3 3 3", key: "11gsxs" }], ["path", { d: "M12 13V7", key: "h0r20n" }], ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }], ["path", { d: "M12 17v4", key: "1riwvh" }], ["path", { d: "M8 21h8", key: "1ev6f3" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const b1 = Ke("Moon", [["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const x1 = Ke("MousePointer2", [["path", { d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z", key: "edeuup" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Mg = Ke("PenLine", [["path", { d: "M12 20h9", key: "t2du7b" }], ["path", { d: "M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z", key: "1ykcvy" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const S1 = Ke("PhoneOff", [["path", { d: "M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91", key: "z86iuo" }], ["line", { x1: "22", x2: "2", y1: "2", y2: "22", key: "11kh81" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const of = Ke("Plus", [["path", { d: "M5 12h14", key: "1ays0h" }], ["path", { d: "M12 5v14", key: "s699le" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const T1 = Ke("RefreshCw", [["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }], ["path", { d: "M21 3v5h-5", key: "1q7to0" }], ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }], ["path", { d: "M8 16H3v5", key: "1cv678" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const N1 = Ke("Send", [["path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", key: "1ffxy3" }], ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const E1 = Ke("Settings2", [["path", { d: "M20 7h-9", key: "3s1dr2" }], ["path", { d: "M14 17H5", key: "gfn3mx" }], ["circle", { cx: "17", cy: "17", r: "3", key: "18b49y" }], ["circle", { cx: "7", cy: "7", r: "3", key: "dfmy0x" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const z1 = Ke("Shapes", [["path", { d: "M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z", key: "1bo67w" }], ["rect", { x: "3", y: "14", width: "7", height: "7", rx: "1", key: "1bkyp8" }], ["circle", { cx: "17.5", cy: "17.5", r: "3.5", key: "w3z12y" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ff = Ke("ShieldCheck", [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", key: "oel41y" }], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const af = Ke("Sun", [["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }], ["path", { d: "M12 2v2", key: "tus03m" }], ["path", { d: "M12 20v2", key: "1lh1kg" }], ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }], ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }], ["path", { d: "M2 12h2", key: "1t8f8n" }], ["path", { d: "M20 12h2", key: "1q8mjw" }], ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }], ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Nr = Ke("Trash2", [["path", { d: "M3 6h18", key: "d0wm0j" }], ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }], ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }], ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }], ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const j1 = Ke("UserX", [["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }], ["line", { x1: "17", x2: "22", y1: "8", y2: "13", key: "3nzzx3" }], ["line", { x1: "22", x2: "17", y1: "8", y2: "13", key: "1swrse" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Er = Ke("Users", [["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }], ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }], ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75", key: "1da9ce" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const C1 = Ke("VideoOff", [["path", { d: "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196", key: "w8jjjt" }], ["path", { d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2", key: "1xawa7" }], ["path", { d: "m2 2 20 20", key: "1ooewy" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Sr = Ke("Video", [["path", { d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5", key: "ftymec" }], ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]]);
/**
* @license lucide-react v0.468.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ag = Ke("X", [["path", { d: "M18 6 6 18", key: "1bl5f8" }], ["path", { d: "m6 6 12 12", key: "d8bk6v" }]]);
function _1() {
  return typeof window < "u";
}
function $g(c) {
  var f;
  return (c == null || (f = c.ownerDocument) == null ? void 0 : f.defaultView) || window;
}
function Fg(c) {
  return _1() ? c instanceof HTMLElement || c instanceof $g(c).HTMLElement : false;
}
const vf = { ...u1 }, wg = {};
function Ru(c, f) {
  const m = j.useRef(wg);
  return m.current === wg && (m.current = c(f)), m;
}
const nf = vf.useInsertionEffect, M1 = nf && nf !== vf.useLayoutEffect ? nf : (c) => c();
function Bi(c) {
  const f = Ru(A1).current;
  return f.next = c, M1(f.effect), f.trampoline;
}
function A1() {
  const c = { next: void 0, callback: w1, trampoline: (...f) => {
    var m;
    return (m = c.callback) == null ? void 0 : m.call(c, ...f);
  }, effect: () => {
    c.callback = c.next;
  } };
  return c;
}
function w1() {
}
const O1 = () => {
}, ln = typeof document < "u" ? j.useLayoutEffect : O1;
function df(c, f) {
  if (c && !f) return c;
  if (!c && f) return f;
  if (c || f) return { ...c, ...f };
}
const Ig = {};
function yf(c, f, m, o, p) {
  if (!m && !o && !c) return zr(f);
  let T = zr(c);
  return f && (T = Tr(T, f)), m && (T = Tr(T, m)), o && (T = Tr(T, o)), T;
}
function R1(c) {
  if (c.length === 0) return Ig;
  if (c.length === 1) return zr(c[0]);
  let f = zr(c[0]);
  for (let m = 1; m < c.length; m += 1) f = Tr(f, c[m]);
  return f;
}
function zr(c) {
  return Pg(c) ? { ...c(Ig) } : D1(c);
}
function Tr(c, f) {
  return Pg(f) ? f(c) : U1(c, f);
}
function D1(c) {
  const f = { ...c };
  for (const m in f) {
    const o = f[m];
    Wg(m, o) && (f[m] = e0(o));
  }
  return f;
}
function U1(c, f) {
  if (!f) return c;
  for (const m in f) {
    const o = f[m];
    switch (m) {
      case "style": {
        c[m] = df(c.style, o);
        break;
      }
      case "className": {
        c[m] = t0(c.className, o);
        break;
      }
      default:
        Wg(m, o) ? c[m] = H1(c[m], o) : c[m] = o;
    }
  }
  return c;
}
function Wg(c, f) {
  const m = c.charCodeAt(0), o = c.charCodeAt(1), p = c.charCodeAt(2);
  return m === 111 && o === 110 && p >= 65 && p <= 90 && (typeof f == "function" || typeof f > "u");
}
function Pg(c) {
  return typeof c == "function";
}
function H1(c, f) {
  return f ? c ? (...m) => {
    const o = m[0];
    if (l0(o)) {
      const T = o;
      jr(T);
      const _ = f(...m);
      return T.baseUIHandlerPrevented || c == null || c(...m), _;
    }
    const p = f(...m);
    return c == null || c(...m), p;
  } : e0(f) : c;
}
function e0(c) {
  return c && ((...f) => {
    const m = f[0];
    return l0(m) && jr(m), c(...f);
  });
}
function jr(c) {
  return c.preventBaseUIHandler = () => {
    c.baseUIHandlerPrevented = true;
  }, c;
}
function t0(c, f) {
  return f ? c ? f + " " + c : f : c;
}
function l0(c) {
  return c != null && typeof c == "object" && "nativeEvent" in c;
}
function q1(c, f) {
  return function(o, ...p) {
    const T = new URL(c);
    return T.searchParams.set("code", o.toString()), p.forEach((_) => T.searchParams.append("args[]", _)), `${f} error #${o}; visit ${T} for the full message.`;
  };
}
const a0 = q1("https://base-ui.com/production-error", "Base UI"), B1 = j.createContext(void 0);
function Y1(c = false) {
  const f = j.useContext(B1);
  if (f === void 0 && !c) throw new Error(a0(16));
  return f;
}
function L1(c) {
  const { focusableWhenDisabled: f, disabled: m, composite: o = false, tabIndex: p = 0, isNativeButton: T } = c, _ = o && f !== false, A = o && f === false;
  return { props: j.useMemo(() => {
    const D = { onKeyDown(M) {
      m && f && M.key !== "Tab" && M.preventDefault();
    } };
    return o || (D.tabIndex = p, !T && m && (D.tabIndex = f ? p : -1)), (T && (f || _) || !T && m) && (D["aria-disabled"] = m), T && (!f || A) && (D.disabled = m), D;
  }, [o, m, f, _, A, T, p]) };
}
function uf(c, f, { detail: m = 0, pointerType: o = "" } = {}) {
  c.dispatchEvent(new ($g(c)).PointerEvent("click", { bubbles: true, cancelable: true, composed: true, detail: m, pointerType: o, shiftKey: f.shiftKey, ctrlKey: f.ctrlKey, altKey: f.altKey, metaKey: f.metaKey }));
}
function V1(c = {}) {
  const { disabled: f = false, focusableWhenDisabled: m, tabIndex: o = 0, native: p = true, composite: T } = c, _ = j.useRef(null), A = Y1(true), X = T ?? A !== void 0, { props: D } = L1({ focusableWhenDisabled: m, disabled: f, composite: X, tabIndex: o, isNativeButton: p }), M = j.useCallback(() => {
    const J = _.current;
    cf(J) && X && f && D.disabled === void 0 && J.disabled && (J.disabled = false);
  }, [f, D.disabled, X]);
  ln(M, [M]);
  const g = j.useCallback((J = {}) => {
    const { onClick: W, onMouseDown: K, onKeyUp: Q, onKeyDown: P, onPointerDown: F, ...ne } = J;
    return yf({ onClick(Y) {
      if (f) {
        Y.preventDefault();
        return;
      }
      W == null || W(Y);
    }, onMouseDown(Y) {
      f || K == null || K(Y);
    }, onKeyDown(Y) {
      if (f || (jr(Y), P == null || P(Y), Y.baseUIHandlerPrevented)) return;
      const oe = Y.target === Y.currentTarget, Z = Y.currentTarget, ee = cf(Z), $ = !p && G1(Z), ve = oe && (p ? ee : !$), be = Y.key === "Enter", Re = Y.key === " ", ie = Z.getAttribute("role"), lt = (ie == null ? void 0 : ie.startsWith("menuitem")) || ie === "option" || ie === "gridcell";
      if (oe && X && Re) {
        if (Y.defaultPrevented && lt) return;
        Y.preventDefault(), (!p || ee) && (Y.preventBaseUIHandler(), uf(Z, Y));
        return;
      }
      if (!ve || p || !Re && !be) {
        oe && $ && Re && Y.preventDefault();
        return;
      }
      Y.defaultPrevented || (Y.preventDefault(), be && (Y.preventBaseUIHandler(), uf(Z, Y)));
    }, onKeyUp(Y) {
      if (!f) {
        if (jr(Y), Q == null || Q(Y), Y.target === Y.currentTarget && p && X && cf(Y.currentTarget) && Y.key === " ") {
          Y.preventDefault();
          return;
        }
        Y.baseUIHandlerPrevented || Y.target === Y.currentTarget && !p && !X && !Y.defaultPrevented && Y.key === " " && (Y.preventBaseUIHandler(), uf(Y.currentTarget, Y));
      }
    }, onPointerDown(Y) {
      if (f) {
        Y.preventDefault();
        return;
      }
      F == null || F(Y);
    } }, p ? { type: "button" } : { role: "button" }, D, ne);
  }, [f, D, X, p]), q = Bi((J) => {
    _.current = J, M();
  });
  return { getButtonProps: g, buttonRef: q };
}
function cf(c) {
  return Fg(c) && c.tagName === "BUTTON";
}
function G1(c) {
  return Fg(c) && c.tagName === "A" && !!c.href;
}
function Og(c, f, m, o) {
  const p = Ru(n0).current;
  return k1(p, c, f, m, o) && u0(p, [c, f, m, o]), p.callback;
}
function X1(c) {
  const f = Ru(n0).current;
  return Q1(f, c) && u0(f, c), f.callback;
}
function n0() {
  return { callback: null, cleanup: null, refs: [] };
}
function k1(c, f, m, o, p) {
  return c.refs[0] !== f || c.refs[1] !== m || c.refs[2] !== o || c.refs[3] !== p;
}
function Q1(c, f) {
  return c.refs.length !== f.length || c.refs.some((m, o) => m !== f[o]);
}
function u0(c, f) {
  if (c.refs = f, f.every((m) => m == null)) {
    c.callback = null;
    return;
  }
  c.callback = (m) => {
    if (c.cleanup && (c.cleanup(), c.cleanup = null), m != null) {
      const o = Array(f.length).fill(null);
      for (let p = 0; p < f.length; p += 1) {
        const T = f[p];
        if (T != null) switch (typeof T) {
          case "function": {
            const _ = T(m);
            typeof _ == "function" && (o[p] = _);
            break;
          }
          case "object": {
            T.current = m;
            break;
          }
        }
      }
      c.cleanup = () => {
        for (let p = 0; p < f.length; p += 1) {
          const T = f[p];
          if (T != null) switch (typeof T) {
            case "function": {
              const _ = o[p];
              typeof _ == "function" ? _() : T(null);
              break;
            }
            case "object": {
              T.current = null;
              break;
            }
          }
        }
      };
    }
  };
}
const Z1 = parseInt(j.version, 10);
function K1(c) {
  return Z1 >= c;
}
function Rg(c) {
  if (!j.isValidElement(c)) return null;
  const f = c, m = f.props;
  return (K1(19) ? m == null ? void 0 : m.ref : f.ref) ?? null;
}
function tl() {
}
const J1 = Object.freeze([]), qn = Object.freeze({});
function $1(c, f) {
  const m = {};
  for (const o in c) {
    const p = c[o];
    if (f != null && f.hasOwnProperty(o)) {
      const T = f[o](p);
      T != null && Object.assign(m, T);
      continue;
    }
    p === true ? m[`data-${o.toLowerCase()}`] = "" : p && (m[`data-${o.toLowerCase()}`] = p.toString());
  }
  return m;
}
function F1(c, f) {
  return typeof c == "function" ? c(f) : c;
}
function I1(c, f) {
  return typeof c == "function" ? c(f) : c;
}
function i0(c, f, m = {}) {
  let o = f.render;
  m.enabled !== false && (o = tp(o));
  const p = W1(f, m, o);
  if (m.enabled === false) return null;
  const T = m.state ?? qn;
  return lp(c, o, p, T);
}
function W1(c, f, m) {
  const { className: o, style: p } = c, { state: T = qn, ref: _, props: A, stateAttributesMapping: X, enabled: D = true } = f, M = D ? F1(o, T) : void 0, g = D ? I1(p, T) : void 0, q = D ? $1(T, X) : qn, J = D && A ? P1(A) : void 0, W = D ? df(q, J) ?? {} : qn;
  return typeof document < "u" && (D ? Array.isArray(_) ? W.ref = X1([W.ref, Rg(m), ..._]) : W.ref = Og(W.ref, Rg(m), _) : Og(null, null)), D ? (M !== void 0 && (W.className = t0(W.className, M)), g !== void 0 && (W.style = df(W.style, g)), W) : qn;
}
function P1(c) {
  return Array.isArray(c) ? R1(c) : yf(void 0, c);
}
const ep = /* @__PURE__ */ Symbol.for("react.lazy");
function tp(c) {
  if ((c == null ? void 0 : c.$$typeof) !== ep) return c;
  const f = j.Children.toArray(c)[0];
  return j.isValidElement(f) ? f : c;
}
function lp(c, f, m, o) {
  if (f) {
    if (typeof f == "function") return f(m, o);
    const p = yf(m, f.props);
    return p.ref = m.ref, j.cloneElement(f, p);
  }
  return ap(c, m);
}
function ap(c, f) {
  return c === "button" ? j.createElement("button", { type: "button", ...f, key: f.key }) : c === "img" ? j.createElement("img", { alt: "", ...f, key: f.key }) : j.createElement(c, f);
}
const np = j.forwardRef(function(f, m) {
  const { render: o, className: p, disabled: T = false, focusableWhenDisabled: _ = false, nativeButton: A = true, style: X, ...D } = f, { getButtonProps: M, buttonRef: g } = V1({ disabled: T, focusableWhenDisabled: _, native: A });
  return i0("button", f, { state: { disabled: T }, ref: [m, g], props: [D, M] });
});
function c0(c) {
  var f, m, o = "";
  if (typeof c == "string" || typeof c == "number") o += c;
  else if (typeof c == "object") if (Array.isArray(c)) {
    var p = c.length;
    for (f = 0; f < p; f++) c[f] && (m = c0(c[f])) && (o && (o += " "), o += m);
  } else for (m in c) c[m] && (o && (o += " "), o += m);
  return o;
}
function r0() {
  for (var c, f, m = 0, o = "", p = arguments.length; m < p; m++) (c = arguments[m]) && (f = c0(c)) && (o && (o += " "), o += f);
  return o;
}
const Dg = (c) => typeof c == "boolean" ? `${c}` : c === 0 ? "0" : c, Ug = r0, up = (c, f) => (m) => {
  var o;
  if ((f == null ? void 0 : f.variants) == null) return Ug(c, m == null ? void 0 : m.class, m == null ? void 0 : m.className);
  const { variants: p, defaultVariants: T } = f, _ = Object.keys(p).map((D) => {
    const M = m == null ? void 0 : m[D], g = T == null ? void 0 : T[D];
    if (M === null) return null;
    const q = Dg(M) || Dg(g);
    return p[D][q];
  }), A = m && Object.entries(m).reduce((D, M) => {
    let [g, q] = M;
    return q === void 0 || (D[g] = q), D;
  }, {}), X = f == null || (o = f.compoundVariants) === null || o === void 0 ? void 0 : o.reduce((D, M) => {
    let { class: g, className: q, ...J } = M;
    return Object.entries(J).every((W) => {
      let [K, Q] = W;
      return Array.isArray(Q) ? Q.includes({ ...T, ...A }[K]) : { ...T, ...A }[K] === Q;
    }) ? [...D, g, q] : D;
  }, []);
  return Ug(c, _, X, m == null ? void 0 : m.class, m == null ? void 0 : m.className);
}, pf = "-", ip = (c) => {
  const f = rp(c), { conflictingClassGroups: m, conflictingClassGroupModifiers: o } = c;
  return { getClassGroupId: (_) => {
    const A = _.split(pf);
    return A[0] === "" && A.length !== 1 && A.shift(), s0(A, f) || cp(_);
  }, getConflictingClassGroupIds: (_, A) => {
    const X = m[_] || [];
    return A && o[_] ? [...X, ...o[_]] : X;
  } };
}, s0 = (c, f) => {
  var _;
  if (c.length === 0) return f.classGroupId;
  const m = c[0], o = f.nextPart.get(m), p = o ? s0(c.slice(1), o) : void 0;
  if (p) return p;
  if (f.validators.length === 0) return;
  const T = c.join(pf);
  return (_ = f.validators.find(({ validator: A }) => A(T))) == null ? void 0 : _.classGroupId;
}, Hg = /^\[(.+)\]$/, cp = (c) => {
  if (Hg.test(c)) {
    const f = Hg.exec(c)[1], m = f == null ? void 0 : f.substring(0, f.indexOf(":"));
    if (m) return "arbitrary.." + m;
  }
}, rp = (c) => {
  const { theme: f, prefix: m } = c, o = { nextPart: /* @__PURE__ */ new Map(), validators: [] };
  return op(Object.entries(c.classGroups), m).forEach(([T, _]) => {
    mf(_, o, T, f);
  }), o;
}, mf = (c, f, m, o) => {
  c.forEach((p) => {
    if (typeof p == "string") {
      const T = p === "" ? f : qg(f, p);
      T.classGroupId = m;
      return;
    }
    if (typeof p == "function") {
      if (sp(p)) {
        mf(p(o), f, m, o);
        return;
      }
      f.validators.push({ validator: p, classGroupId: m });
      return;
    }
    Object.entries(p).forEach(([T, _]) => {
      mf(_, qg(f, T), m, o);
    });
  });
}, qg = (c, f) => {
  let m = c;
  return f.split(pf).forEach((o) => {
    m.nextPart.has(o) || m.nextPart.set(o, { nextPart: /* @__PURE__ */ new Map(), validators: [] }), m = m.nextPart.get(o);
  }), m;
}, sp = (c) => c.isThemeGetter, op = (c, f) => f ? c.map(([m, o]) => {
  const p = o.map((T) => typeof T == "string" ? f + T : typeof T == "object" ? Object.fromEntries(Object.entries(T).map(([_, A]) => [f + _, A])) : T);
  return [m, p];
}) : c, fp = (c) => {
  if (c < 1) return { get: () => {
  }, set: () => {
  } };
  let f = 0, m = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  const p = (T, _) => {
    m.set(T, _), f++, f > c && (f = 0, o = m, m = /* @__PURE__ */ new Map());
  };
  return { get(T) {
    let _ = m.get(T);
    if (_ !== void 0) return _;
    if ((_ = o.get(T)) !== void 0) return p(T, _), _;
  }, set(T, _) {
    m.has(T) ? m.set(T, _) : p(T, _);
  } };
}, o0 = "!", dp = (c) => {
  const { separator: f, experimentalParseClassName: m } = c, o = f.length === 1, p = f[0], T = f.length, _ = (A) => {
    const X = [];
    let D = 0, M = 0, g;
    for (let Q = 0; Q < A.length; Q++) {
      let P = A[Q];
      if (D === 0) {
        if (P === p && (o || A.slice(Q, Q + T) === f)) {
          X.push(A.slice(M, Q)), M = Q + T;
          continue;
        }
        if (P === "/") {
          g = Q;
          continue;
        }
      }
      P === "[" ? D++ : P === "]" && D--;
    }
    const q = X.length === 0 ? A : A.substring(M), J = q.startsWith(o0), W = J ? q.substring(1) : q, K = g && g > M ? g - M : void 0;
    return { modifiers: X, hasImportantModifier: J, baseClassName: W, maybePostfixModifierPosition: K };
  };
  return m ? (A) => m({ className: A, parseClassName: _ }) : _;
}, mp = (c) => {
  if (c.length <= 1) return c;
  const f = [];
  let m = [];
  return c.forEach((o) => {
    o[0] === "[" ? (f.push(...m.sort(), o), m = []) : m.push(o);
  }), f.push(...m.sort()), f;
}, hp = (c) => ({ cache: fp(c.cacheSize), parseClassName: dp(c), ...ip(c) }), gp = /\s+/, vp = (c, f) => {
  const { parseClassName: m, getClassGroupId: o, getConflictingClassGroupIds: p } = f, T = [], _ = c.trim().split(gp);
  let A = "";
  for (let X = _.length - 1; X >= 0; X -= 1) {
    const D = _[X], { modifiers: M, hasImportantModifier: g, baseClassName: q, maybePostfixModifierPosition: J } = m(D);
    let W = !!J, K = o(W ? q.substring(0, J) : q);
    if (!K) {
      if (!W) {
        A = D + (A.length > 0 ? " " + A : A);
        continue;
      }
      if (K = o(q), !K) {
        A = D + (A.length > 0 ? " " + A : A);
        continue;
      }
      W = false;
    }
    const Q = mp(M).join(":"), P = g ? Q + o0 : Q, F = P + K;
    if (T.includes(F)) continue;
    T.push(F);
    const ne = p(K, W);
    for (let Y = 0; Y < ne.length; ++Y) {
      const oe = ne[Y];
      T.push(P + oe);
    }
    A = D + (A.length > 0 ? " " + A : A);
  }
  return A;
};
function yp() {
  let c = 0, f, m, o = "";
  for (; c < arguments.length; ) (f = arguments[c++]) && (m = f0(f)) && (o && (o += " "), o += m);
  return o;
}
const f0 = (c) => {
  if (typeof c == "string") return c;
  let f, m = "";
  for (let o = 0; o < c.length; o++) c[o] && (f = f0(c[o])) && (m && (m += " "), m += f);
  return m;
};
function pp(c, ...f) {
  let m, o, p, T = _;
  function _(X) {
    const D = f.reduce((M, g) => g(M), c());
    return m = hp(D), o = m.cache.get, p = m.cache.set, T = A, A(X);
  }
  function A(X) {
    const D = o(X);
    if (D) return D;
    const M = vp(X, m);
    return p(X, M), M;
  }
  return function() {
    return T(yp.apply(null, arguments));
  };
}
const vt = (c) => {
  const f = (m) => m[c] || [];
  return f.isThemeGetter = true, f;
}, d0 = /^\[(?:([a-z-]+):)?(.+)\]$/i, bp = /^\d+\/\d+$/, xp = /* @__PURE__ */ new Set(["px", "full", "screen"]), Sp = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Tp = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, Np = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/, Ep = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, zp = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, ya = (c) => Ou(c) || xp.has(c) || bp.test(c), en = (c) => Du(c, "length", Rp), Ou = (c) => !!c && !Number.isNaN(Number(c)), rf = (c) => Du(c, "number", Ou), Di = (c) => !!c && Number.isInteger(Number(c)), jp = (c) => c.endsWith("%") && Ou(c.slice(0, -1)), Ye = (c) => d0.test(c), tn = (c) => Sp.test(c), Cp = /* @__PURE__ */ new Set(["length", "size", "percentage"]), _p = (c) => Du(c, Cp, m0), Mp = (c) => Du(c, "position", m0), Ap = /* @__PURE__ */ new Set(["image", "url"]), wp = (c) => Du(c, Ap, Up), Op = (c) => Du(c, "", Dp), Ui = () => true, Du = (c, f, m) => {
  const o = d0.exec(c);
  return o ? o[1] ? typeof f == "string" ? o[1] === f : f.has(o[1]) : m(o[2]) : false;
}, Rp = (c) => Tp.test(c) && !Np.test(c), m0 = () => false, Dp = (c) => Ep.test(c), Up = (c) => zp.test(c), Hp = () => {
  const c = vt("colors"), f = vt("spacing"), m = vt("blur"), o = vt("brightness"), p = vt("borderColor"), T = vt("borderRadius"), _ = vt("borderSpacing"), A = vt("borderWidth"), X = vt("contrast"), D = vt("grayscale"), M = vt("hueRotate"), g = vt("invert"), q = vt("gap"), J = vt("gradientColorStops"), W = vt("gradientColorStopPositions"), K = vt("inset"), Q = vt("margin"), P = vt("opacity"), F = vt("padding"), ne = vt("saturate"), Y = vt("scale"), oe = vt("sepia"), Z = vt("skew"), ee = vt("space"), $ = vt("translate"), ve = () => ["auto", "contain", "none"], be = () => ["auto", "hidden", "clip", "visible", "scroll"], Re = () => ["auto", Ye, f], ie = () => [Ye, f], lt = () => ["", ya, en], it = () => ["auto", Ou, Ye], Ve = () => ["bottom", "center", "left", "left-bottom", "left-top", "right", "right-bottom", "right-top", "top"], G = () => ["solid", "dashed", "dotted", "double", "none"], ce = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], L = () => ["start", "end", "center", "between", "around", "evenly", "stretch"], te = () => ["", "0", Ye], C = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], k = () => [Ou, Ye];
  return { cacheSize: 500, separator: ":", theme: { colors: [Ui], spacing: [ya, en], blur: ["none", "", tn, Ye], brightness: k(), borderColor: [c], borderRadius: ["none", "", "full", tn, Ye], borderSpacing: ie(), borderWidth: lt(), contrast: k(), grayscale: te(), hueRotate: k(), invert: te(), gap: ie(), gradientColorStops: [c], gradientColorStopPositions: [jp, en], inset: Re(), margin: Re(), opacity: k(), padding: ie(), saturate: k(), scale: k(), sepia: te(), skew: k(), space: ie(), translate: ie() }, classGroups: { aspect: [{ aspect: ["auto", "square", "video", Ye] }], container: ["container"], columns: [{ columns: [tn] }], "break-after": [{ "break-after": C() }], "break-before": [{ "break-before": C() }], "break-inside": [{ "break-inside": ["auto", "avoid", "avoid-page", "avoid-column"] }], "box-decoration": [{ "box-decoration": ["slice", "clone"] }], box: [{ box: ["border", "content"] }], display: ["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"], float: [{ float: ["right", "left", "none", "start", "end"] }], clear: [{ clear: ["left", "right", "both", "none", "start", "end"] }], isolation: ["isolate", "isolation-auto"], "object-fit": [{ object: ["contain", "cover", "fill", "none", "scale-down"] }], "object-position": [{ object: [...Ve(), Ye] }], overflow: [{ overflow: be() }], "overflow-x": [{ "overflow-x": be() }], "overflow-y": [{ "overflow-y": be() }], overscroll: [{ overscroll: ve() }], "overscroll-x": [{ "overscroll-x": ve() }], "overscroll-y": [{ "overscroll-y": ve() }], position: ["static", "fixed", "absolute", "relative", "sticky"], inset: [{ inset: [K] }], "inset-x": [{ "inset-x": [K] }], "inset-y": [{ "inset-y": [K] }], start: [{ start: [K] }], end: [{ end: [K] }], top: [{ top: [K] }], right: [{ right: [K] }], bottom: [{ bottom: [K] }], left: [{ left: [K] }], visibility: ["visible", "invisible", "collapse"], z: [{ z: ["auto", Di, Ye] }], basis: [{ basis: Re() }], "flex-direction": [{ flex: ["row", "row-reverse", "col", "col-reverse"] }], "flex-wrap": [{ flex: ["wrap", "wrap-reverse", "nowrap"] }], flex: [{ flex: ["1", "auto", "initial", "none", Ye] }], grow: [{ grow: te() }], shrink: [{ shrink: te() }], order: [{ order: ["first", "last", "none", Di, Ye] }], "grid-cols": [{ "grid-cols": [Ui] }], "col-start-end": [{ col: ["auto", { span: ["full", Di, Ye] }, Ye] }], "col-start": [{ "col-start": it() }], "col-end": [{ "col-end": it() }], "grid-rows": [{ "grid-rows": [Ui] }], "row-start-end": [{ row: ["auto", { span: [Di, Ye] }, Ye] }], "row-start": [{ "row-start": it() }], "row-end": [{ "row-end": it() }], "grid-flow": [{ "grid-flow": ["row", "col", "dense", "row-dense", "col-dense"] }], "auto-cols": [{ "auto-cols": ["auto", "min", "max", "fr", Ye] }], "auto-rows": [{ "auto-rows": ["auto", "min", "max", "fr", Ye] }], gap: [{ gap: [q] }], "gap-x": [{ "gap-x": [q] }], "gap-y": [{ "gap-y": [q] }], "justify-content": [{ justify: ["normal", ...L()] }], "justify-items": [{ "justify-items": ["start", "end", "center", "stretch"] }], "justify-self": [{ "justify-self": ["auto", "start", "end", "center", "stretch"] }], "align-content": [{ content: ["normal", ...L(), "baseline"] }], "align-items": [{ items: ["start", "end", "center", "baseline", "stretch"] }], "align-self": [{ self: ["auto", "start", "end", "center", "stretch", "baseline"] }], "place-content": [{ "place-content": [...L(), "baseline"] }], "place-items": [{ "place-items": ["start", "end", "center", "baseline", "stretch"] }], "place-self": [{ "place-self": ["auto", "start", "end", "center", "stretch"] }], p: [{ p: [F] }], px: [{ px: [F] }], py: [{ py: [F] }], ps: [{ ps: [F] }], pe: [{ pe: [F] }], pt: [{ pt: [F] }], pr: [{ pr: [F] }], pb: [{ pb: [F] }], pl: [{ pl: [F] }], m: [{ m: [Q] }], mx: [{ mx: [Q] }], my: [{ my: [Q] }], ms: [{ ms: [Q] }], me: [{ me: [Q] }], mt: [{ mt: [Q] }], mr: [{ mr: [Q] }], mb: [{ mb: [Q] }], ml: [{ ml: [Q] }], "space-x": [{ "space-x": [ee] }], "space-x-reverse": ["space-x-reverse"], "space-y": [{ "space-y": [ee] }], "space-y-reverse": ["space-y-reverse"], w: [{ w: ["auto", "min", "max", "fit", "svw", "lvw", "dvw", Ye, f] }], "min-w": [{ "min-w": [Ye, f, "min", "max", "fit"] }], "max-w": [{ "max-w": [Ye, f, "none", "full", "min", "max", "fit", "prose", { screen: [tn] }, tn] }], h: [{ h: [Ye, f, "auto", "min", "max", "fit", "svh", "lvh", "dvh"] }], "min-h": [{ "min-h": [Ye, f, "min", "max", "fit", "svh", "lvh", "dvh"] }], "max-h": [{ "max-h": [Ye, f, "min", "max", "fit", "svh", "lvh", "dvh"] }], size: [{ size: [Ye, f, "auto", "min", "max", "fit"] }], "font-size": [{ text: ["base", tn, en] }], "font-smoothing": ["antialiased", "subpixel-antialiased"], "font-style": ["italic", "not-italic"], "font-weight": [{ font: ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black", rf] }], "font-family": [{ font: [Ui] }], "fvn-normal": ["normal-nums"], "fvn-ordinal": ["ordinal"], "fvn-slashed-zero": ["slashed-zero"], "fvn-figure": ["lining-nums", "oldstyle-nums"], "fvn-spacing": ["proportional-nums", "tabular-nums"], "fvn-fraction": ["diagonal-fractions", "stacked-fractions"], tracking: [{ tracking: ["tighter", "tight", "normal", "wide", "wider", "widest", Ye] }], "line-clamp": [{ "line-clamp": ["none", Ou, rf] }], leading: [{ leading: ["none", "tight", "snug", "normal", "relaxed", "loose", ya, Ye] }], "list-image": [{ "list-image": ["none", Ye] }], "list-style-type": [{ list: ["none", "disc", "decimal", Ye] }], "list-style-position": [{ list: ["inside", "outside"] }], "placeholder-color": [{ placeholder: [c] }], "placeholder-opacity": [{ "placeholder-opacity": [P] }], "text-alignment": [{ text: ["left", "center", "right", "justify", "start", "end"] }], "text-color": [{ text: [c] }], "text-opacity": [{ "text-opacity": [P] }], "text-decoration": ["underline", "overline", "line-through", "no-underline"], "text-decoration-style": [{ decoration: [...G(), "wavy"] }], "text-decoration-thickness": [{ decoration: ["auto", "from-font", ya, en] }], "underline-offset": [{ "underline-offset": ["auto", ya, Ye] }], "text-decoration-color": [{ decoration: [c] }], "text-transform": ["uppercase", "lowercase", "capitalize", "normal-case"], "text-overflow": ["truncate", "text-ellipsis", "text-clip"], "text-wrap": [{ text: ["wrap", "nowrap", "balance", "pretty"] }], indent: [{ indent: ie() }], "vertical-align": [{ align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", Ye] }], whitespace: [{ whitespace: ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"] }], break: [{ break: ["normal", "words", "all", "keep"] }], hyphens: [{ hyphens: ["none", "manual", "auto"] }], content: [{ content: ["none", Ye] }], "bg-attachment": [{ bg: ["fixed", "local", "scroll"] }], "bg-clip": [{ "bg-clip": ["border", "padding", "content", "text"] }], "bg-opacity": [{ "bg-opacity": [P] }], "bg-origin": [{ "bg-origin": ["border", "padding", "content"] }], "bg-position": [{ bg: [...Ve(), Mp] }], "bg-repeat": [{ bg: ["no-repeat", { repeat: ["", "x", "y", "round", "space"] }] }], "bg-size": [{ bg: ["auto", "cover", "contain", _p] }], "bg-image": [{ bg: ["none", { "gradient-to": ["t", "tr", "r", "br", "b", "bl", "l", "tl"] }, wp] }], "bg-color": [{ bg: [c] }], "gradient-from-pos": [{ from: [W] }], "gradient-via-pos": [{ via: [W] }], "gradient-to-pos": [{ to: [W] }], "gradient-from": [{ from: [J] }], "gradient-via": [{ via: [J] }], "gradient-to": [{ to: [J] }], rounded: [{ rounded: [T] }], "rounded-s": [{ "rounded-s": [T] }], "rounded-e": [{ "rounded-e": [T] }], "rounded-t": [{ "rounded-t": [T] }], "rounded-r": [{ "rounded-r": [T] }], "rounded-b": [{ "rounded-b": [T] }], "rounded-l": [{ "rounded-l": [T] }], "rounded-ss": [{ "rounded-ss": [T] }], "rounded-se": [{ "rounded-se": [T] }], "rounded-ee": [{ "rounded-ee": [T] }], "rounded-es": [{ "rounded-es": [T] }], "rounded-tl": [{ "rounded-tl": [T] }], "rounded-tr": [{ "rounded-tr": [T] }], "rounded-br": [{ "rounded-br": [T] }], "rounded-bl": [{ "rounded-bl": [T] }], "border-w": [{ border: [A] }], "border-w-x": [{ "border-x": [A] }], "border-w-y": [{ "border-y": [A] }], "border-w-s": [{ "border-s": [A] }], "border-w-e": [{ "border-e": [A] }], "border-w-t": [{ "border-t": [A] }], "border-w-r": [{ "border-r": [A] }], "border-w-b": [{ "border-b": [A] }], "border-w-l": [{ "border-l": [A] }], "border-opacity": [{ "border-opacity": [P] }], "border-style": [{ border: [...G(), "hidden"] }], "divide-x": [{ "divide-x": [A] }], "divide-x-reverse": ["divide-x-reverse"], "divide-y": [{ "divide-y": [A] }], "divide-y-reverse": ["divide-y-reverse"], "divide-opacity": [{ "divide-opacity": [P] }], "divide-style": [{ divide: G() }], "border-color": [{ border: [p] }], "border-color-x": [{ "border-x": [p] }], "border-color-y": [{ "border-y": [p] }], "border-color-s": [{ "border-s": [p] }], "border-color-e": [{ "border-e": [p] }], "border-color-t": [{ "border-t": [p] }], "border-color-r": [{ "border-r": [p] }], "border-color-b": [{ "border-b": [p] }], "border-color-l": [{ "border-l": [p] }], "divide-color": [{ divide: [p] }], "outline-style": [{ outline: ["", ...G()] }], "outline-offset": [{ "outline-offset": [ya, Ye] }], "outline-w": [{ outline: [ya, en] }], "outline-color": [{ outline: [c] }], "ring-w": [{ ring: lt() }], "ring-w-inset": ["ring-inset"], "ring-color": [{ ring: [c] }], "ring-opacity": [{ "ring-opacity": [P] }], "ring-offset-w": [{ "ring-offset": [ya, en] }], "ring-offset-color": [{ "ring-offset": [c] }], shadow: [{ shadow: ["", "inner", "none", tn, Op] }], "shadow-color": [{ shadow: [Ui] }], opacity: [{ opacity: [P] }], "mix-blend": [{ "mix-blend": [...ce(), "plus-lighter", "plus-darker"] }], "bg-blend": [{ "bg-blend": ce() }], filter: [{ filter: ["", "none"] }], blur: [{ blur: [m] }], brightness: [{ brightness: [o] }], contrast: [{ contrast: [X] }], "drop-shadow": [{ "drop-shadow": ["", "none", tn, Ye] }], grayscale: [{ grayscale: [D] }], "hue-rotate": [{ "hue-rotate": [M] }], invert: [{ invert: [g] }], saturate: [{ saturate: [ne] }], sepia: [{ sepia: [oe] }], "backdrop-filter": [{ "backdrop-filter": ["", "none"] }], "backdrop-blur": [{ "backdrop-blur": [m] }], "backdrop-brightness": [{ "backdrop-brightness": [o] }], "backdrop-contrast": [{ "backdrop-contrast": [X] }], "backdrop-grayscale": [{ "backdrop-grayscale": [D] }], "backdrop-hue-rotate": [{ "backdrop-hue-rotate": [M] }], "backdrop-invert": [{ "backdrop-invert": [g] }], "backdrop-opacity": [{ "backdrop-opacity": [P] }], "backdrop-saturate": [{ "backdrop-saturate": [ne] }], "backdrop-sepia": [{ "backdrop-sepia": [oe] }], "border-collapse": [{ border: ["collapse", "separate"] }], "border-spacing": [{ "border-spacing": [_] }], "border-spacing-x": [{ "border-spacing-x": [_] }], "border-spacing-y": [{ "border-spacing-y": [_] }], "table-layout": [{ table: ["auto", "fixed"] }], caption: [{ caption: ["top", "bottom"] }], transition: [{ transition: ["none", "all", "", "colors", "opacity", "shadow", "transform", Ye] }], duration: [{ duration: k() }], ease: [{ ease: ["linear", "in", "out", "in-out", Ye] }], delay: [{ delay: k() }], animate: [{ animate: ["none", "spin", "ping", "pulse", "bounce", Ye] }], transform: [{ transform: ["", "gpu", "none"] }], scale: [{ scale: [Y] }], "scale-x": [{ "scale-x": [Y] }], "scale-y": [{ "scale-y": [Y] }], rotate: [{ rotate: [Di, Ye] }], "translate-x": [{ "translate-x": [$] }], "translate-y": [{ "translate-y": [$] }], "skew-x": [{ "skew-x": [Z] }], "skew-y": [{ "skew-y": [Z] }], "transform-origin": [{ origin: ["center", "top", "top-right", "right", "bottom-right", "bottom", "bottom-left", "left", "top-left", Ye] }], accent: [{ accent: ["auto", c] }], appearance: [{ appearance: ["none", "auto"] }], cursor: [{ cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", Ye] }], "caret-color": [{ caret: [c] }], "pointer-events": [{ "pointer-events": ["none", "auto"] }], resize: [{ resize: ["none", "y", "x", ""] }], "scroll-behavior": [{ scroll: ["auto", "smooth"] }], "scroll-m": [{ "scroll-m": ie() }], "scroll-mx": [{ "scroll-mx": ie() }], "scroll-my": [{ "scroll-my": ie() }], "scroll-ms": [{ "scroll-ms": ie() }], "scroll-me": [{ "scroll-me": ie() }], "scroll-mt": [{ "scroll-mt": ie() }], "scroll-mr": [{ "scroll-mr": ie() }], "scroll-mb": [{ "scroll-mb": ie() }], "scroll-ml": [{ "scroll-ml": ie() }], "scroll-p": [{ "scroll-p": ie() }], "scroll-px": [{ "scroll-px": ie() }], "scroll-py": [{ "scroll-py": ie() }], "scroll-ps": [{ "scroll-ps": ie() }], "scroll-pe": [{ "scroll-pe": ie() }], "scroll-pt": [{ "scroll-pt": ie() }], "scroll-pr": [{ "scroll-pr": ie() }], "scroll-pb": [{ "scroll-pb": ie() }], "scroll-pl": [{ "scroll-pl": ie() }], "snap-align": [{ snap: ["start", "end", "center", "align-none"] }], "snap-stop": [{ snap: ["normal", "always"] }], "snap-type": [{ snap: ["none", "x", "y", "both"] }], "snap-strictness": [{ snap: ["mandatory", "proximity"] }], touch: [{ touch: ["auto", "none", "manipulation"] }], "touch-x": [{ "touch-pan": ["x", "left", "right"] }], "touch-y": [{ "touch-pan": ["y", "up", "down"] }], "touch-pz": ["touch-pinch-zoom"], select: [{ select: ["none", "text", "all", "auto"] }], "will-change": [{ "will-change": ["auto", "scroll", "contents", "transform", Ye] }], fill: [{ fill: [c, "none"] }], "stroke-w": [{ stroke: [ya, en, rf] }], stroke: [{ stroke: [c, "none"] }], sr: ["sr-only", "not-sr-only"], "forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }] }, conflictingClassGroups: { overflow: ["overflow-x", "overflow-y"], overscroll: ["overscroll-x", "overscroll-y"], inset: ["inset-x", "inset-y", "start", "end", "top", "right", "bottom", "left"], "inset-x": ["right", "left"], "inset-y": ["top", "bottom"], flex: ["basis", "grow", "shrink"], gap: ["gap-x", "gap-y"], p: ["px", "py", "ps", "pe", "pt", "pr", "pb", "pl"], px: ["pr", "pl"], py: ["pt", "pb"], m: ["mx", "my", "ms", "me", "mt", "mr", "mb", "ml"], mx: ["mr", "ml"], my: ["mt", "mb"], size: ["w", "h"], "font-size": ["leading"], "fvn-normal": ["fvn-ordinal", "fvn-slashed-zero", "fvn-figure", "fvn-spacing", "fvn-fraction"], "fvn-ordinal": ["fvn-normal"], "fvn-slashed-zero": ["fvn-normal"], "fvn-figure": ["fvn-normal"], "fvn-spacing": ["fvn-normal"], "fvn-fraction": ["fvn-normal"], "line-clamp": ["display", "overflow"], rounded: ["rounded-s", "rounded-e", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-ss", "rounded-se", "rounded-ee", "rounded-es", "rounded-tl", "rounded-tr", "rounded-br", "rounded-bl"], "rounded-s": ["rounded-ss", "rounded-es"], "rounded-e": ["rounded-se", "rounded-ee"], "rounded-t": ["rounded-tl", "rounded-tr"], "rounded-r": ["rounded-tr", "rounded-br"], "rounded-b": ["rounded-br", "rounded-bl"], "rounded-l": ["rounded-tl", "rounded-bl"], "border-spacing": ["border-spacing-x", "border-spacing-y"], "border-w": ["border-w-s", "border-w-e", "border-w-t", "border-w-r", "border-w-b", "border-w-l"], "border-w-x": ["border-w-r", "border-w-l"], "border-w-y": ["border-w-t", "border-w-b"], "border-color": ["border-color-s", "border-color-e", "border-color-t", "border-color-r", "border-color-b", "border-color-l"], "border-color-x": ["border-color-r", "border-color-l"], "border-color-y": ["border-color-t", "border-color-b"], "scroll-m": ["scroll-mx", "scroll-my", "scroll-ms", "scroll-me", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"], "scroll-mx": ["scroll-mr", "scroll-ml"], "scroll-my": ["scroll-mt", "scroll-mb"], "scroll-p": ["scroll-px", "scroll-py", "scroll-ps", "scroll-pe", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"], "scroll-px": ["scroll-pr", "scroll-pl"], "scroll-py": ["scroll-pt", "scroll-pb"], touch: ["touch-x", "touch-y", "touch-pz"], "touch-x": ["touch"], "touch-y": ["touch"], "touch-pz": ["touch"] }, conflictingClassGroupModifiers: { "font-size": ["leading"] } };
}, qp = pp(Hp), Gt = (...c) => qp(r0(c)), Bp = up("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", { variants: { variant: { default: "bg-primary text-primary-foreground hover:bg-primary/80", outline: "border-border bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground", secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground", ghost: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground", destructive: "bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-destructive focus-visible:border-destructive/40 dark:hover:bg-destructive/30", link: "text-primary underline-offset-4 hover:underline" }, size: { default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2", xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3", sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5", lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2", icon: "size-8", "icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3", "icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg", "icon-lg": "size-9" } }, defaultVariants: { variant: "default", size: "default" } });
function se({ className: c, variant: f = "default", size: m = "default", ...o }) {
  return r.jsx(np, { "data-slot": "button", className: Gt(Bp({ variant: f, size: m, className: c })), ...o });
}
const Yp = "data-valid", Lp = "data-invalid", Vp = { badInput: false, customError: false, patternMismatch: false, rangeOverflow: false, rangeUnderflow: false, stepMismatch: false, tooLong: false, tooShort: false, typeMismatch: false, valid: null, valueMissing: false }, Gp = { valid: null, touched: false, dirty: false, filled: false, focused: false }, Xp = { disabled: false, ...Gp }, kp = { valid(c) {
  return c === null ? null : c ? { [Yp]: "" } : { [Lp]: "" };
} }, Qp = { invalid: void 0, name: void 0, validityData: { state: Vp, errors: [], error: "", value: "", initialValue: null }, setValidityData: tl, disabled: void 0, setTouched: tl, setDirty: tl, setFilled: tl, setFocused: tl, focusOwnerRef: { current: void 0 }, validationMode: "onSubmit", shouldValidateOnChange: () => false, state: Xp, registerFieldControl: tl, validation: { getValidationProps: (c, f = qn) => f, inputRef: { current: null }, registeredInputs: /* @__PURE__ */ new Map(), registerInput: tl, getInputControl: () => null, commit: async () => {
}, change: tl } }, Zp = j.createContext(Qp);
function bf(c = true) {
  const f = j.useContext(Zp);
  if (f.setValidityData === tl && !c) throw new Error(a0(28));
  return f;
}
const Kp = j.createContext({ elementRef: { current: null }, formRef: { current: { fields: /* @__PURE__ */ new Map() } }, errors: {}, clearErrors: tl, validationMode: "onSubmit", submitCountRef: { current: 0 } });
function Jp() {
  return j.useContext(Kp);
}
function $p() {
  const [, c] = j.useState({});
  return j.useCallback(() => {
    c({});
  }, []);
}
let Bg = 0;
function Fp(c, f = "mui") {
  const m = j.useRef(void 0), o = $p(), p = c ?? m.current;
  return j.useEffect(() => {
    m.current == null && (Bg += 1, m.current = `${f}-${Bg}`, o());
  }, [c, f, o]), p;
}
const Yg = vf.useId;
function Ip(c, f) {
  if (Yg !== void 0) {
    const m = Yg();
    return c ?? (f ? `${f}-${m}` : m);
  }
  return Fp(c, f);
}
function Wp(c) {
  return Ip(c, "base-ui");
}
const Pp = j.createContext({ controlId: void 0, registerControlId: tl, resetControlId: tl, labelId: void 0, setLabelId: tl, messageIds: [], setMessageIds: tl, getDescriptionProps: (c) => c });
function h0() {
  return j.useContext(Pp);
}
function eb(c = {}) {
  const { id: f, enabled: m = true } = c, { controlId: o, registerControlId: p, resetControlId: T } = h0(), _ = Wp(), A = Ru(() => /* @__PURE__ */ Symbol()), X = j.useRef(false), D = j.useRef(false), M = Bi(() => {
    !X.current || p === tl || (X.current = false, p(A.current, void 0));
  });
  return ln(() => {
    if (!m || p === tl) {
      M();
      return;
    }
    let g;
    if (f !== void 0) D.current = true, g = f;
    else if (D.current) g = _;
    else {
      T();
      return;
    }
    if (g === void 0) {
      M();
      return;
    }
    X.current = true, p(A.current, g);
  }, [f, m, p, T, _, A, M]), ln(() => M, [M]), (m ? o : void 0) ?? f ?? _;
}
function tb(c) {
  j.useEffect(c, J1);
}
const Hi = 0;
class xf {
  constructor() {
    gr(this, "currentId", Hi);
    gr(this, "clear", () => {
      this.currentId !== Hi && (clearTimeout(this.currentId), this.currentId = Hi);
    });
    gr(this, "disposeEffect", () => this.clear);
  }
  static create() {
    return new xf();
  }
  start(f, m) {
    this.clear(), this.currentId = setTimeout(() => {
      this.currentId = Hi, m();
    }, f);
  }
  isStarted() {
    return this.currentId !== Hi;
  }
}
function lb() {
  const c = Ru(xf.create).current;
  return tb(c.disposeEffect), c;
}
function ab(c, f, m) {
  const { setFocused: o, focusOwnerRef: p } = bf(), T = Bi((_) => {
    (_ ? !c : p.current === T) && (p.current = _ && T, o(_));
  });
  return ln(() => {
    const _ = f.current, A = _ == null ? void 0 : _.getRootNode();
    return (A == null ? void 0 : A.activeElement) === _ && T(true), () => T(false);
  }, [c, f, T]), T;
}
function nb(c, f, m, o, p = true, T) {
  const { registerFieldControl: _ } = bf(), A = Ru(() => /* @__PURE__ */ Symbol());
  ln(() => {
    const X = A.current;
    if (!p) {
      _(X, void 0);
      return;
    }
    _(X, { controlRef: c, getValue: o, id: f, name: T, value: m });
  }, [c, p, o, f, T, _, A, m]), ln(() => {
    const X = A.current;
    return () => {
      _(X, void 0);
    };
  }, [_, A]);
}
function ub(c, f) {
  const m = j.useRef(c), o = Bi(f);
  ln(() => {
    m.current !== c && o(m.current), m.current = c;
  }, [c, o]);
}
function ib(c, f, m, o) {
  let p = false, T = false;
  const _ = qn;
  return { reason: c, event: f ?? new Event("base-ui"), cancel() {
    p = true;
  }, allowPropagation() {
    T = true;
  }, get isCanceled() {
    return p;
  }, get isPropagationAllowed() {
    return T;
  }, trigger: m, ..._ };
}
const cb = "none", rb = j.forwardRef(function(f, m) {
  const { render: o, className: p, id: T, name: _, value: A, disabled: X = false, onValueChange: D, defaultValue: M, autoFocus: g = false, style: q, ...J } = f, { state: W, name: K, disabled: Q, setTouched: P, setDirty: F, validityData: ne, setFilled: Y, validationMode: oe, validation: Z } = bf(), { clearErrors: ee, elementRef: $, submitCountRef: ve } = Jp(), be = Q || X, Re = K ?? _, ie = { ...W, disabled: be }, { labelId: lt } = h0(), it = eb({ id: T }), Ve = A !== void 0, G = A == null ? void 0 : String(A), ce = Bi(() => {
    var fe;
    return (fe = Z.inputRef.current) == null ? void 0 : fe.value;
  });
  nb(Z.inputRef, it, G, ce, !be, _), ln(() => {
    var De;
    const fe = G ?? ((De = Z.inputRef.current) == null ? void 0 : De.value);
    fe !== void 0 && Y(fe !== "");
  }, [G, M, Z.inputRef, Y]), ub(G, () => {
    G !== void 0 && (ee(Re), F(G !== (ne.initialValue ?? "")), Z.change(G));
  });
  const L = j.useRef(null), te = ab(be, L), C = lb();
  return i0("input", f, { ref: [m, L], state: ie, props: [{ id: it, disabled: be, name: Re, ref: Z.inputRef, "aria-labelledby": lt, autoFocus: g, ...Ve ? { value: A } : { defaultValue: M }, onChange(fe) {
    const De = fe.currentTarget.value, v = ib(cb, fe.nativeEvent);
    D == null || D(De, v), !Ve && (F(De !== (ne.initialValue ?? "")), Y(De !== ""), !fe.nativeEvent.defaultPrevented && !v.isCanceled && (ee(Re), Z.change(De)));
  }, onFocus() {
    te(true);
  }, onBlur(fe) {
    if (P(true), te(false), oe === "onBlur") {
      const De = fe.currentTarget.value;
      Z.commit(De), Ve && queueMicrotask(() => {
        var V;
        const v = (V = Z.inputRef.current) == null ? void 0 : V.value;
        v !== void 0 && v !== De && v !== (ne.initialValue ?? "") && Z.commit(v);
      });
    }
  }, onKeyDown(fe) {
    if (fe.currentTarget.tagName === "INPUT" && fe.key === "Enter") {
      P(true);
      const De = fe.currentTarget.value, v = fe.currentTarget.form;
      if (v && v === $.current && !fe.defaultPrevented) {
        const V = fe.currentTarget, de = ve.current;
        C.start(0, () => {
          ve.current === de && Z.commit(V.value);
        });
      } else Z.commit(De);
    }
  } }, J, (fe) => Z.getValidationProps(be, fe)], stateAttributesMapping: kp });
}), sb = j.forwardRef(function(f, m) {
  return r.jsx(rb, { ref: m, ...f });
});
function il({ className: c, type: f, ...m }) {
  return r.jsx(sb, { type: f, "data-slot": "input", className: Gt("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", c), ...m });
}
function ta({ className: c, size: f = "default", ...m }) {
  return r.jsx("div", { "data-slot": "card", "data-size": f, className: Gt("ring-foreground/10 bg-card text-card-foreground gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm ring-1 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col", c), ...m });
}
const ob = "modulepreload", fb = function(c) {
  return "/" + c;
}, Lg = {}, db = function(f, m, o) {
  let p = Promise.resolve();
  if (m && m.length > 0) {
    let _ = function(D) {
      return Promise.all(D.map((M) => Promise.resolve(M).then((g) => ({ status: "fulfilled", value: g }), (g) => ({ status: "rejected", reason: g }))));
    };
    document.getElementsByTagName("link");
    const A = document.querySelector("meta[property=csp-nonce]"), X = (A == null ? void 0 : A.nonce) || (A == null ? void 0 : A.getAttribute("nonce"));
    p = _(m.map((D) => {
      if (D = fb(D), D in Lg) return;
      Lg[D] = true;
      const M = D.endsWith(".css"), g = M ? '[rel="stylesheet"]' : "";
      if (document.querySelector(`link[href="${D}"]${g}`)) return;
      const q = document.createElement("link");
      if (q.rel = M ? "stylesheet" : ob, M || (q.as = "script"), q.crossOrigin = "", q.href = D, X && q.setAttribute("nonce", X), document.head.appendChild(q), M) return new Promise((J, W) => {
        q.addEventListener("load", J), q.addEventListener("error", () => W(new Error(`Unable to preload CSS for ${D}`)));
      });
    }));
  }
  function T(_) {
    const A = new Event("vite:preloadError", { cancelable: true });
    if (A.payload = _, window.dispatchEvent(A), !A.defaultPrevented) throw _;
  }
  return p.then((_) => {
    for (const A of _ || []) A.status === "rejected" && T(A.reason);
    return f().catch(T);
  });
};
function mb(c) {
  return new Worker("/assets/livekit-client.e2ee.worker-CQyacc0R.js", { name: c == null ? void 0 : c.name });
}
const hb = [{ value: "fg", label: "رنگ متن" }, { value: "#111827", label: "ذغالی" }, { value: "#ef4444", label: "قرمز" }, { value: "#3b82f6", label: "آبی" }, { value: "#22c55e", label: "سبز" }, { value: "#f59e0b", label: "کهربایی" }, { value: "#a855f7", label: "بنفش" }, { value: "#ec4899", label: "صورتی" }], gb = 3840, vb = 2160, Vg = "#111827";
function qi(c, f, m) {
  const [o, p] = c.pts[0], [T, _] = c.pts[c.pts.length - 1], A = o * f, X = p * m, D = T * f, M = _ * m, g = D - A, q = M - X, J = (c.rotation ?? 0) * Math.PI / 180, W = (A + D) / 2, K = (X + M) / 2, Q = W, P = K, F = Math.max(Math.abs(g), Math.abs(q)), ne = Math.min(Math.abs(g), Math.abs(q)), Y = c.shape === "square" ? F : 0, oe = c.shape === "square" ? Y : c.shape === "cube" ? ne : Math.abs(g), Z = c.shape === "square" ? Y : c.shape === "cube" ? ne : Math.abs(q);
  return { left: Math.min(A, D), right: Math.max(A, D), top: Math.min(X, M), bottom: Math.max(X, M), width: oe, height: Z, centerX: Q, centerY: P, rotation: J, startX: A, startY: X, endX: D, endY: M };
}
function Gg(c, f, m, o, p, T, _) {
  const { c: A, w: X, pts: D, shape: M } = f;
  if (D.length) {
    if (c.strokeStyle = A === "fg" ? p : A === "erase" ? T : A, c.lineWidth = X * (A === "erase" ? 4 : 1) * _, c.beginPath(), !M || D.length < 2) D.forEach(([g, q], J) => J ? c.lineTo(g * m, q * o) : c.moveTo(g * m, q * o));
    else {
      const g = qi(f, m, o), q = Math.min(Math.abs(g.endX - g.startX), Math.abs(g.endY - g.startY));
      c.save(), c.translate(g.centerX, g.centerY), c.rotate(g.rotation);
      const J = Math.abs(g.endX - g.startX), W = Math.abs(g.endY - g.startY), K = M === "cube" ? q : J, Q = M === "cube" ? q : W, P = -K / 2, F = -Q / 2;
      if (M === "line" && (c.moveTo(g.startX - g.centerX, g.startY - g.centerY), c.lineTo(g.endX - g.centerX, g.endY - g.centerY)), M === "rectangle" && c.rect(P, F, K, Q), M === "square") {
        const ne = Math.max(K, Q);
        c.rect(-ne / 2, -ne / 2, ne, ne);
      }
      if (M === "ellipse" && c.ellipse(0, 0, K / 2, Q / 2, 0, 0, Math.PI * 2), M === "triangle" && (c.moveTo(0, F), c.lineTo(K / 2, Q / 2), c.lineTo(-K / 2, Q / 2), c.closePath()), M === "cube") {
        const ne = q * 0.24, Y = P + K, oe = F + Q, Z = [[[P + ne, F], [Y, F], [Y - ne, F + ne], [P, F + ne]], [[Y, F], [Y, oe - ne], [Y - ne, oe], [Y - ne, F + ne]], [[P, F + ne], [Y - ne, F + ne], [Y - ne, oe], [P, oe - ne]]];
        c.save(), c.globalAlpha = 0.16, c.fillStyle = c.strokeStyle;
        for (const ee of Z) c.beginPath(), ee.forEach(([$, ve], be) => be ? c.lineTo($, ve) : c.moveTo($, ve)), c.closePath(), c.fill();
        c.globalAlpha = 1, c.beginPath();
        for (const ee of Z) ee.forEach(([$, ve], be) => be ? c.lineTo($, ve) : c.moveTo($, ve)), c.closePath();
        c.stroke(), c.restore();
        return;
      }
      c.restore();
    }
    c.stroke();
  }
}
function yb({ strokes: c, rev: f, active: m, page: o, pageCount: p, canAddPage: T, onPt: _, onEdit: A, onDelete: X, onLayerOrder: D, onClear: M, onPageChange: g }) {
  const q = j.useRef(null), J = j.useRef(null), W = j.useRef(null), K = j.useRef(null), [Q, P] = j.useState("fg"), [F, ne] = j.useState("freehand"), [Y, oe] = j.useState(3), [Z, ee] = j.useState(100), [$, ve] = j.useState(null), [be, Re] = j.useState(null), [ie, lt] = j.useState(false), [it, Ve] = j.useState(false), [G, ce] = j.useState(""), L = j.useRef(null), te = j.useCallback(() => {
    const w = q.current;
    if (!w) return;
    const ae = w.getBoundingClientRect();
    if (!ae.width || !ae.height) return;
    const ze = devicePixelRatio || 1;
    w.width = Math.round(ae.width * ze), w.height = Math.round(ae.height * ze);
    const he = w.getContext("2d");
    if (!he) return;
    he.scale(ze, ze), he.lineCap = "round", he.lineJoin = "round";
    const je = ie ? Vg : "#ffffff", $e = ie ? "#ffffff" : "#0f172a";
    he.fillStyle = je, he.fillRect(0, 0, ae.width, ae.height);
    const xe = $ ? [...c.current.filter((Ae) => Ae.id !== $.id), $] : c.current;
    for (const Ae of xe) Gg(he, Ae, ae.width, ae.height, $e, je, 1);
    const Ce = $ ?? c.current.find((Ae) => Ae.id === be);
    if (Ce != null && Ce.shape) {
      const Ae = qi(Ce, ae.width, ae.height);
      he.save(), he.translate(Ae.centerX, Ae.centerY), he.rotate(Ae.rotation);
      const Pe = Ce.shape === "square" ? Math.max(Ae.width, Ae.height) : Ae.width, et = Ce.shape === "square" ? Math.max(Ae.width, Ae.height) : Ae.height, pt = -Pe / 2, bt = -et / 2;
      he.setLineDash([5, 4]), he.lineWidth = 1, he.strokeStyle = "#0ea5e9", he.strokeRect(pt, bt, Pe, et), he.setLineDash([]);
      for (const [cl, mt] of [[pt, bt], [pt + Pe, bt], [pt, bt + et], [pt + Pe, bt + et]]) he.beginPath(), he.arc(cl, mt, 5, 0, Math.PI * 2), he.fillStyle = "#0ea5e9", he.fill(), he.lineWidth = 2, he.strokeStyle = "#ffffff", he.stroke();
      he.restore();
    }
    if ($ != null && $.shape && !K.current && $.pts.length === 2) {
      const Ae = qi($, ae.width, ae.height);
      for (const [Pe, et, pt] of [[Ae.startX, Ae.startY, "#22c55e"], [Ae.endX, Ae.endY, "#f97316"]]) he.beginPath(), he.arc(Pe, et, 5, 0, Math.PI * 2), he.fillStyle = pt, he.fill(), he.lineWidth = 2, he.strokeStyle = "#ffffff", he.stroke();
    }
  }, [c, $, be, ie]);
  j.useEffect(() => {
    te();
  }, [f, m, te, Z]), j.useEffect(() => {
    const w = q.current;
    if (!w) return;
    const ae = new ResizeObserver(te);
    return ae.observe(w), () => ae.disconnect();
  }, [te]);
  const C = (w) => {
    const ae = w.currentTarget.getBoundingClientRect();
    return [(w.clientX - ae.left) / ae.width, (w.clientY - ae.top) / ae.height];
  }, k = (w, ae, ze, he = 0.018) => {
    if (!w.shape || w.pts.length < 2) return false;
    const je = qi(w, ze.width, ze.height), $e = ae[0] * ze.width - je.centerX, xe = ae[1] * ze.height - je.centerY, Ce = $e * Math.cos(je.rotation) + xe * Math.sin(je.rotation), Ae = -$e * Math.sin(je.rotation) + xe * Math.cos(je.rotation), Pe = w.shape === "square" ? Math.max(je.width, je.height) : je.width, et = w.shape === "square" ? Math.max(je.width, je.height) : je.height;
    return Math.abs(Ce) <= Pe / 2 + he * ze.width && Math.abs(Ae) <= et / 2 + he * ze.height;
  }, fe = (w) => {
    if (F === "select" && be && w !== "select" && w !== "freehand" && w !== "pan") {
      const ae = c.current.find((ze) => ze.id === be);
      ae && A({ ...ae, shape: w });
      return;
    }
    ne(w), w !== "select" && Re(null);
  }, De = (w) => {
    const ae = c.current.find((ze) => ze.id === be);
    ae && A(w(ae));
  }, v = (w) => {
    if (w.button !== 0) return;
    if (F === "pan") {
      const he = w.currentTarget.parentElement;
      if (!he) return;
      L.current = { x: w.clientX, y: w.clientY, left: he.scrollLeft, top: he.scrollTop }, w.currentTarget.setPointerCapture(w.pointerId);
      return;
    }
    if (!m) return;
    const ae = C(w);
    if (F === "select") {
      const he = w.currentTarget.getBoundingClientRect(), je = be ? c.current.find((Ce) => Ce.id === be) : void 0, $e = (je == null ? void 0 : je.shape) && (() => {
        const Ce = qi(je, he.width, he.height), Ae = je.shape === "square" ? Math.max(Ce.width, Ce.height) : Ce.width, Pe = je.shape === "square" ? Math.max(Ce.width, Ce.height) : Ce.height, et = [[-Ae / 2, -Pe / 2], [Ae / 2, -Pe / 2], [-Ae / 2, Pe / 2], [Ae / 2, Pe / 2]], [pt, bt] = ae.map((cl, mt) => cl * (mt === 0 ? he.width : he.height));
        return et.some(([cl, mt]) => {
          const Sl = Ce.centerX + cl * Math.cos(Ce.rotation) - mt * Math.sin(Ce.rotation), Fe = Ce.centerY + cl * Math.sin(Ce.rotation) + mt * Math.cos(Ce.rotation);
          return Math.hypot(pt - Sl, bt - Fe) < 12;
        });
      })(), xe = [...c.current].reverse().find((Ce) => k(Ce, ae, he));
      if (!xe) {
        Re(null);
        return;
      }
      Re(xe.id), J.current = xe.id, K.current = { kind: $e ? "resize" : "move", original: { ...xe, pts: xe.pts.map((Ce) => [...Ce]) }, start: ae }, w.currentTarget.setPointerCapture(w.pointerId);
      return;
    }
    w.currentTarget.setPointerCapture(w.pointerId), J.current = crypto.randomUUID();
    const ze = Q === "fg" ? ie ? "#ffffff" : "#0f172a" : Q;
    F === "freehand" ? _({ id: J.current, c: ze, w: Y, pts: [ae, ae] }) : (W.current = { id: J.current, c: ze, w: Y, pts: [ae, ae], shape: F }, ve(W.current));
  }, V = (w) => {
    if (L.current) {
      const ze = w.currentTarget.parentElement;
      ze && (ze.scrollLeft = L.current.left + L.current.x - w.clientX, ze.scrollTop = L.current.top + L.current.y - w.clientY);
      return;
    }
    if (!J.current) return;
    const ae = C(w);
    if (K.current) {
      const { original: ze, start: he, kind: je } = K.current, $e = je === "move" ? { ...ze, pts: ze.pts.map(([xe, Ce]) => [Math.max(0, Math.min(1, xe + ae[0] - he[0])), Math.max(0, Math.min(1, Ce + ae[1] - he[1]))]) } : { ...ze, pts: [ze.pts[0], ae] };
      ve($e);
    } else W.current ? (W.current = { ...W.current, pts: [W.current.pts[0], ae] }, ve(W.current)) : _({ id: J.current, c: Q, w: Y, pts: [ae] });
  }, de = (w) => {
    if (L.current) {
      L.current = null;
      return;
    }
    K.current && $ ? A($) : W.current && _({ ...W.current, pts: [W.current.pts[0], C(w)] }), J.current = null, W.current = null, K.current = null, ve(null);
  }, me = () => {
    L.current = null, J.current = null, W.current = null, K.current = null, ve(null);
  }, Ge = async () => {
    var w;
    Ve(true), ce("");
    try {
      const ae = document.createElement("canvas");
      ae.width = gb, ae.height = vb;
      const ze = ae.getContext("2d");
      if (!ze) throw new Error("Canvas 2D context is unavailable");
      const he = ie ? Vg : "#ffffff", je = ie ? "#ffffff" : "#0f172a";
      ze.fillStyle = he, ze.fillRect(0, 0, ae.width, ae.height);
      const $e = ((w = q.current) == null ? void 0 : w.getBoundingClientRect().width) || 1920, xe = ae.width / $e;
      for (const et of c.current) Gg(ze, et, ae.width, ae.height, je, he, xe);
      const Ce = await new Promise((et, pt) => {
        ae.toBlob((bt) => bt ? et(bt) : pt(new Error("PNG export failed")), "image/png");
      }), Ae = URL.createObjectURL(Ce), Pe = document.createElement("a");
      Pe.href = Ae, Pe.download = `whiteboard-page-${o + 1}.png`, document.body.appendChild(Pe), Pe.click(), Pe.remove(), window.setTimeout(() => URL.revokeObjectURL(Ae), 1e3);
    } catch (ae) {
      console.error("Whiteboard image export failed:", ae), ce("خروجی تصویر ساخته نشد؛ دوباره تلاش کنید.");
    } finally {
      Ve(false);
    }
  }, _e = c.current.filter((w) => w.shape), qe = _e.findIndex((w) => w.id === be), le = _e[qe];
  return r.jsxs("div", { className: "flex w-full flex-col items-center gap-2", children: [r.jsxs("div", { className: "flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border bg-card p-2 shadow-sm", children: [r.jsx("label", { className: "sr-only", htmlFor: "board-shape", children: "ابزار رسم" }), r.jsx(z1, { className: "size-4 text-muted-foreground", "aria-hidden": "true" }), r.jsxs("select", { id: "board-shape", value: F === "select" ? (le == null ? void 0 : le.shape) ?? "select" : F, onChange: (w) => fe(w.target.value), className: "h-8 rounded-md border bg-background px-2 text-xs", children: [r.jsx("option", { value: "select", children: "انتخاب و جابه‌جایی شکل‌ها" }), r.jsx("option", { value: "pan", children: "جابه‌جایی تخته" }), r.jsx("option", { value: "freehand", children: "دست‌آزاد" }), r.jsx("option", { value: "line", children: "خط" }), r.jsx("option", { value: "rectangle", children: "مستطیل" }), r.jsx("option", { value: "square", children: "مربع" }), r.jsx("option", { value: "ellipse", children: "بیضی" }), r.jsx("option", { value: "triangle", children: "مثلث" }), r.jsx("option", { value: "cube", children: "مکعب سه‌بعدی" })] }), hb.map((w) => r.jsx("button", { type: "button", onClick: () => {
    P(w.value), F === "select" && le && De((ae) => ({ ...ae, c: w.value === "fg" ? ie ? "#ffffff" : "#0f172a" : w.value }));
  }, "aria-label": w.label, "aria-pressed": Q === w.value, title: w.label, className: Gt("size-6 rounded-full border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", Q === w.value ? "border-primary ring-2 ring-primary/20" : "border-transparent"), style: { background: w.value === "fg" ? ie ? "#ffffff" : "#0f172a" : w.value } }, w.value)), r.jsx(se, { type: "button", size: "icon-sm", variant: F === "select" ? "default" : "ghost", "aria-label": "انتخاب لایه", title: "انتخاب و جابه‌جایی شکل‌ها", "aria-pressed": F === "select", onClick: () => {
    ne(F === "select" ? "freehand" : "select"), Re(null);
  }, children: r.jsx(x1, {}) }), r.jsx(se, { type: "button", size: "icon-sm", variant: F === "pan" ? "default" : "ghost", "aria-label": "جابه‌جایی تخته", title: "کشیدن برای جابه‌جایی تخته", "aria-pressed": F === "pan", onClick: () => ne(F === "pan" ? "freehand" : "pan"), children: r.jsx(Jg, {}) }), r.jsx(se, { type: "button", size: "icon-sm", variant: Q === "erase" ? "default" : "ghost", "aria-label": "پاک‌کن", title: "پاک‌کن", "aria-pressed": Q === "erase", onClick: () => P("erase"), children: r.jsx(h1, {}) }), r.jsxs("label", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [r.jsx("span", { className: "sr-only", children: "ضخامت قلم" }), r.jsx("input", { type: "range", min: 1, max: 12, value: Y, "aria-label": "ضخامت قلم", title: `ضخامت قلم: ${Y}`, disabled: F === "select", onChange: (w) => oe(+w.target.value), className: "w-24 accent-primary" })] }), r.jsx(se, { type: "button", size: "sm", variant: "outline", "aria-pressed": ie, onClick: () => lt((w) => !w), children: ie ? "تخته سفید" : "تخته سیاه" }), r.jsxs("div", { className: "flex items-center gap-1", children: [r.jsx(se, { type: "button", size: "icon-sm", variant: "ghost", "aria-label": "کوچک‌نمایی تخته", title: "کوچک‌نمایی تخته", disabled: Z <= 100, onClick: () => ee((w) => Math.max(100, w - 25)), children: "−" }), r.jsxs("span", { className: "min-w-10 text-center text-xs tabular-nums", "aria-live": "polite", children: [Z, "%"] }), r.jsx(se, { type: "button", size: "icon-sm", variant: "ghost", "aria-label": "بزرگ‌نمایی تخته", title: "بزرگ‌نمایی تخته", disabled: Z >= 200, onClick: () => ee((w) => Math.min(200, w + 25)), children: "+" })] }), r.jsx(se, { type: "button", size: "icon-sm", variant: "ghost", "aria-label": "خروجی PNG باکیفیت", title: "دانلود تصویر PNG باکیفیت", disabled: it, onClick: Ge, children: r.jsx(m1, { className: Gt(it && "animate-pulse") }) }), r.jsx(se, { type: "button", size: "icon-sm", variant: "ghost", "aria-label": "پاک‌کردن صفحه", title: "پاک‌کردن این صفحه", onClick: M, children: r.jsx(Nr, {}) }), r.jsx("span", { className: "mx-1 h-6 w-px bg-border", "aria-hidden": "true" }), r.jsx(se, { type: "button", size: "icon-sm", variant: "outline", "aria-label": "صفحهٔ قبل", title: "صفحهٔ قبل", disabled: o === 0, onClick: () => g("previous"), children: r.jsx(o1, {}) }), r.jsxs("span", { className: "min-w-16 text-center text-xs text-muted-foreground", "aria-live": "polite", children: ["صفحهٔ ", o + 1, " از ", p] }), r.jsx(se, { type: "button", size: "icon-sm", variant: "outline", "aria-label": "صفحهٔ بعد", title: "صفحهٔ بعد", disabled: o + 1 >= p, onClick: () => g("next"), children: r.jsx(gf, {}) }), T && r.jsx(se, { type: "button", size: "icon-sm", variant: "secondary", "aria-label": "افزودن صفحه", title: "افزودن صفحهٔ جدید", disabled: p >= 50, onClick: () => g("add"), children: r.jsx(of, {}) })] }), le && r.jsxs("div", { className: "flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-sm", children: [r.jsxs("span", { className: "text-xs text-muted-foreground", children: ["لایه ", qe + 1] }), r.jsx(se, { type: "button", size: "icon-sm", variant: "outline", "aria-label": "بالا بردن لایه", title: "جلوتر", disabled: qe === _e.length - 1, onClick: () => D(le.id, 1), children: r.jsx(f1, {}) }), r.jsx(se, { type: "button", size: "icon-sm", variant: "outline", "aria-label": "پایین بردن لایه", title: "عقب‌تر", disabled: qe === 0, onClick: () => D(le.id, -1), children: r.jsx(s1, {}) }), r.jsxs("label", { className: "flex items-center gap-2 text-xs", children: ["چرخش", r.jsx("input", { type: "range", min: -180, max: 180, value: Math.round(le.rotation ?? 0), "aria-label": "چرخش شکل", onChange: (w) => De((ae) => ({ ...ae, rotation: +w.target.value })), className: "w-28 accent-primary" }), r.jsxs("span", { className: "w-10 text-center tabular-nums", children: [Math.round(le.rotation ?? 0), "°"] })] }), r.jsx(se, { type: "button", size: "icon-sm", variant: "destructive", "aria-label": "حذف شکل انتخاب‌شده", title: "حذف شکل", onClick: () => {
    X(le.id), Re(null);
  }, children: r.jsx(Nr, {}) })] }), G && r.jsx("p", { role: "alert", className: "text-xs text-destructive", children: G }), r.jsx("div", { dir: "ltr", className: "whiteboard-viewport relative w-full rounded-xl", style: { overflow: "auto" }, children: r.jsx("canvas", { ref: q, onPointerDown: v, onPointerMove: V, onPointerUp: de, onPointerCancel: me, style: { width: `${Z}%`, height: `${Z}%` }, className: Gt("block touch-none rounded-xl border", F === "pan" ? "cursor-grab active:cursor-grabbing" : F === "select" ? be ? "cursor-move" : "cursor-default" : "cursor-crosshair", ie ? "bg-[#111827] text-white" : "bg-white text-slate-900") }) })] });
}
const sf = { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false }, Hn = { microphone: false, camera: false, screenShare: false }, wu = "برای رسانهٔ دوطرفهٔ دانش‌آموزان، LiveKit لازم است", pb = { 4001: "کد دسترسی نادرست است", 4002: "اتاق پر است", 4003: "ارسال بیش از حد؛ اتصال بسته شد", 4004: "نام اتاق نامعتبر است", 4005: "میزبان شما را از جلسه خارج کرد", 4006: "نشست ورود باطل شد؛ دوباره وارد شوید" }, Vt = { Microphone: "microphone", Camera: "camera", ScreenShare: "screen_share", ScreenShareAudio: "screen_share_audio" }, Xg = (c, f) => {
  const m = c === "video" ? "دوربین" : "میکروفون", o = f instanceof DOMException ? f.name : "";
  return o === "NotFoundError" ? `دستگاه ${m} پیدا نشد یا متصل نیست.` : o === "NotAllowedError" || o === "PermissionDeniedError" ? `اجازهٔ دسترسی به ${m} توسط مرورگر داده نشد.` : `تغییر ${m} ناموفق بود: ${String(f)}`;
};
function pr({ stream: c, name: f, muted: m, hand: o, contain: p, cameraOn: T, className: _ }) {
  const A = j.useRef(null);
  j.useEffect(() => {
    A.current && (A.current.srcObject = c ?? null);
  }, [c]);
  const X = !!(c != null && c.getVideoTracks().some((D) => D.readyState === "live")) && T !== false;
  return r.jsxs("div", { className: Gt("meet-tile relative min-h-0 overflow-hidden rounded-2xl", _), children: [X ? r.jsx("video", { ref: A, autoPlay: true, playsInline: true, muted: m, className: Gt("size-full", p ? "object-contain" : "object-cover") }) : r.jsx("div", { className: "grid size-full place-items-center bg-gradient-to-br from-sky-100 via-indigo-100 to-violet-200 dark:from-sky-950 dark:via-indigo-950 dark:to-violet-950", children: r.jsx("span", { className: "grid size-20 place-items-center rounded-full bg-white/75 text-3xl font-semibold text-indigo-700 shadow-lg dark:bg-white/10 dark:text-indigo-100", children: f.trim().charAt(0) || "?" }) }), r.jsxs("span", { className: "absolute bottom-3 start-3 rounded-lg bg-slate-950/70 px-3 py-1.5 text-xs text-white backdrop-blur", children: [o && "✋ ", f] })] });
}
const __hnIco = (k, c) => {
  const P = (d, x) => r.jsx("path", { d }, x), L = (a, x) => r.jsx("line", a, x);
  const sh = [P("M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", "s")];
  const w = [P("M5 12.55a11 11 0 0 1 14.08 0", "a"), P("M1.42 9a16 16 0 0 1 21.16 0", "b"), P("M8.53 16.11a6 6 0 0 1 6.95 0", "c"), L({ x1: 12, y1: 20, x2: 12.01, y2: 20 }, "d")];
  const g = { wifi: w, wifioff: [...w, L({ x1: 2, y1: 2, x2: 22, y2: 22 }, "e")], refresh: [P("M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", "a"), P("M21 3v5h-5", "b"), P("M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", "c"), P("M8 16H3v5", "d")], shield: [...sh, P("m9 12 2 2 4-4", "t")], shieldalert: [...sh, P("M12 8v4", "u"), P("M12 16h.01", "v")] };
  return r.jsx("svg", { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: c, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: g[k] });
};
function __HnStatus(p) {
  const [open, setOpen] = j.useState(null), ref = j.useRef(null);
  j.useEffect(() => {
    if (!open) return;
    const f = (e) => {
      ref.current && !ref.current.contains(e.target) && setOpen(null);
    }, k = (e) => {
      e.key === "Escape" && setOpen(null);
    };
    document.addEventListener("pointerdown", f), document.addEventListener("keydown", k);
    return () => {
      document.removeEventListener("pointerdown", f), document.removeEventListener("keydown", k);
    };
  }, [open]);
  const sfu = p.mode === "livekit-sfu", secureCtx = window.isSecureContext && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)), COL = { ok: "#10b981", warn: "#f59e0b", bad: "#ef4444" };
  let net = "ok";
  const nl = [], LKT = { off: "در حال آماده‌سازی…", connecting: "در حال اتصال…", connected: "برقرار", reconnecting: "در حال اتصال مجدد…", signalReconnecting: "در حال اتصال مجدد…", disconnected: "قطع شده", failed: "برقرار نشد" }, QT = { excellent: "عالی", good: "خوب", poor: "ضعیف", lost: "قطع‌وصل", unknown: "در حال سنجش" };
  if (!p.wsUp) net = "bad", nl.push(["اتصال به سرور جلسه", "قطع است؛ تلاش مجدد خودکار"]);
  else {
    nl.push(["اتصال به سرور جلسه", p.rtt ? "برقرار · " + p.rtt + " ms" : "برقرار"]);
    p.rtt > 800 ? net = "bad" : p.rtt > 350 && (net = "warn");
  }
  if (sfu) {
    nl.push(["صدا و تصویر (LiveKit)", LKT[p.lk] || p.lk]);
    if (p.lk === "failed" || p.lk === "disconnected") net = "bad";
    else if (p.lk !== "connected") net === "ok" && (net = "warn");
    else {
      nl.push(["کیفیت شبکهٔ شما", QT[p.lq] || "—"]);
      p.lq === "lost" ? net = "bad" : p.lq === "poor" && net === "ok" && (net = "warn");
    }
  } else {
    nl.push(["حالت رسانه", "مستقیم (بدون LiveKit)"]);
    p.level === 2 ? net = "bad" : p.level === 1 && net === "ok" && (net = "warn");
  }
  const NS = { ok: "اتصال پایدار است", warn: "اتصال ضعیف یا در حال برقراری است", bad: "اتصال مشکل دارد" };
  let sec = "ok";
  const sl = [["انتقال داده", secureCtx ? "HTTPS/WSS رمزگذاری‌شده" : "ناامن (HTTP/WS)"], ["صدا و تصویر", sfu ? p.e2ee ? "رمزگذاری سرتاسری (E2EE) فعال" : "E2EE هنوز فعال نشده" : "رمزنگاری WebRTC؛ بدون E2EE"], ["چت و تخته", "رمزگذاری انتقال؛ روی سرور خوانا"]];
  !secureCtx ? sec = "bad" : sfu && p.e2ee || (sec = "warn");
  const SS = { ok: "ارتباط کاملاً امن است", warn: "ارتباط رمزگذاری‌شده است، اما E2EE رسانه فعال نیست", bad: "ارتباط ناامن است؛ با HTTPS وارد شوید" };
  const rows = (a) => a.map(([x, y], i) => r.jsxs("div", { className: "hn-row", children: [r.jsx("span", { children: x }), r.jsx("b", { children: y })] }, i));
  return r.jsxs("div", { ref, className: "hn-status", role: "group", "aria-label": "وضعیت اتاق", children: [
    r.jsx("button", { type: "button", "data-hn": "net", "data-level": net, className: "hn-btn", "aria-label": "وضعیت اتصال شبکه: " + NS[net], "aria-expanded": open === "net", title: "وضعیت اتصال شبکه: " + NS[net], onClick: () => setOpen(open === "net" ? null : "net"), children: __hnIco(net === "bad" ? "wifioff" : "wifi", COL[net]) }),
    r.jsx("button", { type: "button", "data-hn": "refresh", className: "hn-btn" + (p.busy ? " hn-spin" : ""), disabled: p.busy, "aria-label": "تازه‌سازی اتاق (اتصال مجدد بدون خروج)", title: "تازه‌سازی اتاق (اتصال مجدد بدون خروج)", onClick: p.onRefresh, children: __hnIco("refresh", "currentColor") }),
    r.jsx("button", { type: "button", "data-hn": "sec", "data-level": sec, className: "hn-btn", "aria-label": "وضعیت امنیت ارتباط: " + SS[sec], "aria-expanded": open === "sec", title: "وضعیت امنیت ارتباط: " + SS[sec], onClick: () => setOpen(open === "sec" ? null : "sec"), children: __hnIco(sec === "ok" ? "shield" : "shieldalert", COL[sec]) }),
    open && r.jsxs("div", { className: "hn-pop", role: "dialog", "aria-label": open === "net" ? "وضعیت اتصال شبکه" : "وضعیت امنیت ارتباط", children: [r.jsx("strong", { className: "hn-pop-title", style: { color: COL[open === "net" ? net : sec] }, children: open === "net" ? NS[net] : SS[sec] }), rows(open === "net" ? nl : sl), open === "net" && sfu && (p.lk === "failed" || p.lk === "disconnected") && r.jsx("p", { className: "hn-hint", children: "تخته و گفتگو کار می‌کنند، اما صدا و تصویر وصل نیست. دکمهٔ تازه‌سازی را بزنید؛ اگر ادامه داشت، سرویس LiveKit و پورت‌های UDP 50000-60000 و TCP 7881 را بررسی کنید." }), open === "sec" && sfu && r.jsx("p", { className: "hn-hint", children: "هر کس لینک کامل دعوت را داشته باشد کلید رمزگشایی رسانه را دارد؛ لینک را فقط با افراد مورد اعتماد به اشتراک بگذارید." })] })
  ] });
}
function bb({ server: c, room: f, name: m, code: o, password: p, create: T, e2eeKey: _, e2eeVerifier: A, onLeave: X }) {
  const D = j.useRef(null), M = j.useRef(""), g = j.useRef(/* @__PURE__ */ new Map()), q = j.useRef([]), J = j.useRef(false), W = j.useRef("peer-mesh"), K = j.useRef(null), Q = j.useRef(null), P = j.useRef(null), F = j.useRef(false), ne = j.useRef(sf), Y = j.useRef(Hn), oe = j.useRef({ microphone: false, camera: false }), Z = j.useRef(null), ee = j.useRef(null), $ = j.useRef([]), ve = j.useRef(null), be = j.useRef(false), Re = j.useRef(0), ie = j.useRef(0), lt = j.useRef(Date.now()), it = j.useRef([]), Ve = j.useRef(/* @__PURE__ */ new Map()), G = j.useRef(null), ce = j.useRef(0), L = j.useRef(0), [te, C] = j.useState(0), k = j.useRef([]), fe = j.useRef(0), [De, v] = j.useState(0), [V, de] = j.useState(1), me = j.useRef(null), [Ge, _e] = j.useReducer((d) => d + 1, 0), [qe, le] = j.useState({}), [w, ae] = j.useState(null), [ze, he] = j.useState(false), [je, $e] = j.useState(false), [xe, Ce] = j.useState(false), [Ae, Pe] = j.useState(false), [et, pt] = j.useState("grid"), [bt, cl] = j.useState(0), [mt, Sl] = j.useState(null), [Fe, Tl] = j.useState(false), [ft, Bn] = j.useState(sf), [pa, Uu] = j.useState(Hn), [Ol, ba] = j.useState(""), [an, Hu] = j.useState([]), [Yi, Xt] = j.useState([]), [qu, Li] = j.useState(() => matchMedia("(max-width: 700px)").matches), [Bu, nn] = j.useState([]), [Yn, Yu] = j.useState(""), [un, St] = j.useState("در حال اتصال…"), [xa, kt] = j.useState(false), [Vl, It] = j.useState(false), [__rtt, __setRtt] = j.useState(0), [__lk, __setLk] = j.useState("off"), [__lq, __setLq] = j.useState("unknown"), [__wsUp, __setWsUp] = j.useState(false), [__busy, __setBusy] = j.useState(false), __pingAt = j.useRef(0), __lkLevel = j.useRef(0), __killLk = () => {
    try {
      K.current && K.current.disconnect();
    } catch {
    }
    K.current = null, F.current = false, kt(false);
    try {
      Q.current && Q.current.terminate();
    } catch {
    }
    Q.current = null;
  }, __refresh = () => {
    __setBusy(true), __killLk(), __setLk("connecting");
    const __w = D.current;
    __w && __w.readyState <= 1 ? __w.close() : (clearTimeout(ie.current), Xn()), setTimeout(() => __setBusy(false), 2500);
  };
  j.useEffect(() => {
    const d = matchMedia("(max-width: 700px)"), H = () => Li(d.matches);
    return d.addEventListener("change", H), () => d.removeEventListener("change", H);
  }, []);
  const Ie = j.useCallback((d) => {
    var H;
    ((H = D.current) == null ? void 0 : H.readyState) === 1 ? D.current.send(JSON.stringify(d)) : (d.t === "pt" || d.t === "chat") && it.current.length < 2e3 && it.current.push(d);
  }, []), Ln = () => W.current === "peer-mesh" && J.current, Cr = async (d) => {
    Z.current = d;
    const H = (J.current || ne.current.microphone && Y.current.microphone) && oe.current.microphone, B = (J.current || ne.current.camera && Y.current.camera) && oe.current.camera;
    if (d.getAudioTracks().forEach((U) => {
      U.enabled = H;
    }), d.getVideoTracks().forEach((U) => {
      U.enabled = B;
    }), ae(d), K.current) {
      if (F.current) try {
        for (const U of d.getTracks()) {
          const Te = U.kind === "audio" ? Vt.Microphone : Vt.Camera;
          (U.kind === "audio" ? H : B) && !K.current.localParticipant.getTrackPublication(Te) && await K.current.localParticipant.publishTrack(U, { source: Te });
        }
      } catch (U) {
        St(`انتشار رسانه ناموفق بود: ${String(U)}`);
      }
    } else g.current.forEach(({ pc: U }) => d.getTracks().forEach((Te) => {
      Ln() && !U.getSenders().some((Ee) => Ee.track === Te) && U.addTrack(Te, d);
    }));
    Ie({ t: "media", mic: H, cam: B });
  }, cn = async (d) => {
    var Ee, we;
    if (W.current === "peer-mesh" && !J.current) throw new Error(wu);
    const H = (Ee = Z.current) == null ? void 0 : Ee.getTracks().find((ge) => ge.kind === d && ge.readyState === "live");
    if (H) return H;
    const B = await navigator.mediaDevices.getUserMedia({ audio: d === "audio", video: d === "video" }), U = new MediaStream([...((we = Z.current) == null ? void 0 : we.getTracks().filter((ge) => ge.readyState === "live")) ?? [], ...B.getTracks()]);
    await Cr(U);
    const Te = U.getTracks().find((ge) => ge.kind === d && ge.readyState === "live");
    if (!Te) throw new Error("رسانهٔ درخواستی در دسترس نیست.");
    return Te;
  }, Ht = (d, H) => le((B) => {
    const U = B[d] ?? { id: d, name: "…", streams: [] };
    return { ...B, [d]: { ...U, ...H(U) } };
  }), rn = (d) => {
    let H = k.current.findLast((B) => B.id === d.id);
    H || k.current.push(H = { id: d.id, c: d.c, w: d.w, pts: [], shape: d.shape, rotation: d.rotation ?? 0 }), H.pts.push(...d.pts), _e();
  }, Nl = j.useCallback(() => {
    G.current && clearTimeout(G.current), G.current = null;
    for (const [d, H] of Ve.current) for (let B = 0; B < H.pts.length; B += 64) Ie({ t: "pt", ...H, id: d, pts: H.pts.slice(B, B + 64) });
    Ve.current.clear();
  }, [Ie]), Vn = j.useCallback((d) => {
    var B;
    const H = Ve.current.get(d.id);
    Ve.current.set(d.id, H ? { ...d, pts: [...H.pts, ...d.pts] } : { ...d, pts: [...d.pts] }), (((B = Ve.current.get(d.id)) == null ? void 0 : B.pts.length) ?? 0) >= 64 ? Nl() : G.current || (G.current = setTimeout(Nl, 40));
  }, [Nl]), sn = (d) => {
    k.current = k.current.map((H) => H.id === d.id ? d : H), _e(), Ie({ t: "board_edit", action: "update", id: d.id, stroke: d });
  }, Vi = (d) => {
    k.current = k.current.filter((H) => H.id !== d), _e(), Ie({ t: "board_edit", action: "delete", id: d });
  }, _r = (d, H) => {
    const B = k.current.filter((Oe) => Oe.shape), U = B.findIndex((Oe) => Oe.id === d), Te = U + H;
    if (U < 0 || Te < 0 || Te >= B.length) return;
    const [Ee] = B.splice(U, 1);
    B.splice(Te, 0, Ee);
    const we = [...k.current];
    we.map((Oe, Tt) => Oe.shape ? Tt : -1).filter((Oe) => Oe >= 0).forEach((Oe, Tt) => {
      we[Oe] = B[Tt];
    }), k.current = we, _e(), Ie({ t: "board_edit", action: "reorder", id: d, delta: H });
  }, Gi = async (d, H) => {
    var Te;
    let B = null, U = null;
    try {
      if (!_) throw new Error("E2EE invite key is missing");
      const { Room: Ee, RoomEvent: we, Track: ge, ExternalE2EEKeyProvider: Oe } = await db(async () => {
        const { Room: Se, RoomEvent: rt, Track: qt, ExternalE2EEKeyProvider: zt } = await import("./livekit-client.esm-Dg2jVkQW.js");
        return { Room: Se, RoomEvent: rt, Track: qt, ExternalE2EEKeyProvider: zt };
      }, []), Tt = new Oe();
      await Tt.setKey(_), B = new mb(), Q.current = B;
      const Rt = new Ee({ adaptiveStream: true, dynacast: true, encryption: { keyProvider: Tt, worker: B } });
      U = Rt;
      const Gl = /* @__PURE__ */ new Map();
      if (F.current = false, K.current = Rt, Rt.on(we.ParticipantConnected, (Se) => {
        Ht(Se.identity, () => ({ name: Se.name || Se.identity, streams: [] }));
      }), Rt.on(we.ParticipantDisconnected, (Se) => {
        le((rt) => {
          const { [Se.identity]: qt, ...zt } = rt;
          return zt;
        });
      }), Rt.on(we.TrackSubscribed, (Se, rt, qt) => {
        if (Se.kind === "audio") {
          Ht(qt.identity, (Dt) => ({ name: qt.name || Dt.name, micOn: true }));
          const zt = Se.attach();
          zt.autoplay = true, zt.dataset.participant = qt.identity, document.body.appendChild(zt);
        } else {
          const zt = new MediaStream([Se.mediaStreamTrack]);
          Se.sid && Gl.set(Se.sid, zt), Ht(qt.identity, (Dt) => ({ name: qt.name || Dt.name, streams: Dt.streams.some((Dl) => Dl.id === zt.id) ? Dt.streams : [...Dt.streams, zt], ...rt.source === ge.Source.ScreenShare ? { sid: zt.id } : { camOn: true } }));
        }
      }), Rt.on(we.TrackUnsubscribed, (Se, rt, qt) => {
        var Dt;
        Se.detach().forEach((Dl) => Dl.remove());
        const zt = Se.sid ? (Dt = Gl.get(Se.sid)) == null ? void 0 : Dt.id : void 0;
        Se.sid && Gl.delete(Se.sid), Ht(qt.identity, (Dl) => ({ streams: Dl.streams.filter((mn) => mn.id !== zt), ...rt.source === ge.Source.ScreenShare ? { sid: null } : rt.source === ge.Source.Camera ? { camOn: false } : {} }));
      }), Rt.on(we.TrackMuted, (Se, rt) => {
        rt && rt.identity !== Rt.localParticipant.identity && Ht(rt.identity, (qt) => Se.source === ge.Source.Microphone ? { micOn: false } : { camOn: false });
      }), Rt.on(we.TrackUnmuted, (Se, rt) => {
        rt && rt.identity !== Rt.localParticipant.identity && Ht(rt.identity, (qt) => Se.source === ge.Source.Microphone ? { micOn: true } : { camOn: true });
      }), Rt.on(we.ConnectionStateChanged, (__s) => {
        __setLk(__s);
      }), Rt.on(we.ConnectionQualityChanged, (__q, __p) => {
        __p && __p.identity === Rt.localParticipant.identity && (__setLq(__q), __lkLevel.current = __q === "lost" ? 2 : __q === "poor" ? 1 : 0);
      }), __setLk("connecting"), await Rt.connect(d, H, { autoSubscribe: true }), !await new Promise((Se) => {
        P.current = Se, Ie({ t: "media_ready" }), setTimeout(() => {
          P.current === Se && (P.current = null, Se(false));
        }, 1e4);
      })) throw new Error("SFU permission setup was not confirmed");
      F.current = true, Rt.remoteParticipants.forEach((Se) => {
        Ht(Se.identity, () => ({ name: Se.name || Se.identity, streams: [] }));
      });
      const Jn = ((Te = Z.current) == null ? void 0 : Te.getTracks()) ?? [];
      for (const Se of Jn) {
        const rt = Se.kind === "audio" ? ge.Source.Microphone : ge.Source.Camera;
        if (rt === ge.Source.Microphone && (!ne.current.microphone || !Y.current.microphone || !oe.current.microphone) || rt === ge.Source.Camera && (!ne.current.camera || !Y.current.camera || !oe.current.camera)) {
          Se.enabled = false;
          continue;
        }
        Rt.localParticipant.getTrackPublication(rt) || await Rt.localParticipant.publishTrack(Se, { source: rt });
      }
      ae(Z.current), kt(true), St("");
    } catch (Ee) {
      B == null || B.terminate(), Q.current = null, await (U == null ? void 0 : U.disconnect()), K.current === U && (K.current = null), F.current = false, kt(false), __setLk("failed"), console.error("LiveKit connection failed:", Ee), St(_ ? "اتصال رمزگذاری‌شدهٔ رسانه برقرار نشد؛ مرورگر و نشانی سرور را بررسی کنید." : "برای رمزگشایی رسانه، فقط با لینک دعوت امنِ کامل وارد شوید.");
    }
  }, Sa = (d) => {
    var Ee, we;
    const H = g.current.get(d);
    if (H) return H;
    const B = new RTCPeerConnection({ iceServers: $.current }), U = { pc: B, polite: M.current > d, making: false, ignore: false };
    g.current.set(d, U), (Ee = Z.current) == null || Ee.getTracks().forEach((ge) => {
      Ln() && B.addTrack(ge, Z.current);
    }), (we = ee.current) == null || we.getTracks().forEach((ge) => {
      Ln() && B.addTrack(ge, ee.current);
    }), ["audio", "video"].forEach((ge) => {
      B.getSenders().some((Oe) => {
        var Tt;
        return ((Tt = Oe.track) == null ? void 0 : Tt.kind) === ge;
      }) || B.addTransceiver(ge, { direction: "recvonly" });
    }), B.onicecandidate = (ge) => ge.candidate && Ie({ t: "sig", to: d, data: { cand: ge.candidate } }), B.onnegotiationneeded = async () => {
      try {
        U.making = true, await B.setLocalDescription(), Ie({ t: "sig", to: d, data: { desc: B.localDescription } });
      } finally {
        U.making = false;
      }
    }, B.ontrack = (ge) => {
      const Oe = ge.streams[0];
      Oe && Ht(d, (Tt) => ({ streams: Tt.streams.includes(Oe) ? Tt.streams : [...Tt.streams, Oe] }));
    };
    let Te;
    return B.oniceconnectionstatechange = () => {
      clearTimeout(Te), B.iceConnectionState === "failed" ? B.restartIce() : B.iceConnectionState === "disconnected" && (Te = setTimeout(() => B.iceConnectionState !== "connected" && B.restartIce(), 3e3));
    }, U;
  }, on = async (d, { desc: H, cand: B }) => {
    const U = Sa(d);
    try {
      if (H) {
        const Te = H.type === "offer" && (U.making || U.pc.signalingState !== "stable");
        if (U.ignore = !U.polite && Te, U.ignore) return;
        await U.pc.setRemoteDescription(H), H.type === "offer" && (await U.pc.setLocalDescription(), Ie({ t: "sig", to: d, data: { desc: U.pc.localDescription } }));
      } else if (B) try {
        await U.pc.addIceCandidate(B);
      } catch (Te) {
        if (!U.ignore) throw Te;
      }
    } catch (Te) {
      console.warn(Te);
    }
  }, Mr = (d) => {
    var H, B, U, Te, Ee, we, ge, Oe, Tt, Rt, Gl, Kn, Jn, Se, rt, qt, zt, Dt, Dl, mn, aa, $i, Gu, Xu, $n, Fi, Ii, hn;
    switch (d.t) {
      case "welcome": {
        if (d.e2eeRequired && !_) {
          be.current = true, St("این اتاق رمزگذاری سرتاسری رسانه دارد؛ با لینک دعوت کامل دوباره وارد شوید."), (H = Z.current) == null || H.getTracks().forEach((Be) => Be.stop()), Z.current = null, ae(null), Ie({ t: "bye" }), (B = D.current) == null || B.close(1e3, "E2EE invite key required");
          break;
        }
        M.current = d.id, $.current = d.ice, ve.current = { id: d.id, token: d.token }, J.current = !!d.host, W.current = d.mediaMode === "livekit-sfu" ? "livekit-sfu" : "peer-mesh", q.current = d.peers.map((Be) => Be.id), W.current === "peer-mesh" && !J.current && St(wu), ne.current = d.settings ?? sf, Y.current = d.permissions ?? Hn, !J.current && (!ne.current.microphone || !Y.current.microphone) && (oe.current.microphone = false, (U = Z.current) == null || U.getAudioTracks().forEach((Be) => {
          Be.enabled = false;
        }), $e(false)), !J.current && (!ne.current.camera || !Y.current.camera) && (oe.current.camera = false, (Te = Z.current) == null || Te.getVideoTracks().forEach((Be) => {
          Be.enabled = false;
        }), Ce(false)), Tl(J.current), Bn(ne.current), Uu(Y.current), ba(""), Hu(d.requests ?? []), Xt([]);
        const ye = new Set(d.peers.map((Be) => Be.id));
        d.resumed || (g.current.forEach((Be) => Be.pc.close()), g.current.clear()), g.current.forEach((Be, _t) => {
          ye.has(_t) ? Be.pc.connectionState !== "connected" && Be.pc.restartIce() : (Be.pc.close(), g.current.delete(_t));
        }), le((Be) => Object.fromEntries(d.peers.map((_t) => {
          var Xl;
          return [_t.id, { ..._t, permissions: _t.permissions ?? Hn, streams: d.resumed ? ((Xl = Be[_t.id]) == null ? void 0 : Xl.streams) ?? [] : [] }];
        }))), d.mediaUrl && d.mediaToken ? d.resumed && K.current && K.current.state === "connected" && F.current ? 0 : (__killLk(), Gi(d.mediaUrl, d.mediaToken)) : d.peers.forEach((Be) => Sa(Be.id)), k.current = d.board ?? [], fe.current = d.boardPage ?? 0, v(fe.current), de(Math.max(1, d.boardPageCount ?? 1)), nn(d.chat);
        const st = it.current;
        it.current = [], st.forEach(Ie), Nl(), ee.current && Ie({ t: "share", on: true, sid: ee.current.id }), Ie({ t: "media", mic: !!((Ee = Z.current) != null && Ee.getAudioTracks().some((Be) => Be.enabled)), cam: !!((we = Z.current) != null && we.getVideoTracks().some((Be) => Be.enabled)) }), _e();
        break;
      }
      case "join":
        q.current.includes(d.id) || q.current.push(d.id), Ht(d.id, () => ({ name: d.name, micOn: false, camOn: false }));
        break;
      case "leave":
        q.current = q.current.filter((ye) => ye !== d.id), (ge = g.current.get(d.id)) == null || ge.pc.close(), g.current.delete(d.id), le((ye) => {
          const { [d.id]: st, ...Be } = ye;
          return Be;
        });
        break;
      case "sig":
        on(d.from, d.data);
        break;
      case "media_reset": {
        g.current.forEach((ye) => ye.pc.close()), g.current.clear(), d.id ? d.id !== M.current && q.current.includes(d.id) && Sa(d.id) : q.current.forEach(Sa);
        break;
      }
      case "media_warning":
        d.status === "peer_mesh_media_blocked" && St(wu), d.status === "permission_sync_failed" && (St("اعمال مجوزهای رسانه برای بعضی شرکت‌کنندگان کامل نشد؛ با اتصال مجدد آن‌ها خودکار اصلاح می‌شود."), setTimeout(() => St((__m) => __m.startsWith("اعمال مجوزهای") ? "" : __m), 8e3));
        break;
      case "chat":
        nn((ye) => [...ye, d.c]);
        break;
      case "hand":
        Ht(d.id, () => ({ hand: d.on }));
        break;
      case "share":
        (!d.on || !K.current) && Ht(d.id, () => ({ sid: d.on ? d.sid : null })), d.on && pt("grid");
        break;
      case "media":
        Ht(d.id, () => ({ micOn: !!d.micOn, camOn: !!d.camOn }));
        break;
      case "host":
        J.current = d.id === M.current, Tl(J.current);
        break;
      case "settings": {
        const ye = d.settings;
        ne.current = ye, J.current = d.host === M.current, Bn(ye), Tl(J.current);
        const st = J.current;
        !st && !ye.microphone && (oe.current.microphone = false, (Oe = Z.current) == null || Oe.getAudioTracks().forEach((Be) => Be.enabled = false), $e(false), (Rt = (Tt = K.current) == null ? void 0 : Tt.localParticipant.getTrackPublication(Vt.Microphone)) == null || Rt.mute()), !st && !ye.camera && (oe.current.camera = false, (Gl = Z.current) == null || Gl.getVideoTracks().forEach((Be) => Be.enabled = false), Ce(false), (Jn = (Kn = K.current) == null ? void 0 : Kn.localParticipant.getTrackPublication(Vt.Camera)) == null || Jn.mute()), (st || ye.microphone && Y.current.microphone) && ((Se = Z.current) != null && Se.getAudioTracks().length) && Z.current.getAudioTracks().forEach((Be) => Be.enabled = oe.current.microphone), (st || ye.camera && Y.current.camera) && ((rt = Z.current) != null && rt.getVideoTracks().length) && Z.current.getVideoTracks().forEach((Be) => Be.enabled = oe.current.camera), (st || ye.microphone && Y.current.microphone) && oe.current.microphone && ((qt = Z.current) != null && qt.getAudioTracks().length) && !((zt = K.current) != null && zt.localParticipant.getTrackPublication(Vt.Microphone)) && ((Dt = K.current) == null || Dt.localParticipant.publishTrack(Z.current.getAudioTracks()[0], { source: Vt.Microphone })), (st || ye.camera && Y.current.camera) && oe.current.camera && ((Dl = Z.current) != null && Dl.getVideoTracks().length) && !((mn = K.current) != null && mn.localParticipant.getTrackPublication(Vt.Camera)) && ((aa = K.current) == null || aa.localParticipant.publishTrack(Z.current.getVideoTracks()[0], { source: Vt.Camera })), !st && !ye.screenShare && ee.current && Ta(), !ye.whiteboard && d.host !== M.current && pt("grid");
        break;
      }
      case "participant_permissions": {
        const ye = d.permissions;
        d.targetId ? Ht(d.targetId, () => ({ permissions: ye })) : (Y.current = ye, Uu(ye), ye.microphone || (oe.current.microphone = false, $e(false), ($i = Z.current) == null || $i.getAudioTracks().forEach((st) => st.enabled = false), (Xu = (Gu = K.current) == null ? void 0 : Gu.localParticipant.getTrackPublication(Vt.Microphone)) == null || Xu.mute()), ye.camera || (oe.current.camera = false, Ce(false), ($n = Z.current) == null || $n.getVideoTracks().forEach((st) => st.enabled = false), (Ii = (Fi = K.current) == null ? void 0 : Fi.localParticipant.getTrackPublication(Vt.Camera)) == null || Ii.mute()), !ye.screenShare && ee.current && Ta());
        break;
      }
      case "join_result":
        ba(d.status);
        break;
      case "media_ready_ack":
        F.current = !!d.allowed, (hn = P.current) == null || hn.call(P, !!d.allowed), P.current = null;
        break;
      case "admission_request":
        Hu((ye) => ye.some((st) => st.requestId === d.requestId) ? ye : [...ye, { requestId: d.requestId, name: d.name }]);
        break;
      case "admission_cancelled":
      case "admission_resolved":
        Hu((ye) => ye.filter((st) => st.requestId !== d.requestId)), Xt((ye) => ye.filter((st) => st !== d.requestId));
        break;
      case "admission_decision":
        d.allowed || ba("denied");
        break;
      case "pt":
        rn(d);
        break;
      case "board_page":
        k.current = d.board ?? [], fe.current = d.page, v(d.page), de(d.pageCount), _e();
        break;
      case "board_edit":
        if (d.page !== fe.current) break;
        if (d.action === "delete") k.current = k.current.filter((ye) => ye.id !== d.id);
        else if (d.action === "update") k.current = k.current.map((ye) => ye.id === d.stroke.id ? d.stroke : ye);
        else if (d.action === "reorder") {
          const ye = k.current.filter((_t) => _t.shape), st = ye.findIndex((_t) => _t.id === d.id), Be = st + d.delta;
          if (st >= 0 && Be >= 0 && Be < ye.length) {
            const [_t] = ye.splice(st, 1);
            ye.splice(Be, 0, _t), k.current.map((Ca, gn) => Ca.shape ? gn : -1).filter((Ca) => Ca >= 0).forEach((Ca, gn) => {
              k.current[Ca] = ye[gn];
            });
          }
        }
        _e();
        break;
      case "clear":
        (d.page === void 0 || d.page === fe.current) && (k.current = [], _e());
        break;
    }
  }, Gn = () => {
    clearTimeout(ie.current), ie.current = setTimeout(Xn, Math.min(15e3, 500 * 2 ** Re.current++) * (0.5 + Math.random() / 2));
  }, Xn = () => {
    if (be.current) return;
    const d = new WebSocket(c);
    D.current = d, d.onopen = () => {
      Re.current = 0, lt.current = Date.now(), __setWsUp(true), Ie({ t: "join", room: f, name: m, code: o, password: p, create: T, e2eeVerifier: A, resume: ve.current });
    }, d.onmessage = (H) => {
      lt.current = Date.now();
      const B = JSON.parse(H.data);
      B.t === "welcome" && (St(""), __pingAt.current = Date.now(), Ie({ t: "ping" })), B.t === "pong" && __pingAt.current && (__setRtt(Date.now() - __pingAt.current), __pingAt.current = 0), B.t !== "pong" && Mr(B);
    }, d.onclose = (H) => {
      var B, U, Te;
      if (!(D.current !== d || be.current)) {
        __setWsUp(false);
        if (H.code >= 4e3) {
          be.current = true, St(pb[H.code] ?? "اتصال رد شد"), (B = P.current) == null || B.call(P, false), P.current = null, (U = K.current) == null || U.disconnect(), K.current = null, (Te = Q.current) == null || Te.terminate(), Q.current = null, kt(false);
          return;
        }
        St("اتصال قطع شد؛ در حال اتصال مجدد…"), Gn();
      }
    }, setTimeout(() => {
      d.readyState === 0 && D.current === d && (d.onclose = null, d.close(), St("سرور پاسخ نمی‌دهد؛ تلاش مجدد…"), Gn());
    }, 1e4);
  }, Xi = async () => {
    var Ee;
    if (K.current) {
      const __l = K.current.state === "connected" ? __lkLevel.current : K.current.state === "disconnected" ? 2 : 1;
      ce.current = __l, C(__l);
      return;
    }
    let d = 0, H = 0;
    for (const { pc: we } of g.current.values()) try {
      (await we.getStats()).forEach((ge) => {
        ge.type === "remote-inbound-rtp" && (d = Math.max(d, ge.fractionLost ?? 0), H = Math.max(H, (ge.roundTripTime ?? 0) * 1e3));
      });
    } catch {
    }
    const B = d > 0.15 || H > 800 ? 2 : d > 0.05 || H > 350 ? 1 : 0;
    B > ce.current ? (ce.current = B, L.current = 0) : B < ce.current && ++L.current >= 3 && (ce.current--, L.current = 0), C(ce.current);
    const U = ce.current, Te = ((Ee = Z.current) == null ? void 0 : Ee.getVideoTracks()) ?? [];
    g.current.forEach(({ pc: we }) => we.getSenders().forEach((ge) => {
      var Tt;
      if (!ge.track || !Te.includes(ge.track)) return;
      const Oe = ge.getParameters();
      (Tt = Oe.encodings) != null && Tt.length && (Object.assign(Oe.encodings[0], { maxBitrate: [1e6, 35e4, 12e4][U], scaleResolutionDownBy: [1, 2, 4][U], active: !(U === 2 && d > 0.3) }), ge.setParameters(Oe).catch(() => {
      }));
    }));
  };
  j.useEffect(() => {
    const d = setInterval(() => {
      const U = D.current;
      if (!(!U || U.readyState !== 1)) {
        if (Date.now() - lt.current > 24e3) {
          U.onclose = null, U.close(), St("اتصال ناپایدار؛ در حال اتصال مجدد…"), Gn();
          return;
        }
        __pingAt.current = Date.now(), Ie({ t: "ping" });
      }
    }, 8e3), H = setInterval(Xi, 3e3), B = () => {
      var U, Te;
      !be.current && ((U = D.current) == null ? void 0 : U.readyState) !== 1 && ((Te = D.current) == null ? void 0 : Te.readyState) !== 0 && (clearTimeout(ie.current), Xn());
    };
    return addEventListener("online", B), Xn(), () => {
      var U, Te, Ee, we, ge;
      be.current = true, clearInterval(d), clearInterval(H), clearTimeout(ie.current), G.current && clearTimeout(G.current), removeEventListener("online", B), Ie({ t: "bye" }), (U = D.current) == null || U.close(), (Te = K.current) == null || Te.disconnect(), K.current = null, F.current = false, (Ee = Q.current) == null || Ee.terminate(), Q.current = null, g.current.forEach((Oe) => Oe.pc.close()), g.current.clear(), (we = Z.current) == null || we.getTracks().forEach((Oe) => Oe.stop()), (ge = ee.current) == null || ge.getTracks().forEach((Oe) => Oe.stop());
    };
  }, []), j.useEffect(() => {
    var d;
    (d = me.current) == null || d.scrollIntoView();
  }, [Bu]);
  const Lu = async () => {
    var H, B, U, Te;
    if (W.current === "peer-mesh" && !J.current) {
      St(wu);
      return;
    }
    if (!Fe && (!ft.microphone || !pa.microphone)) return;
    const d = !je;
    oe.current.microphone = d;
    try {
      d && await cn("audio"), (H = Z.current) == null || H.getAudioTracks().forEach((ge) => ge.enabled = d);
      const Ee = (B = K.current) == null ? void 0 : B.localParticipant, we = Ee == null ? void 0 : Ee.getTrackPublication(Vt.Microphone);
      we ? await (d ? we.unmute() : we.mute()) : d && ((U = Z.current) != null && U.getAudioTracks()[0]) && await (Ee == null ? void 0 : Ee.publishTrack(Z.current.getAudioTracks()[0], { source: Vt.Microphone })), $e(d), Ie({ t: "media", mic: d, cam: xe });
    } catch (Ee) {
      oe.current.microphone = je, (Te = Z.current) == null || Te.getAudioTracks().forEach((we) => we.enabled = je), St(Xg("audio", Ee));
    }
  }, Vu = async () => {
    var H, B, U, Te;
    if (W.current === "peer-mesh" && !J.current) {
      St(wu);
      return;
    }
    if (!Fe && (!ft.camera || !pa.camera)) return;
    const d = !xe;
    oe.current.camera = d;
    try {
      d && await cn("video"), (H = Z.current) == null || H.getVideoTracks().forEach((ge) => ge.enabled = d);
      const Ee = (B = K.current) == null ? void 0 : B.localParticipant, we = Ee == null ? void 0 : Ee.getTrackPublication(Vt.Camera);
      we ? await (d ? we.unmute() : we.mute()) : d && ((U = Z.current) != null && U.getVideoTracks()[0]) && await (Ee == null ? void 0 : Ee.publishTrack(Z.current.getVideoTracks()[0], { source: Vt.Camera })), Ce(d), Ie({ t: "media", mic: je, cam: d });
    } catch (Ee) {
      oe.current.camera = xe, (Te = Z.current) == null || Te.getVideoTracks().forEach((we) => we.enabled = xe), St(Xg("video", Ee));
    }
  }, ki = () => {
    Ie({ t: "hand", on: !Ae }), Pe(!Ae);
  }, Ta = () => {
    const d = ee.current;
    d && (g.current.forEach(({ pc: H }) => H.getSenders().forEach((B) => {
      B.track && d.getTracks().includes(B.track) && H.removeTrack(B);
    })), d.getTracks().forEach((H) => {
      var Te, Ee;
      const B = H.kind === "audio" ? Vt.ScreenShareAudio : Vt.ScreenShare, U = (Te = K.current) == null ? void 0 : Te.localParticipant.getTrackPublication(B);
      U != null && U.track && ((Ee = K.current) == null || Ee.localParticipant.unpublishTrack(U.track, true).catch((we) => St(`توقف اشتراک صفحه ناموفق بود: ${String(we)}`)));
    }), d.getTracks().forEach((H) => H.stop()), ee.current = null, he(false), Ie({ t: "share", on: false }));
  }, Rl = async () => {
    var d;
    if (W.current === "peer-mesh" && !J.current) {
      St(wu);
      return;
    }
    if (!(!Fe && (!ft.screenShare || !pa.screenShare))) {
      if (ee.current) return Ta();
      try {
        const H = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        if (ee.current = H, he(true), pt("grid"), H.getVideoTracks()[0].onended = Ta, K.current) for (const B of H.getTracks()) {
          const U = B.kind === "audio" ? Vt.ScreenShareAudio : Vt.ScreenShare;
          await K.current.localParticipant.publishTrack(B, { source: U });
        }
        else J.current && g.current.forEach(({ pc: B }) => H.getTracks().forEach((U) => {
          Ln() && B.addTrack(U, H);
        }));
        Ie({ t: "share", on: true, sid: H.id });
      } catch (H) {
        if ((d = ee.current) == null || d.getTracks().forEach((B) => B.stop()), ee.current = null, he(false), H instanceof DOMException && H.name === "NotAllowedError") return;
        St(`اشتراک صفحه ناموفق بود: ${String(H)}`);
      }
    }
  }, Ct = () => {
    (Fe || ft.chat) && Yn.trim() && (Ie({ t: "chat", text: Yn }), Yu(""));
  }, Wt = (d) => {
    if (!Fe) return;
    const H = { ...ft, [d]: !ft[d] };
    Ie({ t: "settings", settings: H });
  }, Na = (d) => Ie({ t: "board_page", action: d }), Qi = () => {
    const d = et !== "board";
    pt(d ? "board" : "grid"), d && Sl(null);
  }, Ar = () => {
    Ie({ t: "request" }), ba("request_sent");
  }, Zi = (d, H) => {
    var B;
    if (!Yi.includes(d)) {
      if (((B = D.current) == null ? void 0 : B.readyState) !== WebSocket.OPEN) {
        St("اتصال ناپایدار است؛ درخواست‌ها پس از اتصال دوباره نمایش داده می‌شوند.");
        return;
      }
      Ie({ t: "admission_decision", requestId: d, allow: H }), Xt((U) => [...U, d]);
    }
  }, kn = (d, H) => {
    const B = qe[d], U = { ...(B == null ? void 0 : B.permissions) ?? Hn, [H]: !((B == null ? void 0 : B.permissions) ?? Hn)[H] };
    Ie({ t: "participant_permissions", targetId: d, permissions: U });
  }, fn = (d) => {
    var H;
    confirm(`"${((H = qe[d]) == null ? void 0 : H.name) ?? "عضو"}" از جلسه خارج شود؟`) && Ie({ t: "remove_peer", targetId: d });
  }, Qn = async () => {
    const d = _ ? `#e2ee=${encodeURIComponent(_)}` : "";
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${encodeURIComponent(f)}${d}`), It(true), setTimeout(() => It(false), 1500);
    } catch {
      St("کپی لینک انجام نشد؛ مجوز کلیپ‌بورد مرورگر را بررسی کنید.");
    }
  }, dn = Object.values(qe), Pt = dn.find((d) => d.sid), Ea = Pt == null ? void 0 : Pt.streams.find((d) => d.id === Pt.sid), la = ze ? ee.current : Ea, za = ze ? "صفحه‌ی شما" : Pt ? `صفحه‌ی ${Pt.name}` : "", ct = [{ id: "me", name: "شما", stream: w, muted: true, hand: Ae, cameraOn: xe }, ...dn.map((d) => ({ id: d.id, name: d.name, stream: d.streams.find((H) => H.id !== d.sid && H.getVideoTracks().some((B) => B.readyState === "live")), muted: false, hand: d.hand, cameraOn: d.camOn }))], Ki = Math.min(qu ? 2 : 4, Math.ceil(Math.sqrt(ct.length))), Zn = qu ? 6 : 16, Ji = ct.slice(bt * Zn, (bt + 1) * Zn), ml = Math.max(1, Math.ceil(ct.length / Zn));
  j.useEffect(() => {
    cl((d) => Math.min(d, ml - 1));
  }, [ml]);
  const ja = { approval_required: "ورود به تأیید نیاز دارد", wrong_password: "گذرواژه درست نیست", request_sent: "درخواست ارسال شد", denied: "درخواست پذیرفته نشد", not_found: "اتاق پیدا نشد", full: "ظرفیت اتاق تکمیل است", requests_full: "درخواست‌های ورود تکمیل است", host_left: "میزبان از اتاق خارج شد", room_exists: "شناسهٔ اتاق تکراری است", weak_password: "گذرواژهٔ اتاق ضعیف است", busy: "سرور مشغول است", secure_required: "اتصال امن لازم است", e2ee_key_required: "کلید دعوت لازم است", login_required: "ورود مدیر یا معلم لازم است", role_required: "ساخت کلاس فقط برای معلم یا مدیر مجاز است", password_change_required: "ابتدا گذرواژهٔ اولیه را تغییر دهید", media_unavailable: "سرویس رسانه در دسترس نیست" }, wr = { approval_required: "این اتاق بسته است. برای ورود، گذرواژه را وارد کنید یا از میزبان اجازه بگیرید.", wrong_password: "گذرواژهٔ اتاق صحیح نیست؛ می‌توانید از میزبان درخواست ورود کنید.", request_sent: "تا زمانی که میزبان درخواست شما را بررسی کند، همین‌جا بمانید.", denied: "میزبان درخواست ورود را رد کرد. می‌توانید دوباره درخواست دهید یا خارج شوید.", not_found: "شناسه یا لینک دعوت را بررسی کنید.", full: "ظرفیت این اتاق تکمیل شده است.", requests_full: "در حال حاضر درخواست‌های ورود این اتاق به حد مجاز رسیده است.", host_left: "میزبان از اتاق خارج شده است.", room_exists: "این شناسه قبلاً استفاده شده است؛ دوباره اتاق بسازید.", weak_password: "برای ساخت اتاق، گذرواژه‌ای با حداقل ۸ نویسه انتخاب کنید.", busy: "درخواست‌های هم‌زمان زیاد است؛ چند لحظه بعد دوباره تلاش کنید.", secure_required: "برای ارسال گذرواژه، اتصال HTTPS/WSS لازم است. سرور را با TLS یا پشت پراکسی امن اجرا کنید.", e2ee_key_required: "برای این اتاق، لینک دعوت کاملِ دارای کلید رمزگذاری لازم است.", login_required: "برای ساخت کلاس، با حساب مدیر یا معلم وارد پنل شوید.", role_required: "حساب دانش‌آموزی فقط می‌تواند به کلاس‌ها بپیوندد و اجازهٔ ساخت کلاس ندارد.", password_change_required: "برای ادامه، از پنل حساب خود گذرواژهٔ اولیه را تغییر دهید.", media_unavailable: "اتصال به سرویس رسانه برقرار نشد؛ وضعیت LiveKit و شبکهٔ سرور را بررسی کنید." };
  return r.jsxs("div", { className: "meet-app flex h-svh flex-col bg-background text-foreground", children: [r.jsxs("header", { className: "flex min-h-16 flex-wrap items-center gap-2 border-b bg-card/80 px-3 py-2 shadow-sm backdrop-blur sm:flex-nowrap sm:gap-3 sm:px-4", children: [r.jsx("div", { className: "grid size-9 place-items-center rounded-xl bg-primary/10 text-primary", children: r.jsx(Sr, { className: "size-5" }) }), r.jsxs("div", { className: "min-w-0", children: [r.jsx("b", { className: "block truncate", children: f }), r.jsxs("span", { className: "text-xs text-muted-foreground", children: [ct.length, " نفر در جلسه ", Fe && "· میزبان"] })] }), r.jsx(__HnStatus, { wsUp: __wsUp, rtt: __rtt, lk: __lk, lq: __lq, mode: W.current, e2ee: xa, busy: __busy, level: te, onRefresh: __refresh }), (un || te > 0) && r.jsxs("span", { title: un, role: "status", "aria-live": "polite", className: Gt("room-status min-w-0 max-w-48 truncate rounded-full px-3 py-1 text-xs sm:max-w-64", un || te === 1 ? "text-amber-800 dark:text-amber-200" : "text-destructive"), children: [r.jsx("span", { "aria-hidden": "true", className: Gt("me-1 inline-block size-1.5 rounded-full align-middle", un || te === 1 ? "bg-amber-500" : "bg-destructive") }), un || (te === 1 ? "اتصال متوسط" : "اتصال ناپایدار؛ کیفیت تصویر کاهش یافت")] }), ze && r.jsx(se, { size: "sm", variant: "destructive", className: "ms-auto", onClick: Ta, children: "توقف اشتراک صفحه" }), r.jsxs(se, { size: "sm", variant: "outline", className: Gt(!ze && "ms-auto"), title: _ ? "لینک شامل کلید رمزگذاری رسانه است؛ فقط با افراد مورد اعتماد به اشتراک بگذارید." : void 0, onClick: Qn, children: [r.jsx(g1, {}), " ", Vl ? "کپی شد" : "کپی لینک دعوت"] })] }), Fe && an.length > 0 && r.jsxs("div", { role: "region", "aria-label": "درخواست‌های ورود به جلسه", className: "z-10 flex shrink-0 items-center gap-3 overflow-x-auto border-b bg-primary/5 px-3 py-2 sm:px-4", children: [r.jsxs("strong", { className: "shrink-0 text-sm", children: ["درخواست‌های ورود ", r.jsxs("span", { className: "text-primary", children: ["(", an.length, ")"] })] }), r.jsx("div", { className: "flex min-w-0 items-center gap-2", children: an.map((d) => {
    const H = Yi.includes(d.requestId);
    return r.jsxs("div", { className: "flex shrink-0 items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm shadow-sm", children: [r.jsx("span", { className: "max-w-36 truncate", children: d.name }), r.jsx(se, { size: "sm", disabled: H, onClick: () => Zi(d.requestId, true), children: H ? "در حال بررسی…" : "پذیرفتن" }), r.jsx(se, { size: "sm", variant: "outline", disabled: H, onClick: () => Zi(d.requestId, false), children: "رد" })] }, d.requestId);
  }) })] }), r.jsxs("div", { className: "flex min-h-0 flex-1", children: [r.jsxs("main", { className: "flex min-w-0 flex-1 flex-col gap-3 p-2 sm:p-3", children: [r.jsxs("div", { className: "flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/80 px-3 py-2.5 shadow-sm sm:px-4", children: [r.jsxs("div", { className: "min-w-0", children: [r.jsx("span", { className: "text-[11px] font-medium text-primary", children: Fe ? "کلاس تحت مدیریت شما" : "جلسهٔ آنلاین" }), r.jsx("h1", { className: "truncate text-sm font-semibold sm:text-base", children: et === "board" ? "تختهٔ سفید تعاملی" : la ? "ارائهٔ صفحه" : "نمای شرکت‌کنندگان" }), r.jsxs("p", { className: "text-xs text-muted-foreground", children: [ct.length, " نفر · ", ze ? "اشتراک صفحهٔ شما فعال است" : Pt ? `اشتراک صفحهٔ ${Pt.name}` : "صدا و تصویر با اجازهٔ میزبان"] })] }), r.jsxs("div", { className: "flex shrink-0 items-center gap-1 rounded-xl bg-muted/70 p-1", role: "group", "aria-label": "حالت نمایش جلسه", children: [r.jsxs(se, { type: "button", size: "sm", variant: et === "grid" ? "default" : "ghost", "aria-pressed": et === "grid", onClick: () => pt("grid"), children: [r.jsx(Er, { className: "size-4" }), r.jsx("span", { className: "hidden sm:inline", children: "شرکت‌کنندگان" }), r.jsx("span", { className: "sr-only sm:hidden", children: "شرکت‌کنندگان" })] }), r.jsxs(se, { type: "button", size: "sm", variant: et === "board" ? "default" : "ghost", disabled: !ft.whiteboard && !Fe, "aria-pressed": et === "board", onClick: () => {
    pt("board"), Sl(null);
  }, children: [r.jsx(Mg, { className: "size-4" }), r.jsx("span", { className: "hidden sm:inline", children: "تخته" }), r.jsx("span", { className: "sr-only sm:hidden", children: "تختهٔ سفید" })] })] })] }), et === "board" && r.jsxs("div", { className: "flex min-h-0 flex-1 flex-col gap-3 md:flex-row", children: [r.jsx("div", { className: "flex min-h-0 min-w-0 flex-1 justify-center overflow-auto rounded-2xl bg-card p-2 shadow-sm sm:p-3", children: r.jsx(yb, { strokes: k, rev: Ge, active: Fe || ft.whiteboard, page: De, pageCount: V, canAddPage: Fe, onPageChange: Na, onPt: (d) => {
    (Fe || ft.whiteboard) && (rn(d), Vn(d));
  }, onEdit: (d) => {
    (Fe || ft.whiteboard) && sn(d);
  }, onDelete: (d) => {
    (Fe || ft.whiteboard) && Vi(d);
  }, onLayerOrder: (d, H) => {
    (Fe || ft.whiteboard) && _r(d, H);
  }, onClear: () => {
    (Fe || ft.whiteboard) && (k.current = [], _e(), Ie({ t: "clear" }));
  } }) }), r.jsx("aside", { className: "flex max-h-24 w-full shrink-0 gap-2 overflow-x-auto md:max-h-none md:w-44 md:flex-col md:overflow-y-auto md:overflow-x-hidden", children: ct.slice(0, qu ? 4 : 6).map((d) => r.jsx(pr, { ...d, className: "aspect-video w-28 shrink-0 md:h-auto md:w-full" }, d.id)) })] }), et === "grid" && (la ? r.jsxs(r.Fragment, { children: [r.jsx(pr, { stream: la, name: za, contain: true, cameraOn: true, muted: true, className: "share-stage min-h-0 flex-1" }), r.jsx("div", { className: "flex h-20 shrink-0 gap-2 overflow-x-auto sm:h-28", children: ct.slice(0, 12).map((d) => r.jsx(pr, { ...d, className: "aspect-video h-full shrink-0" }, d.id)) })] }) : r.jsxs(r.Fragment, { children: [r.jsx("div", { className: "grid min-h-0 flex-1 gap-3", style: { gridTemplateColumns: `repeat(${Ki}, minmax(0,1fr))`, gridAutoRows: "minmax(0,1fr)" }, children: Ji.map((d) => r.jsx(pr, { ...d }, d.id)) }), ml > 1 && r.jsxs("div", { className: "flex items-center justify-center gap-3 text-xs text-muted-foreground", children: [r.jsx(se, { size: "sm", variant: "outline", disabled: bt === 0, onClick: () => cl((d) => d - 1), children: "قبلی" }), r.jsxs("span", { children: [bt + 1, " از ", ml, " · ", ct.length, " نفر"] }), r.jsx(se, { size: "sm", variant: "outline", disabled: bt + 1 === ml, onClick: () => cl((d) => d + 1), children: "بعدی" })] })] }))] }), mt && r.jsxs("aside", { className: "meeting-panel z-20 flex w-72 shrink-0 flex-col border-s bg-card/95 shadow-xl backdrop-blur-md md:relative md:z-auto md:shadow-none", children: [r.jsxs("div", { className: "flex items-center justify-between border-b px-4 py-3", children: [r.jsx("strong", { className: "text-sm", children: mt === "chat" ? "گفتگوی جلسه" : mt === "people" ? "افراد" : "تنظیمات میزبان" }), r.jsx(se, { size: "icon", variant: "ghost", "aria-label": "بستن پنل", onClick: () => Sl(null), children: r.jsx(Ag, {}) })] }), mt === "chat" ? r.jsxs(r.Fragment, { children: [r.jsxs("div", { role: "log", "aria-label": "پیام‌های جلسه", "aria-live": "polite", "aria-relevant": "additions", className: "flex-1 space-y-3 overflow-y-auto p-3 text-sm", children: [Bu.map((d, H) => r.jsxs("div", { children: [r.jsx("span", { className: "font-semibold", children: d.id === M.current ? "شما" : d.name }), " ", r.jsx("span", { className: "text-xs text-muted-foreground", children: new Date(d.ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) }), r.jsx("p", { className: "break-words", children: d.text })] }, H)), r.jsx("div", { ref: me })] }), r.jsx("div", { className: "border-t p-2", children: ft.chat || Fe ? r.jsxs("div", { className: "flex gap-2", children: [r.jsx(il, { value: Yn, onChange: (d) => Yu(d.target.value), onKeyDown: (d) => d.key === "Enter" && Ct(), placeholder: "پیام…" }), r.jsx(se, { type: "button", size: "icon", "aria-label": "ارسال پیام", title: "ارسال پیام", disabled: !Yn.trim(), onClick: Ct, children: r.jsx(N1, { className: "rtl:-scale-x-100" }) })] }) : r.jsx("p", { className: "p-2 text-center text-xs text-muted-foreground", children: "گفتگو توسط میزبان غیرفعال شده است" }) })] }) : mt === "people" ? r.jsx("ul", { className: "space-y-2 overflow-y-auto p-3 text-sm", children: ct.map((d) => {
    const H = qe[d.id], B = (H == null ? void 0 : H.permissions) ?? Hn;
    return r.jsxs("li", { className: "rounded-xl bg-muted/60 p-2", children: [r.jsxs("div", { className: "flex items-center gap-2", children: [r.jsx("span", { className: "grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary", children: d.name.charAt(0) }), r.jsxs("span", { className: "min-w-0 flex-1 truncate", children: [d.hand && "✋ ", d.name] }), d.id === "me" ? Fe && r.jsx("span", { className: "text-xs text-primary", children: "میزبان" }) : H != null && H.micOn ? r.jsx(lf, { className: "size-4 text-muted-foreground" }) : r.jsx(Cg, { className: "size-4 text-muted-foreground" }), Fe && d.id !== "me" && r.jsx(se, { size: "icon-sm", variant: "ghost", title: "حذف عضو", "aria-label": "حذف عضو", onClick: () => fn(d.id), children: r.jsx(j1, {}) })] }), Fe && d.id !== "me" && r.jsxs("div", { className: "mt-2 flex justify-end gap-1", children: [r.jsxs(se, { size: "sm", variant: B.microphone ? "outline" : "destructive", onClick: () => kn(d.id, "microphone"), children: [r.jsx(lf, { className: "size-3.5" }), " میکروفون ", B.microphone ? "مجاز" : "مسدود"] }), r.jsxs(se, { size: "sm", variant: B.camera ? "outline" : "destructive", onClick: () => kn(d.id, "camera"), children: [r.jsx(Sr, { className: "size-3.5" }), " دوربین ", B.camera ? "مجاز" : "مسدود"] }), r.jsx(se, { size: "icon-sm", variant: B.screenShare ? "outline" : "destructive", title: "دسترسی اشتراک صفحه", "aria-label": "دسترسی اشتراک صفحه", onClick: () => kn(d.id, "screenShare"), children: r.jsx(_g, {}) })] })] }, d.id);
  }) }) : r.jsxs("div", { className: "space-y-2 overflow-y-auto p-3", children: [!Fe && r.jsx("p", { className: "mb-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground", children: "فقط میزبان جلسه می‌تواند این دسترسی‌ها را تغییر دهد." }), Fe && r.jsx("p", { className: "rounded-xl bg-primary/10 p-3 text-xs leading-5 text-primary", children: "این محدودیت‌ها فقط برای شرکت‌کنندگان اعمال می‌شود؛ دسترسی‌های معلم همیشه باز است." }), [["chat", "گفتگوی اعضا", "ارسال و دریافت پیام در جلسه"], ["microphone", "میکروفون اعضا", "درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود"], ["camera", "دوربین اعضا", "درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود"], ["screenShare", "اشتراک‌گذاری صفحه", "درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود"], ["whiteboard", "تخته‌ی سفید", "ویرایش تخته برای همه"], ["openJoin", "ورود آزاد", "ورود بدون گذرواژه یا تأیید میزبان"]].map(([d, H, B]) => r.jsxs("button", { type: "button", role: "switch", "aria-checked": ft[d], disabled: !Fe, onClick: () => Wt(d), className: "flex w-full items-center gap-3 rounded-xl border bg-background p-3 text-start transition hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70", children: [r.jsx("span", { className: Gt("grid size-8 shrink-0 place-items-center rounded-lg", ft[d] ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"), children: ft[d] ? r.jsx(Kg, { className: "size-4" }) : r.jsx(Ag, { className: "size-4" }) }), r.jsxs("span", { className: "min-w-0 flex-1", children: [r.jsx("strong", { className: "block text-sm", children: H }), r.jsx("small", { className: "text-xs text-muted-foreground", children: B })] }), r.jsx("span", { "aria-hidden": "true", className: Gt("relative h-6 w-11 shrink-0 rounded-full p-0.5 transition", ft[d] ? "bg-primary" : "bg-muted-foreground/30"), children: r.jsx("span", { className: Gt("absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all", ft[d] ? "left-[1.375rem]" : "left-0.5") }) })] }, d)), r.jsxs("p", { className: "flex gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-200", children: [r.jsx(xr, { className: "mt-0.5 size-4 shrink-0" }), xa ? "صدا و تصویر با کلیدی که فقط در مرورگر اعضای دارای لینک کامل نگهداری می‌شود، سرتاسری رمزگذاری شده است. گفتگو، تخته و کنترل‌های جلسه همچنان از سرور عبور می‌کنند." : "رسانه با رمزنگاری انتقال WebRTC محافظت می‌شود؛ رمزگذاری سرتاسری فعال نیست و در حالت SFU، سرور رسانه می‌تواند جریان را پردازش کند."] })] })] })] }), r.jsxs("footer", { className: "room-toolbar grid shrink-0 gap-1 border-t bg-card/90 px-2 pt-2 backdrop-blur sm:p-3", children: [r.jsxs("div", { role: "toolbar", "aria-label": "کنترل‌های جلسه", className: "flex flex-wrap items-center justify-center gap-1.5 sm:gap-2", children: [r.jsxs(se, { className: "room-control", size: "sm", variant: je ? "secondary" : "destructive", disabled: !Fe && (!ft.microphone || !pa.microphone), "aria-label": je ? "خاموش‌کردن میکروفون" : "روشن‌کردن میکروفون", "aria-pressed": je, title: !Fe && (!ft.microphone || !pa.microphone) ? "میکروفون فقط با اجازهٔ میزبان فعال می‌شود" : je ? "خاموش‌کردن میکروفون" : "روشن‌کردن میکروفون", onClick: Lu, children: [je ? r.jsx(lf, { className: "size-5" }) : r.jsx(Cg, { className: "size-5" }), r.jsx("span", { children: "میکروفون" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: xe ? "secondary" : "destructive", disabled: !Fe && (!ft.camera || !pa.camera), "aria-label": xe ? "خاموش‌کردن دوربین" : "روشن‌کردن دوربین", "aria-pressed": xe, title: !Fe && (!ft.camera || !pa.camera) ? "دوربین فقط با اجازهٔ میزبان فعال می‌شود" : xe ? "خاموش‌کردن دوربین" : "روشن‌کردن دوربین", onClick: Vu, children: [xe ? r.jsx(Sr, { className: "size-5" }) : r.jsx(C1, { className: "size-5" }), r.jsx("span", { children: "دوربین" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: ze ? "default" : "secondary", disabled: !Fe && (!ft.screenShare || !pa.screenShare), "aria-label": ze ? "توقف اشتراک صفحه" : "اشتراک صفحه", "aria-pressed": ze, title: !Fe && (!ft.screenShare || !pa.screenShare) ? "اشتراک صفحه فقط با اجازهٔ میزبان فعال می‌شود" : ze ? "توقف اشتراک صفحه" : "اشتراک صفحه", onClick: Rl, children: [r.jsx(_g, { className: "size-5" }), r.jsx("span", { children: ze ? "توقف ارائه" : "ارائه" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: et === "board" ? "default" : "secondary", disabled: !ft.whiteboard && !Fe, "aria-label": "تخته سفید", "aria-pressed": et === "board", title: !ft.whiteboard && !Fe ? "تخته توسط میزبان بسته شده است" : "تخته سفید", onClick: Qi, children: [r.jsx(Mg, { className: "size-5" }), r.jsx("span", { children: "تخته" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: Ae ? "default" : "secondary", "aria-label": Ae ? "پایین‌آوردن دست" : "بالابردن دست", "aria-pressed": Ae, title: Ae ? "پایین‌آوردن دست" : "بالابردن دست", onClick: ki, children: [r.jsx(Jg, { className: "size-5" }), r.jsx("span", { children: Ae ? "دست پایین" : "بالابردن دست" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: mt === "chat" ? "default" : "secondary", "aria-label": "گفتگو", "aria-pressed": mt === "chat", title: "گفتگو", onClick: () => Sl(mt === "chat" ? null : "chat"), children: [r.jsx(p1, { className: "size-5" }), r.jsx("span", { children: "گفتگو" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: mt === "people" ? "default" : "secondary", "aria-label": "افراد", "aria-pressed": mt === "people", title: "افراد", onClick: () => Sl(mt === "people" ? null : "people"), children: [r.jsx(Er, { className: "size-5" }), r.jsx("span", { children: "افراد" })] }), Fe && r.jsxs(se, { className: "room-control", size: "sm", variant: mt === "settings" ? "default" : "secondary", "aria-label": "تنظیمات میزبان", "aria-pressed": mt === "settings", title: "تنظیمات میزبان", onClick: () => Sl(mt === "settings" ? null : "settings"), children: [r.jsx(E1, { className: "size-5" }), r.jsx("span", { children: "مدیریت" })] }), r.jsxs(se, { className: "room-control", size: "sm", variant: "destructive", "aria-label": "خروج از جلسه", title: "خروج از جلسه", onClick: X, children: [r.jsx(S1, { className: "size-5" }), r.jsx("span", { children: "خروج" })] })] }), r.jsx("small", { className: "text-center text-[11px] text-muted-foreground", children: "کاری از مدرسه باقرالعلوم" })] }), Ol && r.jsx("div", { className: "fixed inset-0 z-30 grid place-items-center bg-background/75 p-4 backdrop-blur-sm", role: "dialog", "aria-modal": "true", "aria-live": "polite", children: r.jsxs(ta, { className: "w-full max-w-md gap-4 p-6 shadow-2xl", children: [r.jsx("div", { className: "grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary", children: r.jsx(xr, { className: "size-6" }) }), r.jsxs("div", { children: [r.jsx("h2", { className: "text-xl font-semibold", children: ja[Ol] ?? "ورود ناموفق بود" }), r.jsx("p", { className: "mt-2 text-sm leading-6 text-muted-foreground", children: wr[Ol] ?? "لطفاً دوباره تلاش کنید." })] }), r.jsxs("div", { className: "flex gap-2", children: [(Ol === "approval_required" || Ol === "wrong_password" || Ol === "denied") && r.jsx(se, { className: "flex-1", onClick: Ar, children: "درخواست ورود از میزبان" }), Ol === "request_sent" && r.jsx(se, { className: "flex-1", variant: "secondary", disabled: true, children: "در انتظار میزبان…" }), r.jsx(se, { variant: "outline", onClick: X, children: "خروج" })] })] }) })] });
}
const ea = async (c, f) => {
  const m = await fetch(c, { credentials: "same-origin", ...f, headers: { "Content-Type": "application/json", ...f == null ? void 0 : f.headers } }), o = await m.json();
  if (!m.ok) throw new Error(o.error || "درخواست ناموفق بود.");
  return o;
}, br = (c) => new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(c)), kg = (c) => {
  const f = Math.floor(c / 60), m = c % 60;
  return f ? `${f} دقیقه و ${m} ثانیه` : `${m} ثانیه`;
}, Qg = () => {
  const c = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...c)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
function xb({ user: c, onLogout: f, onBack: m, onChangePassword: o }) {
  const [p, T] = j.useState(c.mustChangePassword ? "password" : c.role === "student" ? "attendance" : c.role === "admin" ? "teachers" : "classes"), [_, A] = j.useState([]), [X, D] = j.useState([]), [M, g] = j.useState([]), [q, J] = j.useState([]), [W, K] = j.useState([]), [Q, P] = j.useState(false), [F, ne] = j.useState(""), [Y, oe] = j.useState(""), [Z, ee] = j.useState(""), [$, ve] = j.useState({ username: "", name: "", password: "" }), [be, Re] = j.useState(""), [ie, lt] = j.useState(c.mustChangePassword);
  j.useEffect(() => {
    c.mustChangePassword || lt(false);
  }, [c.mustChangePassword]);
  const it = async () => {
    if (!(c.role === "student" && c.mustChangePassword)) {
      P(true), ne("");
      try {
        if (c.role === "admin") {
          const [C, k, fe] = await Promise.all([ea("/api/admin/teachers"), ea("/api/students"), ea("/api/meetings")]);
          A(C.teachers), D(k.students), J(fe.meetings);
        } else if (c.role === "teacher") {
          const [C, k] = await Promise.all([ea("/api/students"), ea("/api/meetings")]);
          D(C.students), J(k.meetings);
        } else {
          const C = await ea("/api/student/attendance");
          K(C.meetings);
        }
      } catch (C) {
        ne(C instanceof Error ? C.message : "دریافت اطلاعات ناموفق بود.");
      } finally {
        P(false);
      }
    }
  };
  j.useEffect(() => {
    it();
  }, [c.id, c.role, c.mustChangePassword]);
  const Ve = async (C) => {
    C.preventDefault(), ne(""), oe("");
    try {
      const k = await ea("/api/admin/teachers", { method: "POST", body: JSON.stringify($) });
      A((fe) => [...fe, k.teacher].sort((De, v) => De.name.localeCompare(v.name, "fa"))), ee($.password), ve({ username: "", name: "", password: "" }), oe("حساب معلم ساخته شد. گذرواژهٔ اولیه را جداگانه و امن در اختیار او بگذارید.");
    } catch (k) {
      ne(k instanceof Error ? k.message : "ساخت حساب معلم ناموفق بود.");
    }
  }, G = async (C) => {
    if (confirm(`حساب «${C.name}» حذف شود؟`)) try {
      await ea(`/api/admin/teachers/${C.id}`, { method: "DELETE" }), A((k) => k.filter((fe) => fe.id !== C.id)), oe("حساب حذف شد؛ نشست‌های ورود فعال آن نیز باطل شد.");
    } catch (k) {
      ne(k instanceof Error ? k.message : "حذف معلم ناموفق بود.");
    }
  }, ce = async (C) => {
    C.preventDefault(), ne(""), oe("");
    try {
      const k = c.role === "admin" ? "/api/admin/students" : "/api/teacher/students", fe = await ea(k, { method: "POST", body: JSON.stringify({ ...$, ...c.role === "admin" ? { teacherIds: M } : {} }) });
      D((De) => [...De, fe.student].sort((v, V) => v.name.localeCompare(V.name, "fa"))), ee($.password), ve({ username: "", name: "", password: "" }), oe("حساب دانش‌آموز ساخته شد. گذرواژهٔ اولیه را در اختیار او بگذارید؛ در ورود نخست باید آن را تغییر دهد.");
    } catch (k) {
      ne(k instanceof Error ? k.message : "ساخت حساب دانش‌آموز ناموفق بود.");
    }
  }, L = async (C) => {
    const k = c.role === "admin";
    if (confirm(k ? `حساب «${C.name}» و دسترسی‌های او حذف شود؟` : `«${C.name}» از فهرست کلاس شما حذف شود؟`)) try {
      const fe = k ? `/api/admin/students/${C.id}` : `/api/teacher/students/${C.id}`;
      await ea(fe, { method: "DELETE" }), D((De) => De.filter((v) => v.id !== C.id)), oe(k ? "حساب دانش‌آموز حذف شد." : "دانش‌آموز از فهرست کلاس شما حذف شد.");
    } catch (fe) {
      ne(fe instanceof Error ? fe.message : "حذف دانش‌آموز ناموفق بود.");
    }
  }, te = async (C) => {
    C.preventDefault();
    try {
      await o(be), Re(""), lt(false), oe("گذرواژه تغییر کرد.");
    } catch (k) {
      ne(k instanceof Error ? k.message : "تغییر گذرواژه ناموفق بود.");
    }
  };
  return r.jsxs("main", { className: "min-h-svh bg-background p-3 text-foreground sm:p-6 lg:p-8", dir: "rtl", children: [r.jsxs("div", { className: "mx-auto max-w-6xl", children: [r.jsxs("header", { className: "mb-6 flex flex-wrap items-center justify-between gap-3", children: [r.jsxs("div", { className: "flex items-center gap-3", children: [r.jsx("span", { className: "grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary", children: r.jsx(ff, { className: "size-6" }) }), r.jsxs("div", { children: [r.jsx("h1", { className: "text-xl font-semibold", children: "پنل هم‌نشین" }), r.jsxs("p", { className: "text-sm text-muted-foreground", children: [c.name, " · ", c.role === "admin" ? "مدیر سامانه" : c.role === "teacher" ? "معلم" : "دانش‌آموز"] })] })] }), r.jsxs("div", { className: "flex flex-wrap gap-2", children: [r.jsxs(se, { className: "whitespace-nowrap", variant: "outline", onClick: m, children: [r.jsx(gf, { "aria-hidden": "true", className: "size-4 shrink-0" }), " ", c.role === "student" ? "ورود به کلاس" : "ساخت / ورود به کلاس"] }), (!c.mustChangePassword || c.role !== "student") && r.jsx(se, { variant: "outline", "aria-label": "بازخوانی گزارش‌ها", title: "بازخوانی", onClick: () => void it(), disabled: Q, children: r.jsx(T1, { "aria-hidden": "true", className: Gt("size-4", Q && "animate-spin") }) }), r.jsxs(se, { className: "whitespace-nowrap", variant: "ghost", onClick: f, children: [r.jsx(y1, { "aria-hidden": "true", className: "size-4 shrink-0" }), " خروج"] })] })] }), r.jsxs("div", { className: "grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]", dir: "ltr", children: [r.jsxs("nav", { className: "grid grid-cols-1 gap-2 rounded-2xl border bg-card/80 p-2 shadow-sm backdrop-blur sm:grid-cols-3 lg:flex lg:flex-col lg:p-3", "aria-label": "بخش‌های پنل", dir: "rtl", children: [r.jsx("p", { className: "hidden px-3 pb-1 pt-2 text-xs font-semibold text-muted-foreground lg:block", children: "منوی پنل" }), c.role === "admin" && r.jsxs(se, { className: "w-full justify-start gap-3", variant: p === "teachers" ? "default" : "ghost", "aria-current": p === "teachers" ? "page" : void 0, onClick: () => T("teachers"), children: [r.jsx(Er, { "aria-hidden": "true", className: "size-4 shrink-0" }), r.jsx("span", { children: "معلم‌ها" })] }), c.role !== "student" && r.jsxs(se, { className: "w-full justify-start gap-3", variant: p === "students" ? "default" : "ghost", "aria-current": p === "students" ? "page" : void 0, onClick: () => T("students"), children: [r.jsx(Er, { "aria-hidden": "true", className: "size-4 shrink-0" }), r.jsx("span", { children: "دانش‌آموزان" })] }), c.role !== "student" && r.jsxs(se, { className: "w-full justify-start gap-3", variant: p === "classes" ? "default" : "ghost", "aria-current": p === "classes" ? "page" : void 0, onClick: () => T("classes"), children: [r.jsx(vr, { "aria-hidden": "true", className: "size-4 shrink-0" }), r.jsx("span", { children: "گزارش کلاس‌ها" })] }), c.role === "student" && !c.mustChangePassword && r.jsxs(se, { className: "w-full justify-start gap-3", variant: p === "attendance" ? "default" : "ghost", "aria-current": p === "attendance" ? "page" : void 0, onClick: () => T("attendance"), children: [r.jsx(vr, { "aria-hidden": "true", className: "size-4 shrink-0" }), r.jsx("span", { children: "حضور و غیاب" })] }), r.jsxs(se, { className: "w-full justify-start gap-3", variant: "ghost", onClick: () => lt(true), children: [r.jsx(yr, { "aria-hidden": "true", className: "size-4 shrink-0" }), r.jsx("span", { children: "تغییر گذرواژه" })] })] }), r.jsxs("div", { className: "min-w-0", dir: "rtl", children: [F && r.jsx("p", { role: "alert", className: "mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive", children: F }), Y && r.jsx("p", { role: "status", className: "mb-4 rounded-lg bg-primary/10 p-3 text-sm text-primary", children: Y }), p === "teachers" && c.role === "admin" && r.jsxs("div", { className: "grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]", children: [r.jsxs(ta, { className: "gap-4 p-5", children: [r.jsxs("div", { children: [r.jsx("h2", { className: "text-lg font-semibold", children: "افزودن معلم" }), r.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "حساب تازه با گذرواژهٔ اولیه ساخته می‌شود؛ معلم باید در ورود اول آن را تغییر دهد." })] }), r.jsxs("form", { className: "grid gap-3", onSubmit: Ve, children: [r.jsxs("label", { className: "grid gap-1 text-sm", children: ["نام کامل", r.jsx(il, { required: true, minLength: 2, maxLength: 60, value: $.name, onChange: (C) => ve({ ...$, name: C.target.value }) })] }), r.jsxs("label", { className: "grid gap-1 text-sm", children: ["نام کاربری", r.jsx(il, { required: true, minLength: 3, maxLength: 32, pattern: "[A-Za-z0-9._-]+", dir: "ltr", value: $.username, onChange: (C) => ve({ ...$, username: C.target.value }), autoComplete: "off" })] }), r.jsxs("label", { className: "grid gap-1 text-sm", children: ["گذرواژهٔ اولیه", r.jsx(il, { required: true, minLength: 12, maxLength: 256, dir: "ltr", value: $.password, onChange: (C) => ve({ ...$, password: C.target.value }), autoComplete: "new-password" })] }), r.jsxs("div", { className: "flex flex-wrap gap-2", children: [r.jsxs(se, { type: "button", variant: "outline", onClick: () => ve({ ...$, password: Qg() }), children: [r.jsx(yr, { className: "size-4" }), " ساخت گذرواژه"] }), r.jsxs(se, { type: "submit", children: [r.jsx(of, { className: "size-4" }), " ساخت حساب"] })] })] }), Z && r.jsxs("div", { className: "rounded-xl border bg-muted/50 p-3 text-sm", children: [r.jsx("p", { className: "mb-2 font-medium", children: "گذرواژهٔ اولیه — فقط اکنون نمایش داده می‌شود" }), r.jsx("code", { dir: "ltr", className: "block break-all select-all", children: Z }), r.jsx(se, { className: "mt-2", size: "sm", variant: "outline", onClick: () => void navigator.clipboard.writeText(Z), children: "کپی گذرواژه" })] })] }), r.jsxs("section", { className: "space-y-3", children: [r.jsxs("h2", { className: "text-lg font-semibold", children: ["فهرست معلم‌ها (", _.length, ")"] }), _.map((C) => r.jsxs(ta, { className: "flex flex-wrap items-center gap-3 p-4", children: [r.jsx("span", { className: "grid size-10 place-items-center rounded-xl bg-primary/10 font-semibold text-primary", children: C.name.charAt(0) }), r.jsxs("span", { className: "min-w-0 flex-1", children: [r.jsx("strong", { className: "block truncate", children: C.name }), r.jsx("small", { className: "text-muted-foreground", dir: "ltr", children: C.username })] }), r.jsx("span", { className: Gt("rounded-full px-2 py-1 text-xs", C.mustChangePassword ? "bg-amber-500/10 text-amber-700" : "bg-emerald-500/10 text-emerald-700"), children: C.mustChangePassword ? "تغییر گذرواژه در ورود" : "فعال" }), r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `حذف ${C.name}`, title: "حذف معلم", onClick: () => void G(C), children: r.jsx(Nr, {}) })] }, C.id)), !_.length && !Q && r.jsx("p", { className: "rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground", children: "هنوز معلمی ثبت نشده است." })] })] }), p === "students" && c.role !== "student" && r.jsxs("div", { className: "grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]", children: [r.jsxs(ta, { className: "gap-4 p-5", children: [r.jsxs("div", { children: [r.jsx("h2", { className: "text-lg font-semibold", children: "افزودن دانش‌آموز" }), r.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "حساب دانش‌آموزی با گذرواژهٔ اولیه ساخته می‌شود؛ در ورود نخست باید گذرواژه را تغییر دهد." })] }), r.jsxs("form", { className: "grid gap-3", onSubmit: ce, children: [r.jsxs("label", { className: "grid gap-1 text-sm", children: ["نام کامل", r.jsx(il, { required: true, minLength: 2, maxLength: 60, value: $.name, onChange: (C) => ve({ ...$, name: C.target.value }) })] }), r.jsxs("label", { className: "grid gap-1 text-sm", children: ["نام کاربری", r.jsx(il, { required: true, minLength: 3, maxLength: 32, pattern: "[A-Za-z0-9._-]+", dir: "ltr", value: $.username, onChange: (C) => ve({ ...$, username: C.target.value }), autoComplete: "off" })] }), r.jsxs("label", { className: "grid gap-1 text-sm", children: ["گذرواژهٔ اولیه", r.jsx(il, { required: true, minLength: 12, maxLength: 256, dir: "ltr", value: $.password, onChange: (C) => ve({ ...$, password: C.target.value }), autoComplete: "new-password" })] }), c.role === "admin" ? r.jsxs("fieldset", { className: "grid gap-2 rounded-xl border p-3", children: [r.jsx("legend", { className: "px-1 text-sm font-medium", children: "معلم‌های مجاز برای این دانش‌آموز" }), _.map((C) => r.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [r.jsx("input", { type: "checkbox", checked: M.includes(C.id), onChange: (k) => g((fe) => k.target.checked ? [...fe, C.id] : fe.filter((De) => De !== C.id)) }), C.name] }, C.id)), !_.length && r.jsx("p", { className: "text-sm text-muted-foreground", children: "ابتدا از بخش «معلم‌ها» یک حساب معلم بسازید." })] }) : r.jsx("p", { className: "rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground", children: "این دانش‌آموز به فهرست کلاس‌های شما افزوده می‌شود." }), r.jsxs("div", { className: "flex flex-wrap gap-2", children: [r.jsxs(se, { type: "button", variant: "outline", onClick: () => ve({ ...$, password: Qg() }), children: [r.jsx(yr, { className: "size-4" }), " ساخت گذرواژه"] }), r.jsxs(se, { type: "submit", disabled: c.role === "admin" && (!M.length || !_.length), children: [r.jsx(of, { className: "size-4" }), " ساخت حساب"] })] })] }), Z && r.jsxs("div", { className: "rounded-xl border bg-muted/50 p-3 text-sm", children: [r.jsx("p", { className: "mb-2 font-medium", children: "گذرواژهٔ اولیه — فقط اکنون نمایش داده می‌شود" }), r.jsx("code", { dir: "ltr", className: "block break-all select-all", children: Z }), r.jsx(se, { className: "mt-2", size: "sm", variant: "outline", onClick: () => void navigator.clipboard.writeText(Z), children: "کپی گذرواژه" })] })] }), r.jsxs("section", { className: "space-y-3", children: [r.jsxs("h2", { className: "text-lg font-semibold", children: ["فهرست دانش‌آموزان (", X.length, ")"] }), X.map((C) => r.jsxs(ta, { className: "flex flex-wrap items-center gap-3 p-4", children: [r.jsx("span", { className: "grid size-10 place-items-center rounded-xl bg-primary/10 font-semibold text-primary", children: C.name.charAt(0) }), r.jsxs("span", { className: "min-w-0 flex-1", children: [r.jsx("strong", { className: "block truncate", children: C.name }), r.jsx("small", { className: "text-muted-foreground", dir: "ltr", children: C.username }), c.role === "admin" && r.jsxs("small", { className: "block text-muted-foreground", children: ["معلم‌ها: ", C.teacherIds.map((k) => {
    var fe;
    return ((fe = _.find((De) => De.id === k)) == null ? void 0 : fe.name) || "نامشخص";
  }).join("، ") || "تعیین نشده"] })] }), r.jsx("span", { className: Gt("rounded-full px-2 py-1 text-xs", C.mustChangePassword ? "bg-amber-500/10 text-amber-700" : "bg-emerald-500/10 text-emerald-700"), children: C.mustChangePassword ? "تغییر گذرواژه در ورود" : "فعال" }), r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `${c.role === "admin" ? "حذف حساب" : "حذف از فهرست"} ${C.name}`, title: c.role === "admin" ? "حذف حساب" : "حذف از فهرست", onClick: () => void L(C), children: r.jsx(Nr, {}) })] }, C.id)), !X.length && !Q && r.jsx("p", { className: "rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground", children: "هنوز دانش‌آموزی ثبت نشده است." })] })] }), p === "password" && c.role === "student" && r.jsxs(ta, { className: "gap-3 p-5", children: [r.jsx("h2", { className: "text-lg font-semibold", children: "حساب دانش‌آموز" }), r.jsxs("p", { className: "text-sm text-muted-foreground", children: ["نام کاربری: ", r.jsx("b", { dir: "ltr", children: c.username })] }), r.jsx("p", { className: "text-sm text-muted-foreground", children: "برای پیوستن به کلاس، لینک یا شناسهٔ اتاق را در صفحهٔ ورود وارد کنید. اگر در فهرست آن معلم باشید، مستقیم وارد می‌شوید؛ در غیر این صورت درخواست شما برای تأیید به میزبان می‌رسد." }), r.jsx("div", { children: r.jsxs(se, { variant: "outline", onClick: () => lt(true), children: [r.jsx(yr, { className: "size-4" }), " تغییر گذرواژه"] }) })] }), p === "attendance" && c.role === "student" && !c.mustChangePassword && r.jsxs("section", { className: "space-y-3", children: [r.jsxs("div", { children: [r.jsx("h2", { className: "text-lg font-semibold", children: "حضور و غیاب من" }), r.jsx("p", { className: "text-sm text-muted-foreground", children: "جلسه‌های معلمانی که برای حساب شما ثبت شده‌اند." })] }), W.map((C) => {
    const k = C.attended ? "شرکت کرده" : C.endedAt ? "غایب" : "در حال برگزاری · هنوز وارد نشده";
    return r.jsxs(ta, { className: "flex flex-wrap items-center gap-3 p-4", children: [r.jsx("span", { className: "grid size-10 place-items-center rounded-xl bg-primary/10 text-primary", children: r.jsx(vr, { className: "size-5" }) }), r.jsxs("span", { className: "min-w-0 flex-1", children: [r.jsx("strong", { className: "block truncate", children: C.room }), r.jsxs("small", { className: "text-muted-foreground", children: [C.teacher, " · ", br(C.startedAt)] })] }), r.jsx("span", { className: Gt("rounded-full px-3 py-1 text-xs", C.attended ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : C.endedAt ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"), children: k }), C.attended && r.jsxs("span", { className: "w-full text-sm text-muted-foreground sm:w-auto", children: ["مدت حضور: ", kg(C.durationSeconds)] })] }, C.id);
  }), !W.length && !Q && r.jsx("p", { className: "rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground", children: "هنوز جلسه‌ای از معلم‌های ثبت‌شده گزارش نشده است." })] }), p === "classes" && c.role !== "student" && r.jsxs("section", { className: "space-y-3", children: [r.jsxs("div", { children: [r.jsx("h2", { className: "text-lg font-semibold", children: "گزارش کلاس‌ها" }), r.jsxs("p", { className: "text-sm text-muted-foreground", children: [c.role === "admin" ? "جلسه‌های همهٔ معلم‌ها" : "جلسه‌های شما", " · مدت حضور هر نفر از زمان ورود محاسبه می‌شود."] })] }), q.map((C) => r.jsxs("details", { className: "group rounded-2xl border bg-card p-4 shadow-sm", children: [r.jsxs("summary", { className: "flex cursor-pointer list-none flex-wrap items-center gap-3", children: [r.jsx("span", { className: "grid size-10 place-items-center rounded-xl bg-primary/10 text-primary", children: r.jsx(vr, { className: "size-5" }) }), r.jsxs("span", { className: "min-w-0 flex-1", children: [r.jsx("strong", { className: "block truncate", children: C.room }), r.jsxs("small", { className: "text-muted-foreground", children: [C.teacher, " · ", br(C.startedAt)] })] }), r.jsx("span", { className: "rounded-full bg-muted px-3 py-1 text-xs", children: C.endedAt ? "پایان‌یافته" : "در حال برگزاری" }), r.jsxs("span", { className: "text-xs text-muted-foreground", children: [C.participants.length, " نفر"] })] }), r.jsxs("div", { className: "mt-4 overflow-x-auto border-t pt-3", children: [r.jsxs("table", { className: "w-full min-w-[28rem] text-right text-sm", children: [r.jsx("thead", { children: r.jsxs("tr", { className: "text-muted-foreground", children: [r.jsx("th", { className: "p-2 font-medium", children: "شرکت‌کننده" }), r.jsx("th", { className: "p-2 font-medium", children: "ورود" }), r.jsx("th", { className: "p-2 font-medium", children: "خروج" }), r.jsx("th", { className: "p-2 font-medium", children: "مدت حضور" })] }) }), r.jsx("tbody", { children: C.participants.map((k, fe) => r.jsxs("tr", { className: "border-t", children: [r.jsx("td", { className: "p-2", children: k.name }), r.jsx("td", { className: "p-2", children: br(k.joinedAt) }), r.jsx("td", { className: "p-2", children: k.leftAt ? br(k.leftAt) : "اکنون" }), r.jsx("td", { className: "p-2 font-medium tabular-nums", children: kg(k.durationSeconds) })] }, `${k.joinedAt}-${fe}`)) })] }), !C.participants.length && r.jsx("p", { className: "p-3 text-center text-sm text-muted-foreground", children: "هنوز کسی وارد کلاس نشده است." })] })] }, C.id)), !q.length && !Q && r.jsx("p", { className: "rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground", children: "هنوز کلاسی ثبت نشده است." })] })] })] })] }), ie && r.jsx("div", { className: "fixed inset-0 z-30 grid place-items-center bg-background/70 p-4 backdrop-blur-sm", role: "dialog", "aria-modal": "true", "aria-labelledby": "change-password-title", children: r.jsxs(ta, { className: "w-full max-w-md gap-4 p-6 shadow-2xl", children: [r.jsxs("div", { children: [r.jsx("h2", { id: "change-password-title", className: "text-xl font-semibold", children: c.mustChangePassword ? "تغییر گذرواژهٔ اولیه" : "تغییر گذرواژه" }), r.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "گذرواژهٔ تازه باید دست‌کم ۱۲ نویسه داشته باشد." })] }), r.jsxs("form", { className: "grid gap-4", onSubmit: te, children: [r.jsx(il, { type: "password", dir: "ltr", minLength: 12, maxLength: 256, autoComplete: "new-password", required: true, value: be, onChange: (C) => Re(C.target.value) }), r.jsxs("div", { className: "flex justify-end gap-2", children: [!c.mustChangePassword && r.jsx(se, { type: "button", variant: "outline", onClick: () => lt(false), children: "انصراف" }), r.jsx(se, { type: "submit", children: "ذخیرهٔ گذرواژه" })] })] })] }) })] });
}
function Sb() {
  const c = new URLSearchParams(location.search), [f, m] = j.useState(null), [o, p] = j.useState(null), [T, _] = j.useState(true), [A, X] = j.useState(false), [D, M] = j.useState(false), [g, q] = j.useState({ username: "", password: "" }), [J, W] = j.useState(""), [K, Q] = j.useState(false), [P, F] = j.useState(c.get("room") ? "join" : "create"), [ne, Y] = j.useState(""), [oe, Z] = j.useState(() => {
    const L = localStorage.getItem("meet-theme-v2");
    return L === "light" || L === "system" ? L : "dark";
  }), [ee, $] = j.useState(localStorage.getItem("meet-accent") || "cyan"), [ve, be] = j.useState({ name: localStorage.getItem("name") || "", room: c.get("room") || "", password: "", code: "", server: localStorage.getItem("server") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws` }), Re = (L) => (te) => be({ ...ve, [L]: te.target.value }), ie = new URLSearchParams(location.hash.slice(1)).get("e2ee");
  j.useEffect(() => {
    fetch("/api/session", { credentials: "same-origin" }).then(async (L) => {
      var C, k;
      if (!L.ok) throw new Error("وضعیت ورود دریافت نشد.");
      const te = await L.json();
      p(te.user), ((C = te.user) == null ? void 0 : C.role) === "student" && (be((fe) => ({ ...fe, name: te.user.name })), F("join")), (k = te.user) != null && k.mustChangePassword && M(true);
    }).catch((L) => W(L instanceof Error ? L.message : "بررسی ورود ناموفق بود.")).finally(() => _(false));
  }, []), j.useEffect(() => {
    const L = document.documentElement, te = oe === "dark" || oe === "system" && matchMedia("(prefers-color-scheme: dark)").matches;
    L.classList.toggle("dark", te), L.dataset.accent = ee, localStorage.setItem("meet-theme-v2", oe), localStorage.setItem("meet-accent", ee);
  }, [oe, ee]);
  const lt = async () => {
    if (Y(""), P === "create" && (!o || !["admin", "teacher"].includes(o.role))) {
      Y("برای ساخت کلاس، ابتدا با حساب مدیر یا معلم وارد شوید."), o || X(true);
      return;
    }
    const L = (o == null ? void 0 : o.role) === "student" ? o.name : ve.name.trim();
    if (!L) return Y("نام خود را وارد کنید.");
    if (P === "create" && ve.password.length < 8) return Y("برای ساخت اتاق، گذرواژه‌ای با حداقل ۸ نویسه انتخاب کنید.");
    let te = ve.room.trim(), C = ie;
    if (P === "create") {
      te = crypto.randomUUID();
      const De = crypto.getRandomValues(new Uint8Array(32));
      C = btoa(String.fromCharCode(...De)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } else {
      try {
        const De = new URL(te);
        te = De.searchParams.get("room") || te, C = new URLSearchParams(De.hash.slice(1)).get("e2ee") || C;
      } catch {
      }
      if (!te) return Y("شناسهٔ اتاق یا لینک دعوت را وارد کنید.");
    }
    let k = null;
    if (C) try {
      const De = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(C));
      k = btoa(String.fromCharCode(...new Uint8Array(De))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch {
      return Y("برای ورود امن، مرورگر باید از HTTPS یا localhost استفاده کند.");
    }
    localStorage.setItem("name", L), localStorage.setItem("server", ve.server);
    const fe = C ? `#e2ee=${encodeURIComponent(C)}` : "";
    history.replaceState(null, "", `${location.pathname}?room=${encodeURIComponent(te)}${fe}`), m({ ...ve, name: L, room: te, create: P === "create", e2eeKey: C, e2eeVerifier: k });
  }, it = async (L) => {
    L.preventDefault(), Q(true), W("");
    try {
      const te = await fetch("/api/login", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g) }), C = await te.json();
      if (!te.ok) throw new Error(C.error || "ورود ناموفق بود.");
      p(C.user), C.user.role === "student" ? (be((k) => ({ ...k, name: C.user.name })), F("join"), M(C.user.mustChangePassword)) : M(true), X(false), q({ username: "", password: "" });
    } catch (te) {
      W(te instanceof Error ? te.message : "ورود ناموفق بود.");
    } finally {
      Q(false);
    }
  }, Ve = async () => {
    await fetch("/api/logout", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}" }), p(null), M(false);
  }, G = async (L) => {
    const te = await fetch("/api/auth/password", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: L }) }), C = await te.json();
    if (!te.ok) throw new Error(C.error || "تغییر گذرواژه ناموفق بود.");
    p(C.user), C.user.role === "student" && (be((k) => ({ ...k, name: C.user.name })), F("join"), M(false));
  };
  if (f) return r.jsx(bb, { ...f, onLeave: () => {
    history.replaceState(null, "", location.pathname), m(null);
  } });
  if (D && o) return r.jsx(xb, { user: o, onLogout: () => void Ve(), onBack: () => M(false), onChangePassword: G });
  const ce = [{ value: "cyan", label: "فیروزه‌ای", className: "bg-cyan-600" }, { value: "violet", label: "بنفش", className: "bg-violet-600" }, { value: "emerald", label: "سبز", className: "bg-emerald-600" }, { value: "rose", label: "صورتی", className: "bg-rose-600" }, { value: "amber", label: "کهربایی", className: "bg-amber-600" }, { value: "blue", label: "آبی", className: "bg-blue-600" }];
  return r.jsxs("main", { className: "landing-shell relative grid min-h-svh place-items-center overflow-x-hidden overflow-y-auto bg-background p-3 pb-14 text-foreground sm:p-4 sm:pb-14", children: [r.jsx("div", { className: "landing-orb pointer-events-none absolute -start-24 -top-32 size-96 rounded-full bg-sky-400/15 blur-3xl" }), r.jsx("div", { className: "landing-orb pointer-events-none absolute -bottom-36 -end-24 size-96 rounded-full bg-violet-400/15 blur-3xl" }), r.jsxs("div", { className: "relative w-full max-w-5xl", children: [r.jsxs("div", { className: "mb-6 flex items-center justify-between gap-3", children: [r.jsxs("div", { className: "flex items-center gap-3", children: [r.jsx("span", { className: "grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20", children: r.jsx(Sr, { className: "size-7" }) }), r.jsxs("span", { children: [r.jsx("b", { className: "block text-lg", children: "هم‌نشین" }), r.jsx("small", { className: "text-muted-foreground", children: "جلسه‌ای روشن، ساده و نزدیک" })] })] }), r.jsxs("div", { className: "flex items-center gap-2", children: [o ? r.jsxs(se, { variant: "outline", onClick: () => M(true), children: [r.jsx(ff, { className: "size-4" }), " پنل ", o.role === "admin" ? "مدیر" : o.role === "teacher" ? "معلم" : "دانش‌آموز"] }) : r.jsxs(se, { variant: "outline", disabled: T, onClick: () => {
    X(true), W("");
  }, children: [r.jsx(v1, { className: "size-4" }), " ورود کاربران"] }), r.jsxs("details", { className: "group relative", children: [r.jsxs("summary", { className: "grid size-11 cursor-pointer list-none place-items-center rounded-xl border bg-card shadow-sm hover:bg-muted", "aria-label": "تنظیمات ظاهری", children: [r.jsx(af, { className: "size-5 group-open:hidden" }), r.jsx("span", { className: "hidden text-lg group-open:block", children: "×" })] }), r.jsxs("div", { className: "landing-dialog absolute left-0 top-14 z-10 w-64 rounded-2xl border p-4 shadow-xl", children: [r.jsx("b", { className: "mb-3 block text-sm", children: "تنظیمات ظاهری" }), r.jsx("div", { className: "mb-4 grid grid-cols-3 gap-2", children: [["system", "سیستم", r.jsx(af, { className: "size-4" }, "system")], ["light", "روشن", r.jsx(af, { className: "size-4" }, "light")], ["dark", "تیره", r.jsx(b1, { className: "size-4" }, "dark")]].map(([L, te, C]) => r.jsxs("button", { onClick: () => Z(L), className: `grid justify-items-center gap-1 rounded-lg border p-2 text-xs ${oe === L ? "border-primary bg-primary/10 text-primary" : ""}`, children: [C, te] }, L)) }), r.jsx("span", { className: "mb-2 block text-xs text-muted-foreground", children: "رنگ اصلی" }), r.jsx("div", { className: "flex gap-3", children: ce.map((L) => r.jsx("button", { title: L.label, "aria-label": L.label, onClick: () => $(L.value), className: `grid size-8 place-items-center rounded-full ${L.className}`, children: ee === L.value && r.jsx(Kg, { className: "size-4 text-white" }) }, L.value)) })] })] })] })] }), J && !A && r.jsx("div", { role: "status", className: "mb-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 shadow-lg backdrop-blur-xl dark:text-amber-100", children: J }), r.jsxs("div", { className: "landing-glass grid overflow-hidden rounded-3xl border shadow-2xl shadow-slate-900/10 md:grid-cols-[1fr_0.9fr]", children: [r.jsxs("section", { className: "landing-hero relative hidden min-h-[590px] flex-col justify-between overflow-hidden p-10 text-white md:flex", children: [r.jsx("div", { className: "absolute -end-20 -top-16 size-72 rounded-full border border-white/10" }), r.jsx("div", { className: "absolute -end-8 -top-4 size-48 rounded-full border border-white/10" }), r.jsxs("div", { className: "relative max-w-sm", children: [r.jsx("span", { className: "mb-6 inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs shadow-lg backdrop-blur-md", children: "فضایی برای گفت‌وگو" }), r.jsx("h1", { className: "text-4xl font-semibold leading-[1.5]", children: "جلسه‌هایت را زنده، امن و پربار برگزار کن." }), r.jsx("p", { className: "mt-4 leading-8 text-white/80", children: "اتاقی بساز، با لینک وارد شو و گفتگو، تصویر و تخته را با کنترل میزبان در یک فضا داشته باش." })] }), r.jsxs("div", { className: "relative flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur", children: [r.jsx("span", { className: "grid size-11 place-items-center rounded-full bg-white/15", children: r.jsx(xr, { className: "size-6" }) }), r.jsxs("div", { children: [r.jsx("b", { className: "block text-sm", children: "کنترل در دست میزبان" }), r.jsx("small", { className: "text-white/70", children: "گذرواژه یا تأیید برای ورود" })] })] })] }), r.jsxs(ta, { className: "gap-5 rounded-none border-0 bg-transparent p-6 shadow-none sm:p-10", children: [r.jsxs("div", { children: [r.jsx("h2", { className: "text-2xl font-semibold", children: P === "create" ? "ساخت اتاق امن" : "ورود به اتاق" }), r.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: P === "create" ? "اتاق جدید با گذرواژه بسازید؛ لینک دعوت پس از ورود آماده است." : "لینک دعوت یا شناسهٔ اتاق را وارد کنید." })] }), (o == null ? void 0 : o.role) !== "student" && r.jsxs("div", { className: "grid grid-cols-2 rounded-xl bg-muted p-1", children: [r.jsx("button", { onClick: () => {
    F("create"), Y("");
  }, className: `rounded-lg px-3 py-2.5 text-sm font-medium ${P === "create" ? "bg-background shadow-sm" : "text-muted-foreground"}`, children: "ساخت اتاق" }), r.jsx("button", { onClick: () => {
    F("join"), Y("");
  }, className: `rounded-lg px-3 py-2.5 text-sm font-medium ${P === "join" ? "bg-background shadow-sm" : "text-muted-foreground"}`, children: "ورود به اتاق" })] }), r.jsxs("label", { className: "grid gap-2 text-sm font-medium", children: ["نام شما", r.jsx(il, { value: (o == null ? void 0 : o.role) === "student" ? o.name : ve.name, onChange: Re("name"), readOnly: (o == null ? void 0 : o.role) === "student", autoFocus: true, placeholder: "مثلاً نازنین", className: "h-11 bg-background" })] }), P === "join" && r.jsxs("label", { className: "grid gap-2 text-sm font-medium", children: ["لینک یا شناسهٔ اتاق", r.jsx(il, { value: ve.room, onChange: Re("room"), placeholder: "لینک دعوت یا شناسه", dir: "ltr", className: "h-11 bg-background" })] }), r.jsxs("label", { className: "grid gap-2 text-sm font-medium", children: [P === "create" ? "گذرواژهٔ اتاق" : "گذرواژه (در صورت داشتن)", r.jsx(il, { type: "password", dir: "ltr", value: ve.password, onChange: Re("password"), placeholder: P === "create" ? "حداقل ۸ نویسه" : "خالی بگذارید تا درخواست ورود دهید", className: "h-11 bg-background" }), P === "join" && r.jsx("small", { className: "font-normal text-muted-foreground", children: "اگر ورود آزاد نباشد، می‌توانید با گذرواژه وارد شوید یا از میزبان اجازه بگیرید." })] }), r.jsxs("details", { className: "group rounded-xl border bg-background/70 p-3", children: [r.jsxs("summary", { className: "flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium", children: [r.jsx("span", { className: "min-w-0", children: "گزینه‌های اتصال" }), r.jsx(d1, { "aria-hidden": "true", className: "size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" })] }), r.jsxs("div", { className: "mt-4 grid gap-4", children: [r.jsxs("label", { className: "grid gap-2 text-sm", children: ["کد دسترسی سراسری (اختیاری)", r.jsx(il, { type: "password", dir: "ltr", value: ve.code, onChange: Re("code") })] }), r.jsxs("label", { className: "grid gap-2 text-sm", children: ["آدرس سرور", r.jsx(il, { dir: "ltr", value: ve.server, onChange: Re("server") })] })] })] }), ne && r.jsx("p", { role: "alert", className: "rounded-lg bg-destructive/10 p-3 text-sm text-destructive", children: ne }), r.jsxs(se, { className: "h-12 w-full rounded-xl text-base", onClick: lt, children: [P === "create" ? "ساخت اتاق و ورود" : "ادامه", " ", r.jsx(gf, { className: "size-5" })] }), r.jsxs("div", { className: "grid gap-3", children: [r.jsxs("div", { className: "grid grid-cols-3 gap-2 text-center text-[11px] text-muted-foreground", children: [r.jsx("span", { className: "rounded-xl border bg-background/70 p-2", children: "ورود کنترل‌شده" }), r.jsx("span", { className: "rounded-xl border bg-background/70 p-2", children: "تختهٔ تعاملی" }), r.jsx("span", { className: "rounded-xl border bg-background/70 p-2", children: "پیوند امن" })] }), r.jsx("p", { className: "text-center text-xs leading-5 text-muted-foreground", children: "به نصب برنامه نیازی نیست؛ لینک اتاق در مرورگر باز می‌شود." })] })] })] })] }), r.jsx("footer", { className: "absolute inset-x-0 bottom-0 p-3 text-center text-xs text-muted-foreground", children: "کاری از مدرسه باقرالعلوم" }), A && r.jsx("div", { className: "fixed inset-0 z-30 grid place-items-center bg-background/60 p-4 backdrop-blur-md", role: "dialog", "aria-modal": "true", "aria-labelledby": "login-title", children: r.jsxs(ta, { className: "landing-dialog w-full max-w-md gap-4 p-6 shadow-2xl", children: [r.jsxs("div", { className: "flex items-center gap-3", children: [r.jsx("span", { className: "grid size-11 place-items-center rounded-xl bg-primary/10 text-primary", children: r.jsx(ff, { className: "size-5" }) }), r.jsxs("div", { children: [r.jsx("h2", { id: "login-title", className: "text-xl font-semibold", children: "ورود به حساب کاربری" }), r.jsx("p", { className: "text-sm text-muted-foreground", children: "ورود مدیر، معلم یا دانش‌آموز" })] })] }), r.jsxs("form", { className: "grid gap-4", onSubmit: it, children: [r.jsxs("label", { className: "grid gap-2 text-sm", children: ["نام کاربری", r.jsx(il, { autoFocus: true, autoComplete: "username", dir: "ltr", required: true, value: g.username, onChange: (L) => q({ ...g, username: L.target.value }) })] }), r.jsxs("label", { className: "grid gap-2 text-sm", children: ["گذرواژه", r.jsx(il, { type: "password", autoComplete: "current-password", dir: "ltr", required: true, value: g.password, onChange: (L) => q({ ...g, password: L.target.value }) })] }), J && r.jsx("p", { role: "alert", className: "rounded-lg bg-destructive/10 p-3 text-sm text-destructive", children: J }), r.jsxs("div", { className: "flex justify-end gap-2", children: [r.jsx(se, { type: "button", variant: "outline", onClick: () => X(false), children: "انصراف" }), r.jsx(se, { type: "submit", disabled: K, children: K ? "در حال ورود…" : "ورود" })] })] })] }) })] });
}
document.documentElement.classList.toggle("dark", matchMedia("(prefers-color-scheme: dark)").matches);
a1.createRoot(document.getElementById("root")).render(r.jsx(Sb, {}));
