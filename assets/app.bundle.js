(function(){"use strict";const process={env:{NODE_ENV:"production"}};const modules={"react":function(require,module,exports){
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"),
  REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"),
  REACT_PROFILER_TYPE = Symbol.for("react.profiler"),
  REACT_CONSUMER_TYPE = Symbol.for("react.consumer"),
  REACT_CONTEXT_TYPE = Symbol.for("react.context"),
  REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"),
  REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"),
  REACT_MEMO_TYPE = Symbol.for("react.memo"),
  REACT_LAZY_TYPE = Symbol.for("react.lazy"),
  REACT_ACTIVITY_TYPE = Symbol.for("react.activity"),
  MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
function getIteratorFn(maybeIterable) {
  if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
  maybeIterable =
    (MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL]) ||
    maybeIterable["@@iterator"];
  return "function" === typeof maybeIterable ? maybeIterable : null;
}
var ReactNoopUpdateQueue = {
    isMounted: function () {
      return !1;
    },
    enqueueForceUpdate: function () {},
    enqueueReplaceState: function () {},
    enqueueSetState: function () {}
  },
  assign = Object.assign,
  emptyObject = {};
function Component(props, context, updater) {
  this.props = props;
  this.context = context;
  this.refs = emptyObject;
  this.updater = updater || ReactNoopUpdateQueue;
}
Component.prototype.isReactComponent = {};
Component.prototype.setState = function (partialState, callback) {
  if (
    "object" !== typeof partialState &&
    "function" !== typeof partialState &&
    null != partialState
  )
    throw Error(
      "takes an object of state variables to update or a function which returns an object of state variables."
    );
  this.updater.enqueueSetState(this, partialState, callback, "setState");
};
Component.prototype.forceUpdate = function (callback) {
  this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
};
function ComponentDummy() {}
ComponentDummy.prototype = Component.prototype;
function PureComponent(props, context, updater) {
  this.props = props;
  this.context = context;
  this.refs = emptyObject;
  this.updater = updater || ReactNoopUpdateQueue;
}
var pureComponentPrototype = (PureComponent.prototype = new ComponentDummy());
pureComponentPrototype.constructor = PureComponent;
assign(pureComponentPrototype, Component.prototype);
pureComponentPrototype.isPureReactComponent = !0;
var isArrayImpl = Array.isArray;
function noop() {}
var ReactSharedInternals = { H: null, A: null, T: null, S: null },
  hasOwnProperty = Object.prototype.hasOwnProperty;
function ReactElement(type, key, props) {
  var refProp = props.ref;
  return {
    $$typeof: REACT_ELEMENT_TYPE,
    type: type,
    key: key,
    ref: void 0 !== refProp ? refProp : null,
    props: props
  };
}
function cloneAndReplaceKey(oldElement, newKey) {
  return ReactElement(oldElement.type, newKey, oldElement.props);
}
function isValidElement(object) {
  return (
    "object" === typeof object &&
    null !== object &&
    object.$$typeof === REACT_ELEMENT_TYPE
  );
}
function escape(key) {
  var escaperLookup = { "=": "=0", ":": "=2" };
  return (
    "$" +
    key.replace(/[=:]/g, function (match) {
      return escaperLookup[match];
    })
  );
}
var userProvidedKeyEscapeRegex = /\/+/g;
function getElementKey(element, index) {
  return "object" === typeof element && null !== element && null != element.key
    ? escape("" + element.key)
    : index.toString(36);
}
function resolveThenable(thenable) {
  switch (thenable.status) {
    case "fulfilled":
      return thenable.value;
    case "rejected":
      throw thenable.reason;
    default:
      switch (
        ("string" === typeof thenable.status
          ? thenable.then(noop, noop)
          : ((thenable.status = "pending"),
            thenable.then(
              function (fulfilledValue) {
                "pending" === thenable.status &&
                  ((thenable.status = "fulfilled"),
                  (thenable.value = fulfilledValue));
              },
              function (error) {
                "pending" === thenable.status &&
                  ((thenable.status = "rejected"), (thenable.reason = error));
              }
            )),
        thenable.status)
      ) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
      }
  }
  throw thenable;
}
function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
  var type = typeof children;
  if ("undefined" === type || "boolean" === type) children = null;
  var invokeCallback = !1;
  if (null === children) invokeCallback = !0;
  else
    switch (type) {
      case "bigint":
      case "string":
      case "number":
        invokeCallback = !0;
        break;
      case "object":
        switch (children.$$typeof) {
          case REACT_ELEMENT_TYPE:
          case REACT_PORTAL_TYPE:
            invokeCallback = !0;
            break;
          case REACT_LAZY_TYPE:
            return (
              (invokeCallback = children._init),
              mapIntoArray(
                invokeCallback(children._payload),
                array,
                escapedPrefix,
                nameSoFar,
                callback
              )
            );
        }
    }
  if (invokeCallback)
    return (
      (callback = callback(children)),
      (invokeCallback =
        "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar),
      isArrayImpl(callback)
        ? ((escapedPrefix = ""),
          null != invokeCallback &&
            (escapedPrefix =
              invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"),
          mapIntoArray(callback, array, escapedPrefix, "", function (c) {
            return c;
          }))
        : null != callback &&
          (isValidElement(callback) &&
            (callback = cloneAndReplaceKey(
              callback,
              escapedPrefix +
                (null == callback.key ||
                (children && children.key === callback.key)
                  ? ""
                  : ("" + callback.key).replace(
                      userProvidedKeyEscapeRegex,
                      "$&/"
                    ) + "/") +
                invokeCallback
            )),
          array.push(callback)),
      1
    );
  invokeCallback = 0;
  var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
  if (isArrayImpl(children))
    for (var i = 0; i < children.length; i++)
      (nameSoFar = children[i]),
        (type = nextNamePrefix + getElementKey(nameSoFar, i)),
        (invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        ));
  else if (((i = getIteratorFn(children)), "function" === typeof i))
    for (
      children = i.call(children), i = 0;
      !(nameSoFar = children.next()).done;

    )
      (nameSoFar = nameSoFar.value),
        (type = nextNamePrefix + getElementKey(nameSoFar, i++)),
        (invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        ));
  else if ("object" === type) {
    if ("function" === typeof children.then)
      return mapIntoArray(
        resolveThenable(children),
        array,
        escapedPrefix,
        nameSoFar,
        callback
      );
    array = String(children);
    throw Error(
      "Objects are not valid as a React child (found: " +
        ("[object Object]" === array
          ? "object with keys {" + Object.keys(children).join(", ") + "}"
          : array) +
        "). If you meant to render a collection of children, use an array instead."
    );
  }
  return invokeCallback;
}
function mapChildren(children, func, context) {
  if (null == children) return children;
  var result = [],
    count = 0;
  mapIntoArray(children, result, "", "", function (child) {
    return func.call(context, child, count++);
  });
  return result;
}
function lazyInitializer(payload) {
  if (-1 === payload._status) {
    var ctor = payload._result;
    ctor = ctor();
    ctor.then(
      function (moduleObject) {
        if (0 === payload._status || -1 === payload._status)
          (payload._status = 1), (payload._result = moduleObject);
      },
      function (error) {
        if (0 === payload._status || -1 === payload._status)
          (payload._status = 2), (payload._result = error);
      }
    );
    -1 === payload._status && ((payload._status = 0), (payload._result = ctor));
  }
  if (1 === payload._status) return payload._result.default;
  throw payload._result;
}
var reportGlobalError =
    "function" === typeof reportError
      ? reportError
      : function (error) {
          if (
            "object" === typeof window &&
            "function" === typeof window.ErrorEvent
          ) {
            var event = new window.ErrorEvent("error", {
              bubbles: !0,
              cancelable: !0,
              message:
                "object" === typeof error &&
                null !== error &&
                "string" === typeof error.message
                  ? String(error.message)
                  : String(error),
              error: error
            });
            if (!window.dispatchEvent(event)) return;
          } else if (
            "object" === typeof process &&
            "function" === typeof process.emit
          ) {
            process.emit("uncaughtException", error);
            return;
          }
          console.error(error);
        },
  Children = {
    map: mapChildren,
    forEach: function (children, forEachFunc, forEachContext) {
      mapChildren(
        children,
        function () {
          forEachFunc.apply(this, arguments);
        },
        forEachContext
      );
    },
    count: function (children) {
      var n = 0;
      mapChildren(children, function () {
        n++;
      });
      return n;
    },
    toArray: function (children) {
      return (
        mapChildren(children, function (child) {
          return child;
        }) || []
      );
    },
    only: function (children) {
      if (!isValidElement(children))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return children;
    }
  };
exports.Activity = REACT_ACTIVITY_TYPE;
exports.Children = Children;
exports.Component = Component;
exports.Fragment = REACT_FRAGMENT_TYPE;
exports.Profiler = REACT_PROFILER_TYPE;
exports.PureComponent = PureComponent;
exports.StrictMode = REACT_STRICT_MODE_TYPE;
exports.Suspense = REACT_SUSPENSE_TYPE;
exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
  ReactSharedInternals;
exports.__COMPILER_RUNTIME = {
  __proto__: null,
  c: function (size) {
    return ReactSharedInternals.H.useMemoCache(size);
  }
};
exports.cache = function (fn) {
  return function () {
    return fn.apply(null, arguments);
  };
};
exports.cacheSignal = function () {
  return null;
};
exports.cloneElement = function (element, config, children) {
  if (null === element || void 0 === element)
    throw Error(
      "The argument must be a React element, but you passed " + element + "."
    );
  var props = assign({}, element.props),
    key = element.key;
  if (null != config)
    for (propName in (void 0 !== config.key && (key = "" + config.key), config))
      !hasOwnProperty.call(config, propName) ||
        "key" === propName ||
        "__self" === propName ||
        "__source" === propName ||
        ("ref" === propName && void 0 === config.ref) ||
        (props[propName] = config[propName]);
  var propName = arguments.length - 2;
  if (1 === propName) props.children = children;
  else if (1 < propName) {
    for (var childArray = Array(propName), i = 0; i < propName; i++)
      childArray[i] = arguments[i + 2];
    props.children = childArray;
  }
  return ReactElement(element.type, key, props);
};
exports.createContext = function (defaultValue) {
  defaultValue = {
    $$typeof: REACT_CONTEXT_TYPE,
    _currentValue: defaultValue,
    _currentValue2: defaultValue,
    _threadCount: 0,
    Provider: null,
    Consumer: null
  };
  defaultValue.Provider = defaultValue;
  defaultValue.Consumer = {
    $$typeof: REACT_CONSUMER_TYPE,
    _context: defaultValue
  };
  return defaultValue;
};
exports.createElement = function (type, config, children) {
  var propName,
    props = {},
    key = null;
  if (null != config)
    for (propName in (void 0 !== config.key && (key = "" + config.key), config))
      hasOwnProperty.call(config, propName) &&
        "key" !== propName &&
        "__self" !== propName &&
        "__source" !== propName &&
        (props[propName] = config[propName]);
  var childrenLength = arguments.length - 2;
  if (1 === childrenLength) props.children = children;
  else if (1 < childrenLength) {
    for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
      childArray[i] = arguments[i + 2];
    props.children = childArray;
  }
  if (type && type.defaultProps)
    for (propName in ((childrenLength = type.defaultProps), childrenLength))
      void 0 === props[propName] &&
        (props[propName] = childrenLength[propName]);
  return ReactElement(type, key, props);
};
exports.createRef = function () {
  return { current: null };
};
exports.forwardRef = function (render) {
  return { $$typeof: REACT_FORWARD_REF_TYPE, render: render };
};
exports.isValidElement = isValidElement;
exports.lazy = function (ctor) {
  return {
    $$typeof: REACT_LAZY_TYPE,
    _payload: { _status: -1, _result: ctor },
    _init: lazyInitializer
  };
};
exports.memo = function (type, compare) {
  return {
    $$typeof: REACT_MEMO_TYPE,
    type: type,
    compare: void 0 === compare ? null : compare
  };
};
exports.startTransition = function (scope) {
  var prevTransition = ReactSharedInternals.T,
    currentTransition = {};
  ReactSharedInternals.T = currentTransition;
  try {
    var returnValue = scope(),
      onStartTransitionFinish = ReactSharedInternals.S;
    null !== onStartTransitionFinish &&
      onStartTransitionFinish(currentTransition, returnValue);
    "object" === typeof returnValue &&
      null !== returnValue &&
      "function" === typeof returnValue.then &&
      returnValue.then(noop, reportGlobalError);
  } catch (error) {
    reportGlobalError(error);
  } finally {
    null !== prevTransition &&
      null !== currentTransition.types &&
      (prevTransition.types = currentTransition.types),
      (ReactSharedInternals.T = prevTransition);
  }
};
exports.unstable_useCacheRefresh = function () {
  return ReactSharedInternals.H.useCacheRefresh();
};
exports.use = function (usable) {
  return ReactSharedInternals.H.use(usable);
};
exports.useActionState = function (action, initialState, permalink) {
  return ReactSharedInternals.H.useActionState(action, initialState, permalink);
};
exports.useCallback = function (callback, deps) {
  return ReactSharedInternals.H.useCallback(callback, deps);
};
exports.useContext = function (Context) {
  return ReactSharedInternals.H.useContext(Context);
};
exports.useDebugValue = function () {};
exports.useDeferredValue = function (value, initialValue) {
  return ReactSharedInternals.H.useDeferredValue(value, initialValue);
};
exports.useEffect = function (create, deps) {
  return ReactSharedInternals.H.useEffect(create, deps);
};
exports.useEffectEvent = function (callback) {
  return ReactSharedInternals.H.useEffectEvent(callback);
};
exports.useId = function () {
  return ReactSharedInternals.H.useId();
};
exports.useImperativeHandle = function (ref, create, deps) {
  return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
};
exports.useInsertionEffect = function (create, deps) {
  return ReactSharedInternals.H.useInsertionEffect(create, deps);
};
exports.useLayoutEffect = function (create, deps) {
  return ReactSharedInternals.H.useLayoutEffect(create, deps);
};
exports.useMemo = function (create, deps) {
  return ReactSharedInternals.H.useMemo(create, deps);
};
exports.useOptimistic = function (passthrough, reducer) {
  return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
};
exports.useReducer = function (reducer, initialArg, init) {
  return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
};
exports.useRef = function (initialValue) {
  return ReactSharedInternals.H.useRef(initialValue);
};
exports.useState = function (initialState) {
  return ReactSharedInternals.H.useState(initialState);
};
exports.useSyncExternalStore = function (
  subscribe,
  getSnapshot,
  getServerSnapshot
) {
  return ReactSharedInternals.H.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
};
exports.useTransition = function () {
  return ReactSharedInternals.H.useTransition();
};
exports.version = "19.2.7";

},
"react-dom":function(require,module,exports){
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
var React = require("react");
function formatProdErrorMessage(code) {
  var url = "https://react.dev/errors/" + code;
  if (1 < arguments.length) {
    url += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var i = 2; i < arguments.length; i++)
      url += "&args[]=" + encodeURIComponent(arguments[i]);
  }
  return (
    "Minified React error #" +
    code +
    "; visit " +
    url +
    " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
  );
}
function noop() {}
var Internals = {
    d: {
      f: noop,
      r: function () {
        throw Error(formatProdErrorMessage(522));
      },
      D: noop,
      C: noop,
      L: noop,
      m: noop,
      X: noop,
      S: noop,
      M: noop
    },
    p: 0,
    findDOMNode: null
  },
  REACT_PORTAL_TYPE = Symbol.for("react.portal");
function createPortal$1(children, containerInfo, implementation) {
  var key =
    3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
  return {
    $$typeof: REACT_PORTAL_TYPE,
    key: null == key ? null : "" + key,
    children: children,
    containerInfo: containerInfo,
    implementation: implementation
  };
}
var ReactSharedInternals =
  React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function getCrossOriginStringAs(as, input) {
  if ("font" === as) return "";
  if ("string" === typeof input)
    return "use-credentials" === input ? input : "";
}
exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
  Internals;
exports.createPortal = function (children, container) {
  var key =
    2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
  if (
    !container ||
    (1 !== container.nodeType &&
      9 !== container.nodeType &&
      11 !== container.nodeType)
  )
    throw Error(formatProdErrorMessage(299));
  return createPortal$1(children, container, null, key);
};
exports.flushSync = function (fn) {
  var previousTransition = ReactSharedInternals.T,
    previousUpdatePriority = Internals.p;
  try {
    if (((ReactSharedInternals.T = null), (Internals.p = 2), fn)) return fn();
  } finally {
    (ReactSharedInternals.T = previousTransition),
      (Internals.p = previousUpdatePriority),
      Internals.d.f();
  }
};
exports.preconnect = function (href, options) {
  "string" === typeof href &&
    (options
      ? ((options = options.crossOrigin),
        (options =
          "string" === typeof options
            ? "use-credentials" === options
              ? options
              : ""
            : void 0))
      : (options = null),
    Internals.d.C(href, options));
};
exports.prefetchDNS = function (href) {
  "string" === typeof href && Internals.d.D(href);
};
exports.preinit = function (href, options) {
  if ("string" === typeof href && options && "string" === typeof options.as) {
    var as = options.as,
      crossOrigin = getCrossOriginStringAs(as, options.crossOrigin),
      integrity =
        "string" === typeof options.integrity ? options.integrity : void 0,
      fetchPriority =
        "string" === typeof options.fetchPriority
          ? options.fetchPriority
          : void 0;
    "style" === as
      ? Internals.d.S(
          href,
          "string" === typeof options.precedence ? options.precedence : void 0,
          {
            crossOrigin: crossOrigin,
            integrity: integrity,
            fetchPriority: fetchPriority
          }
        )
      : "script" === as &&
        Internals.d.X(href, {
          crossOrigin: crossOrigin,
          integrity: integrity,
          fetchPriority: fetchPriority,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0
        });
  }
};
exports.preinitModule = function (href, options) {
  if ("string" === typeof href)
    if ("object" === typeof options && null !== options) {
      if (null == options.as || "script" === options.as) {
        var crossOrigin = getCrossOriginStringAs(
          options.as,
          options.crossOrigin
        );
        Internals.d.M(href, {
          crossOrigin: crossOrigin,
          integrity:
            "string" === typeof options.integrity ? options.integrity : void 0,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0
        });
      }
    } else null == options && Internals.d.M(href);
};
exports.preload = function (href, options) {
  if (
    "string" === typeof href &&
    "object" === typeof options &&
    null !== options &&
    "string" === typeof options.as
  ) {
    var as = options.as,
      crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
    Internals.d.L(href, as, {
      crossOrigin: crossOrigin,
      integrity:
        "string" === typeof options.integrity ? options.integrity : void 0,
      nonce: "string" === typeof options.nonce ? options.nonce : void 0,
      type: "string" === typeof options.type ? options.type : void 0,
      fetchPriority:
        "string" === typeof options.fetchPriority
          ? options.fetchPriority
          : void 0,
      referrerPolicy:
        "string" === typeof options.referrerPolicy
          ? options.referrerPolicy
          : void 0,
      imageSrcSet:
        "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
      imageSizes:
        "string" === typeof options.imageSizes ? options.imageSizes : void 0,
      media: "string" === typeof options.media ? options.media : void 0
    });
  }
};
exports.preloadModule = function (href, options) {
  if ("string" === typeof href)
    if (options) {
      var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
      Internals.d.m(href, {
        as:
          "string" === typeof options.as && "script" !== options.as
            ? options.as
            : void 0,
        crossOrigin: crossOrigin,
        integrity:
          "string" === typeof options.integrity ? options.integrity : void 0
      });
    } else Internals.d.m(href);
};
exports.requestFormReset = function (form) {
  Internals.d.r(form);
};
exports.unstable_batchedUpdates = function (fn, a) {
  return fn(a);
};
exports.useFormState = function (action, initialState, permalink) {
  return ReactSharedInternals.H.useFormState(action, initialState, permalink);
};
exports.useFormStatus = function () {
  return ReactSharedInternals.H.useHostTransitionStatus();
};
exports.version = "19.2.7";

},
"react-dom/client":function(require,module,exports){
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 Modernizr 3.0.0pre (Custom Build) | MIT
*/
"use strict";
var Scheduler = require("scheduler"),
  React = require("react"),
  ReactDOM = require("react-dom");
function formatProdErrorMessage(code) {
  var url = "https://react.dev/errors/" + code;
  if (1 < arguments.length) {
    url += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var i = 2; i < arguments.length; i++)
      url += "&args[]=" + encodeURIComponent(arguments[i]);
  }
  return (
    "Minified React error #" +
    code +
    "; visit " +
    url +
    " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
  );
}
function isValidContainer(node) {
  return !(
    !node ||
    (1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType)
  );
}
function getNearestMountedFiber(fiber) {
  var node = fiber,
    nearestMounted = fiber;
  if (fiber.alternate) for (; node.return; ) node = node.return;
  else {
    fiber = node;
    do
      (node = fiber),
        0 !== (node.flags & 4098) && (nearestMounted = node.return),
        (fiber = node.return);
    while (fiber);
  }
  return 3 === node.tag ? nearestMounted : null;
}
function getSuspenseInstanceFromFiber(fiber) {
  if (13 === fiber.tag) {
    var suspenseState = fiber.memoizedState;
    null === suspenseState &&
      ((fiber = fiber.alternate),
      null !== fiber && (suspenseState = fiber.memoizedState));
    if (null !== suspenseState) return suspenseState.dehydrated;
  }
  return null;
}
function getActivityInstanceFromFiber(fiber) {
  if (31 === fiber.tag) {
    var activityState = fiber.memoizedState;
    null === activityState &&
      ((fiber = fiber.alternate),
      null !== fiber && (activityState = fiber.memoizedState));
    if (null !== activityState) return activityState.dehydrated;
  }
  return null;
}
function assertIsMounted(fiber) {
  if (getNearestMountedFiber(fiber) !== fiber)
    throw Error(formatProdErrorMessage(188));
}
function findCurrentFiberUsingSlowPath(fiber) {
  var alternate = fiber.alternate;
  if (!alternate) {
    alternate = getNearestMountedFiber(fiber);
    if (null === alternate) throw Error(formatProdErrorMessage(188));
    return alternate !== fiber ? null : fiber;
  }
  for (var a = fiber, b = alternate; ; ) {
    var parentA = a.return;
    if (null === parentA) break;
    var parentB = parentA.alternate;
    if (null === parentB) {
      b = parentA.return;
      if (null !== b) {
        a = b;
        continue;
      }
      break;
    }
    if (parentA.child === parentB.child) {
      for (parentB = parentA.child; parentB; ) {
        if (parentB === a) return assertIsMounted(parentA), fiber;
        if (parentB === b) return assertIsMounted(parentA), alternate;
        parentB = parentB.sibling;
      }
      throw Error(formatProdErrorMessage(188));
    }
    if (a.return !== b.return) (a = parentA), (b = parentB);
    else {
      for (var didFindChild = !1, child$0 = parentA.child; child$0; ) {
        if (child$0 === a) {
          didFindChild = !0;
          a = parentA;
          b = parentB;
          break;
        }
        if (child$0 === b) {
          didFindChild = !0;
          b = parentA;
          a = parentB;
          break;
        }
        child$0 = child$0.sibling;
      }
      if (!didFindChild) {
        for (child$0 = parentB.child; child$0; ) {
          if (child$0 === a) {
            didFindChild = !0;
            a = parentB;
            b = parentA;
            break;
          }
          if (child$0 === b) {
            didFindChild = !0;
            b = parentB;
            a = parentA;
            break;
          }
          child$0 = child$0.sibling;
        }
        if (!didFindChild) throw Error(formatProdErrorMessage(189));
      }
    }
    if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
  }
  if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
  return a.stateNode.current === a ? fiber : alternate;
}
function findCurrentHostFiberImpl(node) {
  var tag = node.tag;
  if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
  for (node = node.child; null !== node; ) {
    tag = findCurrentHostFiberImpl(node);
    if (null !== tag) return tag;
    node = node.sibling;
  }
  return null;
}
var assign = Object.assign,
  REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"),
  REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"),
  REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"),
  REACT_PROFILER_TYPE = Symbol.for("react.profiler"),
  REACT_CONSUMER_TYPE = Symbol.for("react.consumer"),
  REACT_CONTEXT_TYPE = Symbol.for("react.context"),
  REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"),
  REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"),
  REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"),
  REACT_MEMO_TYPE = Symbol.for("react.memo"),
  REACT_LAZY_TYPE = Symbol.for("react.lazy");
Symbol.for("react.scope");
var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
Symbol.for("react.legacy_hidden");
Symbol.for("react.tracing_marker");
var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
Symbol.for("react.view_transition");
var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
function getIteratorFn(maybeIterable) {
  if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
  maybeIterable =
    (MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL]) ||
    maybeIterable["@@iterator"];
  return "function" === typeof maybeIterable ? maybeIterable : null;
}
var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
function getComponentNameFromType(type) {
  if (null == type) return null;
  if ("function" === typeof type)
    return type.$$typeof === REACT_CLIENT_REFERENCE
      ? null
      : type.displayName || type.name || null;
  if ("string" === typeof type) return type;
  switch (type) {
    case REACT_FRAGMENT_TYPE:
      return "Fragment";
    case REACT_PROFILER_TYPE:
      return "Profiler";
    case REACT_STRICT_MODE_TYPE:
      return "StrictMode";
    case REACT_SUSPENSE_TYPE:
      return "Suspense";
    case REACT_SUSPENSE_LIST_TYPE:
      return "SuspenseList";
    case REACT_ACTIVITY_TYPE:
      return "Activity";
  }
  if ("object" === typeof type)
    switch (type.$$typeof) {
      case REACT_PORTAL_TYPE:
        return "Portal";
      case REACT_CONTEXT_TYPE:
        return type.displayName || "Context";
      case REACT_CONSUMER_TYPE:
        return (type._context.displayName || "Context") + ".Consumer";
      case REACT_FORWARD_REF_TYPE:
        var innerType = type.render;
        type = type.displayName;
        type ||
          ((type = innerType.displayName || innerType.name || ""),
          (type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef"));
        return type;
      case REACT_MEMO_TYPE:
        return (
          (innerType = type.displayName || null),
          null !== innerType
            ? innerType
            : getComponentNameFromType(type.type) || "Memo"
        );
      case REACT_LAZY_TYPE:
        innerType = type._payload;
        type = type._init;
        try {
          return getComponentNameFromType(type(innerType));
        } catch (x) {}
    }
  return null;
}
var isArrayImpl = Array.isArray,
  ReactSharedInternals =
    React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  ReactDOMSharedInternals =
    ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  sharedNotPendingObject = {
    pending: !1,
    data: null,
    method: null,
    action: null
  },
  valueStack = [],
  index = -1;
function createCursor(defaultValue) {
  return { current: defaultValue };
}
function pop(cursor) {
  0 > index ||
    ((cursor.current = valueStack[index]), (valueStack[index] = null), index--);
}
function push(cursor, value) {
  index++;
  valueStack[index] = cursor.current;
  cursor.current = value;
}
var contextStackCursor = createCursor(null),
  contextFiberStackCursor = createCursor(null),
  rootInstanceStackCursor = createCursor(null),
  hostTransitionProviderCursor = createCursor(null);
function pushHostContainer(fiber, nextRootInstance) {
  push(rootInstanceStackCursor, nextRootInstance);
  push(contextFiberStackCursor, fiber);
  push(contextStackCursor, null);
  switch (nextRootInstance.nodeType) {
    case 9:
    case 11:
      fiber = (fiber = nextRootInstance.documentElement)
        ? (fiber = fiber.namespaceURI)
          ? getOwnHostContext(fiber)
          : 0
        : 0;
      break;
    default:
      if (
        ((fiber = nextRootInstance.tagName),
        (nextRootInstance = nextRootInstance.namespaceURI))
      )
        (nextRootInstance = getOwnHostContext(nextRootInstance)),
          (fiber = getChildHostContextProd(nextRootInstance, fiber));
      else
        switch (fiber) {
          case "svg":
            fiber = 1;
            break;
          case "math":
            fiber = 2;
            break;
          default:
            fiber = 0;
        }
  }
  pop(contextStackCursor);
  push(contextStackCursor, fiber);
}
function popHostContainer() {
  pop(contextStackCursor);
  pop(contextFiberStackCursor);
  pop(rootInstanceStackCursor);
}
function pushHostContext(fiber) {
  null !== fiber.memoizedState && push(hostTransitionProviderCursor, fiber);
  var context = contextStackCursor.current;
  var JSCompiler_inline_result = getChildHostContextProd(context, fiber.type);
  context !== JSCompiler_inline_result &&
    (push(contextFiberStackCursor, fiber),
    push(contextStackCursor, JSCompiler_inline_result));
}
function popHostContext(fiber) {
  contextFiberStackCursor.current === fiber &&
    (pop(contextStackCursor), pop(contextFiberStackCursor));
  hostTransitionProviderCursor.current === fiber &&
    (pop(hostTransitionProviderCursor),
    (HostTransitionContext._currentValue = sharedNotPendingObject));
}
var prefix, suffix;
function describeBuiltInComponentFrame(name) {
  if (void 0 === prefix)
    try {
      throw Error();
    } catch (x) {
      var match = x.stack.trim().match(/\n( *(at )?)/);
      prefix = (match && match[1]) || "";
      suffix =
        -1 < x.stack.indexOf("\n    at")
          ? " (<anonymous>)"
          : -1 < x.stack.indexOf("@")
            ? "@unknown:0:0"
            : "";
    }
  return "\n" + prefix + name + suffix;
}
var reentry = !1;
function describeNativeComponentFrame(fn, construct) {
  if (!fn || reentry) return "";
  reentry = !0;
  var previousPrepareStackTrace = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    var RunInRootFrame = {
      DetermineComponentFrameRoot: function () {
        try {
          if (construct) {
            var Fake = function () {
              throw Error();
            };
            Object.defineProperty(Fake.prototype, "props", {
              set: function () {
                throw Error();
              }
            });
            if ("object" === typeof Reflect && Reflect.construct) {
              try {
                Reflect.construct(Fake, []);
              } catch (x) {
                var control = x;
              }
              Reflect.construct(fn, [], Fake);
            } else {
              try {
                Fake.call();
              } catch (x$1) {
                control = x$1;
              }
              fn.call(Fake.prototype);
            }
          } else {
            try {
              throw Error();
            } catch (x$2) {
              control = x$2;
            }
            (Fake = fn()) &&
              "function" === typeof Fake.catch &&
              Fake.catch(function () {});
          }
        } catch (sample) {
          if (sample && control && "string" === typeof sample.stack)
            return [sample.stack, control.stack];
        }
        return [null, null];
      }
    };
    RunInRootFrame.DetermineComponentFrameRoot.displayName =
      "DetermineComponentFrameRoot";
    var namePropDescriptor = Object.getOwnPropertyDescriptor(
      RunInRootFrame.DetermineComponentFrameRoot,
      "name"
    );
    namePropDescriptor &&
      namePropDescriptor.configurable &&
      Object.defineProperty(
        RunInRootFrame.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
    var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(),
      sampleStack = _RunInRootFrame$Deter[0],
      controlStack = _RunInRootFrame$Deter[1];
    if (sampleStack && controlStack) {
      var sampleLines = sampleStack.split("\n"),
        controlLines = controlStack.split("\n");
      for (
        namePropDescriptor = RunInRootFrame = 0;
        RunInRootFrame < sampleLines.length &&
        !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");

      )
        RunInRootFrame++;
      for (
        ;
        namePropDescriptor < controlLines.length &&
        !controlLines[namePropDescriptor].includes(
          "DetermineComponentFrameRoot"
        );

      )
        namePropDescriptor++;
      if (
        RunInRootFrame === sampleLines.length ||
        namePropDescriptor === controlLines.length
      )
        for (
          RunInRootFrame = sampleLines.length - 1,
            namePropDescriptor = controlLines.length - 1;
          1 <= RunInRootFrame &&
          0 <= namePropDescriptor &&
          sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];

        )
          namePropDescriptor--;
      for (
        ;
        1 <= RunInRootFrame && 0 <= namePropDescriptor;
        RunInRootFrame--, namePropDescriptor--
      )
        if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
          if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
            do
              if (
                (RunInRootFrame--,
                namePropDescriptor--,
                0 > namePropDescriptor ||
                  sampleLines[RunInRootFrame] !==
                    controlLines[namePropDescriptor])
              ) {
                var frame =
                  "\n" +
                  sampleLines[RunInRootFrame].replace(" at new ", " at ");
                fn.displayName &&
                  frame.includes("<anonymous>") &&
                  (frame = frame.replace("<anonymous>", fn.displayName));
                return frame;
              }
            while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
          }
          break;
        }
    }
  } finally {
    (reentry = !1), (Error.prepareStackTrace = previousPrepareStackTrace);
  }
  return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "")
    ? describeBuiltInComponentFrame(previousPrepareStackTrace)
    : "";
}
function describeFiber(fiber, childFiber) {
  switch (fiber.tag) {
    case 26:
    case 27:
    case 5:
      return describeBuiltInComponentFrame(fiber.type);
    case 16:
      return describeBuiltInComponentFrame("Lazy");
    case 13:
      return fiber.child !== childFiber && null !== childFiber
        ? describeBuiltInComponentFrame("Suspense Fallback")
        : describeBuiltInComponentFrame("Suspense");
    case 19:
      return describeBuiltInComponentFrame("SuspenseList");
    case 0:
    case 15:
      return describeNativeComponentFrame(fiber.type, !1);
    case 11:
      return describeNativeComponentFrame(fiber.type.render, !1);
    case 1:
      return describeNativeComponentFrame(fiber.type, !0);
    case 31:
      return describeBuiltInComponentFrame("Activity");
    default:
      return "";
  }
}
function getStackByFiberInDevAndProd(workInProgress) {
  try {
    var info = "",
      previous = null;
    do
      (info += describeFiber(workInProgress, previous)),
        (previous = workInProgress),
        (workInProgress = workInProgress.return);
    while (workInProgress);
    return info;
  } catch (x) {
    return "\nError generating stack: " + x.message + "\n" + x.stack;
  }
}
var hasOwnProperty = Object.prototype.hasOwnProperty,
  scheduleCallback$3 = Scheduler.unstable_scheduleCallback,
  cancelCallback$1 = Scheduler.unstable_cancelCallback,
  shouldYield = Scheduler.unstable_shouldYield,
  requestPaint = Scheduler.unstable_requestPaint,
  now = Scheduler.unstable_now,
  getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel,
  ImmediatePriority = Scheduler.unstable_ImmediatePriority,
  UserBlockingPriority = Scheduler.unstable_UserBlockingPriority,
  NormalPriority$1 = Scheduler.unstable_NormalPriority,
  LowPriority = Scheduler.unstable_LowPriority,
  IdlePriority = Scheduler.unstable_IdlePriority,
  log$1 = Scheduler.log,
  unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue,
  rendererID = null,
  injectedHook = null;
function setIsStrictModeForDevtools(newIsStrictMode) {
  "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
  if (injectedHook && "function" === typeof injectedHook.setStrictMode)
    try {
      injectedHook.setStrictMode(rendererID, newIsStrictMode);
    } catch (err) {}
}
var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback,
  log = Math.log,
  LN2 = Math.LN2;
function clz32Fallback(x) {
  x >>>= 0;
  return 0 === x ? 32 : (31 - ((log(x) / LN2) | 0)) | 0;
}
var nextTransitionUpdateLane = 256,
  nextTransitionDeferredLane = 262144,
  nextRetryLane = 4194304;
function getHighestPriorityLanes(lanes) {
  var pendingSyncLanes = lanes & 42;
  if (0 !== pendingSyncLanes) return pendingSyncLanes;
  switch (lanes & -lanes) {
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
      return lanes & 261888;
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return lanes & 3932160;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
      return lanes & 62914560;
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
      return lanes;
  }
}
function getNextLanes(root, wipLanes, rootHasPendingCommit) {
  var pendingLanes = root.pendingLanes;
  if (0 === pendingLanes) return 0;
  var nextLanes = 0,
    suspendedLanes = root.suspendedLanes,
    pingedLanes = root.pingedLanes;
  root = root.warmLanes;
  var nonIdlePendingLanes = pendingLanes & 134217727;
  0 !== nonIdlePendingLanes
    ? ((pendingLanes = nonIdlePendingLanes & ~suspendedLanes),
      0 !== pendingLanes
        ? (nextLanes = getHighestPriorityLanes(pendingLanes))
        : ((pingedLanes &= nonIdlePendingLanes),
          0 !== pingedLanes
            ? (nextLanes = getHighestPriorityLanes(pingedLanes))
            : rootHasPendingCommit ||
              ((rootHasPendingCommit = nonIdlePendingLanes & ~root),
              0 !== rootHasPendingCommit &&
                (nextLanes = getHighestPriorityLanes(rootHasPendingCommit)))))
    : ((nonIdlePendingLanes = pendingLanes & ~suspendedLanes),
      0 !== nonIdlePendingLanes
        ? (nextLanes = getHighestPriorityLanes(nonIdlePendingLanes))
        : 0 !== pingedLanes
          ? (nextLanes = getHighestPriorityLanes(pingedLanes))
          : rootHasPendingCommit ||
            ((rootHasPendingCommit = pendingLanes & ~root),
            0 !== rootHasPendingCommit &&
              (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
  return 0 === nextLanes
    ? 0
    : 0 !== wipLanes &&
        wipLanes !== nextLanes &&
        0 === (wipLanes & suspendedLanes) &&
        ((suspendedLanes = nextLanes & -nextLanes),
        (rootHasPendingCommit = wipLanes & -wipLanes),
        suspendedLanes >= rootHasPendingCommit ||
          (32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)))
      ? wipLanes
      : nextLanes;
}
function checkIfRootIsPrerendering(root, renderLanes) {
  return (
    0 ===
    (root.pendingLanes &
      ~(root.suspendedLanes & ~root.pingedLanes) &
      renderLanes)
  );
}
function computeExpirationTime(lane, currentTime) {
  switch (lane) {
    case 1:
    case 2:
    case 4:
    case 8:
    case 64:
      return currentTime + 250;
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
      return currentTime + 5e3;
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
function claimNextRetryLane() {
  var lane = nextRetryLane;
  nextRetryLane <<= 1;
  0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
  return lane;
}
function createLaneMap(initial) {
  for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
  return laneMap;
}
function markRootUpdated$1(root, updateLane) {
  root.pendingLanes |= updateLane;
  268435456 !== updateLane &&
    ((root.suspendedLanes = 0), (root.pingedLanes = 0), (root.warmLanes = 0));
}
function markRootFinished(
  root,
  finishedLanes,
  remainingLanes,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes
) {
  var previouslyPendingLanes = root.pendingLanes;
  root.pendingLanes = remainingLanes;
  root.suspendedLanes = 0;
  root.pingedLanes = 0;
  root.warmLanes = 0;
  root.expiredLanes &= remainingLanes;
  root.entangledLanes &= remainingLanes;
  root.errorRecoveryDisabledLanes &= remainingLanes;
  root.shellSuspendCounter = 0;
  var entanglements = root.entanglements,
    expirationTimes = root.expirationTimes,
    hiddenUpdates = root.hiddenUpdates;
  for (
    remainingLanes = previouslyPendingLanes & ~remainingLanes;
    0 < remainingLanes;

  ) {
    var index$7 = 31 - clz32(remainingLanes),
      lane = 1 << index$7;
    entanglements[index$7] = 0;
    expirationTimes[index$7] = -1;
    var hiddenUpdatesForLane = hiddenUpdates[index$7];
    if (null !== hiddenUpdatesForLane)
      for (
        hiddenUpdates[index$7] = null, index$7 = 0;
        index$7 < hiddenUpdatesForLane.length;
        index$7++
      ) {
        var update = hiddenUpdatesForLane[index$7];
        null !== update && (update.lane &= -536870913);
      }
    remainingLanes &= ~lane;
  }
  0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
  0 !== suspendedRetryLanes &&
    0 === updatedLanes &&
    0 !== root.tag &&
    (root.suspendedLanes |=
      suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
}
function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
  root.pendingLanes |= spawnedLane;
  root.suspendedLanes &= ~spawnedLane;
  var spawnedLaneIndex = 31 - clz32(spawnedLane);
  root.entangledLanes |= spawnedLane;
  root.entanglements[spawnedLaneIndex] =
    root.entanglements[spawnedLaneIndex] |
    1073741824 |
    (entangledLanes & 261930);
}
function markRootEntangled(root, entangledLanes) {
  var rootEntangledLanes = (root.entangledLanes |= entangledLanes);
  for (root = root.entanglements; rootEntangledLanes; ) {
    var index$8 = 31 - clz32(rootEntangledLanes),
      lane = 1 << index$8;
    (lane & entangledLanes) | (root[index$8] & entangledLanes) &&
      (root[index$8] |= entangledLanes);
    rootEntangledLanes &= ~lane;
  }
}
function getBumpedLaneForHydration(root, renderLanes) {
  var renderLane = renderLanes & -renderLanes;
  renderLane =
    0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
  return 0 !== (renderLane & (root.suspendedLanes | renderLanes))
    ? 0
    : renderLane;
}
function getBumpedLaneForHydrationByLane(lane) {
  switch (lane) {
    case 2:
      lane = 1;
      break;
    case 8:
      lane = 4;
      break;
    case 32:
      lane = 16;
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
      lane = 128;
      break;
    case 268435456:
      lane = 134217728;
      break;
    default:
      lane = 0;
  }
  return lane;
}
function lanesToEventPriority(lanes) {
  lanes &= -lanes;
  return 2 < lanes
    ? 8 < lanes
      ? 0 !== (lanes & 134217727)
        ? 32
        : 268435456
      : 8
    : 2;
}
function resolveUpdatePriority() {
  var updatePriority = ReactDOMSharedInternals.p;
  if (0 !== updatePriority) return updatePriority;
  updatePriority = window.event;
  return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
}
function runWithPriority(priority, fn) {
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    return (ReactDOMSharedInternals.p = priority), fn();
  } finally {
    ReactDOMSharedInternals.p = previousPriority;
  }
}
var randomKey = Math.random().toString(36).slice(2),
  internalInstanceKey = "__reactFiber$" + randomKey,
  internalPropsKey = "__reactProps$" + randomKey,
  internalContainerInstanceKey = "__reactContainer$" + randomKey,
  internalEventHandlersKey = "__reactEvents$" + randomKey,
  internalEventHandlerListenersKey = "__reactListeners$" + randomKey,
  internalEventHandlesSetKey = "__reactHandles$" + randomKey,
  internalRootNodeResourcesKey = "__reactResources$" + randomKey,
  internalHoistableMarker = "__reactMarker$" + randomKey;
function detachDeletedInstance(node) {
  delete node[internalInstanceKey];
  delete node[internalPropsKey];
  delete node[internalEventHandlersKey];
  delete node[internalEventHandlerListenersKey];
  delete node[internalEventHandlesSetKey];
}
function getClosestInstanceFromNode(targetNode) {
  var targetInst = targetNode[internalInstanceKey];
  if (targetInst) return targetInst;
  for (var parentNode = targetNode.parentNode; parentNode; ) {
    if (
      (targetInst =
        parentNode[internalContainerInstanceKey] ||
        parentNode[internalInstanceKey])
    ) {
      parentNode = targetInst.alternate;
      if (
        null !== targetInst.child ||
        (null !== parentNode && null !== parentNode.child)
      )
        for (
          targetNode = getParentHydrationBoundary(targetNode);
          null !== targetNode;

        ) {
          if ((parentNode = targetNode[internalInstanceKey])) return parentNode;
          targetNode = getParentHydrationBoundary(targetNode);
        }
      return targetInst;
    }
    targetNode = parentNode;
    parentNode = targetNode.parentNode;
  }
  return null;
}
function getInstanceFromNode(node) {
  if (
    (node = node[internalInstanceKey] || node[internalContainerInstanceKey])
  ) {
    var tag = node.tag;
    if (
      5 === tag ||
      6 === tag ||
      13 === tag ||
      31 === tag ||
      26 === tag ||
      27 === tag ||
      3 === tag
    )
      return node;
  }
  return null;
}
function getNodeFromInstance(inst) {
  var tag = inst.tag;
  if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
  throw Error(formatProdErrorMessage(33));
}
function getResourcesFromRoot(root) {
  var resources = root[internalRootNodeResourcesKey];
  resources ||
    (resources = root[internalRootNodeResourcesKey] =
      { hoistableStyles: new Map(), hoistableScripts: new Map() });
  return resources;
}
function markNodeAsHoistable(node) {
  node[internalHoistableMarker] = !0;
}
var allNativeEvents = new Set(),
  registrationNameDependencies = {};
function registerTwoPhaseEvent(registrationName, dependencies) {
  registerDirectEvent(registrationName, dependencies);
  registerDirectEvent(registrationName + "Capture", dependencies);
}
function registerDirectEvent(registrationName, dependencies) {
  registrationNameDependencies[registrationName] = dependencies;
  for (
    registrationName = 0;
    registrationName < dependencies.length;
    registrationName++
  )
    allNativeEvents.add(dependencies[registrationName]);
}
var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ),
  illegalAttributeNameCache = {},
  validatedAttributeNameCache = {};
function isAttributeNameSafe(attributeName) {
  if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
    return !0;
  if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
  if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
    return (validatedAttributeNameCache[attributeName] = !0);
  illegalAttributeNameCache[attributeName] = !0;
  return !1;
}
function setValueForAttribute(node, name, value) {
  if (isAttributeNameSafe(name))
    if (null === value) node.removeAttribute(name);
    else {
      switch (typeof value) {
        case "undefined":
        case "function":
        case "symbol":
          node.removeAttribute(name);
          return;
        case "boolean":
          var prefix$10 = name.toLowerCase().slice(0, 5);
          if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
            node.removeAttribute(name);
            return;
          }
      }
      node.setAttribute(name, "" + value);
    }
}
function setValueForKnownAttribute(node, name, value) {
  if (null === value) node.removeAttribute(name);
  else {
    switch (typeof value) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        node.removeAttribute(name);
        return;
    }
    node.setAttribute(name, "" + value);
  }
}
function setValueForNamespacedAttribute(node, namespace, name, value) {
  if (null === value) node.removeAttribute(name);
  else {
    switch (typeof value) {
      case "undefined":
      case "function":
      case "symbol":
      case "boolean":
        node.removeAttribute(name);
        return;
    }
    node.setAttributeNS(namespace, name, "" + value);
  }
}
function getToStringValue(value) {
  switch (typeof value) {
    case "bigint":
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return value;
    case "object":
      return value;
    default:
      return "";
  }
}
function isCheckable(elem) {
  var type = elem.type;
  return (
    (elem = elem.nodeName) &&
    "input" === elem.toLowerCase() &&
    ("checkbox" === type || "radio" === type)
  );
}
function trackValueOnNode(node, valueField, currentValue) {
  var descriptor = Object.getOwnPropertyDescriptor(
    node.constructor.prototype,
    valueField
  );
  if (
    !node.hasOwnProperty(valueField) &&
    "undefined" !== typeof descriptor &&
    "function" === typeof descriptor.get &&
    "function" === typeof descriptor.set
  ) {
    var get = descriptor.get,
      set = descriptor.set;
    Object.defineProperty(node, valueField, {
      configurable: !0,
      get: function () {
        return get.call(this);
      },
      set: function (value) {
        currentValue = "" + value;
        set.call(this, value);
      }
    });
    Object.defineProperty(node, valueField, {
      enumerable: descriptor.enumerable
    });
    return {
      getValue: function () {
        return currentValue;
      },
      setValue: function (value) {
        currentValue = "" + value;
      },
      stopTracking: function () {
        node._valueTracker = null;
        delete node[valueField];
      }
    };
  }
}
function track(node) {
  if (!node._valueTracker) {
    var valueField = isCheckable(node) ? "checked" : "value";
    node._valueTracker = trackValueOnNode(
      node,
      valueField,
      "" + node[valueField]
    );
  }
}
function updateValueIfChanged(node) {
  if (!node) return !1;
  var tracker = node._valueTracker;
  if (!tracker) return !0;
  var lastValue = tracker.getValue();
  var value = "";
  node &&
    (value = isCheckable(node)
      ? node.checked
        ? "true"
        : "false"
      : node.value);
  node = value;
  return node !== lastValue ? (tracker.setValue(node), !0) : !1;
}
function getActiveElement(doc) {
  doc = doc || ("undefined" !== typeof document ? document : void 0);
  if ("undefined" === typeof doc) return null;
  try {
    return doc.activeElement || doc.body;
  } catch (e) {
    return doc.body;
  }
}
var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
  return value.replace(
    escapeSelectorAttributeValueInsideDoubleQuotesRegex,
    function (ch) {
      return "\\" + ch.charCodeAt(0).toString(16) + " ";
    }
  );
}
function updateInput(
  element,
  value,
  defaultValue,
  lastDefaultValue,
  checked,
  defaultChecked,
  type,
  name
) {
  element.name = "";
  null != type &&
  "function" !== typeof type &&
  "symbol" !== typeof type &&
  "boolean" !== typeof type
    ? (element.type = type)
    : element.removeAttribute("type");
  if (null != value)
    if ("number" === type) {
      if ((0 === value && "" === element.value) || element.value != value)
        element.value = "" + getToStringValue(value);
    } else
      element.value !== "" + getToStringValue(value) &&
        (element.value = "" + getToStringValue(value));
  else
    ("submit" !== type && "reset" !== type) || element.removeAttribute("value");
  null != value
    ? setDefaultValue(element, type, getToStringValue(value))
    : null != defaultValue
      ? setDefaultValue(element, type, getToStringValue(defaultValue))
      : null != lastDefaultValue && element.removeAttribute("value");
  null == checked &&
    null != defaultChecked &&
    (element.defaultChecked = !!defaultChecked);
  null != checked &&
    (element.checked =
      checked && "function" !== typeof checked && "symbol" !== typeof checked);
  null != name &&
  "function" !== typeof name &&
  "symbol" !== typeof name &&
  "boolean" !== typeof name
    ? (element.name = "" + getToStringValue(name))
    : element.removeAttribute("name");
}
function initInput(
  element,
  value,
  defaultValue,
  checked,
  defaultChecked,
  type,
  name,
  isHydrating
) {
  null != type &&
    "function" !== typeof type &&
    "symbol" !== typeof type &&
    "boolean" !== typeof type &&
    (element.type = type);
  if (null != value || null != defaultValue) {
    if (
      !(
        ("submit" !== type && "reset" !== type) ||
        (void 0 !== value && null !== value)
      )
    ) {
      track(element);
      return;
    }
    defaultValue =
      null != defaultValue ? "" + getToStringValue(defaultValue) : "";
    value = null != value ? "" + getToStringValue(value) : defaultValue;
    isHydrating || value === element.value || (element.value = value);
    element.defaultValue = value;
  }
  checked = null != checked ? checked : defaultChecked;
  checked =
    "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
  element.checked = isHydrating ? element.checked : !!checked;
  element.defaultChecked = !!checked;
  null != name &&
    "function" !== typeof name &&
    "symbol" !== typeof name &&
    "boolean" !== typeof name &&
    (element.name = name);
  track(element);
}
function setDefaultValue(node, type, value) {
  ("number" === type && getActiveElement(node.ownerDocument) === node) ||
    node.defaultValue === "" + value ||
    (node.defaultValue = "" + value);
}
function updateOptions(node, multiple, propValue, setDefaultSelected) {
  node = node.options;
  if (multiple) {
    multiple = {};
    for (var i = 0; i < propValue.length; i++)
      multiple["$" + propValue[i]] = !0;
    for (propValue = 0; propValue < node.length; propValue++)
      (i = multiple.hasOwnProperty("$" + node[propValue].value)),
        node[propValue].selected !== i && (node[propValue].selected = i),
        i && setDefaultSelected && (node[propValue].defaultSelected = !0);
  } else {
    propValue = "" + getToStringValue(propValue);
    multiple = null;
    for (i = 0; i < node.length; i++) {
      if (node[i].value === propValue) {
        node[i].selected = !0;
        setDefaultSelected && (node[i].defaultSelected = !0);
        return;
      }
      null !== multiple || node[i].disabled || (multiple = node[i]);
    }
    null !== multiple && (multiple.selected = !0);
  }
}
function updateTextarea(element, value, defaultValue) {
  if (
    null != value &&
    ((value = "" + getToStringValue(value)),
    value !== element.value && (element.value = value),
    null == defaultValue)
  ) {
    element.defaultValue !== value && (element.defaultValue = value);
    return;
  }
  element.defaultValue =
    null != defaultValue ? "" + getToStringValue(defaultValue) : "";
}
function initTextarea(element, value, defaultValue, children) {
  if (null == value) {
    if (null != children) {
      if (null != defaultValue) throw Error(formatProdErrorMessage(92));
      if (isArrayImpl(children)) {
        if (1 < children.length) throw Error(formatProdErrorMessage(93));
        children = children[0];
      }
      defaultValue = children;
    }
    null == defaultValue && (defaultValue = "");
    value = defaultValue;
  }
  defaultValue = getToStringValue(value);
  element.defaultValue = defaultValue;
  children = element.textContent;
  children === defaultValue &&
    "" !== children &&
    null !== children &&
    (element.value = children);
  track(element);
}
function setTextContent(node, text) {
  if (text) {
    var firstChild = node.firstChild;
    if (
      firstChild &&
      firstChild === node.lastChild &&
      3 === firstChild.nodeType
    ) {
      firstChild.nodeValue = text;
      return;
    }
  }
  node.textContent = text;
}
var unitlessNumbers = new Set(
  "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
    " "
  )
);
function setValueForStyle(style, styleName, value) {
  var isCustomProperty = 0 === styleName.indexOf("--");
  null == value || "boolean" === typeof value || "" === value
    ? isCustomProperty
      ? style.setProperty(styleName, "")
      : "float" === styleName
        ? (style.cssFloat = "")
        : (style[styleName] = "")
    : isCustomProperty
      ? style.setProperty(styleName, value)
      : "number" !== typeof value ||
          0 === value ||
          unitlessNumbers.has(styleName)
        ? "float" === styleName
          ? (style.cssFloat = value)
          : (style[styleName] = ("" + value).trim())
        : (style[styleName] = value + "px");
}
function setValueForStyles(node, styles, prevStyles) {
  if (null != styles && "object" !== typeof styles)
    throw Error(formatProdErrorMessage(62));
  node = node.style;
  if (null != prevStyles) {
    for (var styleName in prevStyles)
      !prevStyles.hasOwnProperty(styleName) ||
        (null != styles && styles.hasOwnProperty(styleName)) ||
        (0 === styleName.indexOf("--")
          ? node.setProperty(styleName, "")
          : "float" === styleName
            ? (node.cssFloat = "")
            : (node[styleName] = ""));
    for (var styleName$16 in styles)
      (styleName = styles[styleName$16]),
        styles.hasOwnProperty(styleName$16) &&
          prevStyles[styleName$16] !== styleName &&
          setValueForStyle(node, styleName$16, styleName);
  } else
    for (var styleName$17 in styles)
      styles.hasOwnProperty(styleName$17) &&
        setValueForStyle(node, styleName$17, styles[styleName$17]);
}
function isCustomElement(tagName) {
  if (-1 === tagName.indexOf("-")) return !1;
  switch (tagName) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var aliases = new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]),
  isJavaScriptProtocol =
    /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
function sanitizeURL(url) {
  return isJavaScriptProtocol.test("" + url)
    ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
    : url;
}
function noop$1() {}
var currentReplayingEvent = null;
function getEventTarget(nativeEvent) {
  nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
  nativeEvent.correspondingUseElement &&
    (nativeEvent = nativeEvent.correspondingUseElement);
  return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
}
var restoreTarget = null,
  restoreQueue = null;
function restoreStateOfTarget(target) {
  var internalInstance = getInstanceFromNode(target);
  if (internalInstance && (target = internalInstance.stateNode)) {
    var props = target[internalPropsKey] || null;
    a: switch (((target = internalInstance.stateNode), internalInstance.type)) {
      case "input":
        updateInput(
          target,
          props.value,
          props.defaultValue,
          props.defaultValue,
          props.checked,
          props.defaultChecked,
          props.type,
          props.name
        );
        internalInstance = props.name;
        if ("radio" === props.type && null != internalInstance) {
          for (props = target; props.parentNode; ) props = props.parentNode;
          props = props.querySelectorAll(
            'input[name="' +
              escapeSelectorAttributeValueInsideDoubleQuotes(
                "" + internalInstance
              ) +
              '"][type="radio"]'
          );
          for (
            internalInstance = 0;
            internalInstance < props.length;
            internalInstance++
          ) {
            var otherNode = props[internalInstance];
            if (otherNode !== target && otherNode.form === target.form) {
              var otherProps = otherNode[internalPropsKey] || null;
              if (!otherProps) throw Error(formatProdErrorMessage(90));
              updateInput(
                otherNode,
                otherProps.value,
                otherProps.defaultValue,
                otherProps.defaultValue,
                otherProps.checked,
                otherProps.defaultChecked,
                otherProps.type,
                otherProps.name
              );
            }
          }
          for (
            internalInstance = 0;
            internalInstance < props.length;
            internalInstance++
          )
            (otherNode = props[internalInstance]),
              otherNode.form === target.form && updateValueIfChanged(otherNode);
        }
        break a;
      case "textarea":
        updateTextarea(target, props.value, props.defaultValue);
        break a;
      case "select":
        (internalInstance = props.value),
          null != internalInstance &&
            updateOptions(target, !!props.multiple, internalInstance, !1);
    }
  }
}
var isInsideEventHandler = !1;
function batchedUpdates$1(fn, a, b) {
  if (isInsideEventHandler) return fn(a, b);
  isInsideEventHandler = !0;
  try {
    var JSCompiler_inline_result = fn(a);
    return JSCompiler_inline_result;
  } finally {
    if (
      ((isInsideEventHandler = !1),
      null !== restoreTarget || null !== restoreQueue)
    )
      if (
        (flushSyncWork$1(),
        restoreTarget &&
          ((a = restoreTarget),
          (fn = restoreQueue),
          (restoreQueue = restoreTarget = null),
          restoreStateOfTarget(a),
          fn))
      )
        for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
  }
}
function getListener(inst, registrationName) {
  var stateNode = inst.stateNode;
  if (null === stateNode) return null;
  var props = stateNode[internalPropsKey] || null;
  if (null === props) return null;
  stateNode = props[registrationName];
  a: switch (registrationName) {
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
      (props = !props.disabled) ||
        ((inst = inst.type),
        (props = !(
          "button" === inst ||
          "input" === inst ||
          "select" === inst ||
          "textarea" === inst
        )));
      inst = !props;
      break a;
    default:
      inst = !1;
  }
  if (inst) return null;
  if (stateNode && "function" !== typeof stateNode)
    throw Error(
      formatProdErrorMessage(231, registrationName, typeof stateNode)
    );
  return stateNode;
}
var canUseDOM = !(
    "undefined" === typeof window ||
    "undefined" === typeof window.document ||
    "undefined" === typeof window.document.createElement
  ),
  passiveBrowserEventsSupported = !1;
if (canUseDOM)
  try {
    var options = {};
    Object.defineProperty(options, "passive", {
      get: function () {
        passiveBrowserEventsSupported = !0;
      }
    });
    window.addEventListener("test", options, options);
    window.removeEventListener("test", options, options);
  } catch (e) {
    passiveBrowserEventsSupported = !1;
  }
var root = null,
  startText = null,
  fallbackText = null;
function getData() {
  if (fallbackText) return fallbackText;
  var start,
    startValue = startText,
    startLength = startValue.length,
    end,
    endValue = "value" in root ? root.value : root.textContent,
    endLength = endValue.length;
  for (
    start = 0;
    start < startLength && startValue[start] === endValue[start];
    start++
  );
  var minEnd = startLength - start;
  for (
    end = 1;
    end <= minEnd &&
    startValue[startLength - end] === endValue[endLength - end];
    end++
  );
  return (fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0));
}
function getEventCharCode(nativeEvent) {
  var keyCode = nativeEvent.keyCode;
  "charCode" in nativeEvent
    ? ((nativeEvent = nativeEvent.charCode),
      0 === nativeEvent && 13 === keyCode && (nativeEvent = 13))
    : (nativeEvent = keyCode);
  10 === nativeEvent && (nativeEvent = 13);
  return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
}
function functionThatReturnsTrue() {
  return !0;
}
function functionThatReturnsFalse() {
  return !1;
}
function createSyntheticEvent(Interface) {
  function SyntheticBaseEvent(
    reactName,
    reactEventType,
    targetInst,
    nativeEvent,
    nativeEventTarget
  ) {
    this._reactName = reactName;
    this._targetInst = targetInst;
    this.type = reactEventType;
    this.nativeEvent = nativeEvent;
    this.target = nativeEventTarget;
    this.currentTarget = null;
    for (var propName in Interface)
      Interface.hasOwnProperty(propName) &&
        ((reactName = Interface[propName]),
        (this[propName] = reactName
          ? reactName(nativeEvent)
          : nativeEvent[propName]));
    this.isDefaultPrevented = (
      null != nativeEvent.defaultPrevented
        ? nativeEvent.defaultPrevented
        : !1 === nativeEvent.returnValue
    )
      ? functionThatReturnsTrue
      : functionThatReturnsFalse;
    this.isPropagationStopped = functionThatReturnsFalse;
    return this;
  }
  assign(SyntheticBaseEvent.prototype, {
    preventDefault: function () {
      this.defaultPrevented = !0;
      var event = this.nativeEvent;
      event &&
        (event.preventDefault
          ? event.preventDefault()
          : "unknown" !== typeof event.returnValue && (event.returnValue = !1),
        (this.isDefaultPrevented = functionThatReturnsTrue));
    },
    stopPropagation: function () {
      var event = this.nativeEvent;
      event &&
        (event.stopPropagation
          ? event.stopPropagation()
          : "unknown" !== typeof event.cancelBubble &&
            (event.cancelBubble = !0),
        (this.isPropagationStopped = functionThatReturnsTrue));
    },
    persist: function () {},
    isPersistent: functionThatReturnsTrue
  });
  return SyntheticBaseEvent;
}
var EventInterface = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function (event) {
      return event.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  },
  SyntheticEvent = createSyntheticEvent(EventInterface),
  UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 }),
  SyntheticUIEvent = createSyntheticEvent(UIEventInterface),
  lastMovementX,
  lastMovementY,
  lastMouseEvent,
  MouseEventInterface = assign({}, UIEventInterface, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: getEventModifierState,
    button: 0,
    buttons: 0,
    relatedTarget: function (event) {
      return void 0 === event.relatedTarget
        ? event.fromElement === event.srcElement
          ? event.toElement
          : event.fromElement
        : event.relatedTarget;
    },
    movementX: function (event) {
      if ("movementX" in event) return event.movementX;
      event !== lastMouseEvent &&
        (lastMouseEvent && "mousemove" === event.type
          ? ((lastMovementX = event.screenX - lastMouseEvent.screenX),
            (lastMovementY = event.screenY - lastMouseEvent.screenY))
          : (lastMovementY = lastMovementX = 0),
        (lastMouseEvent = event));
      return lastMovementX;
    },
    movementY: function (event) {
      return "movementY" in event ? event.movementY : lastMovementY;
    }
  }),
  SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface),
  DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 }),
  SyntheticDragEvent = createSyntheticEvent(DragEventInterface),
  FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 }),
  SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface),
  AnimationEventInterface = assign({}, EventInterface, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface),
  ClipboardEventInterface = assign({}, EventInterface, {
    clipboardData: function (event) {
      return "clipboardData" in event
        ? event.clipboardData
        : window.clipboardData;
    }
  }),
  SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface),
  CompositionEventInterface = assign({}, EventInterface, { data: 0 }),
  SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface),
  normalizeKey = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  },
  translateToKey = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  },
  modifierKeyToProp = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
function modifierStateGetter(keyArg) {
  var nativeEvent = this.nativeEvent;
  return nativeEvent.getModifierState
    ? nativeEvent.getModifierState(keyArg)
    : (keyArg = modifierKeyToProp[keyArg])
      ? !!nativeEvent[keyArg]
      : !1;
}
function getEventModifierState() {
  return modifierStateGetter;
}
var KeyboardEventInterface = assign({}, UIEventInterface, {
    key: function (nativeEvent) {
      if (nativeEvent.key) {
        var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
        if ("Unidentified" !== key) return key;
      }
      return "keypress" === nativeEvent.type
        ? ((nativeEvent = getEventCharCode(nativeEvent)),
          13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent))
        : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type
          ? translateToKey[nativeEvent.keyCode] || "Unidentified"
          : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: getEventModifierState,
    charCode: function (event) {
      return "keypress" === event.type ? getEventCharCode(event) : 0;
    },
    keyCode: function (event) {
      return "keydown" === event.type || "keyup" === event.type
        ? event.keyCode
        : 0;
    },
    which: function (event) {
      return "keypress" === event.type
        ? getEventCharCode(event)
        : "keydown" === event.type || "keyup" === event.type
          ? event.keyCode
          : 0;
    }
  }),
  SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface),
  PointerEventInterface = assign({}, MouseEventInterface, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }),
  SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface),
  TouchEventInterface = assign({}, UIEventInterface, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: getEventModifierState
  }),
  SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface),
  TransitionEventInterface = assign({}, EventInterface, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }),
  SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface),
  WheelEventInterface = assign({}, MouseEventInterface, {
    deltaX: function (event) {
      return "deltaX" in event
        ? event.deltaX
        : "wheelDeltaX" in event
          ? -event.wheelDeltaX
          : 0;
    },
    deltaY: function (event) {
      return "deltaY" in event
        ? event.deltaY
        : "wheelDeltaY" in event
          ? -event.wheelDeltaY
          : "wheelDelta" in event
            ? -event.wheelDelta
            : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }),
  SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface),
  ToggleEventInterface = assign({}, EventInterface, {
    newState: 0,
    oldState: 0
  }),
  SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface),
  END_KEYCODES = [9, 13, 27, 32],
  canUseCompositionEvent = canUseDOM && "CompositionEvent" in window,
  documentMode = null;
canUseDOM &&
  "documentMode" in document &&
  (documentMode = document.documentMode);
var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode,
  useFallbackCompositionData =
    canUseDOM &&
    (!canUseCompositionEvent ||
      (documentMode && 8 < documentMode && 11 >= documentMode)),
  SPACEBAR_CHAR = String.fromCharCode(32),
  hasSpaceKeypress = !1;
function isFallbackCompositionEnd(domEventName, nativeEvent) {
  switch (domEventName) {
    case "keyup":
      return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
    case "keydown":
      return 229 !== nativeEvent.keyCode;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function getDataFromCustomEvent(nativeEvent) {
  nativeEvent = nativeEvent.detail;
  return "object" === typeof nativeEvent && "data" in nativeEvent
    ? nativeEvent.data
    : null;
}
var isComposing = !1;
function getNativeBeforeInputChars(domEventName, nativeEvent) {
  switch (domEventName) {
    case "compositionend":
      return getDataFromCustomEvent(nativeEvent);
    case "keypress":
      if (32 !== nativeEvent.which) return null;
      hasSpaceKeypress = !0;
      return SPACEBAR_CHAR;
    case "textInput":
      return (
        (domEventName = nativeEvent.data),
        domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName
      );
    default:
      return null;
  }
}
function getFallbackBeforeInputChars(domEventName, nativeEvent) {
  if (isComposing)
    return "compositionend" === domEventName ||
      (!canUseCompositionEvent &&
        isFallbackCompositionEnd(domEventName, nativeEvent))
      ? ((domEventName = getData()),
        (fallbackText = startText = root = null),
        (isComposing = !1),
        domEventName)
      : null;
  switch (domEventName) {
    case "paste":
      return null;
    case "keypress":
      if (
        !(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) ||
        (nativeEvent.ctrlKey && nativeEvent.altKey)
      ) {
        if (nativeEvent.char && 1 < nativeEvent.char.length)
          return nativeEvent.char;
        if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
      }
      return null;
    case "compositionend":
      return useFallbackCompositionData && "ko" !== nativeEvent.locale
        ? null
        : nativeEvent.data;
    default:
      return null;
  }
}
var supportedInputTypes = {
  color: !0,
  date: !0,
  datetime: !0,
  "datetime-local": !0,
  email: !0,
  month: !0,
  number: !0,
  password: !0,
  range: !0,
  search: !0,
  tel: !0,
  text: !0,
  time: !0,
  url: !0,
  week: !0
};
function isTextInputElement(elem) {
  var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
  return "input" === nodeName
    ? !!supportedInputTypes[elem.type]
    : "textarea" === nodeName
      ? !0
      : !1;
}
function createAndAccumulateChangeEvent(
  dispatchQueue,
  inst,
  nativeEvent,
  target
) {
  restoreTarget
    ? restoreQueue
      ? restoreQueue.push(target)
      : (restoreQueue = [target])
    : (restoreTarget = target);
  inst = accumulateTwoPhaseListeners(inst, "onChange");
  0 < inst.length &&
    ((nativeEvent = new SyntheticEvent(
      "onChange",
      "change",
      null,
      nativeEvent,
      target
    )),
    dispatchQueue.push({ event: nativeEvent, listeners: inst }));
}
var activeElement$1 = null,
  activeElementInst$1 = null;
function runEventInBatch(dispatchQueue) {
  processDispatchQueue(dispatchQueue, 0);
}
function getInstIfValueChanged(targetInst) {
  var targetNode = getNodeFromInstance(targetInst);
  if (updateValueIfChanged(targetNode)) return targetInst;
}
function getTargetInstForChangeEvent(domEventName, targetInst) {
  if ("change" === domEventName) return targetInst;
}
var isInputEventSupported = !1;
if (canUseDOM) {
  var JSCompiler_inline_result$jscomp$286;
  if (canUseDOM) {
    var isSupported$jscomp$inline_427 = "oninput" in document;
    if (!isSupported$jscomp$inline_427) {
      var element$jscomp$inline_428 = document.createElement("div");
      element$jscomp$inline_428.setAttribute("oninput", "return;");
      isSupported$jscomp$inline_427 =
        "function" === typeof element$jscomp$inline_428.oninput;
    }
    JSCompiler_inline_result$jscomp$286 = isSupported$jscomp$inline_427;
  } else JSCompiler_inline_result$jscomp$286 = !1;
  isInputEventSupported =
    JSCompiler_inline_result$jscomp$286 &&
    (!document.documentMode || 9 < document.documentMode);
}
function stopWatchingForValueChange() {
  activeElement$1 &&
    (activeElement$1.detachEvent("onpropertychange", handlePropertyChange),
    (activeElementInst$1 = activeElement$1 = null));
}
function handlePropertyChange(nativeEvent) {
  if (
    "value" === nativeEvent.propertyName &&
    getInstIfValueChanged(activeElementInst$1)
  ) {
    var dispatchQueue = [];
    createAndAccumulateChangeEvent(
      dispatchQueue,
      activeElementInst$1,
      nativeEvent,
      getEventTarget(nativeEvent)
    );
    batchedUpdates$1(runEventInBatch, dispatchQueue);
  }
}
function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
  "focusin" === domEventName
    ? (stopWatchingForValueChange(),
      (activeElement$1 = target),
      (activeElementInst$1 = targetInst),
      activeElement$1.attachEvent("onpropertychange", handlePropertyChange))
    : "focusout" === domEventName && stopWatchingForValueChange();
}
function getTargetInstForInputEventPolyfill(domEventName) {
  if (
    "selectionchange" === domEventName ||
    "keyup" === domEventName ||
    "keydown" === domEventName
  )
    return getInstIfValueChanged(activeElementInst$1);
}
function getTargetInstForClickEvent(domEventName, targetInst) {
  if ("click" === domEventName) return getInstIfValueChanged(targetInst);
}
function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
  if ("input" === domEventName || "change" === domEventName)
    return getInstIfValueChanged(targetInst);
}
function is(x, y) {
  return (x === y && (0 !== x || 1 / x === 1 / y)) || (x !== x && y !== y);
}
var objectIs = "function" === typeof Object.is ? Object.is : is;
function shallowEqual(objA, objB) {
  if (objectIs(objA, objB)) return !0;
  if (
    "object" !== typeof objA ||
    null === objA ||
    "object" !== typeof objB ||
    null === objB
  )
    return !1;
  var keysA = Object.keys(objA),
    keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return !1;
  for (keysB = 0; keysB < keysA.length; keysB++) {
    var currentKey = keysA[keysB];
    if (
      !hasOwnProperty.call(objB, currentKey) ||
      !objectIs(objA[currentKey], objB[currentKey])
    )
      return !1;
  }
  return !0;
}
function getLeafNode(node) {
  for (; node && node.firstChild; ) node = node.firstChild;
  return node;
}
function getNodeForCharacterOffset(root, offset) {
  var node = getLeafNode(root);
  root = 0;
  for (var nodeEnd; node; ) {
    if (3 === node.nodeType) {
      nodeEnd = root + node.textContent.length;
      if (root <= offset && nodeEnd >= offset)
        return { node: node, offset: offset - root };
      root = nodeEnd;
    }
    a: {
      for (; node; ) {
        if (node.nextSibling) {
          node = node.nextSibling;
          break a;
        }
        node = node.parentNode;
      }
      node = void 0;
    }
    node = getLeafNode(node);
  }
}
function containsNode(outerNode, innerNode) {
  return outerNode && innerNode
    ? outerNode === innerNode
      ? !0
      : outerNode && 3 === outerNode.nodeType
        ? !1
        : innerNode && 3 === innerNode.nodeType
          ? containsNode(outerNode, innerNode.parentNode)
          : "contains" in outerNode
            ? outerNode.contains(innerNode)
            : outerNode.compareDocumentPosition
              ? !!(outerNode.compareDocumentPosition(innerNode) & 16)
              : !1
    : !1;
}
function getActiveElementDeep(containerInfo) {
  containerInfo =
    null != containerInfo &&
    null != containerInfo.ownerDocument &&
    null != containerInfo.ownerDocument.defaultView
      ? containerInfo.ownerDocument.defaultView
      : window;
  for (
    var element = getActiveElement(containerInfo.document);
    element instanceof containerInfo.HTMLIFrameElement;

  ) {
    try {
      var JSCompiler_inline_result =
        "string" === typeof element.contentWindow.location.href;
    } catch (err) {
      JSCompiler_inline_result = !1;
    }
    if (JSCompiler_inline_result) containerInfo = element.contentWindow;
    else break;
    element = getActiveElement(containerInfo.document);
  }
  return element;
}
function hasSelectionCapabilities(elem) {
  var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
  return (
    nodeName &&
    (("input" === nodeName &&
      ("text" === elem.type ||
        "search" === elem.type ||
        "tel" === elem.type ||
        "url" === elem.type ||
        "password" === elem.type)) ||
      "textarea" === nodeName ||
      "true" === elem.contentEditable)
  );
}
var skipSelectionChangeEvent =
    canUseDOM && "documentMode" in document && 11 >= document.documentMode,
  activeElement = null,
  activeElementInst = null,
  lastSelection = null,
  mouseDown = !1;
function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
  var doc =
    nativeEventTarget.window === nativeEventTarget
      ? nativeEventTarget.document
      : 9 === nativeEventTarget.nodeType
        ? nativeEventTarget
        : nativeEventTarget.ownerDocument;
  mouseDown ||
    null == activeElement ||
    activeElement !== getActiveElement(doc) ||
    ((doc = activeElement),
    "selectionStart" in doc && hasSelectionCapabilities(doc)
      ? (doc = { start: doc.selectionStart, end: doc.selectionEnd })
      : ((doc = (
          (doc.ownerDocument && doc.ownerDocument.defaultView) ||
          window
        ).getSelection()),
        (doc = {
          anchorNode: doc.anchorNode,
          anchorOffset: doc.anchorOffset,
          focusNode: doc.focusNode,
          focusOffset: doc.focusOffset
        })),
    (lastSelection && shallowEqual(lastSelection, doc)) ||
      ((lastSelection = doc),
      (doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect")),
      0 < doc.length &&
        ((nativeEvent = new SyntheticEvent(
          "onSelect",
          "select",
          null,
          nativeEvent,
          nativeEventTarget
        )),
        dispatchQueue.push({ event: nativeEvent, listeners: doc }),
        (nativeEvent.target = activeElement))));
}
function makePrefixMap(styleProp, eventName) {
  var prefixes = {};
  prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
  prefixes["Webkit" + styleProp] = "webkit" + eventName;
  prefixes["Moz" + styleProp] = "moz" + eventName;
  return prefixes;
}
var vendorPrefixes = {
    animationend: makePrefixMap("Animation", "AnimationEnd"),
    animationiteration: makePrefixMap("Animation", "AnimationIteration"),
    animationstart: makePrefixMap("Animation", "AnimationStart"),
    transitionrun: makePrefixMap("Transition", "TransitionRun"),
    transitionstart: makePrefixMap("Transition", "TransitionStart"),
    transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
    transitionend: makePrefixMap("Transition", "TransitionEnd")
  },
  prefixedEventNames = {},
  style = {};
canUseDOM &&
  ((style = document.createElement("div").style),
  "AnimationEvent" in window ||
    (delete vendorPrefixes.animationend.animation,
    delete vendorPrefixes.animationiteration.animation,
    delete vendorPrefixes.animationstart.animation),
  "TransitionEvent" in window ||
    delete vendorPrefixes.transitionend.transition);
function getVendorPrefixedEventName(eventName) {
  if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
  if (!vendorPrefixes[eventName]) return eventName;
  var prefixMap = vendorPrefixes[eventName],
    styleProp;
  for (styleProp in prefixMap)
    if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
      return (prefixedEventNames[eventName] = prefixMap[styleProp]);
  return eventName;
}
var ANIMATION_END = getVendorPrefixedEventName("animationend"),
  ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"),
  ANIMATION_START = getVendorPrefixedEventName("animationstart"),
  TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"),
  TRANSITION_START = getVendorPrefixedEventName("transitionstart"),
  TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"),
  TRANSITION_END = getVendorPrefixedEventName("transitionend"),
  topLevelEventsToReactNames = new Map(),
  simpleEventPluginEvents =
    "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
      " "
    );
simpleEventPluginEvents.push("scrollEnd");
function registerSimpleEvent(domEventName, reactName) {
  topLevelEventsToReactNames.set(domEventName, reactName);
  registerTwoPhaseEvent(reactName, [domEventName]);
}
var reportGlobalError =
    "function" === typeof reportError
      ? reportError
      : function (error) {
          if (
            "object" === typeof window &&
            "function" === typeof window.ErrorEvent
          ) {
            var event = new window.ErrorEvent("error", {
              bubbles: !0,
              cancelable: !0,
              message:
                "object" === typeof error &&
                null !== error &&
                "string" === typeof error.message
                  ? String(error.message)
                  : String(error),
              error: error
            });
            if (!window.dispatchEvent(event)) return;
          } else if (
            "object" === typeof process &&
            "function" === typeof process.emit
          ) {
            process.emit("uncaughtException", error);
            return;
          }
          console.error(error);
        },
  concurrentQueues = [],
  concurrentQueuesIndex = 0,
  concurrentlyUpdatedLanes = 0;
function finishQueueingConcurrentUpdates() {
  for (
    var endIndex = concurrentQueuesIndex,
      i = (concurrentlyUpdatedLanes = concurrentQueuesIndex = 0);
    i < endIndex;

  ) {
    var fiber = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var queue = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var update = concurrentQueues[i];
    concurrentQueues[i++] = null;
    var lane = concurrentQueues[i];
    concurrentQueues[i++] = null;
    if (null !== queue && null !== update) {
      var pending = queue.pending;
      null === pending
        ? (update.next = update)
        : ((update.next = pending.next), (pending.next = update));
      queue.pending = update;
    }
    0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
  }
}
function enqueueUpdate$1(fiber, queue, update, lane) {
  concurrentQueues[concurrentQueuesIndex++] = fiber;
  concurrentQueues[concurrentQueuesIndex++] = queue;
  concurrentQueues[concurrentQueuesIndex++] = update;
  concurrentQueues[concurrentQueuesIndex++] = lane;
  concurrentlyUpdatedLanes |= lane;
  fiber.lanes |= lane;
  fiber = fiber.alternate;
  null !== fiber && (fiber.lanes |= lane);
}
function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
  enqueueUpdate$1(fiber, queue, update, lane);
  return getRootForUpdatedFiber(fiber);
}
function enqueueConcurrentRenderForLane(fiber, lane) {
  enqueueUpdate$1(fiber, null, null, lane);
  return getRootForUpdatedFiber(fiber);
}
function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
  sourceFiber.lanes |= lane;
  var alternate = sourceFiber.alternate;
  null !== alternate && (alternate.lanes |= lane);
  for (var isHidden = !1, parent = sourceFiber.return; null !== parent; )
    (parent.childLanes |= lane),
      (alternate = parent.alternate),
      null !== alternate && (alternate.childLanes |= lane),
      22 === parent.tag &&
        ((sourceFiber = parent.stateNode),
        null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)),
      (sourceFiber = parent),
      (parent = parent.return);
  return 3 === sourceFiber.tag
    ? ((parent = sourceFiber.stateNode),
      isHidden &&
        null !== update &&
        ((isHidden = 31 - clz32(lane)),
        (sourceFiber = parent.hiddenUpdates),
        (alternate = sourceFiber[isHidden]),
        null === alternate
          ? (sourceFiber[isHidden] = [update])
          : alternate.push(update),
        (update.lane = lane | 536870912)),
      parent)
    : null;
}
function getRootForUpdatedFiber(sourceFiber) {
  if (50 < nestedUpdateCount)
    throw (
      ((nestedUpdateCount = 0),
      (rootWithNestedUpdates = null),
      Error(formatProdErrorMessage(185)))
    );
  for (var parent = sourceFiber.return; null !== parent; )
    (sourceFiber = parent), (parent = sourceFiber.return);
  return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
}
var emptyContextObject = {};
function FiberNode(tag, pendingProps, key, mode) {
  this.tag = tag;
  this.key = key;
  this.sibling =
    this.child =
    this.return =
    this.stateNode =
    this.type =
    this.elementType =
      null;
  this.index = 0;
  this.refCleanup = this.ref = null;
  this.pendingProps = pendingProps;
  this.dependencies =
    this.memoizedState =
    this.updateQueue =
    this.memoizedProps =
      null;
  this.mode = mode;
  this.subtreeFlags = this.flags = 0;
  this.deletions = null;
  this.childLanes = this.lanes = 0;
  this.alternate = null;
}
function createFiberImplClass(tag, pendingProps, key, mode) {
  return new FiberNode(tag, pendingProps, key, mode);
}
function shouldConstruct(Component) {
  Component = Component.prototype;
  return !(!Component || !Component.isReactComponent);
}
function createWorkInProgress(current, pendingProps) {
  var workInProgress = current.alternate;
  null === workInProgress
    ? ((workInProgress = createFiberImplClass(
        current.tag,
        pendingProps,
        current.key,
        current.mode
      )),
      (workInProgress.elementType = current.elementType),
      (workInProgress.type = current.type),
      (workInProgress.stateNode = current.stateNode),
      (workInProgress.alternate = current),
      (current.alternate = workInProgress))
    : ((workInProgress.pendingProps = pendingProps),
      (workInProgress.type = current.type),
      (workInProgress.flags = 0),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.deletions = null));
  workInProgress.flags = current.flags & 65011712;
  workInProgress.childLanes = current.childLanes;
  workInProgress.lanes = current.lanes;
  workInProgress.child = current.child;
  workInProgress.memoizedProps = current.memoizedProps;
  workInProgress.memoizedState = current.memoizedState;
  workInProgress.updateQueue = current.updateQueue;
  pendingProps = current.dependencies;
  workInProgress.dependencies =
    null === pendingProps
      ? null
      : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
  workInProgress.sibling = current.sibling;
  workInProgress.index = current.index;
  workInProgress.ref = current.ref;
  workInProgress.refCleanup = current.refCleanup;
  return workInProgress;
}
function resetWorkInProgress(workInProgress, renderLanes) {
  workInProgress.flags &= 65011714;
  var current = workInProgress.alternate;
  null === current
    ? ((workInProgress.childLanes = 0),
      (workInProgress.lanes = renderLanes),
      (workInProgress.child = null),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.memoizedProps = null),
      (workInProgress.memoizedState = null),
      (workInProgress.updateQueue = null),
      (workInProgress.dependencies = null),
      (workInProgress.stateNode = null))
    : ((workInProgress.childLanes = current.childLanes),
      (workInProgress.lanes = current.lanes),
      (workInProgress.child = current.child),
      (workInProgress.subtreeFlags = 0),
      (workInProgress.deletions = null),
      (workInProgress.memoizedProps = current.memoizedProps),
      (workInProgress.memoizedState = current.memoizedState),
      (workInProgress.updateQueue = current.updateQueue),
      (workInProgress.type = current.type),
      (renderLanes = current.dependencies),
      (workInProgress.dependencies =
        null === renderLanes
          ? null
          : {
              lanes: renderLanes.lanes,
              firstContext: renderLanes.firstContext
            }));
  return workInProgress;
}
function createFiberFromTypeAndProps(
  type,
  key,
  pendingProps,
  owner,
  mode,
  lanes
) {
  var fiberTag = 0;
  owner = type;
  if ("function" === typeof type) shouldConstruct(type) && (fiberTag = 1);
  else if ("string" === typeof type)
    fiberTag = isHostHoistableType(
      type,
      pendingProps,
      contextStackCursor.current
    )
      ? 26
      : "html" === type || "head" === type || "body" === type
        ? 27
        : 5;
  else
    a: switch (type) {
      case REACT_ACTIVITY_TYPE:
        return (
          (type = createFiberImplClass(31, pendingProps, key, mode)),
          (type.elementType = REACT_ACTIVITY_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_FRAGMENT_TYPE:
        return createFiberFromFragment(pendingProps.children, mode, lanes, key);
      case REACT_STRICT_MODE_TYPE:
        fiberTag = 8;
        mode |= 24;
        break;
      case REACT_PROFILER_TYPE:
        return (
          (type = createFiberImplClass(12, pendingProps, key, mode | 2)),
          (type.elementType = REACT_PROFILER_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_SUSPENSE_TYPE:
        return (
          (type = createFiberImplClass(13, pendingProps, key, mode)),
          (type.elementType = REACT_SUSPENSE_TYPE),
          (type.lanes = lanes),
          type
        );
      case REACT_SUSPENSE_LIST_TYPE:
        return (
          (type = createFiberImplClass(19, pendingProps, key, mode)),
          (type.elementType = REACT_SUSPENSE_LIST_TYPE),
          (type.lanes = lanes),
          type
        );
      default:
        if ("object" === typeof type && null !== type)
          switch (type.$$typeof) {
            case REACT_CONTEXT_TYPE:
              fiberTag = 10;
              break a;
            case REACT_CONSUMER_TYPE:
              fiberTag = 9;
              break a;
            case REACT_FORWARD_REF_TYPE:
              fiberTag = 11;
              break a;
            case REACT_MEMO_TYPE:
              fiberTag = 14;
              break a;
            case REACT_LAZY_TYPE:
              fiberTag = 16;
              owner = null;
              break a;
          }
        fiberTag = 29;
        pendingProps = Error(
          formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
        );
        owner = null;
    }
  key = createFiberImplClass(fiberTag, pendingProps, key, mode);
  key.elementType = type;
  key.type = owner;
  key.lanes = lanes;
  return key;
}
function createFiberFromFragment(elements, mode, lanes, key) {
  elements = createFiberImplClass(7, elements, key, mode);
  elements.lanes = lanes;
  return elements;
}
function createFiberFromText(content, mode, lanes) {
  content = createFiberImplClass(6, content, null, mode);
  content.lanes = lanes;
  return content;
}
function createFiberFromDehydratedFragment(dehydratedNode) {
  var fiber = createFiberImplClass(18, null, null, 0);
  fiber.stateNode = dehydratedNode;
  return fiber;
}
function createFiberFromPortal(portal, mode, lanes) {
  mode = createFiberImplClass(
    4,
    null !== portal.children ? portal.children : [],
    portal.key,
    mode
  );
  mode.lanes = lanes;
  mode.stateNode = {
    containerInfo: portal.containerInfo,
    pendingChildren: null,
    implementation: portal.implementation
  };
  return mode;
}
var CapturedStacks = new WeakMap();
function createCapturedValueAtFiber(value, source) {
  if ("object" === typeof value && null !== value) {
    var existing = CapturedStacks.get(value);
    if (void 0 !== existing) return existing;
    source = {
      value: value,
      source: source,
      stack: getStackByFiberInDevAndProd(source)
    };
    CapturedStacks.set(value, source);
    return source;
  }
  return {
    value: value,
    source: source,
    stack: getStackByFiberInDevAndProd(source)
  };
}
var forkStack = [],
  forkStackIndex = 0,
  treeForkProvider = null,
  treeForkCount = 0,
  idStack = [],
  idStackIndex = 0,
  treeContextProvider = null,
  treeContextId = 1,
  treeContextOverflow = "";
function pushTreeFork(workInProgress, totalChildren) {
  forkStack[forkStackIndex++] = treeForkCount;
  forkStack[forkStackIndex++] = treeForkProvider;
  treeForkProvider = workInProgress;
  treeForkCount = totalChildren;
}
function pushTreeId(workInProgress, totalChildren, index) {
  idStack[idStackIndex++] = treeContextId;
  idStack[idStackIndex++] = treeContextOverflow;
  idStack[idStackIndex++] = treeContextProvider;
  treeContextProvider = workInProgress;
  var baseIdWithLeadingBit = treeContextId;
  workInProgress = treeContextOverflow;
  var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
  baseIdWithLeadingBit &= ~(1 << baseLength);
  index += 1;
  var length = 32 - clz32(totalChildren) + baseLength;
  if (30 < length) {
    var numberOfOverflowBits = baseLength - (baseLength % 5);
    length = (
      baseIdWithLeadingBit &
      ((1 << numberOfOverflowBits) - 1)
    ).toString(32);
    baseIdWithLeadingBit >>= numberOfOverflowBits;
    baseLength -= numberOfOverflowBits;
    treeContextId =
      (1 << (32 - clz32(totalChildren) + baseLength)) |
      (index << baseLength) |
      baseIdWithLeadingBit;
    treeContextOverflow = length + workInProgress;
  } else
    (treeContextId =
      (1 << length) | (index << baseLength) | baseIdWithLeadingBit),
      (treeContextOverflow = workInProgress);
}
function pushMaterializedTreeId(workInProgress) {
  null !== workInProgress.return &&
    (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
}
function popTreeContext(workInProgress) {
  for (; workInProgress === treeForkProvider; )
    (treeForkProvider = forkStack[--forkStackIndex]),
      (forkStack[forkStackIndex] = null),
      (treeForkCount = forkStack[--forkStackIndex]),
      (forkStack[forkStackIndex] = null);
  for (; workInProgress === treeContextProvider; )
    (treeContextProvider = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null),
      (treeContextOverflow = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null),
      (treeContextId = idStack[--idStackIndex]),
      (idStack[idStackIndex] = null);
}
function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
  idStack[idStackIndex++] = treeContextId;
  idStack[idStackIndex++] = treeContextOverflow;
  idStack[idStackIndex++] = treeContextProvider;
  treeContextId = suspendedContext.id;
  treeContextOverflow = suspendedContext.overflow;
  treeContextProvider = workInProgress;
}
var hydrationParentFiber = null,
  nextHydratableInstance = null,
  isHydrating = !1,
  hydrationErrors = null,
  rootOrSingletonContext = !1,
  HydrationMismatchException = Error(formatProdErrorMessage(519));
function throwOnHydrationMismatch(fiber) {
  var error = Error(
    formatProdErrorMessage(
      418,
      1 < arguments.length && void 0 !== arguments[1] && arguments[1]
        ? "text"
        : "HTML",
      ""
    )
  );
  queueHydrationError(createCapturedValueAtFiber(error, fiber));
  throw HydrationMismatchException;
}
function prepareToHydrateHostInstance(fiber) {
  var instance = fiber.stateNode,
    type = fiber.type,
    props = fiber.memoizedProps;
  instance[internalInstanceKey] = fiber;
  instance[internalPropsKey] = props;
  switch (type) {
    case "dialog":
      listenToNonDelegatedEvent("cancel", instance);
      listenToNonDelegatedEvent("close", instance);
      break;
    case "iframe":
    case "object":
    case "embed":
      listenToNonDelegatedEvent("load", instance);
      break;
    case "video":
    case "audio":
      for (type = 0; type < mediaEventTypes.length; type++)
        listenToNonDelegatedEvent(mediaEventTypes[type], instance);
      break;
    case "source":
      listenToNonDelegatedEvent("error", instance);
      break;
    case "img":
    case "image":
    case "link":
      listenToNonDelegatedEvent("error", instance);
      listenToNonDelegatedEvent("load", instance);
      break;
    case "details":
      listenToNonDelegatedEvent("toggle", instance);
      break;
    case "input":
      listenToNonDelegatedEvent("invalid", instance);
      initInput(
        instance,
        props.value,
        props.defaultValue,
        props.checked,
        props.defaultChecked,
        props.type,
        props.name,
        !0
      );
      break;
    case "select":
      listenToNonDelegatedEvent("invalid", instance);
      break;
    case "textarea":
      listenToNonDelegatedEvent("invalid", instance),
        initTextarea(instance, props.value, props.defaultValue, props.children);
  }
  type = props.children;
  ("string" !== typeof type &&
    "number" !== typeof type &&
    "bigint" !== typeof type) ||
  instance.textContent === "" + type ||
  !0 === props.suppressHydrationWarning ||
  checkForUnmatchedText(instance.textContent, type)
    ? (null != props.popover &&
        (listenToNonDelegatedEvent("beforetoggle", instance),
        listenToNonDelegatedEvent("toggle", instance)),
      null != props.onScroll && listenToNonDelegatedEvent("scroll", instance),
      null != props.onScrollEnd &&
        listenToNonDelegatedEvent("scrollend", instance),
      null != props.onClick && (instance.onclick = noop$1),
      (instance = !0))
    : (instance = !1);
  instance || throwOnHydrationMismatch(fiber, !0);
}
function popToNextHostParent(fiber) {
  for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
    switch (hydrationParentFiber.tag) {
      case 5:
      case 31:
      case 13:
        rootOrSingletonContext = !1;
        return;
      case 27:
      case 3:
        rootOrSingletonContext = !0;
        return;
      default:
        hydrationParentFiber = hydrationParentFiber.return;
    }
}
function popHydrationState(fiber) {
  if (fiber !== hydrationParentFiber) return !1;
  if (!isHydrating) return popToNextHostParent(fiber), (isHydrating = !0), !1;
  var tag = fiber.tag,
    JSCompiler_temp;
  if ((JSCompiler_temp = 3 !== tag && 27 !== tag)) {
    if ((JSCompiler_temp = 5 === tag))
      (JSCompiler_temp = fiber.type),
        (JSCompiler_temp =
          !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) ||
          shouldSetTextContent(fiber.type, fiber.memoizedProps));
    JSCompiler_temp = !JSCompiler_temp;
  }
  JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
  popToNextHostParent(fiber);
  if (13 === tag) {
    fiber = fiber.memoizedState;
    fiber = null !== fiber ? fiber.dehydrated : null;
    if (!fiber) throw Error(formatProdErrorMessage(317));
    nextHydratableInstance =
      getNextHydratableInstanceAfterHydrationBoundary(fiber);
  } else if (31 === tag) {
    fiber = fiber.memoizedState;
    fiber = null !== fiber ? fiber.dehydrated : null;
    if (!fiber) throw Error(formatProdErrorMessage(317));
    nextHydratableInstance =
      getNextHydratableInstanceAfterHydrationBoundary(fiber);
  } else
    27 === tag
      ? ((tag = nextHydratableInstance),
        isSingletonScope(fiber.type)
          ? ((fiber = previousHydratableOnEnteringScopedSingleton),
            (previousHydratableOnEnteringScopedSingleton = null),
            (nextHydratableInstance = fiber))
          : (nextHydratableInstance = tag))
      : (nextHydratableInstance = hydrationParentFiber
          ? getNextHydratable(fiber.stateNode.nextSibling)
          : null);
  return !0;
}
function resetHydrationState() {
  nextHydratableInstance = hydrationParentFiber = null;
  isHydrating = !1;
}
function upgradeHydrationErrorsToRecoverable() {
  var queuedErrors = hydrationErrors;
  null !== queuedErrors &&
    (null === workInProgressRootRecoverableErrors
      ? (workInProgressRootRecoverableErrors = queuedErrors)
      : workInProgressRootRecoverableErrors.push.apply(
          workInProgressRootRecoverableErrors,
          queuedErrors
        ),
    (hydrationErrors = null));
  return queuedErrors;
}
function queueHydrationError(error) {
  null === hydrationErrors
    ? (hydrationErrors = [error])
    : hydrationErrors.push(error);
}
var valueCursor = createCursor(null),
  currentlyRenderingFiber$1 = null,
  lastContextDependency = null;
function pushProvider(providerFiber, context, nextValue) {
  push(valueCursor, context._currentValue);
  context._currentValue = nextValue;
}
function popProvider(context) {
  context._currentValue = valueCursor.current;
  pop(valueCursor);
}
function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
  for (; null !== parent; ) {
    var alternate = parent.alternate;
    (parent.childLanes & renderLanes) !== renderLanes
      ? ((parent.childLanes |= renderLanes),
        null !== alternate && (alternate.childLanes |= renderLanes))
      : null !== alternate &&
        (alternate.childLanes & renderLanes) !== renderLanes &&
        (alternate.childLanes |= renderLanes);
    if (parent === propagationRoot) break;
    parent = parent.return;
  }
}
function propagateContextChanges(
  workInProgress,
  contexts,
  renderLanes,
  forcePropagateEntireTree
) {
  var fiber = workInProgress.child;
  null !== fiber && (fiber.return = workInProgress);
  for (; null !== fiber; ) {
    var list = fiber.dependencies;
    if (null !== list) {
      var nextFiber = fiber.child;
      list = list.firstContext;
      a: for (; null !== list; ) {
        var dependency = list;
        list = fiber;
        for (var i = 0; i < contexts.length; i++)
          if (dependency.context === contexts[i]) {
            list.lanes |= renderLanes;
            dependency = list.alternate;
            null !== dependency && (dependency.lanes |= renderLanes);
            scheduleContextWorkOnParentPath(
              list.return,
              renderLanes,
              workInProgress
            );
            forcePropagateEntireTree || (nextFiber = null);
            break a;
          }
        list = dependency.next;
      }
    } else if (18 === fiber.tag) {
      nextFiber = fiber.return;
      if (null === nextFiber) throw Error(formatProdErrorMessage(341));
      nextFiber.lanes |= renderLanes;
      list = nextFiber.alternate;
      null !== list && (list.lanes |= renderLanes);
      scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
      nextFiber = null;
    } else nextFiber = fiber.child;
    if (null !== nextFiber) nextFiber.return = fiber;
    else
      for (nextFiber = fiber; null !== nextFiber; ) {
        if (nextFiber === workInProgress) {
          nextFiber = null;
          break;
        }
        fiber = nextFiber.sibling;
        if (null !== fiber) {
          fiber.return = nextFiber.return;
          nextFiber = fiber;
          break;
        }
        nextFiber = nextFiber.return;
      }
    fiber = nextFiber;
  }
}
function propagateParentContextChanges(
  current,
  workInProgress,
  renderLanes,
  forcePropagateEntireTree
) {
  current = null;
  for (
    var parent = workInProgress, isInsidePropagationBailout = !1;
    null !== parent;

  ) {
    if (!isInsidePropagationBailout)
      if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
      else if (0 !== (parent.flags & 262144)) break;
    if (10 === parent.tag) {
      var currentParent = parent.alternate;
      if (null === currentParent) throw Error(formatProdErrorMessage(387));
      currentParent = currentParent.memoizedProps;
      if (null !== currentParent) {
        var context = parent.type;
        objectIs(parent.pendingProps.value, currentParent.value) ||
          (null !== current ? current.push(context) : (current = [context]));
      }
    } else if (parent === hostTransitionProviderCursor.current) {
      currentParent = parent.alternate;
      if (null === currentParent) throw Error(formatProdErrorMessage(387));
      currentParent.memoizedState.memoizedState !==
        parent.memoizedState.memoizedState &&
        (null !== current
          ? current.push(HostTransitionContext)
          : (current = [HostTransitionContext]));
    }
    parent = parent.return;
  }
  null !== current &&
    propagateContextChanges(
      workInProgress,
      current,
      renderLanes,
      forcePropagateEntireTree
    );
  workInProgress.flags |= 262144;
}
function checkIfContextChanged(currentDependencies) {
  for (
    currentDependencies = currentDependencies.firstContext;
    null !== currentDependencies;

  ) {
    if (
      !objectIs(
        currentDependencies.context._currentValue,
        currentDependencies.memoizedValue
      )
    )
      return !0;
    currentDependencies = currentDependencies.next;
  }
  return !1;
}
function prepareToReadContext(workInProgress) {
  currentlyRenderingFiber$1 = workInProgress;
  lastContextDependency = null;
  workInProgress = workInProgress.dependencies;
  null !== workInProgress && (workInProgress.firstContext = null);
}
function readContext(context) {
  return readContextForConsumer(currentlyRenderingFiber$1, context);
}
function readContextDuringReconciliation(consumer, context) {
  null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
  return readContextForConsumer(consumer, context);
}
function readContextForConsumer(consumer, context) {
  var value = context._currentValue;
  context = { context: context, memoizedValue: value, next: null };
  if (null === lastContextDependency) {
    if (null === consumer) throw Error(formatProdErrorMessage(308));
    lastContextDependency = context;
    consumer.dependencies = { lanes: 0, firstContext: context };
    consumer.flags |= 524288;
  } else lastContextDependency = lastContextDependency.next = context;
  return value;
}
var AbortControllerLocal =
    "undefined" !== typeof AbortController
      ? AbortController
      : function () {
          var listeners = [],
            signal = (this.signal = {
              aborted: !1,
              addEventListener: function (type, listener) {
                listeners.push(listener);
              }
            });
          this.abort = function () {
            signal.aborted = !0;
            listeners.forEach(function (listener) {
              return listener();
            });
          };
        },
  scheduleCallback$2 = Scheduler.unstable_scheduleCallback,
  NormalPriority = Scheduler.unstable_NormalPriority,
  CacheContext = {
    $$typeof: REACT_CONTEXT_TYPE,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
function createCache() {
  return {
    controller: new AbortControllerLocal(),
    data: new Map(),
    refCount: 0
  };
}
function releaseCache(cache) {
  cache.refCount--;
  0 === cache.refCount &&
    scheduleCallback$2(NormalPriority, function () {
      cache.controller.abort();
    });
}
var currentEntangledListeners = null,
  currentEntangledPendingCount = 0,
  currentEntangledLane = 0,
  currentEntangledActionThenable = null;
function entangleAsyncAction(transition, thenable) {
  if (null === currentEntangledListeners) {
    var entangledListeners = (currentEntangledListeners = []);
    currentEntangledPendingCount = 0;
    currentEntangledLane = requestTransitionLane();
    currentEntangledActionThenable = {
      status: "pending",
      value: void 0,
      then: function (resolve) {
        entangledListeners.push(resolve);
      }
    };
  }
  currentEntangledPendingCount++;
  thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
  return thenable;
}
function pingEngtangledActionScope() {
  if (
    0 === --currentEntangledPendingCount &&
    null !== currentEntangledListeners
  ) {
    null !== currentEntangledActionThenable &&
      (currentEntangledActionThenable.status = "fulfilled");
    var listeners = currentEntangledListeners;
    currentEntangledListeners = null;
    currentEntangledLane = 0;
    currentEntangledActionThenable = null;
    for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
  }
}
function chainThenableValue(thenable, result) {
  var listeners = [],
    thenableWithOverride = {
      status: "pending",
      value: null,
      reason: null,
      then: function (resolve) {
        listeners.push(resolve);
      }
    };
  thenable.then(
    function () {
      thenableWithOverride.status = "fulfilled";
      thenableWithOverride.value = result;
      for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
    },
    function (error) {
      thenableWithOverride.status = "rejected";
      thenableWithOverride.reason = error;
      for (error = 0; error < listeners.length; error++)
        (0, listeners[error])(void 0);
    }
  );
  return thenableWithOverride;
}
var prevOnStartTransitionFinish = ReactSharedInternals.S;
ReactSharedInternals.S = function (transition, returnValue) {
  globalMostRecentTransitionTime = now();
  "object" === typeof returnValue &&
    null !== returnValue &&
    "function" === typeof returnValue.then &&
    entangleAsyncAction(transition, returnValue);
  null !== prevOnStartTransitionFinish &&
    prevOnStartTransitionFinish(transition, returnValue);
};
var resumedCache = createCursor(null);
function peekCacheFromPool() {
  var cacheResumedFromPreviousRender = resumedCache.current;
  return null !== cacheResumedFromPreviousRender
    ? cacheResumedFromPreviousRender
    : workInProgressRoot.pooledCache;
}
function pushTransition(offscreenWorkInProgress, prevCachePool) {
  null === prevCachePool
    ? push(resumedCache, resumedCache.current)
    : push(resumedCache, prevCachePool.pool);
}
function getSuspendedCache() {
  var cacheFromPool = peekCacheFromPool();
  return null === cacheFromPool
    ? null
    : { parent: CacheContext._currentValue, pool: cacheFromPool };
}
var SuspenseException = Error(formatProdErrorMessage(460)),
  SuspenseyCommitException = Error(formatProdErrorMessage(474)),
  SuspenseActionException = Error(formatProdErrorMessage(542)),
  noopSuspenseyCommitThenable = { then: function () {} };
function isThenableResolved(thenable) {
  thenable = thenable.status;
  return "fulfilled" === thenable || "rejected" === thenable;
}
function trackUsedThenable(thenableState, thenable, index) {
  index = thenableState[index];
  void 0 === index
    ? thenableState.push(thenable)
    : index !== thenable && (thenable.then(noop$1, noop$1), (thenable = index));
  switch (thenable.status) {
    case "fulfilled":
      return thenable.value;
    case "rejected":
      throw (
        ((thenableState = thenable.reason),
        checkIfUseWrappedInAsyncCatch(thenableState),
        thenableState)
      );
    default:
      if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
      else {
        thenableState = workInProgressRoot;
        if (null !== thenableState && 100 < thenableState.shellSuspendCounter)
          throw Error(formatProdErrorMessage(482));
        thenableState = thenable;
        thenableState.status = "pending";
        thenableState.then(
          function (fulfilledValue) {
            if ("pending" === thenable.status) {
              var fulfilledThenable = thenable;
              fulfilledThenable.status = "fulfilled";
              fulfilledThenable.value = fulfilledValue;
            }
          },
          function (error) {
            if ("pending" === thenable.status) {
              var rejectedThenable = thenable;
              rejectedThenable.status = "rejected";
              rejectedThenable.reason = error;
            }
          }
        );
      }
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw (
            ((thenableState = thenable.reason),
            checkIfUseWrappedInAsyncCatch(thenableState),
            thenableState)
          );
      }
      suspendedThenable = thenable;
      throw SuspenseException;
  }
}
function resolveLazy(lazyType) {
  try {
    var init = lazyType._init;
    return init(lazyType._payload);
  } catch (x) {
    if (null !== x && "object" === typeof x && "function" === typeof x.then)
      throw ((suspendedThenable = x), SuspenseException);
    throw x;
  }
}
var suspendedThenable = null;
function getSuspendedThenable() {
  if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
  var thenable = suspendedThenable;
  suspendedThenable = null;
  return thenable;
}
function checkIfUseWrappedInAsyncCatch(rejectedReason) {
  if (
    rejectedReason === SuspenseException ||
    rejectedReason === SuspenseActionException
  )
    throw Error(formatProdErrorMessage(483));
}
var thenableState$1 = null,
  thenableIndexCounter$1 = 0;
function unwrapThenable(thenable) {
  var index = thenableIndexCounter$1;
  thenableIndexCounter$1 += 1;
  null === thenableState$1 && (thenableState$1 = []);
  return trackUsedThenable(thenableState$1, thenable, index);
}
function coerceRef(workInProgress, element) {
  element = element.props.ref;
  workInProgress.ref = void 0 !== element ? element : null;
}
function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
  if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
    throw Error(formatProdErrorMessage(525));
  returnFiber = Object.prototype.toString.call(newChild);
  throw Error(
    formatProdErrorMessage(
      31,
      "[object Object]" === returnFiber
        ? "object with keys {" + Object.keys(newChild).join(", ") + "}"
        : returnFiber
    )
  );
}
function createChildReconciler(shouldTrackSideEffects) {
  function deleteChild(returnFiber, childToDelete) {
    if (shouldTrackSideEffects) {
      var deletions = returnFiber.deletions;
      null === deletions
        ? ((returnFiber.deletions = [childToDelete]), (returnFiber.flags |= 16))
        : deletions.push(childToDelete);
    }
  }
  function deleteRemainingChildren(returnFiber, currentFirstChild) {
    if (!shouldTrackSideEffects) return null;
    for (; null !== currentFirstChild; )
      deleteChild(returnFiber, currentFirstChild),
        (currentFirstChild = currentFirstChild.sibling);
    return null;
  }
  function mapRemainingChildren(currentFirstChild) {
    for (var existingChildren = new Map(); null !== currentFirstChild; )
      null !== currentFirstChild.key
        ? existingChildren.set(currentFirstChild.key, currentFirstChild)
        : existingChildren.set(currentFirstChild.index, currentFirstChild),
        (currentFirstChild = currentFirstChild.sibling);
    return existingChildren;
  }
  function useFiber(fiber, pendingProps) {
    fiber = createWorkInProgress(fiber, pendingProps);
    fiber.index = 0;
    fiber.sibling = null;
    return fiber;
  }
  function placeChild(newFiber, lastPlacedIndex, newIndex) {
    newFiber.index = newIndex;
    if (!shouldTrackSideEffects)
      return (newFiber.flags |= 1048576), lastPlacedIndex;
    newIndex = newFiber.alternate;
    if (null !== newIndex)
      return (
        (newIndex = newIndex.index),
        newIndex < lastPlacedIndex
          ? ((newFiber.flags |= 67108866), lastPlacedIndex)
          : newIndex
      );
    newFiber.flags |= 67108866;
    return lastPlacedIndex;
  }
  function placeSingleChild(newFiber) {
    shouldTrackSideEffects &&
      null === newFiber.alternate &&
      (newFiber.flags |= 67108866);
    return newFiber;
  }
  function updateTextNode(returnFiber, current, textContent, lanes) {
    if (null === current || 6 !== current.tag)
      return (
        (current = createFiberFromText(textContent, returnFiber.mode, lanes)),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, textContent);
    current.return = returnFiber;
    return current;
  }
  function updateElement(returnFiber, current, element, lanes) {
    var elementType = element.type;
    if (elementType === REACT_FRAGMENT_TYPE)
      return updateFragment(
        returnFiber,
        current,
        element.props.children,
        lanes,
        element.key
      );
    if (
      null !== current &&
      (current.elementType === elementType ||
        ("object" === typeof elementType &&
          null !== elementType &&
          elementType.$$typeof === REACT_LAZY_TYPE &&
          resolveLazy(elementType) === current.type))
    )
      return (
        (current = useFiber(current, element.props)),
        coerceRef(current, element),
        (current.return = returnFiber),
        current
      );
    current = createFiberFromTypeAndProps(
      element.type,
      element.key,
      element.props,
      null,
      returnFiber.mode,
      lanes
    );
    coerceRef(current, element);
    current.return = returnFiber;
    return current;
  }
  function updatePortal(returnFiber, current, portal, lanes) {
    if (
      null === current ||
      4 !== current.tag ||
      current.stateNode.containerInfo !== portal.containerInfo ||
      current.stateNode.implementation !== portal.implementation
    )
      return (
        (current = createFiberFromPortal(portal, returnFiber.mode, lanes)),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, portal.children || []);
    current.return = returnFiber;
    return current;
  }
  function updateFragment(returnFiber, current, fragment, lanes, key) {
    if (null === current || 7 !== current.tag)
      return (
        (current = createFiberFromFragment(
          fragment,
          returnFiber.mode,
          lanes,
          key
        )),
        (current.return = returnFiber),
        current
      );
    current = useFiber(current, fragment);
    current.return = returnFiber;
    return current;
  }
  function createChild(returnFiber, newChild, lanes) {
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return (
        (newChild = createFiberFromText(
          "" + newChild,
          returnFiber.mode,
          lanes
        )),
        (newChild.return = returnFiber),
        newChild
      );
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return (
            (lanes = createFiberFromTypeAndProps(
              newChild.type,
              newChild.key,
              newChild.props,
              null,
              returnFiber.mode,
              lanes
            )),
            coerceRef(lanes, newChild),
            (lanes.return = returnFiber),
            lanes
          );
        case REACT_PORTAL_TYPE:
          return (
            (newChild = createFiberFromPortal(
              newChild,
              returnFiber.mode,
              lanes
            )),
            (newChild.return = returnFiber),
            newChild
          );
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            createChild(returnFiber, newChild, lanes)
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return (
          (newChild = createFiberFromFragment(
            newChild,
            returnFiber.mode,
            lanes,
            null
          )),
          (newChild.return = returnFiber),
          newChild
        );
      if ("function" === typeof newChild.then)
        return createChild(returnFiber, unwrapThenable(newChild), lanes);
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return createChild(
          returnFiber,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function updateSlot(returnFiber, oldFiber, newChild, lanes) {
    var key = null !== oldFiber ? oldFiber.key : null;
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return null !== key
        ? null
        : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return newChild.key === key
            ? updateElement(returnFiber, oldFiber, newChild, lanes)
            : null;
        case REACT_PORTAL_TYPE:
          return newChild.key === key
            ? updatePortal(returnFiber, oldFiber, newChild, lanes)
            : null;
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            updateSlot(returnFiber, oldFiber, newChild, lanes)
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return null !== key
          ? null
          : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
      if ("function" === typeof newChild.then)
        return updateSlot(
          returnFiber,
          oldFiber,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return updateSlot(
          returnFiber,
          oldFiber,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function updateFromMap(
    existingChildren,
    returnFiber,
    newIdx,
    newChild,
    lanes
  ) {
    if (
      ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
    )
      return (
        (existingChildren = existingChildren.get(newIdx) || null),
        updateTextNode(returnFiber, existingChildren, "" + newChild, lanes)
      );
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          return (
            (existingChildren =
              existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null),
            updateElement(returnFiber, existingChildren, newChild, lanes)
          );
        case REACT_PORTAL_TYPE:
          return (
            (existingChildren =
              existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null),
            updatePortal(returnFiber, existingChildren, newChild, lanes)
          );
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              newChild,
              lanes
            )
          );
      }
      if (isArrayImpl(newChild) || getIteratorFn(newChild))
        return (
          (existingChildren = existingChildren.get(newIdx) || null),
          updateFragment(returnFiber, existingChildren, newChild, lanes, null)
        );
      if ("function" === typeof newChild.then)
        return updateFromMap(
          existingChildren,
          returnFiber,
          newIdx,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return updateFromMap(
          existingChildren,
          returnFiber,
          newIdx,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return null;
  }
  function reconcileChildrenArray(
    returnFiber,
    currentFirstChild,
    newChildren,
    lanes
  ) {
    for (
      var resultingFirstChild = null,
        previousNewFiber = null,
        oldFiber = currentFirstChild,
        newIdx = (currentFirstChild = 0),
        nextOldFiber = null;
      null !== oldFiber && newIdx < newChildren.length;
      newIdx++
    ) {
      oldFiber.index > newIdx
        ? ((nextOldFiber = oldFiber), (oldFiber = null))
        : (nextOldFiber = oldFiber.sibling);
      var newFiber = updateSlot(
        returnFiber,
        oldFiber,
        newChildren[newIdx],
        lanes
      );
      if (null === newFiber) {
        null === oldFiber && (oldFiber = nextOldFiber);
        break;
      }
      shouldTrackSideEffects &&
        oldFiber &&
        null === newFiber.alternate &&
        deleteChild(returnFiber, oldFiber);
      currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
      null === previousNewFiber
        ? (resultingFirstChild = newFiber)
        : (previousNewFiber.sibling = newFiber);
      previousNewFiber = newFiber;
      oldFiber = nextOldFiber;
    }
    if (newIdx === newChildren.length)
      return (
        deleteRemainingChildren(returnFiber, oldFiber),
        isHydrating && pushTreeFork(returnFiber, newIdx),
        resultingFirstChild
      );
    if (null === oldFiber) {
      for (; newIdx < newChildren.length; newIdx++)
        (oldFiber = createChild(returnFiber, newChildren[newIdx], lanes)),
          null !== oldFiber &&
            ((currentFirstChild = placeChild(
              oldFiber,
              currentFirstChild,
              newIdx
            )),
            null === previousNewFiber
              ? (resultingFirstChild = oldFiber)
              : (previousNewFiber.sibling = oldFiber),
            (previousNewFiber = oldFiber));
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    for (
      oldFiber = mapRemainingChildren(oldFiber);
      newIdx < newChildren.length;
      newIdx++
    )
      (nextOldFiber = updateFromMap(
        oldFiber,
        returnFiber,
        newIdx,
        newChildren[newIdx],
        lanes
      )),
        null !== nextOldFiber &&
          (shouldTrackSideEffects &&
            null !== nextOldFiber.alternate &&
            oldFiber.delete(
              null === nextOldFiber.key ? newIdx : nextOldFiber.key
            ),
          (currentFirstChild = placeChild(
            nextOldFiber,
            currentFirstChild,
            newIdx
          )),
          null === previousNewFiber
            ? (resultingFirstChild = nextOldFiber)
            : (previousNewFiber.sibling = nextOldFiber),
          (previousNewFiber = nextOldFiber));
    shouldTrackSideEffects &&
      oldFiber.forEach(function (child) {
        return deleteChild(returnFiber, child);
      });
    isHydrating && pushTreeFork(returnFiber, newIdx);
    return resultingFirstChild;
  }
  function reconcileChildrenIterator(
    returnFiber,
    currentFirstChild,
    newChildren,
    lanes
  ) {
    if (null == newChildren) throw Error(formatProdErrorMessage(151));
    for (
      var resultingFirstChild = null,
        previousNewFiber = null,
        oldFiber = currentFirstChild,
        newIdx = (currentFirstChild = 0),
        nextOldFiber = null,
        step = newChildren.next();
      null !== oldFiber && !step.done;
      newIdx++, step = newChildren.next()
    ) {
      oldFiber.index > newIdx
        ? ((nextOldFiber = oldFiber), (oldFiber = null))
        : (nextOldFiber = oldFiber.sibling);
      var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
      if (null === newFiber) {
        null === oldFiber && (oldFiber = nextOldFiber);
        break;
      }
      shouldTrackSideEffects &&
        oldFiber &&
        null === newFiber.alternate &&
        deleteChild(returnFiber, oldFiber);
      currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
      null === previousNewFiber
        ? (resultingFirstChild = newFiber)
        : (previousNewFiber.sibling = newFiber);
      previousNewFiber = newFiber;
      oldFiber = nextOldFiber;
    }
    if (step.done)
      return (
        deleteRemainingChildren(returnFiber, oldFiber),
        isHydrating && pushTreeFork(returnFiber, newIdx),
        resultingFirstChild
      );
    if (null === oldFiber) {
      for (; !step.done; newIdx++, step = newChildren.next())
        (step = createChild(returnFiber, step.value, lanes)),
          null !== step &&
            ((currentFirstChild = placeChild(step, currentFirstChild, newIdx)),
            null === previousNewFiber
              ? (resultingFirstChild = step)
              : (previousNewFiber.sibling = step),
            (previousNewFiber = step));
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    for (
      oldFiber = mapRemainingChildren(oldFiber);
      !step.done;
      newIdx++, step = newChildren.next()
    )
      (step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes)),
        null !== step &&
          (shouldTrackSideEffects &&
            null !== step.alternate &&
            oldFiber.delete(null === step.key ? newIdx : step.key),
          (currentFirstChild = placeChild(step, currentFirstChild, newIdx)),
          null === previousNewFiber
            ? (resultingFirstChild = step)
            : (previousNewFiber.sibling = step),
          (previousNewFiber = step));
    shouldTrackSideEffects &&
      oldFiber.forEach(function (child) {
        return deleteChild(returnFiber, child);
      });
    isHydrating && pushTreeFork(returnFiber, newIdx);
    return resultingFirstChild;
  }
  function reconcileChildFibersImpl(
    returnFiber,
    currentFirstChild,
    newChild,
    lanes
  ) {
    "object" === typeof newChild &&
      null !== newChild &&
      newChild.type === REACT_FRAGMENT_TYPE &&
      null === newChild.key &&
      (newChild = newChild.props.children);
    if ("object" === typeof newChild && null !== newChild) {
      switch (newChild.$$typeof) {
        case REACT_ELEMENT_TYPE:
          a: {
            for (var key = newChild.key; null !== currentFirstChild; ) {
              if (currentFirstChild.key === key) {
                key = newChild.type;
                if (key === REACT_FRAGMENT_TYPE) {
                  if (7 === currentFirstChild.tag) {
                    deleteRemainingChildren(
                      returnFiber,
                      currentFirstChild.sibling
                    );
                    lanes = useFiber(
                      currentFirstChild,
                      newChild.props.children
                    );
                    lanes.return = returnFiber;
                    returnFiber = lanes;
                    break a;
                  }
                } else if (
                  currentFirstChild.elementType === key ||
                  ("object" === typeof key &&
                    null !== key &&
                    key.$$typeof === REACT_LAZY_TYPE &&
                    resolveLazy(key) === currentFirstChild.type)
                ) {
                  deleteRemainingChildren(
                    returnFiber,
                    currentFirstChild.sibling
                  );
                  lanes = useFiber(currentFirstChild, newChild.props);
                  coerceRef(lanes, newChild);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                  break a;
                }
                deleteRemainingChildren(returnFiber, currentFirstChild);
                break;
              } else deleteChild(returnFiber, currentFirstChild);
              currentFirstChild = currentFirstChild.sibling;
            }
            newChild.type === REACT_FRAGMENT_TYPE
              ? ((lanes = createFiberFromFragment(
                  newChild.props.children,
                  returnFiber.mode,
                  lanes,
                  newChild.key
                )),
                (lanes.return = returnFiber),
                (returnFiber = lanes))
              : ((lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                )),
                coerceRef(lanes, newChild),
                (lanes.return = returnFiber),
                (returnFiber = lanes));
          }
          return placeSingleChild(returnFiber);
        case REACT_PORTAL_TYPE:
          a: {
            for (key = newChild.key; null !== currentFirstChild; ) {
              if (currentFirstChild.key === key)
                if (
                  4 === currentFirstChild.tag &&
                  currentFirstChild.stateNode.containerInfo ===
                    newChild.containerInfo &&
                  currentFirstChild.stateNode.implementation ===
                    newChild.implementation
                ) {
                  deleteRemainingChildren(
                    returnFiber,
                    currentFirstChild.sibling
                  );
                  lanes = useFiber(currentFirstChild, newChild.children || []);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                  break a;
                } else {
                  deleteRemainingChildren(returnFiber, currentFirstChild);
                  break;
                }
              else deleteChild(returnFiber, currentFirstChild);
              currentFirstChild = currentFirstChild.sibling;
            }
            lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
            lanes.return = returnFiber;
            returnFiber = lanes;
          }
          return placeSingleChild(returnFiber);
        case REACT_LAZY_TYPE:
          return (
            (newChild = resolveLazy(newChild)),
            reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            )
          );
      }
      if (isArrayImpl(newChild))
        return reconcileChildrenArray(
          returnFiber,
          currentFirstChild,
          newChild,
          lanes
        );
      if (getIteratorFn(newChild)) {
        key = getIteratorFn(newChild);
        if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
        newChild = key.call(newChild);
        return reconcileChildrenIterator(
          returnFiber,
          currentFirstChild,
          newChild,
          lanes
        );
      }
      if ("function" === typeof newChild.then)
        return reconcileChildFibersImpl(
          returnFiber,
          currentFirstChild,
          unwrapThenable(newChild),
          lanes
        );
      if (newChild.$$typeof === REACT_CONTEXT_TYPE)
        return reconcileChildFibersImpl(
          returnFiber,
          currentFirstChild,
          readContextDuringReconciliation(returnFiber, newChild),
          lanes
        );
      throwOnInvalidObjectTypeImpl(returnFiber, newChild);
    }
    return ("string" === typeof newChild && "" !== newChild) ||
      "number" === typeof newChild ||
      "bigint" === typeof newChild
      ? ((newChild = "" + newChild),
        null !== currentFirstChild && 6 === currentFirstChild.tag
          ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling),
            (lanes = useFiber(currentFirstChild, newChild)),
            (lanes.return = returnFiber),
            (returnFiber = lanes))
          : (deleteRemainingChildren(returnFiber, currentFirstChild),
            (lanes = createFiberFromText(newChild, returnFiber.mode, lanes)),
            (lanes.return = returnFiber),
            (returnFiber = lanes)),
        placeSingleChild(returnFiber))
      : deleteRemainingChildren(returnFiber, currentFirstChild);
  }
  return function (returnFiber, currentFirstChild, newChild, lanes) {
    try {
      thenableIndexCounter$1 = 0;
      var firstChildFiber = reconcileChildFibersImpl(
        returnFiber,
        currentFirstChild,
        newChild,
        lanes
      );
      thenableState$1 = null;
      return firstChildFiber;
    } catch (x) {
      if (x === SuspenseException || x === SuspenseActionException) throw x;
      var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
      fiber.lanes = lanes;
      fiber.return = returnFiber;
      return fiber;
    } finally {
    }
  };
}
var reconcileChildFibers = createChildReconciler(!0),
  mountChildFibers = createChildReconciler(!1),
  hasForceUpdate = !1;
function initializeUpdateQueue(fiber) {
  fiber.updateQueue = {
    baseState: fiber.memoizedState,
    firstBaseUpdate: null,
    lastBaseUpdate: null,
    shared: { pending: null, lanes: 0, hiddenCallbacks: null },
    callbacks: null
  };
}
function cloneUpdateQueue(current, workInProgress) {
  current = current.updateQueue;
  workInProgress.updateQueue === current &&
    (workInProgress.updateQueue = {
      baseState: current.baseState,
      firstBaseUpdate: current.firstBaseUpdate,
      lastBaseUpdate: current.lastBaseUpdate,
      shared: current.shared,
      callbacks: null
    });
}
function createUpdate(lane) {
  return { lane: lane, tag: 0, payload: null, callback: null, next: null };
}
function enqueueUpdate(fiber, update, lane) {
  var updateQueue = fiber.updateQueue;
  if (null === updateQueue) return null;
  updateQueue = updateQueue.shared;
  if (0 !== (executionContext & 2)) {
    var pending = updateQueue.pending;
    null === pending
      ? (update.next = update)
      : ((update.next = pending.next), (pending.next = update));
    updateQueue.pending = update;
    update = getRootForUpdatedFiber(fiber);
    markUpdateLaneFromFiberToRoot(fiber, null, lane);
    return update;
  }
  enqueueUpdate$1(fiber, updateQueue, update, lane);
  return getRootForUpdatedFiber(fiber);
}
function entangleTransitions(root, fiber, lane) {
  fiber = fiber.updateQueue;
  if (null !== fiber && ((fiber = fiber.shared), 0 !== (lane & 4194048))) {
    var queueLanes = fiber.lanes;
    queueLanes &= root.pendingLanes;
    lane |= queueLanes;
    fiber.lanes = lane;
    markRootEntangled(root, lane);
  }
}
function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
  var queue = workInProgress.updateQueue,
    current = workInProgress.alternate;
  if (
    null !== current &&
    ((current = current.updateQueue), queue === current)
  ) {
    var newFirst = null,
      newLast = null;
    queue = queue.firstBaseUpdate;
    if (null !== queue) {
      do {
        var clone = {
          lane: queue.lane,
          tag: queue.tag,
          payload: queue.payload,
          callback: null,
          next: null
        };
        null === newLast
          ? (newFirst = newLast = clone)
          : (newLast = newLast.next = clone);
        queue = queue.next;
      } while (null !== queue);
      null === newLast
        ? (newFirst = newLast = capturedUpdate)
        : (newLast = newLast.next = capturedUpdate);
    } else newFirst = newLast = capturedUpdate;
    queue = {
      baseState: current.baseState,
      firstBaseUpdate: newFirst,
      lastBaseUpdate: newLast,
      shared: current.shared,
      callbacks: current.callbacks
    };
    workInProgress.updateQueue = queue;
    return;
  }
  workInProgress = queue.lastBaseUpdate;
  null === workInProgress
    ? (queue.firstBaseUpdate = capturedUpdate)
    : (workInProgress.next = capturedUpdate);
  queue.lastBaseUpdate = capturedUpdate;
}
var didReadFromEntangledAsyncAction = !1;
function suspendIfUpdateReadFromEntangledAsyncAction() {
  if (didReadFromEntangledAsyncAction) {
    var entangledActionThenable = currentEntangledActionThenable;
    if (null !== entangledActionThenable) throw entangledActionThenable;
  }
}
function processUpdateQueue(
  workInProgress$jscomp$0,
  props,
  instance$jscomp$0,
  renderLanes
) {
  didReadFromEntangledAsyncAction = !1;
  var queue = workInProgress$jscomp$0.updateQueue;
  hasForceUpdate = !1;
  var firstBaseUpdate = queue.firstBaseUpdate,
    lastBaseUpdate = queue.lastBaseUpdate,
    pendingQueue = queue.shared.pending;
  if (null !== pendingQueue) {
    queue.shared.pending = null;
    var lastPendingUpdate = pendingQueue,
      firstPendingUpdate = lastPendingUpdate.next;
    lastPendingUpdate.next = null;
    null === lastBaseUpdate
      ? (firstBaseUpdate = firstPendingUpdate)
      : (lastBaseUpdate.next = firstPendingUpdate);
    lastBaseUpdate = lastPendingUpdate;
    var current = workInProgress$jscomp$0.alternate;
    null !== current &&
      ((current = current.updateQueue),
      (pendingQueue = current.lastBaseUpdate),
      pendingQueue !== lastBaseUpdate &&
        (null === pendingQueue
          ? (current.firstBaseUpdate = firstPendingUpdate)
          : (pendingQueue.next = firstPendingUpdate),
        (current.lastBaseUpdate = lastPendingUpdate)));
  }
  if (null !== firstBaseUpdate) {
    var newState = queue.baseState;
    lastBaseUpdate = 0;
    current = firstPendingUpdate = lastPendingUpdate = null;
    pendingQueue = firstBaseUpdate;
    do {
      var updateLane = pendingQueue.lane & -536870913,
        isHiddenUpdate = updateLane !== pendingQueue.lane;
      if (
        isHiddenUpdate
          ? (workInProgressRootRenderLanes & updateLane) === updateLane
          : (renderLanes & updateLane) === updateLane
      ) {
        0 !== updateLane &&
          updateLane === currentEntangledLane &&
          (didReadFromEntangledAsyncAction = !0);
        null !== current &&
          (current = current.next =
            {
              lane: 0,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: null,
              next: null
            });
        a: {
          var workInProgress = workInProgress$jscomp$0,
            update = pendingQueue;
          updateLane = props;
          var instance = instance$jscomp$0;
          switch (update.tag) {
            case 1:
              workInProgress = update.payload;
              if ("function" === typeof workInProgress) {
                newState = workInProgress.call(instance, newState, updateLane);
                break a;
              }
              newState = workInProgress;
              break a;
            case 3:
              workInProgress.flags = (workInProgress.flags & -65537) | 128;
            case 0:
              workInProgress = update.payload;
              updateLane =
                "function" === typeof workInProgress
                  ? workInProgress.call(instance, newState, updateLane)
                  : workInProgress;
              if (null === updateLane || void 0 === updateLane) break a;
              newState = assign({}, newState, updateLane);
              break a;
            case 2:
              hasForceUpdate = !0;
          }
        }
        updateLane = pendingQueue.callback;
        null !== updateLane &&
          ((workInProgress$jscomp$0.flags |= 64),
          isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192),
          (isHiddenUpdate = queue.callbacks),
          null === isHiddenUpdate
            ? (queue.callbacks = [updateLane])
            : isHiddenUpdate.push(updateLane));
      } else
        (isHiddenUpdate = {
          lane: updateLane,
          tag: pendingQueue.tag,
          payload: pendingQueue.payload,
          callback: pendingQueue.callback,
          next: null
        }),
          null === current
            ? ((firstPendingUpdate = current = isHiddenUpdate),
              (lastPendingUpdate = newState))
            : (current = current.next = isHiddenUpdate),
          (lastBaseUpdate |= updateLane);
      pendingQueue = pendingQueue.next;
      if (null === pendingQueue)
        if (((pendingQueue = queue.shared.pending), null === pendingQueue))
          break;
        else
          (isHiddenUpdate = pendingQueue),
            (pendingQueue = isHiddenUpdate.next),
            (isHiddenUpdate.next = null),
            (queue.lastBaseUpdate = isHiddenUpdate),
            (queue.shared.pending = null);
    } while (1);
    null === current && (lastPendingUpdate = newState);
    queue.baseState = lastPendingUpdate;
    queue.firstBaseUpdate = firstPendingUpdate;
    queue.lastBaseUpdate = current;
    null === firstBaseUpdate && (queue.shared.lanes = 0);
    workInProgressRootSkippedLanes |= lastBaseUpdate;
    workInProgress$jscomp$0.lanes = lastBaseUpdate;
    workInProgress$jscomp$0.memoizedState = newState;
  }
}
function callCallback(callback, context) {
  if ("function" !== typeof callback)
    throw Error(formatProdErrorMessage(191, callback));
  callback.call(context);
}
function commitCallbacks(updateQueue, context) {
  var callbacks = updateQueue.callbacks;
  if (null !== callbacks)
    for (
      updateQueue.callbacks = null, updateQueue = 0;
      updateQueue < callbacks.length;
      updateQueue++
    )
      callCallback(callbacks[updateQueue], context);
}
var currentTreeHiddenStackCursor = createCursor(null),
  prevEntangledRenderLanesCursor = createCursor(0);
function pushHiddenContext(fiber, context) {
  fiber = entangledRenderLanes;
  push(prevEntangledRenderLanesCursor, fiber);
  push(currentTreeHiddenStackCursor, context);
  entangledRenderLanes = fiber | context.baseLanes;
}
function reuseHiddenContextOnStack() {
  push(prevEntangledRenderLanesCursor, entangledRenderLanes);
  push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
}
function popHiddenContext() {
  entangledRenderLanes = prevEntangledRenderLanesCursor.current;
  pop(currentTreeHiddenStackCursor);
  pop(prevEntangledRenderLanesCursor);
}
var suspenseHandlerStackCursor = createCursor(null),
  shellBoundary = null;
function pushPrimaryTreeSuspenseHandler(handler) {
  var current = handler.alternate;
  push(suspenseStackCursor, suspenseStackCursor.current & 1);
  push(suspenseHandlerStackCursor, handler);
  null === shellBoundary &&
    (null === current || null !== currentTreeHiddenStackCursor.current
      ? (shellBoundary = handler)
      : null !== current.memoizedState && (shellBoundary = handler));
}
function pushDehydratedActivitySuspenseHandler(fiber) {
  push(suspenseStackCursor, suspenseStackCursor.current);
  push(suspenseHandlerStackCursor, fiber);
  null === shellBoundary && (shellBoundary = fiber);
}
function pushOffscreenSuspenseHandler(fiber) {
  22 === fiber.tag
    ? (push(suspenseStackCursor, suspenseStackCursor.current),
      push(suspenseHandlerStackCursor, fiber),
      null === shellBoundary && (shellBoundary = fiber))
    : reuseSuspenseHandlerOnStack(fiber);
}
function reuseSuspenseHandlerOnStack() {
  push(suspenseStackCursor, suspenseStackCursor.current);
  push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
}
function popSuspenseHandler(fiber) {
  pop(suspenseHandlerStackCursor);
  shellBoundary === fiber && (shellBoundary = null);
  pop(suspenseStackCursor);
}
var suspenseStackCursor = createCursor(0);
function findFirstSuspended(row) {
  for (var node = row; null !== node; ) {
    if (13 === node.tag) {
      var state = node.memoizedState;
      if (
        null !== state &&
        ((state = state.dehydrated),
        null === state ||
          isSuspenseInstancePending(state) ||
          isSuspenseInstanceFallback(state))
      )
        return node;
    } else if (
      19 === node.tag &&
      ("forwards" === node.memoizedProps.revealOrder ||
        "backwards" === node.memoizedProps.revealOrder ||
        "unstable_legacy-backwards" === node.memoizedProps.revealOrder ||
        "together" === node.memoizedProps.revealOrder)
    ) {
      if (0 !== (node.flags & 128)) return node;
    } else if (null !== node.child) {
      node.child.return = node;
      node = node.child;
      continue;
    }
    if (node === row) break;
    for (; null === node.sibling; ) {
      if (null === node.return || node.return === row) return null;
      node = node.return;
    }
    node.sibling.return = node.return;
    node = node.sibling;
  }
  return null;
}
var renderLanes = 0,
  currentlyRenderingFiber = null,
  currentHook = null,
  workInProgressHook = null,
  didScheduleRenderPhaseUpdate = !1,
  didScheduleRenderPhaseUpdateDuringThisPass = !1,
  shouldDoubleInvokeUserFnsInHooksDEV = !1,
  localIdCounter = 0,
  thenableIndexCounter = 0,
  thenableState = null,
  globalClientIdCounter = 0;
function throwInvalidHookError() {
  throw Error(formatProdErrorMessage(321));
}
function areHookInputsEqual(nextDeps, prevDeps) {
  if (null === prevDeps) return !1;
  for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
    if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
  return !0;
}
function renderWithHooks(
  current,
  workInProgress,
  Component,
  props,
  secondArg,
  nextRenderLanes
) {
  renderLanes = nextRenderLanes;
  currentlyRenderingFiber = workInProgress;
  workInProgress.memoizedState = null;
  workInProgress.updateQueue = null;
  workInProgress.lanes = 0;
  ReactSharedInternals.H =
    null === current || null === current.memoizedState
      ? HooksDispatcherOnMount
      : HooksDispatcherOnUpdate;
  shouldDoubleInvokeUserFnsInHooksDEV = !1;
  nextRenderLanes = Component(props, secondArg);
  shouldDoubleInvokeUserFnsInHooksDEV = !1;
  didScheduleRenderPhaseUpdateDuringThisPass &&
    (nextRenderLanes = renderWithHooksAgain(
      workInProgress,
      Component,
      props,
      secondArg
    ));
  finishRenderingHooks(current);
  return nextRenderLanes;
}
function finishRenderingHooks(current) {
  ReactSharedInternals.H = ContextOnlyDispatcher;
  var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
  renderLanes = 0;
  workInProgressHook = currentHook = currentlyRenderingFiber = null;
  didScheduleRenderPhaseUpdate = !1;
  thenableIndexCounter = 0;
  thenableState = null;
  if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
  null === current ||
    didReceiveUpdate ||
    ((current = current.dependencies),
    null !== current &&
      checkIfContextChanged(current) &&
      (didReceiveUpdate = !0));
}
function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
  currentlyRenderingFiber = workInProgress;
  var numberOfReRenders = 0;
  do {
    didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
    thenableIndexCounter = 0;
    didScheduleRenderPhaseUpdateDuringThisPass = !1;
    if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
    numberOfReRenders += 1;
    workInProgressHook = currentHook = null;
    if (null != workInProgress.updateQueue) {
      var children = workInProgress.updateQueue;
      children.lastEffect = null;
      children.events = null;
      children.stores = null;
      null != children.memoCache && (children.memoCache.index = 0);
    }
    ReactSharedInternals.H = HooksDispatcherOnRerender;
    children = Component(props, secondArg);
  } while (didScheduleRenderPhaseUpdateDuringThisPass);
  return children;
}
function TransitionAwareHostComponent() {
  var dispatcher = ReactSharedInternals.H,
    maybeThenable = dispatcher.useState()[0];
  maybeThenable =
    "function" === typeof maybeThenable.then
      ? useThenable(maybeThenable)
      : maybeThenable;
  dispatcher = dispatcher.useState()[0];
  (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher &&
    (currentlyRenderingFiber.flags |= 1024);
  return maybeThenable;
}
function checkDidRenderIdHook() {
  var didRenderIdHook = 0 !== localIdCounter;
  localIdCounter = 0;
  return didRenderIdHook;
}
function bailoutHooks(current, workInProgress, lanes) {
  workInProgress.updateQueue = current.updateQueue;
  workInProgress.flags &= -2053;
  current.lanes &= ~lanes;
}
function resetHooksOnUnwind(workInProgress) {
  if (didScheduleRenderPhaseUpdate) {
    for (
      workInProgress = workInProgress.memoizedState;
      null !== workInProgress;

    ) {
      var queue = workInProgress.queue;
      null !== queue && (queue.pending = null);
      workInProgress = workInProgress.next;
    }
    didScheduleRenderPhaseUpdate = !1;
  }
  renderLanes = 0;
  workInProgressHook = currentHook = currentlyRenderingFiber = null;
  didScheduleRenderPhaseUpdateDuringThisPass = !1;
  thenableIndexCounter = localIdCounter = 0;
  thenableState = null;
}
function mountWorkInProgressHook() {
  var hook = {
    memoizedState: null,
    baseState: null,
    baseQueue: null,
    queue: null,
    next: null
  };
  null === workInProgressHook
    ? (currentlyRenderingFiber.memoizedState = workInProgressHook = hook)
    : (workInProgressHook = workInProgressHook.next = hook);
  return workInProgressHook;
}
function updateWorkInProgressHook() {
  if (null === currentHook) {
    var nextCurrentHook = currentlyRenderingFiber.alternate;
    nextCurrentHook =
      null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
  } else nextCurrentHook = currentHook.next;
  var nextWorkInProgressHook =
    null === workInProgressHook
      ? currentlyRenderingFiber.memoizedState
      : workInProgressHook.next;
  if (null !== nextWorkInProgressHook)
    (workInProgressHook = nextWorkInProgressHook),
      (currentHook = nextCurrentHook);
  else {
    if (null === nextCurrentHook) {
      if (null === currentlyRenderingFiber.alternate)
        throw Error(formatProdErrorMessage(467));
      throw Error(formatProdErrorMessage(310));
    }
    currentHook = nextCurrentHook;
    nextCurrentHook = {
      memoizedState: currentHook.memoizedState,
      baseState: currentHook.baseState,
      baseQueue: currentHook.baseQueue,
      queue: currentHook.queue,
      next: null
    };
    null === workInProgressHook
      ? (currentlyRenderingFiber.memoizedState = workInProgressHook =
          nextCurrentHook)
      : (workInProgressHook = workInProgressHook.next = nextCurrentHook);
  }
  return workInProgressHook;
}
function createFunctionComponentUpdateQueue() {
  return { lastEffect: null, events: null, stores: null, memoCache: null };
}
function useThenable(thenable) {
  var index = thenableIndexCounter;
  thenableIndexCounter += 1;
  null === thenableState && (thenableState = []);
  thenable = trackUsedThenable(thenableState, thenable, index);
  index = currentlyRenderingFiber;
  null ===
    (null === workInProgressHook
      ? index.memoizedState
      : workInProgressHook.next) &&
    ((index = index.alternate),
    (ReactSharedInternals.H =
      null === index || null === index.memoizedState
        ? HooksDispatcherOnMount
        : HooksDispatcherOnUpdate));
  return thenable;
}
function use(usable) {
  if (null !== usable && "object" === typeof usable) {
    if ("function" === typeof usable.then) return useThenable(usable);
    if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
  }
  throw Error(formatProdErrorMessage(438, String(usable)));
}
function useMemoCache(size) {
  var memoCache = null,
    updateQueue = currentlyRenderingFiber.updateQueue;
  null !== updateQueue && (memoCache = updateQueue.memoCache);
  if (null == memoCache) {
    var current = currentlyRenderingFiber.alternate;
    null !== current &&
      ((current = current.updateQueue),
      null !== current &&
        ((current = current.memoCache),
        null != current &&
          (memoCache = {
            data: current.data.map(function (array) {
              return array.slice();
            }),
            index: 0
          })));
  }
  null == memoCache && (memoCache = { data: [], index: 0 });
  null === updateQueue &&
    ((updateQueue = createFunctionComponentUpdateQueue()),
    (currentlyRenderingFiber.updateQueue = updateQueue));
  updateQueue.memoCache = memoCache;
  updateQueue = memoCache.data[memoCache.index];
  if (void 0 === updateQueue)
    for (
      updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0;
      current < size;
      current++
    )
      updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
  memoCache.index++;
  return updateQueue;
}
function basicStateReducer(state, action) {
  return "function" === typeof action ? action(state) : action;
}
function updateReducer(reducer) {
  var hook = updateWorkInProgressHook();
  return updateReducerImpl(hook, currentHook, reducer);
}
function updateReducerImpl(hook, current, reducer) {
  var queue = hook.queue;
  if (null === queue) throw Error(formatProdErrorMessage(311));
  queue.lastRenderedReducer = reducer;
  var baseQueue = hook.baseQueue,
    pendingQueue = queue.pending;
  if (null !== pendingQueue) {
    if (null !== baseQueue) {
      var baseFirst = baseQueue.next;
      baseQueue.next = pendingQueue.next;
      pendingQueue.next = baseFirst;
    }
    current.baseQueue = baseQueue = pendingQueue;
    queue.pending = null;
  }
  pendingQueue = hook.baseState;
  if (null === baseQueue) hook.memoizedState = pendingQueue;
  else {
    current = baseQueue.next;
    var newBaseQueueFirst = (baseFirst = null),
      newBaseQueueLast = null,
      update = current,
      didReadFromEntangledAsyncAction$60 = !1;
    do {
      var updateLane = update.lane & -536870913;
      if (
        updateLane !== update.lane
          ? (workInProgressRootRenderLanes & updateLane) === updateLane
          : (renderLanes & updateLane) === updateLane
      ) {
        var revertLane = update.revertLane;
        if (0 === revertLane)
          null !== newBaseQueueLast &&
            (newBaseQueueLast = newBaseQueueLast.next =
              {
                lane: 0,
                revertLane: 0,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }),
            updateLane === currentEntangledLane &&
              (didReadFromEntangledAsyncAction$60 = !0);
        else if ((renderLanes & revertLane) === revertLane) {
          update = update.next;
          revertLane === currentEntangledLane &&
            (didReadFromEntangledAsyncAction$60 = !0);
          continue;
        } else
          (updateLane = {
            lane: 0,
            revertLane: update.revertLane,
            gesture: null,
            action: update.action,
            hasEagerState: update.hasEagerState,
            eagerState: update.eagerState,
            next: null
          }),
            null === newBaseQueueLast
              ? ((newBaseQueueFirst = newBaseQueueLast = updateLane),
                (baseFirst = pendingQueue))
              : (newBaseQueueLast = newBaseQueueLast.next = updateLane),
            (currentlyRenderingFiber.lanes |= revertLane),
            (workInProgressRootSkippedLanes |= revertLane);
        updateLane = update.action;
        shouldDoubleInvokeUserFnsInHooksDEV &&
          reducer(pendingQueue, updateLane);
        pendingQueue = update.hasEagerState
          ? update.eagerState
          : reducer(pendingQueue, updateLane);
      } else
        (revertLane = {
          lane: updateLane,
          revertLane: update.revertLane,
          gesture: update.gesture,
          action: update.action,
          hasEagerState: update.hasEagerState,
          eagerState: update.eagerState,
          next: null
        }),
          null === newBaseQueueLast
            ? ((newBaseQueueFirst = newBaseQueueLast = revertLane),
              (baseFirst = pendingQueue))
            : (newBaseQueueLast = newBaseQueueLast.next = revertLane),
          (currentlyRenderingFiber.lanes |= updateLane),
          (workInProgressRootSkippedLanes |= updateLane);
      update = update.next;
    } while (null !== update && update !== current);
    null === newBaseQueueLast
      ? (baseFirst = pendingQueue)
      : (newBaseQueueLast.next = newBaseQueueFirst);
    if (
      !objectIs(pendingQueue, hook.memoizedState) &&
      ((didReceiveUpdate = !0),
      didReadFromEntangledAsyncAction$60 &&
        ((reducer = currentEntangledActionThenable), null !== reducer))
    )
      throw reducer;
    hook.memoizedState = pendingQueue;
    hook.baseState = baseFirst;
    hook.baseQueue = newBaseQueueLast;
    queue.lastRenderedState = pendingQueue;
  }
  null === baseQueue && (queue.lanes = 0);
  return [hook.memoizedState, queue.dispatch];
}
function rerenderReducer(reducer) {
  var hook = updateWorkInProgressHook(),
    queue = hook.queue;
  if (null === queue) throw Error(formatProdErrorMessage(311));
  queue.lastRenderedReducer = reducer;
  var dispatch = queue.dispatch,
    lastRenderPhaseUpdate = queue.pending,
    newState = hook.memoizedState;
  if (null !== lastRenderPhaseUpdate) {
    queue.pending = null;
    var update = (lastRenderPhaseUpdate = lastRenderPhaseUpdate.next);
    do (newState = reducer(newState, update.action)), (update = update.next);
    while (update !== lastRenderPhaseUpdate);
    objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
    hook.memoizedState = newState;
    null === hook.baseQueue && (hook.baseState = newState);
    queue.lastRenderedState = newState;
  }
  return [newState, dispatch];
}
function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
  var fiber = currentlyRenderingFiber,
    hook = updateWorkInProgressHook(),
    isHydrating$jscomp$0 = isHydrating;
  if (isHydrating$jscomp$0) {
    if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
    getServerSnapshot = getServerSnapshot();
  } else getServerSnapshot = getSnapshot();
  var snapshotChanged = !objectIs(
    (currentHook || hook).memoizedState,
    getServerSnapshot
  );
  snapshotChanged &&
    ((hook.memoizedState = getServerSnapshot), (didReceiveUpdate = !0));
  hook = hook.queue;
  updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
    subscribe
  ]);
  if (
    hook.getSnapshot !== getSnapshot ||
    snapshotChanged ||
    (null !== workInProgressHook && workInProgressHook.memoizedState.tag & 1)
  ) {
    fiber.flags |= 2048;
    pushSimpleEffect(
      9,
      { destroy: void 0 },
      updateStoreInstance.bind(
        null,
        fiber,
        hook,
        getServerSnapshot,
        getSnapshot
      ),
      null
    );
    if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
    isHydrating$jscomp$0 ||
      0 !== (renderLanes & 127) ||
      pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
  }
  return getServerSnapshot;
}
function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
  fiber.flags |= 16384;
  fiber = { getSnapshot: getSnapshot, value: renderedSnapshot };
  getSnapshot = currentlyRenderingFiber.updateQueue;
  null === getSnapshot
    ? ((getSnapshot = createFunctionComponentUpdateQueue()),
      (currentlyRenderingFiber.updateQueue = getSnapshot),
      (getSnapshot.stores = [fiber]))
    : ((renderedSnapshot = getSnapshot.stores),
      null === renderedSnapshot
        ? (getSnapshot.stores = [fiber])
        : renderedSnapshot.push(fiber));
}
function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
  inst.value = nextSnapshot;
  inst.getSnapshot = getSnapshot;
  checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
}
function subscribeToStore(fiber, inst, subscribe) {
  return subscribe(function () {
    checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
  });
}
function checkIfSnapshotChanged(inst) {
  var latestGetSnapshot = inst.getSnapshot;
  inst = inst.value;
  try {
    var nextValue = latestGetSnapshot();
    return !objectIs(inst, nextValue);
  } catch (error) {
    return !0;
  }
}
function forceStoreRerender(fiber) {
  var root = enqueueConcurrentRenderForLane(fiber, 2);
  null !== root && scheduleUpdateOnFiber(root, fiber, 2);
}
function mountStateImpl(initialState) {
  var hook = mountWorkInProgressHook();
  if ("function" === typeof initialState) {
    var initialStateInitializer = initialState;
    initialState = initialStateInitializer();
    if (shouldDoubleInvokeUserFnsInHooksDEV) {
      setIsStrictModeForDevtools(!0);
      try {
        initialStateInitializer();
      } finally {
        setIsStrictModeForDevtools(!1);
      }
    }
  }
  hook.memoizedState = hook.baseState = initialState;
  hook.queue = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: basicStateReducer,
    lastRenderedState: initialState
  };
  return hook;
}
function updateOptimisticImpl(hook, current, passthrough, reducer) {
  hook.baseState = passthrough;
  return updateReducerImpl(
    hook,
    currentHook,
    "function" === typeof reducer ? reducer : basicStateReducer
  );
}
function dispatchActionState(
  fiber,
  actionQueue,
  setPendingState,
  setState,
  payload
) {
  if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
  fiber = actionQueue.action;
  if (null !== fiber) {
    var actionNode = {
      payload: payload,
      action: fiber,
      next: null,
      isTransition: !0,
      status: "pending",
      value: null,
      reason: null,
      listeners: [],
      then: function (listener) {
        actionNode.listeners.push(listener);
      }
    };
    null !== ReactSharedInternals.T
      ? setPendingState(!0)
      : (actionNode.isTransition = !1);
    setState(actionNode);
    setPendingState = actionQueue.pending;
    null === setPendingState
      ? ((actionNode.next = actionQueue.pending = actionNode),
        runActionStateAction(actionQueue, actionNode))
      : ((actionNode.next = setPendingState.next),
        (actionQueue.pending = setPendingState.next = actionNode));
  }
}
function runActionStateAction(actionQueue, node) {
  var action = node.action,
    payload = node.payload,
    prevState = actionQueue.state;
  if (node.isTransition) {
    var prevTransition = ReactSharedInternals.T,
      currentTransition = {};
    ReactSharedInternals.T = currentTransition;
    try {
      var returnValue = action(prevState, payload),
        onStartTransitionFinish = ReactSharedInternals.S;
      null !== onStartTransitionFinish &&
        onStartTransitionFinish(currentTransition, returnValue);
      handleActionReturnValue(actionQueue, node, returnValue);
    } catch (error) {
      onActionError(actionQueue, node, error);
    } finally {
      null !== prevTransition &&
        null !== currentTransition.types &&
        (prevTransition.types = currentTransition.types),
        (ReactSharedInternals.T = prevTransition);
    }
  } else
    try {
      (prevTransition = action(prevState, payload)),
        handleActionReturnValue(actionQueue, node, prevTransition);
    } catch (error$66) {
      onActionError(actionQueue, node, error$66);
    }
}
function handleActionReturnValue(actionQueue, node, returnValue) {
  null !== returnValue &&
  "object" === typeof returnValue &&
  "function" === typeof returnValue.then
    ? returnValue.then(
        function (nextState) {
          onActionSuccess(actionQueue, node, nextState);
        },
        function (error) {
          return onActionError(actionQueue, node, error);
        }
      )
    : onActionSuccess(actionQueue, node, returnValue);
}
function onActionSuccess(actionQueue, actionNode, nextState) {
  actionNode.status = "fulfilled";
  actionNode.value = nextState;
  notifyActionListeners(actionNode);
  actionQueue.state = nextState;
  actionNode = actionQueue.pending;
  null !== actionNode &&
    ((nextState = actionNode.next),
    nextState === actionNode
      ? (actionQueue.pending = null)
      : ((nextState = nextState.next),
        (actionNode.next = nextState),
        runActionStateAction(actionQueue, nextState)));
}
function onActionError(actionQueue, actionNode, error) {
  var last = actionQueue.pending;
  actionQueue.pending = null;
  if (null !== last) {
    last = last.next;
    do
      (actionNode.status = "rejected"),
        (actionNode.reason = error),
        notifyActionListeners(actionNode),
        (actionNode = actionNode.next);
    while (actionNode !== last);
  }
  actionQueue.action = null;
}
function notifyActionListeners(actionNode) {
  actionNode = actionNode.listeners;
  for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
}
function actionStateReducer(oldState, newState) {
  return newState;
}
function mountActionState(action, initialStateProp) {
  if (isHydrating) {
    var ssrFormState = workInProgressRoot.formState;
    if (null !== ssrFormState) {
      a: {
        var JSCompiler_inline_result = currentlyRenderingFiber;
        if (isHydrating) {
          if (nextHydratableInstance) {
            b: {
              var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
              for (
                var inRootOrSingleton = rootOrSingletonContext;
                8 !== JSCompiler_inline_result$jscomp$0.nodeType;

              ) {
                if (!inRootOrSingleton) {
                  JSCompiler_inline_result$jscomp$0 = null;
                  break b;
                }
                JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                  JSCompiler_inline_result$jscomp$0.nextSibling
                );
                if (null === JSCompiler_inline_result$jscomp$0) {
                  JSCompiler_inline_result$jscomp$0 = null;
                  break b;
                }
              }
              inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
              JSCompiler_inline_result$jscomp$0 =
                "F!" === inRootOrSingleton || "F" === inRootOrSingleton
                  ? JSCompiler_inline_result$jscomp$0
                  : null;
            }
            if (JSCompiler_inline_result$jscomp$0) {
              nextHydratableInstance = getNextHydratable(
                JSCompiler_inline_result$jscomp$0.nextSibling
              );
              JSCompiler_inline_result =
                "F!" === JSCompiler_inline_result$jscomp$0.data;
              break a;
            }
          }
          throwOnHydrationMismatch(JSCompiler_inline_result);
        }
        JSCompiler_inline_result = !1;
      }
      JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
    }
  }
  ssrFormState = mountWorkInProgressHook();
  ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
  JSCompiler_inline_result = {
    pending: null,
    lanes: 0,
    dispatch: null,
    lastRenderedReducer: actionStateReducer,
    lastRenderedState: initialStateProp
  };
  ssrFormState.queue = JSCompiler_inline_result;
  ssrFormState = dispatchSetState.bind(
    null,
    currentlyRenderingFiber,
    JSCompiler_inline_result
  );
  JSCompiler_inline_result.dispatch = ssrFormState;
  JSCompiler_inline_result = mountStateImpl(!1);
  inRootOrSingleton = dispatchOptimisticSetState.bind(
    null,
    currentlyRenderingFiber,
    !1,
    JSCompiler_inline_result.queue
  );
  JSCompiler_inline_result = mountWorkInProgressHook();
  JSCompiler_inline_result$jscomp$0 = {
    state: initialStateProp,
    dispatch: null,
    action: action,
    pending: null
  };
  JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
  ssrFormState = dispatchActionState.bind(
    null,
    currentlyRenderingFiber,
    JSCompiler_inline_result$jscomp$0,
    inRootOrSingleton,
    ssrFormState
  );
  JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
  JSCompiler_inline_result.memoizedState = action;
  return [initialStateProp, ssrFormState, !1];
}
function updateActionState(action) {
  var stateHook = updateWorkInProgressHook();
  return updateActionStateImpl(stateHook, currentHook, action);
}
function updateActionStateImpl(stateHook, currentStateHook, action) {
  currentStateHook = updateReducerImpl(
    stateHook,
    currentStateHook,
    actionStateReducer
  )[0];
  stateHook = updateReducer(basicStateReducer)[0];
  if (
    "object" === typeof currentStateHook &&
    null !== currentStateHook &&
    "function" === typeof currentStateHook.then
  )
    try {
      var state = useThenable(currentStateHook);
    } catch (x) {
      if (x === SuspenseException) throw SuspenseActionException;
      throw x;
    }
  else state = currentStateHook;
  currentStateHook = updateWorkInProgressHook();
  var actionQueue = currentStateHook.queue,
    dispatch = actionQueue.dispatch;
  action !== currentStateHook.memoizedState &&
    ((currentlyRenderingFiber.flags |= 2048),
    pushSimpleEffect(
      9,
      { destroy: void 0 },
      actionStateActionEffect.bind(null, actionQueue, action),
      null
    ));
  return [state, dispatch, stateHook];
}
function actionStateActionEffect(actionQueue, action) {
  actionQueue.action = action;
}
function rerenderActionState(action) {
  var stateHook = updateWorkInProgressHook(),
    currentStateHook = currentHook;
  if (null !== currentStateHook)
    return updateActionStateImpl(stateHook, currentStateHook, action);
  updateWorkInProgressHook();
  stateHook = stateHook.memoizedState;
  currentStateHook = updateWorkInProgressHook();
  var dispatch = currentStateHook.queue.dispatch;
  currentStateHook.memoizedState = action;
  return [stateHook, dispatch, !1];
}
function pushSimpleEffect(tag, inst, create, deps) {
  tag = { tag: tag, create: create, deps: deps, inst: inst, next: null };
  inst = currentlyRenderingFiber.updateQueue;
  null === inst &&
    ((inst = createFunctionComponentUpdateQueue()),
    (currentlyRenderingFiber.updateQueue = inst));
  create = inst.lastEffect;
  null === create
    ? (inst.lastEffect = tag.next = tag)
    : ((deps = create.next),
      (create.next = tag),
      (tag.next = deps),
      (inst.lastEffect = tag));
  return tag;
}
function updateRef() {
  return updateWorkInProgressHook().memoizedState;
}
function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
  var hook = mountWorkInProgressHook();
  currentlyRenderingFiber.flags |= fiberFlags;
  hook.memoizedState = pushSimpleEffect(
    1 | hookFlags,
    { destroy: void 0 },
    create,
    void 0 === deps ? null : deps
  );
}
function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var inst = hook.memoizedState.inst;
  null !== currentHook &&
  null !== deps &&
  areHookInputsEqual(deps, currentHook.memoizedState.deps)
    ? (hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps))
    : ((currentlyRenderingFiber.flags |= fiberFlags),
      (hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        inst,
        create,
        deps
      )));
}
function mountEffect(create, deps) {
  mountEffectImpl(8390656, 8, create, deps);
}
function updateEffect(create, deps) {
  updateEffectImpl(2048, 8, create, deps);
}
function useEffectEventImpl(payload) {
  currentlyRenderingFiber.flags |= 4;
  var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
  if (null === componentUpdateQueue)
    (componentUpdateQueue = createFunctionComponentUpdateQueue()),
      (currentlyRenderingFiber.updateQueue = componentUpdateQueue),
      (componentUpdateQueue.events = [payload]);
  else {
    var events = componentUpdateQueue.events;
    null === events
      ? (componentUpdateQueue.events = [payload])
      : events.push(payload);
  }
}
function updateEvent(callback) {
  var ref = updateWorkInProgressHook().memoizedState;
  useEffectEventImpl({ ref: ref, nextImpl: callback });
  return function () {
    if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
    return ref.impl.apply(void 0, arguments);
  };
}
function updateInsertionEffect(create, deps) {
  return updateEffectImpl(4, 2, create, deps);
}
function updateLayoutEffect(create, deps) {
  return updateEffectImpl(4, 4, create, deps);
}
function imperativeHandleEffect(create, ref) {
  if ("function" === typeof ref) {
    create = create();
    var refCleanup = ref(create);
    return function () {
      "function" === typeof refCleanup ? refCleanup() : ref(null);
    };
  }
  if (null !== ref && void 0 !== ref)
    return (
      (create = create()),
      (ref.current = create),
      function () {
        ref.current = null;
      }
    );
}
function updateImperativeHandle(ref, create, deps) {
  deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
  updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
}
function mountDebugValue() {}
function updateCallback(callback, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var prevState = hook.memoizedState;
  if (null !== deps && areHookInputsEqual(deps, prevState[1]))
    return prevState[0];
  hook.memoizedState = [callback, deps];
  return callback;
}
function updateMemo(nextCreate, deps) {
  var hook = updateWorkInProgressHook();
  deps = void 0 === deps ? null : deps;
  var prevState = hook.memoizedState;
  if (null !== deps && areHookInputsEqual(deps, prevState[1]))
    return prevState[0];
  prevState = nextCreate();
  if (shouldDoubleInvokeUserFnsInHooksDEV) {
    setIsStrictModeForDevtools(!0);
    try {
      nextCreate();
    } finally {
      setIsStrictModeForDevtools(!1);
    }
  }
  hook.memoizedState = [prevState, deps];
  return prevState;
}
function mountDeferredValueImpl(hook, value, initialValue) {
  if (
    void 0 === initialValue ||
    (0 !== (renderLanes & 1073741824) &&
      0 === (workInProgressRootRenderLanes & 261930))
  )
    return (hook.memoizedState = value);
  hook.memoizedState = initialValue;
  hook = requestDeferredLane();
  currentlyRenderingFiber.lanes |= hook;
  workInProgressRootSkippedLanes |= hook;
  return initialValue;
}
function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
  if (objectIs(value, prevValue)) return value;
  if (null !== currentTreeHiddenStackCursor.current)
    return (
      (hook = mountDeferredValueImpl(hook, value, initialValue)),
      objectIs(hook, prevValue) || (didReceiveUpdate = !0),
      hook
    );
  if (
    0 === (renderLanes & 42) ||
    (0 !== (renderLanes & 1073741824) &&
      0 === (workInProgressRootRenderLanes & 261930))
  )
    return (didReceiveUpdate = !0), (hook.memoizedState = value);
  hook = requestDeferredLane();
  currentlyRenderingFiber.lanes |= hook;
  workInProgressRootSkippedLanes |= hook;
  return prevValue;
}
function startTransition(fiber, queue, pendingState, finishedState, callback) {
  var previousPriority = ReactDOMSharedInternals.p;
  ReactDOMSharedInternals.p =
    0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
  var prevTransition = ReactSharedInternals.T,
    currentTransition = {};
  ReactSharedInternals.T = currentTransition;
  dispatchOptimisticSetState(fiber, !1, queue, pendingState);
  try {
    var returnValue = callback(),
      onStartTransitionFinish = ReactSharedInternals.S;
    null !== onStartTransitionFinish &&
      onStartTransitionFinish(currentTransition, returnValue);
    if (
      null !== returnValue &&
      "object" === typeof returnValue &&
      "function" === typeof returnValue.then
    ) {
      var thenableForFinishedState = chainThenableValue(
        returnValue,
        finishedState
      );
      dispatchSetStateInternal(
        fiber,
        queue,
        thenableForFinishedState,
        requestUpdateLane(fiber)
      );
    } else
      dispatchSetStateInternal(
        fiber,
        queue,
        finishedState,
        requestUpdateLane(fiber)
      );
  } catch (error) {
    dispatchSetStateInternal(
      fiber,
      queue,
      { then: function () {}, status: "rejected", reason: error },
      requestUpdateLane()
    );
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      null !== prevTransition &&
        null !== currentTransition.types &&
        (prevTransition.types = currentTransition.types),
      (ReactSharedInternals.T = prevTransition);
  }
}
function noop() {}
function startHostTransition(formFiber, pendingState, action, formData) {
  if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
  var queue = ensureFormComponentIsStateful(formFiber).queue;
  startTransition(
    formFiber,
    queue,
    pendingState,
    sharedNotPendingObject,
    null === action
      ? noop
      : function () {
          requestFormReset$1(formFiber);
          return action(formData);
        }
  );
}
function ensureFormComponentIsStateful(formFiber) {
  var existingStateHook = formFiber.memoizedState;
  if (null !== existingStateHook) return existingStateHook;
  existingStateHook = {
    memoizedState: sharedNotPendingObject,
    baseState: sharedNotPendingObject,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: basicStateReducer,
      lastRenderedState: sharedNotPendingObject
    },
    next: null
  };
  var initialResetState = {};
  existingStateHook.next = {
    memoizedState: initialResetState,
    baseState: initialResetState,
    baseQueue: null,
    queue: {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: basicStateReducer,
      lastRenderedState: initialResetState
    },
    next: null
  };
  formFiber.memoizedState = existingStateHook;
  formFiber = formFiber.alternate;
  null !== formFiber && (formFiber.memoizedState = existingStateHook);
  return existingStateHook;
}
function requestFormReset$1(formFiber) {
  var stateHook = ensureFormComponentIsStateful(formFiber);
  null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
  dispatchSetStateInternal(
    formFiber,
    stateHook.next.queue,
    {},
    requestUpdateLane()
  );
}
function useHostTransitionStatus() {
  return readContext(HostTransitionContext);
}
function updateId() {
  return updateWorkInProgressHook().memoizedState;
}
function updateRefresh() {
  return updateWorkInProgressHook().memoizedState;
}
function refreshCache(fiber) {
  for (var provider = fiber.return; null !== provider; ) {
    switch (provider.tag) {
      case 24:
      case 3:
        var lane = requestUpdateLane();
        fiber = createUpdate(lane);
        var root$69 = enqueueUpdate(provider, fiber, lane);
        null !== root$69 &&
          (scheduleUpdateOnFiber(root$69, provider, lane),
          entangleTransitions(root$69, provider, lane));
        provider = { cache: createCache() };
        fiber.payload = provider;
        return;
    }
    provider = provider.return;
  }
}
function dispatchReducerAction(fiber, queue, action) {
  var lane = requestUpdateLane();
  action = {
    lane: lane,
    revertLane: 0,
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  isRenderPhaseUpdate(fiber)
    ? enqueueRenderPhaseUpdate(queue, action)
    : ((action = enqueueConcurrentHookUpdate(fiber, queue, action, lane)),
      null !== action &&
        (scheduleUpdateOnFiber(action, fiber, lane),
        entangleTransitionUpdate(action, queue, lane)));
}
function dispatchSetState(fiber, queue, action) {
  var lane = requestUpdateLane();
  dispatchSetStateInternal(fiber, queue, action, lane);
}
function dispatchSetStateInternal(fiber, queue, action, lane) {
  var update = {
    lane: lane,
    revertLane: 0,
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
  else {
    var alternate = fiber.alternate;
    if (
      0 === fiber.lanes &&
      (null === alternate || 0 === alternate.lanes) &&
      ((alternate = queue.lastRenderedReducer), null !== alternate)
    )
      try {
        var currentState = queue.lastRenderedState,
          eagerState = alternate(currentState, action);
        update.hasEagerState = !0;
        update.eagerState = eagerState;
        if (objectIs(eagerState, currentState))
          return (
            enqueueUpdate$1(fiber, queue, update, 0),
            null === workInProgressRoot && finishQueueingConcurrentUpdates(),
            !1
          );
      } catch (error) {
      } finally {
      }
    action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
    if (null !== action)
      return (
        scheduleUpdateOnFiber(action, fiber, lane),
        entangleTransitionUpdate(action, queue, lane),
        !0
      );
  }
  return !1;
}
function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
  action = {
    lane: 2,
    revertLane: requestTransitionLane(),
    gesture: null,
    action: action,
    hasEagerState: !1,
    eagerState: null,
    next: null
  };
  if (isRenderPhaseUpdate(fiber)) {
    if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
  } else
    (throwIfDuringRender = enqueueConcurrentHookUpdate(
      fiber,
      queue,
      action,
      2
    )),
      null !== throwIfDuringRender &&
        scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
}
function isRenderPhaseUpdate(fiber) {
  var alternate = fiber.alternate;
  return (
    fiber === currentlyRenderingFiber ||
    (null !== alternate && alternate === currentlyRenderingFiber)
  );
}
function enqueueRenderPhaseUpdate(queue, update) {
  didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate =
    !0;
  var pending = queue.pending;
  null === pending
    ? (update.next = update)
    : ((update.next = pending.next), (pending.next = update));
  queue.pending = update;
}
function entangleTransitionUpdate(root, queue, lane) {
  if (0 !== (lane & 4194048)) {
    var queueLanes = queue.lanes;
    queueLanes &= root.pendingLanes;
    lane |= queueLanes;
    queue.lanes = lane;
    markRootEntangled(root, lane);
  }
}
var ContextOnlyDispatcher = {
  readContext: readContext,
  use: use,
  useCallback: throwInvalidHookError,
  useContext: throwInvalidHookError,
  useEffect: throwInvalidHookError,
  useImperativeHandle: throwInvalidHookError,
  useLayoutEffect: throwInvalidHookError,
  useInsertionEffect: throwInvalidHookError,
  useMemo: throwInvalidHookError,
  useReducer: throwInvalidHookError,
  useRef: throwInvalidHookError,
  useState: throwInvalidHookError,
  useDebugValue: throwInvalidHookError,
  useDeferredValue: throwInvalidHookError,
  useTransition: throwInvalidHookError,
  useSyncExternalStore: throwInvalidHookError,
  useId: throwInvalidHookError,
  useHostTransitionStatus: throwInvalidHookError,
  useFormState: throwInvalidHookError,
  useActionState: throwInvalidHookError,
  useOptimistic: throwInvalidHookError,
  useMemoCache: throwInvalidHookError,
  useCacheRefresh: throwInvalidHookError
};
ContextOnlyDispatcher.useEffectEvent = throwInvalidHookError;
var HooksDispatcherOnMount = {
    readContext: readContext,
    use: use,
    useCallback: function (callback, deps) {
      mountWorkInProgressHook().memoizedState = [
        callback,
        void 0 === deps ? null : deps
      ];
      return callback;
    },
    useContext: readContext,
    useEffect: mountEffect,
    useImperativeHandle: function (ref, create, deps) {
      deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
      mountEffectImpl(
        4194308,
        4,
        imperativeHandleEffect.bind(null, create, ref),
        deps
      );
    },
    useLayoutEffect: function (create, deps) {
      return mountEffectImpl(4194308, 4, create, deps);
    },
    useInsertionEffect: function (create, deps) {
      mountEffectImpl(4, 2, create, deps);
    },
    useMemo: function (nextCreate, deps) {
      var hook = mountWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var nextValue = nextCreate();
      if (shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(!0);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(!1);
        }
      }
      hook.memoizedState = [nextValue, deps];
      return nextValue;
    },
    useReducer: function (reducer, initialArg, init) {
      var hook = mountWorkInProgressHook();
      if (void 0 !== init) {
        var initialState = init(initialArg);
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            init(initialArg);
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
      } else initialState = initialArg;
      hook.memoizedState = hook.baseState = initialState;
      reducer = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: reducer,
        lastRenderedState: initialState
      };
      hook.queue = reducer;
      reducer = reducer.dispatch = dispatchReducerAction.bind(
        null,
        currentlyRenderingFiber,
        reducer
      );
      return [hook.memoizedState, reducer];
    },
    useRef: function (initialValue) {
      var hook = mountWorkInProgressHook();
      initialValue = { current: initialValue };
      return (hook.memoizedState = initialValue);
    },
    useState: function (initialState) {
      initialState = mountStateImpl(initialState);
      var queue = initialState.queue,
        dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
      queue.dispatch = dispatch;
      return [initialState.memoizedState, dispatch];
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function (value, initialValue) {
      var hook = mountWorkInProgressHook();
      return mountDeferredValueImpl(hook, value, initialValue);
    },
    useTransition: function () {
      var stateHook = mountStateImpl(!1);
      stateHook = startTransition.bind(
        null,
        currentlyRenderingFiber,
        stateHook.queue,
        !0,
        !1
      );
      mountWorkInProgressHook().memoizedState = stateHook;
      return [!1, stateHook];
    },
    useSyncExternalStore: function (subscribe, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber,
        hook = mountWorkInProgressHook();
      if (isHydrating) {
        if (void 0 === getServerSnapshot)
          throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else {
        getServerSnapshot = getSnapshot();
        if (null === workInProgressRoot)
          throw Error(formatProdErrorMessage(349));
        0 !== (workInProgressRootRenderLanes & 127) ||
          pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      hook.memoizedState = getServerSnapshot;
      var inst = { value: getServerSnapshot, getSnapshot: getSnapshot };
      hook.queue = inst;
      mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
        subscribe
      ]);
      fiber.flags |= 2048;
      pushSimpleEffect(
        9,
        { destroy: void 0 },
        updateStoreInstance.bind(
          null,
          fiber,
          inst,
          getServerSnapshot,
          getSnapshot
        ),
        null
      );
      return getServerSnapshot;
    },
    useId: function () {
      var hook = mountWorkInProgressHook(),
        identifierPrefix = workInProgressRoot.identifierPrefix;
      if (isHydrating) {
        var JSCompiler_inline_result = treeContextOverflow;
        var idWithLeadingBit = treeContextId;
        JSCompiler_inline_result =
          (
            idWithLeadingBit & ~(1 << (32 - clz32(idWithLeadingBit) - 1))
          ).toString(32) + JSCompiler_inline_result;
        identifierPrefix =
          "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
        JSCompiler_inline_result = localIdCounter++;
        0 < JSCompiler_inline_result &&
          (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
        identifierPrefix += "_";
      } else
        (JSCompiler_inline_result = globalClientIdCounter++),
          (identifierPrefix =
            "_" +
            identifierPrefix +
            "r_" +
            JSCompiler_inline_result.toString(32) +
            "_");
      return (hook.memoizedState = identifierPrefix);
    },
    useHostTransitionStatus: useHostTransitionStatus,
    useFormState: mountActionState,
    useActionState: mountActionState,
    useOptimistic: function (passthrough) {
      var hook = mountWorkInProgressHook();
      hook.memoizedState = hook.baseState = passthrough;
      var queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      hook.queue = queue;
      hook = dispatchOptimisticSetState.bind(
        null,
        currentlyRenderingFiber,
        !0,
        queue
      );
      queue.dispatch = hook;
      return [passthrough, hook];
    },
    useMemoCache: useMemoCache,
    useCacheRefresh: function () {
      return (mountWorkInProgressHook().memoizedState = refreshCache.bind(
        null,
        currentlyRenderingFiber
      ));
    },
    useEffectEvent: function (callback) {
      var hook = mountWorkInProgressHook(),
        ref = { impl: callback };
      hook.memoizedState = ref;
      return function () {
        if (0 !== (executionContext & 2))
          throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
  },
  HooksDispatcherOnUpdate = {
    readContext: readContext,
    use: use,
    useCallback: updateCallback,
    useContext: readContext,
    useEffect: updateEffect,
    useImperativeHandle: updateImperativeHandle,
    useInsertionEffect: updateInsertionEffect,
    useLayoutEffect: updateLayoutEffect,
    useMemo: updateMemo,
    useReducer: updateReducer,
    useRef: updateRef,
    useState: function () {
      return updateReducer(basicStateReducer);
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function (value, initialValue) {
      var hook = updateWorkInProgressHook();
      return updateDeferredValueImpl(
        hook,
        currentHook.memoizedState,
        value,
        initialValue
      );
    },
    useTransition: function () {
      var booleanOrThenable = updateReducer(basicStateReducer)[0],
        start = updateWorkInProgressHook().memoizedState;
      return [
        "boolean" === typeof booleanOrThenable
          ? booleanOrThenable
          : useThenable(booleanOrThenable),
        start
      ];
    },
    useSyncExternalStore: updateSyncExternalStore,
    useId: updateId,
    useHostTransitionStatus: useHostTransitionStatus,
    useFormState: updateActionState,
    useActionState: updateActionState,
    useOptimistic: function (passthrough, reducer) {
      var hook = updateWorkInProgressHook();
      return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
    },
    useMemoCache: useMemoCache,
    useCacheRefresh: updateRefresh
  };
HooksDispatcherOnUpdate.useEffectEvent = updateEvent;
var HooksDispatcherOnRerender = {
  readContext: readContext,
  use: use,
  useCallback: updateCallback,
  useContext: readContext,
  useEffect: updateEffect,
  useImperativeHandle: updateImperativeHandle,
  useInsertionEffect: updateInsertionEffect,
  useLayoutEffect: updateLayoutEffect,
  useMemo: updateMemo,
  useReducer: rerenderReducer,
  useRef: updateRef,
  useState: function () {
    return rerenderReducer(basicStateReducer);
  },
  useDebugValue: mountDebugValue,
  useDeferredValue: function (value, initialValue) {
    var hook = updateWorkInProgressHook();
    return null === currentHook
      ? mountDeferredValueImpl(hook, value, initialValue)
      : updateDeferredValueImpl(
          hook,
          currentHook.memoizedState,
          value,
          initialValue
        );
  },
  useTransition: function () {
    var booleanOrThenable = rerenderReducer(basicStateReducer)[0],
      start = updateWorkInProgressHook().memoizedState;
    return [
      "boolean" === typeof booleanOrThenable
        ? booleanOrThenable
        : useThenable(booleanOrThenable),
      start
    ];
  },
  useSyncExternalStore: updateSyncExternalStore,
  useId: updateId,
  useHostTransitionStatus: useHostTransitionStatus,
  useFormState: rerenderActionState,
  useActionState: rerenderActionState,
  useOptimistic: function (passthrough, reducer) {
    var hook = updateWorkInProgressHook();
    if (null !== currentHook)
      return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
    hook.baseState = passthrough;
    return [passthrough, hook.queue.dispatch];
  },
  useMemoCache: useMemoCache,
  useCacheRefresh: updateRefresh
};
HooksDispatcherOnRerender.useEffectEvent = updateEvent;
function applyDerivedStateFromProps(
  workInProgress,
  ctor,
  getDerivedStateFromProps,
  nextProps
) {
  ctor = workInProgress.memoizedState;
  getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
  getDerivedStateFromProps =
    null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps
      ? ctor
      : assign({}, ctor, getDerivedStateFromProps);
  workInProgress.memoizedState = getDerivedStateFromProps;
  0 === workInProgress.lanes &&
    (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
}
var classComponentUpdater = {
  enqueueSetState: function (inst, payload, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.payload = payload;
    void 0 !== callback && null !== callback && (update.callback = callback);
    payload = enqueueUpdate(inst, update, lane);
    null !== payload &&
      (scheduleUpdateOnFiber(payload, inst, lane),
      entangleTransitions(payload, inst, lane));
  },
  enqueueReplaceState: function (inst, payload, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.tag = 1;
    update.payload = payload;
    void 0 !== callback && null !== callback && (update.callback = callback);
    payload = enqueueUpdate(inst, update, lane);
    null !== payload &&
      (scheduleUpdateOnFiber(payload, inst, lane),
      entangleTransitions(payload, inst, lane));
  },
  enqueueForceUpdate: function (inst, callback) {
    inst = inst._reactInternals;
    var lane = requestUpdateLane(),
      update = createUpdate(lane);
    update.tag = 2;
    void 0 !== callback && null !== callback && (update.callback = callback);
    callback = enqueueUpdate(inst, update, lane);
    null !== callback &&
      (scheduleUpdateOnFiber(callback, inst, lane),
      entangleTransitions(callback, inst, lane));
  }
};
function checkShouldComponentUpdate(
  workInProgress,
  ctor,
  oldProps,
  newProps,
  oldState,
  newState,
  nextContext
) {
  workInProgress = workInProgress.stateNode;
  return "function" === typeof workInProgress.shouldComponentUpdate
    ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext)
    : ctor.prototype && ctor.prototype.isPureReactComponent
      ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState)
      : !0;
}
function callComponentWillReceiveProps(
  workInProgress,
  instance,
  newProps,
  nextContext
) {
  workInProgress = instance.state;
  "function" === typeof instance.componentWillReceiveProps &&
    instance.componentWillReceiveProps(newProps, nextContext);
  "function" === typeof instance.UNSAFE_componentWillReceiveProps &&
    instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
  instance.state !== workInProgress &&
    classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
}
function resolveClassComponentProps(Component, baseProps) {
  var newProps = baseProps;
  if ("ref" in baseProps) {
    newProps = {};
    for (var propName in baseProps)
      "ref" !== propName && (newProps[propName] = baseProps[propName]);
  }
  if ((Component = Component.defaultProps)) {
    newProps === baseProps && (newProps = assign({}, newProps));
    for (var propName$73 in Component)
      void 0 === newProps[propName$73] &&
        (newProps[propName$73] = Component[propName$73]);
  }
  return newProps;
}
function defaultOnUncaughtError(error) {
  reportGlobalError(error);
}
function defaultOnCaughtError(error) {
  console.error(error);
}
function defaultOnRecoverableError(error) {
  reportGlobalError(error);
}
function logUncaughtError(root, errorInfo) {
  try {
    var onUncaughtError = root.onUncaughtError;
    onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
  } catch (e$74) {
    setTimeout(function () {
      throw e$74;
    });
  }
}
function logCaughtError(root, boundary, errorInfo) {
  try {
    var onCaughtError = root.onCaughtError;
    onCaughtError(errorInfo.value, {
      componentStack: errorInfo.stack,
      errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
    });
  } catch (e$75) {
    setTimeout(function () {
      throw e$75;
    });
  }
}
function createRootErrorUpdate(root, errorInfo, lane) {
  lane = createUpdate(lane);
  lane.tag = 3;
  lane.payload = { element: null };
  lane.callback = function () {
    logUncaughtError(root, errorInfo);
  };
  return lane;
}
function createClassErrorUpdate(lane) {
  lane = createUpdate(lane);
  lane.tag = 3;
  return lane;
}
function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
  var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
  if ("function" === typeof getDerivedStateFromError) {
    var error = errorInfo.value;
    update.payload = function () {
      return getDerivedStateFromError(error);
    };
    update.callback = function () {
      logCaughtError(root, fiber, errorInfo);
    };
  }
  var inst = fiber.stateNode;
  null !== inst &&
    "function" === typeof inst.componentDidCatch &&
    (update.callback = function () {
      logCaughtError(root, fiber, errorInfo);
      "function" !== typeof getDerivedStateFromError &&
        (null === legacyErrorBoundariesThatAlreadyFailed
          ? (legacyErrorBoundariesThatAlreadyFailed = new Set([this]))
          : legacyErrorBoundariesThatAlreadyFailed.add(this));
      var stack = errorInfo.stack;
      this.componentDidCatch(errorInfo.value, {
        componentStack: null !== stack ? stack : ""
      });
    });
}
function throwException(
  root,
  returnFiber,
  sourceFiber,
  value,
  rootRenderLanes
) {
  sourceFiber.flags |= 32768;
  if (
    null !== value &&
    "object" === typeof value &&
    "function" === typeof value.then
  ) {
    returnFiber = sourceFiber.alternate;
    null !== returnFiber &&
      propagateParentContextChanges(
        returnFiber,
        sourceFiber,
        rootRenderLanes,
        !0
      );
    sourceFiber = suspenseHandlerStackCursor.current;
    if (null !== sourceFiber) {
      switch (sourceFiber.tag) {
        case 31:
        case 13:
          return (
            null === shellBoundary
              ? renderDidSuspendDelayIfPossible()
              : null === sourceFiber.alternate &&
                0 === workInProgressRootExitStatus &&
                (workInProgressRootExitStatus = 3),
            (sourceFiber.flags &= -257),
            (sourceFiber.flags |= 65536),
            (sourceFiber.lanes = rootRenderLanes),
            value === noopSuspenseyCommitThenable
              ? (sourceFiber.flags |= 16384)
              : ((returnFiber = sourceFiber.updateQueue),
                null === returnFiber
                  ? (sourceFiber.updateQueue = new Set([value]))
                  : returnFiber.add(value),
                attachPingListener(root, value, rootRenderLanes)),
            !1
          );
        case 22:
          return (
            (sourceFiber.flags |= 65536),
            value === noopSuspenseyCommitThenable
              ? (sourceFiber.flags |= 16384)
              : ((returnFiber = sourceFiber.updateQueue),
                null === returnFiber
                  ? ((returnFiber = {
                      transitions: null,
                      markerInstances: null,
                      retryQueue: new Set([value])
                    }),
                    (sourceFiber.updateQueue = returnFiber))
                  : ((sourceFiber = returnFiber.retryQueue),
                    null === sourceFiber
                      ? (returnFiber.retryQueue = new Set([value]))
                      : sourceFiber.add(value)),
                attachPingListener(root, value, rootRenderLanes)),
            !1
          );
      }
      throw Error(formatProdErrorMessage(435, sourceFiber.tag));
    }
    attachPingListener(root, value, rootRenderLanes);
    renderDidSuspendDelayIfPossible();
    return !1;
  }
  if (isHydrating)
    return (
      (returnFiber = suspenseHandlerStackCursor.current),
      null !== returnFiber
        ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256),
          (returnFiber.flags |= 65536),
          (returnFiber.lanes = rootRenderLanes),
          value !== HydrationMismatchException &&
            ((root = Error(formatProdErrorMessage(422), { cause: value })),
            queueHydrationError(createCapturedValueAtFiber(root, sourceFiber))))
        : (value !== HydrationMismatchException &&
            ((returnFiber = Error(formatProdErrorMessage(423), {
              cause: value
            })),
            queueHydrationError(
              createCapturedValueAtFiber(returnFiber, sourceFiber)
            )),
          (root = root.current.alternate),
          (root.flags |= 65536),
          (rootRenderLanes &= -rootRenderLanes),
          (root.lanes |= rootRenderLanes),
          (value = createCapturedValueAtFiber(value, sourceFiber)),
          (rootRenderLanes = createRootErrorUpdate(
            root.stateNode,
            value,
            rootRenderLanes
          )),
          enqueueCapturedUpdate(root, rootRenderLanes),
          4 !== workInProgressRootExitStatus &&
            (workInProgressRootExitStatus = 2)),
      !1
    );
  var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
  wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
  null === workInProgressRootConcurrentErrors
    ? (workInProgressRootConcurrentErrors = [wrapperError])
    : workInProgressRootConcurrentErrors.push(wrapperError);
  4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
  if (null === returnFiber) return !0;
  value = createCapturedValueAtFiber(value, sourceFiber);
  sourceFiber = returnFiber;
  do {
    switch (sourceFiber.tag) {
      case 3:
        return (
          (sourceFiber.flags |= 65536),
          (root = rootRenderLanes & -rootRenderLanes),
          (sourceFiber.lanes |= root),
          (root = createRootErrorUpdate(sourceFiber.stateNode, value, root)),
          enqueueCapturedUpdate(sourceFiber, root),
          !1
        );
      case 1:
        if (
          ((returnFiber = sourceFiber.type),
          (wrapperError = sourceFiber.stateNode),
          0 === (sourceFiber.flags & 128) &&
            ("function" === typeof returnFiber.getDerivedStateFromError ||
              (null !== wrapperError &&
                "function" === typeof wrapperError.componentDidCatch &&
                (null === legacyErrorBoundariesThatAlreadyFailed ||
                  !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))))
        )
          return (
            (sourceFiber.flags |= 65536),
            (rootRenderLanes &= -rootRenderLanes),
            (sourceFiber.lanes |= rootRenderLanes),
            (rootRenderLanes = createClassErrorUpdate(rootRenderLanes)),
            initializeClassErrorUpdate(
              rootRenderLanes,
              root,
              sourceFiber,
              value
            ),
            enqueueCapturedUpdate(sourceFiber, rootRenderLanes),
            !1
          );
    }
    sourceFiber = sourceFiber.return;
  } while (null !== sourceFiber);
  return !1;
}
var SelectiveHydrationException = Error(formatProdErrorMessage(461)),
  didReceiveUpdate = !1;
function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
  workInProgress.child =
    null === current
      ? mountChildFibers(workInProgress, null, nextChildren, renderLanes)
      : reconcileChildFibers(
          workInProgress,
          current.child,
          nextChildren,
          renderLanes
        );
}
function updateForwardRef(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  Component = Component.render;
  var ref = workInProgress.ref;
  if ("ref" in nextProps) {
    var propsWithoutRef = {};
    for (var key in nextProps)
      "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
  } else propsWithoutRef = nextProps;
  prepareToReadContext(workInProgress);
  nextProps = renderWithHooks(
    current,
    workInProgress,
    Component,
    propsWithoutRef,
    ref,
    renderLanes
  );
  key = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && key && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, nextProps, renderLanes);
  return workInProgress.child;
}
function updateMemoComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  if (null === current) {
    var type = Component.type;
    if (
      "function" === typeof type &&
      !shouldConstruct(type) &&
      void 0 === type.defaultProps &&
      null === Component.compare
    )
      return (
        (workInProgress.tag = 15),
        (workInProgress.type = type),
        updateSimpleMemoComponent(
          current,
          workInProgress,
          type,
          nextProps,
          renderLanes
        )
      );
    current = createFiberFromTypeAndProps(
      Component.type,
      null,
      nextProps,
      workInProgress,
      workInProgress.mode,
      renderLanes
    );
    current.ref = workInProgress.ref;
    current.return = workInProgress;
    return (workInProgress.child = current);
  }
  type = current.child;
  if (!checkScheduledUpdateOrContext(current, renderLanes)) {
    var prevProps = type.memoizedProps;
    Component = Component.compare;
    Component = null !== Component ? Component : shallowEqual;
    if (Component(prevProps, nextProps) && current.ref === workInProgress.ref)
      return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
  }
  workInProgress.flags |= 1;
  current = createWorkInProgress(type, nextProps);
  current.ref = workInProgress.ref;
  current.return = workInProgress;
  return (workInProgress.child = current);
}
function updateSimpleMemoComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  if (null !== current) {
    var prevProps = current.memoizedProps;
    if (
      shallowEqual(prevProps, nextProps) &&
      current.ref === workInProgress.ref
    )
      if (
        ((didReceiveUpdate = !1),
        (workInProgress.pendingProps = nextProps = prevProps),
        checkScheduledUpdateOrContext(current, renderLanes))
      )
        0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
      else
        return (
          (workInProgress.lanes = current.lanes),
          bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
        );
  }
  return updateFunctionComponent(
    current,
    workInProgress,
    Component,
    nextProps,
    renderLanes
  );
}
function updateOffscreenComponent(
  current,
  workInProgress,
  renderLanes,
  nextProps
) {
  var nextChildren = nextProps.children,
    prevState = null !== current ? current.memoizedState : null;
  null === current &&
    null === workInProgress.stateNode &&
    (workInProgress.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
  if ("hidden" === nextProps.mode) {
    if (0 !== (workInProgress.flags & 128)) {
      prevState =
        null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
      if (null !== current) {
        nextProps = workInProgress.child = current.child;
        for (nextChildren = 0; null !== nextProps; )
          (nextChildren =
            nextChildren | nextProps.lanes | nextProps.childLanes),
            (nextProps = nextProps.sibling);
        nextProps = nextChildren & ~prevState;
      } else (nextProps = 0), (workInProgress.child = null);
      return deferHiddenOffscreenComponent(
        current,
        workInProgress,
        prevState,
        renderLanes,
        nextProps
      );
    }
    if (0 !== (renderLanes & 536870912))
      (workInProgress.memoizedState = { baseLanes: 0, cachePool: null }),
        null !== current &&
          pushTransition(
            workInProgress,
            null !== prevState ? prevState.cachePool : null
          ),
        null !== prevState
          ? pushHiddenContext(workInProgress, prevState)
          : reuseHiddenContextOnStack(),
        pushOffscreenSuspenseHandler(workInProgress);
    else
      return (
        (nextProps = workInProgress.lanes = 536870912),
        deferHiddenOffscreenComponent(
          current,
          workInProgress,
          null !== prevState ? prevState.baseLanes | renderLanes : renderLanes,
          renderLanes,
          nextProps
        )
      );
  } else
    null !== prevState
      ? (pushTransition(workInProgress, prevState.cachePool),
        pushHiddenContext(workInProgress, prevState),
        reuseSuspenseHandlerOnStack(workInProgress),
        (workInProgress.memoizedState = null))
      : (null !== current && pushTransition(workInProgress, null),
        reuseHiddenContextOnStack(),
        reuseSuspenseHandlerOnStack(workInProgress));
  reconcileChildren(current, workInProgress, nextChildren, renderLanes);
  return workInProgress.child;
}
function bailoutOffscreenComponent(current, workInProgress) {
  (null !== current && 22 === current.tag) ||
    null !== workInProgress.stateNode ||
    (workInProgress.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
  return workInProgress.sibling;
}
function deferHiddenOffscreenComponent(
  current,
  workInProgress,
  nextBaseLanes,
  renderLanes,
  remainingChildLanes
) {
  var JSCompiler_inline_result = peekCacheFromPool();
  JSCompiler_inline_result =
    null === JSCompiler_inline_result
      ? null
      : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
  workInProgress.memoizedState = {
    baseLanes: nextBaseLanes,
    cachePool: JSCompiler_inline_result
  };
  null !== current && pushTransition(workInProgress, null);
  reuseHiddenContextOnStack();
  pushOffscreenSuspenseHandler(workInProgress);
  null !== current &&
    propagateParentContextChanges(current, workInProgress, renderLanes, !0);
  workInProgress.childLanes = remainingChildLanes;
  return null;
}
function mountActivityChildren(workInProgress, nextProps) {
  nextProps = mountWorkInProgressOffscreenFiber(
    { mode: nextProps.mode, children: nextProps.children },
    workInProgress.mode
  );
  nextProps.ref = workInProgress.ref;
  workInProgress.child = nextProps;
  nextProps.return = workInProgress;
  return nextProps;
}
function retryActivityComponentWithoutHydrating(
  current,
  workInProgress,
  renderLanes
) {
  reconcileChildFibers(workInProgress, current.child, null, renderLanes);
  current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
  current.flags |= 2;
  popSuspenseHandler(workInProgress);
  workInProgress.memoizedState = null;
  return current;
}
function updateActivityComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    didSuspend = 0 !== (workInProgress.flags & 128);
  workInProgress.flags &= -129;
  if (null === current) {
    if (isHydrating) {
      if ("hidden" === nextProps.mode)
        return (
          (current = mountActivityChildren(workInProgress, nextProps)),
          (workInProgress.lanes = 536870912),
          bailoutOffscreenComponent(null, current)
        );
      pushDehydratedActivitySuspenseHandler(workInProgress);
      (current = nextHydratableInstance)
        ? ((current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          )),
          (current = null !== current && "&" === current.data ? current : null),
          null !== current &&
            ((workInProgress.memoizedState = {
              dehydrated: current,
              treeContext:
                null !== treeContextProvider
                  ? { id: treeContextId, overflow: treeContextOverflow }
                  : null,
              retryLane: 536870912,
              hydrationErrors: null
            }),
            (renderLanes = createFiberFromDehydratedFragment(current)),
            (renderLanes.return = workInProgress),
            (workInProgress.child = renderLanes),
            (hydrationParentFiber = workInProgress),
            (nextHydratableInstance = null)))
        : (current = null);
      if (null === current) throw throwOnHydrationMismatch(workInProgress);
      workInProgress.lanes = 536870912;
      return null;
    }
    return mountActivityChildren(workInProgress, nextProps);
  }
  var prevState = current.memoizedState;
  if (null !== prevState) {
    var dehydrated = prevState.dehydrated;
    pushDehydratedActivitySuspenseHandler(workInProgress);
    if (didSuspend)
      if (workInProgress.flags & 256)
        (workInProgress.flags &= -257),
          (workInProgress = retryActivityComponentWithoutHydrating(
            current,
            workInProgress,
            renderLanes
          ));
      else if (null !== workInProgress.memoizedState)
        (workInProgress.child = current.child),
          (workInProgress.flags |= 128),
          (workInProgress = null);
      else throw Error(formatProdErrorMessage(558));
    else if (
      (didReceiveUpdate ||
        propagateParentContextChanges(current, workInProgress, renderLanes, !1),
      (didSuspend = 0 !== (renderLanes & current.childLanes)),
      didReceiveUpdate || didSuspend)
    ) {
      nextProps = workInProgressRoot;
      if (
        null !== nextProps &&
        ((dehydrated = getBumpedLaneForHydration(nextProps, renderLanes)),
        0 !== dehydrated && dehydrated !== prevState.retryLane)
      )
        throw (
          ((prevState.retryLane = dehydrated),
          enqueueConcurrentRenderForLane(current, dehydrated),
          scheduleUpdateOnFiber(nextProps, current, dehydrated),
          SelectiveHydrationException)
        );
      renderDidSuspendDelayIfPossible();
      workInProgress = retryActivityComponentWithoutHydrating(
        current,
        workInProgress,
        renderLanes
      );
    } else
      (current = prevState.treeContext),
        (nextHydratableInstance = getNextHydratable(dehydrated.nextSibling)),
        (hydrationParentFiber = workInProgress),
        (isHydrating = !0),
        (hydrationErrors = null),
        (rootOrSingletonContext = !1),
        null !== current &&
          restoreSuspendedTreeContext(workInProgress, current),
        (workInProgress = mountActivityChildren(workInProgress, nextProps)),
        (workInProgress.flags |= 4096);
    return workInProgress;
  }
  current = createWorkInProgress(current.child, {
    mode: nextProps.mode,
    children: nextProps.children
  });
  current.ref = workInProgress.ref;
  workInProgress.child = current;
  current.return = workInProgress;
  return current;
}
function markRef(current, workInProgress) {
  var ref = workInProgress.ref;
  if (null === ref)
    null !== current &&
      null !== current.ref &&
      (workInProgress.flags |= 4194816);
  else {
    if ("function" !== typeof ref && "object" !== typeof ref)
      throw Error(formatProdErrorMessage(284));
    if (null === current || current.ref !== ref)
      workInProgress.flags |= 4194816;
  }
}
function updateFunctionComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  Component = renderWithHooks(
    current,
    workInProgress,
    Component,
    nextProps,
    void 0,
    renderLanes
  );
  nextProps = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, Component, renderLanes);
  return workInProgress.child;
}
function replayFunctionComponent(
  current,
  workInProgress,
  nextProps,
  Component,
  secondArg,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  workInProgress.updateQueue = null;
  nextProps = renderWithHooksAgain(
    workInProgress,
    Component,
    nextProps,
    secondArg
  );
  finishRenderingHooks(current);
  Component = checkDidRenderIdHook();
  if (null !== current && !didReceiveUpdate)
    return (
      bailoutHooks(current, workInProgress, renderLanes),
      bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes)
    );
  isHydrating && Component && pushMaterializedTreeId(workInProgress);
  workInProgress.flags |= 1;
  reconcileChildren(current, workInProgress, nextProps, renderLanes);
  return workInProgress.child;
}
function updateClassComponent(
  current,
  workInProgress,
  Component,
  nextProps,
  renderLanes
) {
  prepareToReadContext(workInProgress);
  if (null === workInProgress.stateNode) {
    var context = emptyContextObject,
      contextType = Component.contextType;
    "object" === typeof contextType &&
      null !== contextType &&
      (context = readContext(contextType));
    context = new Component(nextProps, context);
    workInProgress.memoizedState =
      null !== context.state && void 0 !== context.state ? context.state : null;
    context.updater = classComponentUpdater;
    workInProgress.stateNode = context;
    context._reactInternals = workInProgress;
    context = workInProgress.stateNode;
    context.props = nextProps;
    context.state = workInProgress.memoizedState;
    context.refs = {};
    initializeUpdateQueue(workInProgress);
    contextType = Component.contextType;
    context.context =
      "object" === typeof contextType && null !== contextType
        ? readContext(contextType)
        : emptyContextObject;
    context.state = workInProgress.memoizedState;
    contextType = Component.getDerivedStateFromProps;
    "function" === typeof contextType &&
      (applyDerivedStateFromProps(
        workInProgress,
        Component,
        contextType,
        nextProps
      ),
      (context.state = workInProgress.memoizedState));
    "function" === typeof Component.getDerivedStateFromProps ||
      "function" === typeof context.getSnapshotBeforeUpdate ||
      ("function" !== typeof context.UNSAFE_componentWillMount &&
        "function" !== typeof context.componentWillMount) ||
      ((contextType = context.state),
      "function" === typeof context.componentWillMount &&
        context.componentWillMount(),
      "function" === typeof context.UNSAFE_componentWillMount &&
        context.UNSAFE_componentWillMount(),
      contextType !== context.state &&
        classComponentUpdater.enqueueReplaceState(context, context.state, null),
      processUpdateQueue(workInProgress, nextProps, context, renderLanes),
      suspendIfUpdateReadFromEntangledAsyncAction(),
      (context.state = workInProgress.memoizedState));
    "function" === typeof context.componentDidMount &&
      (workInProgress.flags |= 4194308);
    nextProps = !0;
  } else if (null === current) {
    context = workInProgress.stateNode;
    var unresolvedOldProps = workInProgress.memoizedProps,
      oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
    context.props = oldProps;
    var oldContext = context.context,
      contextType$jscomp$0 = Component.contextType;
    contextType = emptyContextObject;
    "object" === typeof contextType$jscomp$0 &&
      null !== contextType$jscomp$0 &&
      (contextType = readContext(contextType$jscomp$0));
    var getDerivedStateFromProps = Component.getDerivedStateFromProps;
    contextType$jscomp$0 =
      "function" === typeof getDerivedStateFromProps ||
      "function" === typeof context.getSnapshotBeforeUpdate;
    unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
    contextType$jscomp$0 ||
      ("function" !== typeof context.UNSAFE_componentWillReceiveProps &&
        "function" !== typeof context.componentWillReceiveProps) ||
      ((unresolvedOldProps || oldContext !== contextType) &&
        callComponentWillReceiveProps(
          workInProgress,
          context,
          nextProps,
          contextType
        ));
    hasForceUpdate = !1;
    var oldState = workInProgress.memoizedState;
    context.state = oldState;
    processUpdateQueue(workInProgress, nextProps, context, renderLanes);
    suspendIfUpdateReadFromEntangledAsyncAction();
    oldContext = workInProgress.memoizedState;
    unresolvedOldProps || oldState !== oldContext || hasForceUpdate
      ? ("function" === typeof getDerivedStateFromProps &&
          (applyDerivedStateFromProps(
            workInProgress,
            Component,
            getDerivedStateFromProps,
            nextProps
          ),
          (oldContext = workInProgress.memoizedState)),
        (oldProps =
          hasForceUpdate ||
          checkShouldComponentUpdate(
            workInProgress,
            Component,
            oldProps,
            nextProps,
            oldState,
            oldContext,
            contextType
          ))
          ? (contextType$jscomp$0 ||
              ("function" !== typeof context.UNSAFE_componentWillMount &&
                "function" !== typeof context.componentWillMount) ||
              ("function" === typeof context.componentWillMount &&
                context.componentWillMount(),
              "function" === typeof context.UNSAFE_componentWillMount &&
                context.UNSAFE_componentWillMount()),
            "function" === typeof context.componentDidMount &&
              (workInProgress.flags |= 4194308))
          : ("function" === typeof context.componentDidMount &&
              (workInProgress.flags |= 4194308),
            (workInProgress.memoizedProps = nextProps),
            (workInProgress.memoizedState = oldContext)),
        (context.props = nextProps),
        (context.state = oldContext),
        (context.context = contextType),
        (nextProps = oldProps))
      : ("function" === typeof context.componentDidMount &&
          (workInProgress.flags |= 4194308),
        (nextProps = !1));
  } else {
    context = workInProgress.stateNode;
    cloneUpdateQueue(current, workInProgress);
    contextType = workInProgress.memoizedProps;
    contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
    context.props = contextType$jscomp$0;
    getDerivedStateFromProps = workInProgress.pendingProps;
    oldState = context.context;
    oldContext = Component.contextType;
    oldProps = emptyContextObject;
    "object" === typeof oldContext &&
      null !== oldContext &&
      (oldProps = readContext(oldContext));
    unresolvedOldProps = Component.getDerivedStateFromProps;
    (oldContext =
      "function" === typeof unresolvedOldProps ||
      "function" === typeof context.getSnapshotBeforeUpdate) ||
      ("function" !== typeof context.UNSAFE_componentWillReceiveProps &&
        "function" !== typeof context.componentWillReceiveProps) ||
      ((contextType !== getDerivedStateFromProps || oldState !== oldProps) &&
        callComponentWillReceiveProps(
          workInProgress,
          context,
          nextProps,
          oldProps
        ));
    hasForceUpdate = !1;
    oldState = workInProgress.memoizedState;
    context.state = oldState;
    processUpdateQueue(workInProgress, nextProps, context, renderLanes);
    suspendIfUpdateReadFromEntangledAsyncAction();
    var newState = workInProgress.memoizedState;
    contextType !== getDerivedStateFromProps ||
    oldState !== newState ||
    hasForceUpdate ||
    (null !== current &&
      null !== current.dependencies &&
      checkIfContextChanged(current.dependencies))
      ? ("function" === typeof unresolvedOldProps &&
          (applyDerivedStateFromProps(
            workInProgress,
            Component,
            unresolvedOldProps,
            nextProps
          ),
          (newState = workInProgress.memoizedState)),
        (contextType$jscomp$0 =
          hasForceUpdate ||
          checkShouldComponentUpdate(
            workInProgress,
            Component,
            contextType$jscomp$0,
            nextProps,
            oldState,
            newState,
            oldProps
          ) ||
          (null !== current &&
            null !== current.dependencies &&
            checkIfContextChanged(current.dependencies)))
          ? (oldContext ||
              ("function" !== typeof context.UNSAFE_componentWillUpdate &&
                "function" !== typeof context.componentWillUpdate) ||
              ("function" === typeof context.componentWillUpdate &&
                context.componentWillUpdate(nextProps, newState, oldProps),
              "function" === typeof context.UNSAFE_componentWillUpdate &&
                context.UNSAFE_componentWillUpdate(
                  nextProps,
                  newState,
                  oldProps
                )),
            "function" === typeof context.componentDidUpdate &&
              (workInProgress.flags |= 4),
            "function" === typeof context.getSnapshotBeforeUpdate &&
              (workInProgress.flags |= 1024))
          : ("function" !== typeof context.componentDidUpdate ||
              (contextType === current.memoizedProps &&
                oldState === current.memoizedState) ||
              (workInProgress.flags |= 4),
            "function" !== typeof context.getSnapshotBeforeUpdate ||
              (contextType === current.memoizedProps &&
                oldState === current.memoizedState) ||
              (workInProgress.flags |= 1024),
            (workInProgress.memoizedProps = nextProps),
            (workInProgress.memoizedState = newState)),
        (context.props = nextProps),
        (context.state = newState),
        (context.context = oldProps),
        (nextProps = contextType$jscomp$0))
      : ("function" !== typeof context.componentDidUpdate ||
          (contextType === current.memoizedProps &&
            oldState === current.memoizedState) ||
          (workInProgress.flags |= 4),
        "function" !== typeof context.getSnapshotBeforeUpdate ||
          (contextType === current.memoizedProps &&
            oldState === current.memoizedState) ||
          (workInProgress.flags |= 1024),
        (nextProps = !1));
  }
  context = nextProps;
  markRef(current, workInProgress);
  nextProps = 0 !== (workInProgress.flags & 128);
  context || nextProps
    ? ((context = workInProgress.stateNode),
      (Component =
        nextProps && "function" !== typeof Component.getDerivedStateFromError
          ? null
          : context.render()),
      (workInProgress.flags |= 1),
      null !== current && nextProps
        ? ((workInProgress.child = reconcileChildFibers(
            workInProgress,
            current.child,
            null,
            renderLanes
          )),
          (workInProgress.child = reconcileChildFibers(
            workInProgress,
            null,
            Component,
            renderLanes
          )))
        : reconcileChildren(current, workInProgress, Component, renderLanes),
      (workInProgress.memoizedState = context.state),
      (current = workInProgress.child))
    : (current = bailoutOnAlreadyFinishedWork(
        current,
        workInProgress,
        renderLanes
      ));
  return current;
}
function mountHostRootWithoutHydrating(
  current,
  workInProgress,
  nextChildren,
  renderLanes
) {
  resetHydrationState();
  workInProgress.flags |= 256;
  reconcileChildren(current, workInProgress, nextChildren, renderLanes);
  return workInProgress.child;
}
var SUSPENDED_MARKER = {
  dehydrated: null,
  treeContext: null,
  retryLane: 0,
  hydrationErrors: null
};
function mountSuspenseOffscreenState(renderLanes) {
  return { baseLanes: renderLanes, cachePool: getSuspendedCache() };
}
function getRemainingWorkInPrimaryTree(
  current,
  primaryTreeDidDefer,
  renderLanes
) {
  current = null !== current ? current.childLanes & ~renderLanes : 0;
  primaryTreeDidDefer && (current |= workInProgressDeferredLane);
  return current;
}
function updateSuspenseComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    showFallback = !1,
    didSuspend = 0 !== (workInProgress.flags & 128),
    JSCompiler_temp;
  (JSCompiler_temp = didSuspend) ||
    (JSCompiler_temp =
      null !== current && null === current.memoizedState
        ? !1
        : 0 !== (suspenseStackCursor.current & 2));
  JSCompiler_temp && ((showFallback = !0), (workInProgress.flags &= -129));
  JSCompiler_temp = 0 !== (workInProgress.flags & 32);
  workInProgress.flags &= -33;
  if (null === current) {
    if (isHydrating) {
      showFallback
        ? pushPrimaryTreeSuspenseHandler(workInProgress)
        : reuseSuspenseHandlerOnStack(workInProgress);
      (current = nextHydratableInstance)
        ? ((current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          )),
          (current = null !== current && "&" !== current.data ? current : null),
          null !== current &&
            ((workInProgress.memoizedState = {
              dehydrated: current,
              treeContext:
                null !== treeContextProvider
                  ? { id: treeContextId, overflow: treeContextOverflow }
                  : null,
              retryLane: 536870912,
              hydrationErrors: null
            }),
            (renderLanes = createFiberFromDehydratedFragment(current)),
            (renderLanes.return = workInProgress),
            (workInProgress.child = renderLanes),
            (hydrationParentFiber = workInProgress),
            (nextHydratableInstance = null)))
        : (current = null);
      if (null === current) throw throwOnHydrationMismatch(workInProgress);
      isSuspenseInstanceFallback(current)
        ? (workInProgress.lanes = 32)
        : (workInProgress.lanes = 536870912);
      return null;
    }
    var nextPrimaryChildren = nextProps.children;
    nextProps = nextProps.fallback;
    if (showFallback)
      return (
        reuseSuspenseHandlerOnStack(workInProgress),
        (showFallback = workInProgress.mode),
        (nextPrimaryChildren = mountWorkInProgressOffscreenFiber(
          { mode: "hidden", children: nextPrimaryChildren },
          showFallback
        )),
        (nextProps = createFiberFromFragment(
          nextProps,
          showFallback,
          renderLanes,
          null
        )),
        (nextPrimaryChildren.return = workInProgress),
        (nextProps.return = workInProgress),
        (nextPrimaryChildren.sibling = nextProps),
        (workInProgress.child = nextPrimaryChildren),
        (nextProps = workInProgress.child),
        (nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes)),
        (nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes
        )),
        (workInProgress.memoizedState = SUSPENDED_MARKER),
        bailoutOffscreenComponent(null, nextProps)
      );
    pushPrimaryTreeSuspenseHandler(workInProgress);
    return mountSuspensePrimaryChildren(workInProgress, nextPrimaryChildren);
  }
  var prevState = current.memoizedState;
  if (
    null !== prevState &&
    ((nextPrimaryChildren = prevState.dehydrated), null !== nextPrimaryChildren)
  ) {
    if (didSuspend)
      workInProgress.flags & 256
        ? (pushPrimaryTreeSuspenseHandler(workInProgress),
          (workInProgress.flags &= -257),
          (workInProgress = retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress,
            renderLanes
          )))
        : null !== workInProgress.memoizedState
          ? (reuseSuspenseHandlerOnStack(workInProgress),
            (workInProgress.child = current.child),
            (workInProgress.flags |= 128),
            (workInProgress = null))
          : (reuseSuspenseHandlerOnStack(workInProgress),
            (nextPrimaryChildren = nextProps.fallback),
            (showFallback = workInProgress.mode),
            (nextProps = mountWorkInProgressOffscreenFiber(
              { mode: "visible", children: nextProps.children },
              showFallback
            )),
            (nextPrimaryChildren = createFiberFromFragment(
              nextPrimaryChildren,
              showFallback,
              renderLanes,
              null
            )),
            (nextPrimaryChildren.flags |= 2),
            (nextProps.return = workInProgress),
            (nextPrimaryChildren.return = workInProgress),
            (nextProps.sibling = nextPrimaryChildren),
            (workInProgress.child = nextProps),
            reconcileChildFibers(
              workInProgress,
              current.child,
              null,
              renderLanes
            ),
            (nextProps = workInProgress.child),
            (nextProps.memoizedState =
              mountSuspenseOffscreenState(renderLanes)),
            (nextProps.childLanes = getRemainingWorkInPrimaryTree(
              current,
              JSCompiler_temp,
              renderLanes
            )),
            (workInProgress.memoizedState = SUSPENDED_MARKER),
            (workInProgress = bailoutOffscreenComponent(null, nextProps)));
    else if (
      (pushPrimaryTreeSuspenseHandler(workInProgress),
      isSuspenseInstanceFallback(nextPrimaryChildren))
    ) {
      JSCompiler_temp =
        nextPrimaryChildren.nextSibling &&
        nextPrimaryChildren.nextSibling.dataset;
      if (JSCompiler_temp) var digest = JSCompiler_temp.dgst;
      JSCompiler_temp = digest;
      nextProps = Error(formatProdErrorMessage(419));
      nextProps.stack = "";
      nextProps.digest = JSCompiler_temp;
      queueHydrationError({ value: nextProps, source: null, stack: null });
      workInProgress = retrySuspenseComponentWithoutHydrating(
        current,
        workInProgress,
        renderLanes
      );
    } else if (
      (didReceiveUpdate ||
        propagateParentContextChanges(current, workInProgress, renderLanes, !1),
      (JSCompiler_temp = 0 !== (renderLanes & current.childLanes)),
      didReceiveUpdate || JSCompiler_temp)
    ) {
      JSCompiler_temp = workInProgressRoot;
      if (
        null !== JSCompiler_temp &&
        ((nextProps = getBumpedLaneForHydration(JSCompiler_temp, renderLanes)),
        0 !== nextProps && nextProps !== prevState.retryLane)
      )
        throw (
          ((prevState.retryLane = nextProps),
          enqueueConcurrentRenderForLane(current, nextProps),
          scheduleUpdateOnFiber(JSCompiler_temp, current, nextProps),
          SelectiveHydrationException)
        );
      isSuspenseInstancePending(nextPrimaryChildren) ||
        renderDidSuspendDelayIfPossible();
      workInProgress = retrySuspenseComponentWithoutHydrating(
        current,
        workInProgress,
        renderLanes
      );
    } else
      isSuspenseInstancePending(nextPrimaryChildren)
        ? ((workInProgress.flags |= 192),
          (workInProgress.child = current.child),
          (workInProgress = null))
        : ((current = prevState.treeContext),
          (nextHydratableInstance = getNextHydratable(
            nextPrimaryChildren.nextSibling
          )),
          (hydrationParentFiber = workInProgress),
          (isHydrating = !0),
          (hydrationErrors = null),
          (rootOrSingletonContext = !1),
          null !== current &&
            restoreSuspendedTreeContext(workInProgress, current),
          (workInProgress = mountSuspensePrimaryChildren(
            workInProgress,
            nextProps.children
          )),
          (workInProgress.flags |= 4096));
    return workInProgress;
  }
  if (showFallback)
    return (
      reuseSuspenseHandlerOnStack(workInProgress),
      (nextPrimaryChildren = nextProps.fallback),
      (showFallback = workInProgress.mode),
      (prevState = current.child),
      (digest = prevState.sibling),
      (nextProps = createWorkInProgress(prevState, {
        mode: "hidden",
        children: nextProps.children
      })),
      (nextProps.subtreeFlags = prevState.subtreeFlags & 65011712),
      null !== digest
        ? (nextPrimaryChildren = createWorkInProgress(
            digest,
            nextPrimaryChildren
          ))
        : ((nextPrimaryChildren = createFiberFromFragment(
            nextPrimaryChildren,
            showFallback,
            renderLanes,
            null
          )),
          (nextPrimaryChildren.flags |= 2)),
      (nextPrimaryChildren.return = workInProgress),
      (nextProps.return = workInProgress),
      (nextProps.sibling = nextPrimaryChildren),
      (workInProgress.child = nextProps),
      bailoutOffscreenComponent(null, nextProps),
      (nextProps = workInProgress.child),
      (nextPrimaryChildren = current.child.memoizedState),
      null === nextPrimaryChildren
        ? (nextPrimaryChildren = mountSuspenseOffscreenState(renderLanes))
        : ((showFallback = nextPrimaryChildren.cachePool),
          null !== showFallback
            ? ((prevState = CacheContext._currentValue),
              (showFallback =
                showFallback.parent !== prevState
                  ? { parent: prevState, pool: prevState }
                  : showFallback))
            : (showFallback = getSuspendedCache()),
          (nextPrimaryChildren = {
            baseLanes: nextPrimaryChildren.baseLanes | renderLanes,
            cachePool: showFallback
          })),
      (nextProps.memoizedState = nextPrimaryChildren),
      (nextProps.childLanes = getRemainingWorkInPrimaryTree(
        current,
        JSCompiler_temp,
        renderLanes
      )),
      (workInProgress.memoizedState = SUSPENDED_MARKER),
      bailoutOffscreenComponent(current.child, nextProps)
    );
  pushPrimaryTreeSuspenseHandler(workInProgress);
  renderLanes = current.child;
  current = renderLanes.sibling;
  renderLanes = createWorkInProgress(renderLanes, {
    mode: "visible",
    children: nextProps.children
  });
  renderLanes.return = workInProgress;
  renderLanes.sibling = null;
  null !== current &&
    ((JSCompiler_temp = workInProgress.deletions),
    null === JSCompiler_temp
      ? ((workInProgress.deletions = [current]), (workInProgress.flags |= 16))
      : JSCompiler_temp.push(current));
  workInProgress.child = renderLanes;
  workInProgress.memoizedState = null;
  return renderLanes;
}
function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
  primaryChildren = mountWorkInProgressOffscreenFiber(
    { mode: "visible", children: primaryChildren },
    workInProgress.mode
  );
  primaryChildren.return = workInProgress;
  return (workInProgress.child = primaryChildren);
}
function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
  offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
  offscreenProps.lanes = 0;
  return offscreenProps;
}
function retrySuspenseComponentWithoutHydrating(
  current,
  workInProgress,
  renderLanes
) {
  reconcileChildFibers(workInProgress, current.child, null, renderLanes);
  current = mountSuspensePrimaryChildren(
    workInProgress,
    workInProgress.pendingProps.children
  );
  current.flags |= 2;
  workInProgress.memoizedState = null;
  return current;
}
function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
  fiber.lanes |= renderLanes;
  var alternate = fiber.alternate;
  null !== alternate && (alternate.lanes |= renderLanes);
  scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
}
function initSuspenseListRenderState(
  workInProgress,
  isBackwards,
  tail,
  lastContentRow,
  tailMode,
  treeForkCount
) {
  var renderState = workInProgress.memoizedState;
  null === renderState
    ? (workInProgress.memoizedState = {
        isBackwards: isBackwards,
        rendering: null,
        renderingStartTime: 0,
        last: lastContentRow,
        tail: tail,
        tailMode: tailMode,
        treeForkCount: treeForkCount
      })
    : ((renderState.isBackwards = isBackwards),
      (renderState.rendering = null),
      (renderState.renderingStartTime = 0),
      (renderState.last = lastContentRow),
      (renderState.tail = tail),
      (renderState.tailMode = tailMode),
      (renderState.treeForkCount = treeForkCount));
}
function updateSuspenseListComponent(current, workInProgress, renderLanes) {
  var nextProps = workInProgress.pendingProps,
    revealOrder = nextProps.revealOrder,
    tailMode = nextProps.tail;
  nextProps = nextProps.children;
  var suspenseContext = suspenseStackCursor.current,
    shouldForceFallback = 0 !== (suspenseContext & 2);
  shouldForceFallback
    ? ((suspenseContext = (suspenseContext & 1) | 2),
      (workInProgress.flags |= 128))
    : (suspenseContext &= 1);
  push(suspenseStackCursor, suspenseContext);
  reconcileChildren(current, workInProgress, nextProps, renderLanes);
  nextProps = isHydrating ? treeForkCount : 0;
  if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
    a: for (current = workInProgress.child; null !== current; ) {
      if (13 === current.tag)
        null !== current.memoizedState &&
          scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
      else if (19 === current.tag)
        scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
      else if (null !== current.child) {
        current.child.return = current;
        current = current.child;
        continue;
      }
      if (current === workInProgress) break a;
      for (; null === current.sibling; ) {
        if (null === current.return || current.return === workInProgress)
          break a;
        current = current.return;
      }
      current.sibling.return = current.return;
      current = current.sibling;
    }
  switch (revealOrder) {
    case "forwards":
      renderLanes = workInProgress.child;
      for (revealOrder = null; null !== renderLanes; )
        (current = renderLanes.alternate),
          null !== current &&
            null === findFirstSuspended(current) &&
            (revealOrder = renderLanes),
          (renderLanes = renderLanes.sibling);
      renderLanes = revealOrder;
      null === renderLanes
        ? ((revealOrder = workInProgress.child), (workInProgress.child = null))
        : ((revealOrder = renderLanes.sibling), (renderLanes.sibling = null));
      initSuspenseListRenderState(
        workInProgress,
        !1,
        revealOrder,
        renderLanes,
        tailMode,
        nextProps
      );
      break;
    case "backwards":
    case "unstable_legacy-backwards":
      renderLanes = null;
      revealOrder = workInProgress.child;
      for (workInProgress.child = null; null !== revealOrder; ) {
        current = revealOrder.alternate;
        if (null !== current && null === findFirstSuspended(current)) {
          workInProgress.child = revealOrder;
          break;
        }
        current = revealOrder.sibling;
        revealOrder.sibling = renderLanes;
        renderLanes = revealOrder;
        revealOrder = current;
      }
      initSuspenseListRenderState(
        workInProgress,
        !0,
        renderLanes,
        null,
        tailMode,
        nextProps
      );
      break;
    case "together":
      initSuspenseListRenderState(
        workInProgress,
        !1,
        null,
        null,
        void 0,
        nextProps
      );
      break;
    default:
      workInProgress.memoizedState = null;
  }
  return workInProgress.child;
}
function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
  null !== current && (workInProgress.dependencies = current.dependencies);
  workInProgressRootSkippedLanes |= workInProgress.lanes;
  if (0 === (renderLanes & workInProgress.childLanes))
    if (null !== current) {
      if (
        (propagateParentContextChanges(
          current,
          workInProgress,
          renderLanes,
          !1
        ),
        0 === (renderLanes & workInProgress.childLanes))
      )
        return null;
    } else return null;
  if (null !== current && workInProgress.child !== current.child)
    throw Error(formatProdErrorMessage(153));
  if (null !== workInProgress.child) {
    current = workInProgress.child;
    renderLanes = createWorkInProgress(current, current.pendingProps);
    workInProgress.child = renderLanes;
    for (renderLanes.return = workInProgress; null !== current.sibling; )
      (current = current.sibling),
        (renderLanes = renderLanes.sibling =
          createWorkInProgress(current, current.pendingProps)),
        (renderLanes.return = workInProgress);
    renderLanes.sibling = null;
  }
  return workInProgress.child;
}
function checkScheduledUpdateOrContext(current, renderLanes) {
  if (0 !== (current.lanes & renderLanes)) return !0;
  current = current.dependencies;
  return null !== current && checkIfContextChanged(current) ? !0 : !1;
}
function attemptEarlyBailoutIfNoScheduledUpdate(
  current,
  workInProgress,
  renderLanes
) {
  switch (workInProgress.tag) {
    case 3:
      pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
      pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
      resetHydrationState();
      break;
    case 27:
    case 5:
      pushHostContext(workInProgress);
      break;
    case 4:
      pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
      break;
    case 10:
      pushProvider(
        workInProgress,
        workInProgress.type,
        workInProgress.memoizedProps.value
      );
      break;
    case 31:
      if (null !== workInProgress.memoizedState)
        return (
          (workInProgress.flags |= 128),
          pushDehydratedActivitySuspenseHandler(workInProgress),
          null
        );
      break;
    case 13:
      var state$102 = workInProgress.memoizedState;
      if (null !== state$102) {
        if (null !== state$102.dehydrated)
          return (
            pushPrimaryTreeSuspenseHandler(workInProgress),
            (workInProgress.flags |= 128),
            null
          );
        if (0 !== (renderLanes & workInProgress.child.childLanes))
          return updateSuspenseComponent(current, workInProgress, renderLanes);
        pushPrimaryTreeSuspenseHandler(workInProgress);
        current = bailoutOnAlreadyFinishedWork(
          current,
          workInProgress,
          renderLanes
        );
        return null !== current ? current.sibling : null;
      }
      pushPrimaryTreeSuspenseHandler(workInProgress);
      break;
    case 19:
      var didSuspendBefore = 0 !== (current.flags & 128);
      state$102 = 0 !== (renderLanes & workInProgress.childLanes);
      state$102 ||
        (propagateParentContextChanges(
          current,
          workInProgress,
          renderLanes,
          !1
        ),
        (state$102 = 0 !== (renderLanes & workInProgress.childLanes)));
      if (didSuspendBefore) {
        if (state$102)
          return updateSuspenseListComponent(
            current,
            workInProgress,
            renderLanes
          );
        workInProgress.flags |= 128;
      }
      didSuspendBefore = workInProgress.memoizedState;
      null !== didSuspendBefore &&
        ((didSuspendBefore.rendering = null),
        (didSuspendBefore.tail = null),
        (didSuspendBefore.lastEffect = null));
      push(suspenseStackCursor, suspenseStackCursor.current);
      if (state$102) break;
      else return null;
    case 22:
      return (
        (workInProgress.lanes = 0),
        updateOffscreenComponent(
          current,
          workInProgress,
          renderLanes,
          workInProgress.pendingProps
        )
      );
    case 24:
      pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
  }
  return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
}
function beginWork(current, workInProgress, renderLanes) {
  if (null !== current)
    if (current.memoizedProps !== workInProgress.pendingProps)
      didReceiveUpdate = !0;
    else {
      if (
        !checkScheduledUpdateOrContext(current, renderLanes) &&
        0 === (workInProgress.flags & 128)
      )
        return (
          (didReceiveUpdate = !1),
          attemptEarlyBailoutIfNoScheduledUpdate(
            current,
            workInProgress,
            renderLanes
          )
        );
      didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
    }
  else
    (didReceiveUpdate = !1),
      isHydrating &&
        0 !== (workInProgress.flags & 1048576) &&
        pushTreeId(workInProgress, treeForkCount, workInProgress.index);
  workInProgress.lanes = 0;
  switch (workInProgress.tag) {
    case 16:
      a: {
        var props = workInProgress.pendingProps;
        current = resolveLazy(workInProgress.elementType);
        workInProgress.type = current;
        if ("function" === typeof current)
          shouldConstruct(current)
            ? ((props = resolveClassComponentProps(current, props)),
              (workInProgress.tag = 1),
              (workInProgress = updateClassComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              )))
            : ((workInProgress.tag = 0),
              (workInProgress = updateFunctionComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              )));
        else {
          if (void 0 !== current && null !== current) {
            var $$typeof = current.$$typeof;
            if ($$typeof === REACT_FORWARD_REF_TYPE) {
              workInProgress.tag = 11;
              workInProgress = updateForwardRef(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              );
              break a;
            } else if ($$typeof === REACT_MEMO_TYPE) {
              workInProgress.tag = 14;
              workInProgress = updateMemoComponent(
                null,
                workInProgress,
                current,
                props,
                renderLanes
              );
              break a;
            }
          }
          workInProgress = getComponentNameFromType(current) || current;
          throw Error(formatProdErrorMessage(306, workInProgress, ""));
        }
      }
      return workInProgress;
    case 0:
      return updateFunctionComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 1:
      return (
        (props = workInProgress.type),
        ($$typeof = resolveClassComponentProps(
          props,
          workInProgress.pendingProps
        )),
        updateClassComponent(
          current,
          workInProgress,
          props,
          $$typeof,
          renderLanes
        )
      );
    case 3:
      a: {
        pushHostContainer(
          workInProgress,
          workInProgress.stateNode.containerInfo
        );
        if (null === current) throw Error(formatProdErrorMessage(387));
        props = workInProgress.pendingProps;
        var prevState = workInProgress.memoizedState;
        $$typeof = prevState.element;
        cloneUpdateQueue(current, workInProgress);
        processUpdateQueue(workInProgress, props, null, renderLanes);
        var nextState = workInProgress.memoizedState;
        props = nextState.cache;
        pushProvider(workInProgress, CacheContext, props);
        props !== prevState.cache &&
          propagateContextChanges(
            workInProgress,
            [CacheContext],
            renderLanes,
            !0
          );
        suspendIfUpdateReadFromEntangledAsyncAction();
        props = nextState.element;
        if (prevState.isDehydrated)
          if (
            ((prevState = {
              element: props,
              isDehydrated: !1,
              cache: nextState.cache
            }),
            (workInProgress.updateQueue.baseState = prevState),
            (workInProgress.memoizedState = prevState),
            workInProgress.flags & 256)
          ) {
            workInProgress = mountHostRootWithoutHydrating(
              current,
              workInProgress,
              props,
              renderLanes
            );
            break a;
          } else if (props !== $$typeof) {
            $$typeof = createCapturedValueAtFiber(
              Error(formatProdErrorMessage(424)),
              workInProgress
            );
            queueHydrationError($$typeof);
            workInProgress = mountHostRootWithoutHydrating(
              current,
              workInProgress,
              props,
              renderLanes
            );
            break a;
          } else {
            current = workInProgress.stateNode.containerInfo;
            switch (current.nodeType) {
              case 9:
                current = current.body;
                break;
              default:
                current =
                  "HTML" === current.nodeName
                    ? current.ownerDocument.body
                    : current;
            }
            nextHydratableInstance = getNextHydratable(current.firstChild);
            hydrationParentFiber = workInProgress;
            isHydrating = !0;
            hydrationErrors = null;
            rootOrSingletonContext = !0;
            renderLanes = mountChildFibers(
              workInProgress,
              null,
              props,
              renderLanes
            );
            for (workInProgress.child = renderLanes; renderLanes; )
              (renderLanes.flags = (renderLanes.flags & -3) | 4096),
                (renderLanes = renderLanes.sibling);
          }
        else {
          resetHydrationState();
          if (props === $$typeof) {
            workInProgress = bailoutOnAlreadyFinishedWork(
              current,
              workInProgress,
              renderLanes
            );
            break a;
          }
          reconcileChildren(current, workInProgress, props, renderLanes);
        }
        workInProgress = workInProgress.child;
      }
      return workInProgress;
    case 26:
      return (
        markRef(current, workInProgress),
        null === current
          ? (renderLanes = getResource(
              workInProgress.type,
              null,
              workInProgress.pendingProps,
              null
            ))
            ? (workInProgress.memoizedState = renderLanes)
            : isHydrating ||
              ((renderLanes = workInProgress.type),
              (current = workInProgress.pendingProps),
              (props = getOwnerDocumentFromRootContainer(
                rootInstanceStackCursor.current
              ).createElement(renderLanes)),
              (props[internalInstanceKey] = workInProgress),
              (props[internalPropsKey] = current),
              setInitialProperties(props, renderLanes, current),
              markNodeAsHoistable(props),
              (workInProgress.stateNode = props))
          : (workInProgress.memoizedState = getResource(
              workInProgress.type,
              current.memoizedProps,
              workInProgress.pendingProps,
              current.memoizedState
            )),
        null
      );
    case 27:
      return (
        pushHostContext(workInProgress),
        null === current &&
          isHydrating &&
          ((props = workInProgress.stateNode =
            resolveSingletonInstance(
              workInProgress.type,
              workInProgress.pendingProps,
              rootInstanceStackCursor.current
            )),
          (hydrationParentFiber = workInProgress),
          (rootOrSingletonContext = !0),
          ($$typeof = nextHydratableInstance),
          isSingletonScope(workInProgress.type)
            ? ((previousHydratableOnEnteringScopedSingleton = $$typeof),
              (nextHydratableInstance = getNextHydratable(props.firstChild)))
            : (nextHydratableInstance = $$typeof)),
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        markRef(current, workInProgress),
        null === current && (workInProgress.flags |= 4194304),
        workInProgress.child
      );
    case 5:
      if (null === current && isHydrating) {
        if (($$typeof = props = nextHydratableInstance))
          (props = canHydrateInstance(
            props,
            workInProgress.type,
            workInProgress.pendingProps,
            rootOrSingletonContext
          )),
            null !== props
              ? ((workInProgress.stateNode = props),
                (hydrationParentFiber = workInProgress),
                (nextHydratableInstance = getNextHydratable(props.firstChild)),
                (rootOrSingletonContext = !1),
                ($$typeof = !0))
              : ($$typeof = !1);
        $$typeof || throwOnHydrationMismatch(workInProgress);
      }
      pushHostContext(workInProgress);
      $$typeof = workInProgress.type;
      prevState = workInProgress.pendingProps;
      nextState = null !== current ? current.memoizedProps : null;
      props = prevState.children;
      shouldSetTextContent($$typeof, prevState)
        ? (props = null)
        : null !== nextState &&
          shouldSetTextContent($$typeof, nextState) &&
          (workInProgress.flags |= 32);
      null !== workInProgress.memoizedState &&
        (($$typeof = renderWithHooks(
          current,
          workInProgress,
          TransitionAwareHostComponent,
          null,
          null,
          renderLanes
        )),
        (HostTransitionContext._currentValue = $$typeof));
      markRef(current, workInProgress);
      reconcileChildren(current, workInProgress, props, renderLanes);
      return workInProgress.child;
    case 6:
      if (null === current && isHydrating) {
        if ((current = renderLanes = nextHydratableInstance))
          (renderLanes = canHydrateTextInstance(
            renderLanes,
            workInProgress.pendingProps,
            rootOrSingletonContext
          )),
            null !== renderLanes
              ? ((workInProgress.stateNode = renderLanes),
                (hydrationParentFiber = workInProgress),
                (nextHydratableInstance = null),
                (current = !0))
              : (current = !1);
        current || throwOnHydrationMismatch(workInProgress);
      }
      return null;
    case 13:
      return updateSuspenseComponent(current, workInProgress, renderLanes);
    case 4:
      return (
        pushHostContainer(
          workInProgress,
          workInProgress.stateNode.containerInfo
        ),
        (props = workInProgress.pendingProps),
        null === current
          ? (workInProgress.child = reconcileChildFibers(
              workInProgress,
              null,
              props,
              renderLanes
            ))
          : reconcileChildren(current, workInProgress, props, renderLanes),
        workInProgress.child
      );
    case 11:
      return updateForwardRef(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 7:
      return (
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps,
          renderLanes
        ),
        workInProgress.child
      );
    case 8:
      return (
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 12:
      return (
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 10:
      return (
        (props = workInProgress.pendingProps),
        pushProvider(workInProgress, workInProgress.type, props.value),
        reconcileChildren(current, workInProgress, props.children, renderLanes),
        workInProgress.child
      );
    case 9:
      return (
        ($$typeof = workInProgress.type._context),
        (props = workInProgress.pendingProps.children),
        prepareToReadContext(workInProgress),
        ($$typeof = readContext($$typeof)),
        (props = props($$typeof)),
        (workInProgress.flags |= 1),
        reconcileChildren(current, workInProgress, props, renderLanes),
        workInProgress.child
      );
    case 14:
      return updateMemoComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 15:
      return updateSimpleMemoComponent(
        current,
        workInProgress,
        workInProgress.type,
        workInProgress.pendingProps,
        renderLanes
      );
    case 19:
      return updateSuspenseListComponent(current, workInProgress, renderLanes);
    case 31:
      return updateActivityComponent(current, workInProgress, renderLanes);
    case 22:
      return updateOffscreenComponent(
        current,
        workInProgress,
        renderLanes,
        workInProgress.pendingProps
      );
    case 24:
      return (
        prepareToReadContext(workInProgress),
        (props = readContext(CacheContext)),
        null === current
          ? (($$typeof = peekCacheFromPool()),
            null === $$typeof &&
              (($$typeof = workInProgressRoot),
              (prevState = createCache()),
              ($$typeof.pooledCache = prevState),
              prevState.refCount++,
              null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes),
              ($$typeof = prevState)),
            (workInProgress.memoizedState = { parent: props, cache: $$typeof }),
            initializeUpdateQueue(workInProgress),
            pushProvider(workInProgress, CacheContext, $$typeof))
          : (0 !== (current.lanes & renderLanes) &&
              (cloneUpdateQueue(current, workInProgress),
              processUpdateQueue(workInProgress, null, null, renderLanes),
              suspendIfUpdateReadFromEntangledAsyncAction()),
            ($$typeof = current.memoizedState),
            (prevState = workInProgress.memoizedState),
            $$typeof.parent !== props
              ? (($$typeof = { parent: props, cache: props }),
                (workInProgress.memoizedState = $$typeof),
                0 === workInProgress.lanes &&
                  (workInProgress.memoizedState =
                    workInProgress.updateQueue.baseState =
                      $$typeof),
                pushProvider(workInProgress, CacheContext, props))
              : ((props = prevState.cache),
                pushProvider(workInProgress, CacheContext, props),
                props !== $$typeof.cache &&
                  propagateContextChanges(
                    workInProgress,
                    [CacheContext],
                    renderLanes,
                    !0
                  ))),
        reconcileChildren(
          current,
          workInProgress,
          workInProgress.pendingProps.children,
          renderLanes
        ),
        workInProgress.child
      );
    case 29:
      throw workInProgress.pendingProps;
  }
  throw Error(formatProdErrorMessage(156, workInProgress.tag));
}
function markUpdate(workInProgress) {
  workInProgress.flags |= 4;
}
function preloadInstanceAndSuspendIfNeeded(
  workInProgress,
  type,
  oldProps,
  newProps,
  renderLanes
) {
  if ((type = 0 !== (workInProgress.mode & 32))) type = !1;
  if (type) {
    if (
      ((workInProgress.flags |= 16777216),
      (renderLanes & 335544128) === renderLanes)
    )
      if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
      else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
      else
        throw (
          ((suspendedThenable = noopSuspenseyCommitThenable),
          SuspenseyCommitException)
        );
  } else workInProgress.flags &= -16777217;
}
function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
  if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
    workInProgress.flags &= -16777217;
  else if (((workInProgress.flags |= 16777216), !preloadResource(resource)))
    if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
    else
      throw (
        ((suspendedThenable = noopSuspenseyCommitThenable),
        SuspenseyCommitException)
      );
}
function scheduleRetryEffect(workInProgress, retryQueue) {
  null !== retryQueue && (workInProgress.flags |= 4);
  workInProgress.flags & 16384 &&
    ((retryQueue =
      22 !== workInProgress.tag ? claimNextRetryLane() : 536870912),
    (workInProgress.lanes |= retryQueue),
    (workInProgressSuspendedRetryLanes |= retryQueue));
}
function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
  if (!isHydrating)
    switch (renderState.tailMode) {
      case "hidden":
        hasRenderedATailFallback = renderState.tail;
        for (var lastTailNode = null; null !== hasRenderedATailFallback; )
          null !== hasRenderedATailFallback.alternate &&
            (lastTailNode = hasRenderedATailFallback),
            (hasRenderedATailFallback = hasRenderedATailFallback.sibling);
        null === lastTailNode
          ? (renderState.tail = null)
          : (lastTailNode.sibling = null);
        break;
      case "collapsed":
        lastTailNode = renderState.tail;
        for (var lastTailNode$106 = null; null !== lastTailNode; )
          null !== lastTailNode.alternate && (lastTailNode$106 = lastTailNode),
            (lastTailNode = lastTailNode.sibling);
        null === lastTailNode$106
          ? hasRenderedATailFallback || null === renderState.tail
            ? (renderState.tail = null)
            : (renderState.tail.sibling = null)
          : (lastTailNode$106.sibling = null);
    }
}
function bubbleProperties(completedWork) {
  var didBailout =
      null !== completedWork.alternate &&
      completedWork.alternate.child === completedWork.child,
    newChildLanes = 0,
    subtreeFlags = 0;
  if (didBailout)
    for (var child$107 = completedWork.child; null !== child$107; )
      (newChildLanes |= child$107.lanes | child$107.childLanes),
        (subtreeFlags |= child$107.subtreeFlags & 65011712),
        (subtreeFlags |= child$107.flags & 65011712),
        (child$107.return = completedWork),
        (child$107 = child$107.sibling);
  else
    for (child$107 = completedWork.child; null !== child$107; )
      (newChildLanes |= child$107.lanes | child$107.childLanes),
        (subtreeFlags |= child$107.subtreeFlags),
        (subtreeFlags |= child$107.flags),
        (child$107.return = completedWork),
        (child$107 = child$107.sibling);
  completedWork.subtreeFlags |= subtreeFlags;
  completedWork.childLanes = newChildLanes;
  return didBailout;
}
function completeWork(current, workInProgress, renderLanes) {
  var newProps = workInProgress.pendingProps;
  popTreeContext(workInProgress);
  switch (workInProgress.tag) {
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return bubbleProperties(workInProgress), null;
    case 1:
      return bubbleProperties(workInProgress), null;
    case 3:
      renderLanes = workInProgress.stateNode;
      newProps = null;
      null !== current && (newProps = current.memoizedState.cache);
      workInProgress.memoizedState.cache !== newProps &&
        (workInProgress.flags |= 2048);
      popProvider(CacheContext);
      popHostContainer();
      renderLanes.pendingContext &&
        ((renderLanes.context = renderLanes.pendingContext),
        (renderLanes.pendingContext = null));
      if (null === current || null === current.child)
        popHydrationState(workInProgress)
          ? markUpdate(workInProgress)
          : null === current ||
            (current.memoizedState.isDehydrated &&
              0 === (workInProgress.flags & 256)) ||
            ((workInProgress.flags |= 1024),
            upgradeHydrationErrorsToRecoverable());
      bubbleProperties(workInProgress);
      return null;
    case 26:
      var type = workInProgress.type,
        nextResource = workInProgress.memoizedState;
      null === current
        ? (markUpdate(workInProgress),
          null !== nextResource
            ? (bubbleProperties(workInProgress),
              preloadResourceAndSuspendIfNeeded(workInProgress, nextResource))
            : (bubbleProperties(workInProgress),
              preloadInstanceAndSuspendIfNeeded(
                workInProgress,
                type,
                null,
                newProps,
                renderLanes
              )))
        : nextResource
          ? nextResource !== current.memoizedState
            ? (markUpdate(workInProgress),
              bubbleProperties(workInProgress),
              preloadResourceAndSuspendIfNeeded(workInProgress, nextResource))
            : (bubbleProperties(workInProgress),
              (workInProgress.flags &= -16777217))
          : ((current = current.memoizedProps),
            current !== newProps && markUpdate(workInProgress),
            bubbleProperties(workInProgress),
            preloadInstanceAndSuspendIfNeeded(
              workInProgress,
              type,
              current,
              newProps,
              renderLanes
            ));
      return null;
    case 27:
      popHostContext(workInProgress);
      renderLanes = rootInstanceStackCursor.current;
      type = workInProgress.type;
      if (null !== current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if (!newProps) {
          if (null === workInProgress.stateNode)
            throw Error(formatProdErrorMessage(166));
          bubbleProperties(workInProgress);
          return null;
        }
        current = contextStackCursor.current;
        popHydrationState(workInProgress)
          ? prepareToHydrateHostInstance(workInProgress, current)
          : ((current = resolveSingletonInstance(type, newProps, renderLanes)),
            (workInProgress.stateNode = current),
            markUpdate(workInProgress));
      }
      bubbleProperties(workInProgress);
      return null;
    case 5:
      popHostContext(workInProgress);
      type = workInProgress.type;
      if (null !== current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if (!newProps) {
          if (null === workInProgress.stateNode)
            throw Error(formatProdErrorMessage(166));
          bubbleProperties(workInProgress);
          return null;
        }
        nextResource = contextStackCursor.current;
        if (popHydrationState(workInProgress))
          prepareToHydrateHostInstance(workInProgress, nextResource);
        else {
          var ownerDocument = getOwnerDocumentFromRootContainer(
            rootInstanceStackCursor.current
          );
          switch (nextResource) {
            case 1:
              nextResource = ownerDocument.createElementNS(
                "http://www.w3.org/2000/svg",
                type
              );
              break;
            case 2:
              nextResource = ownerDocument.createElementNS(
                "http://www.w3.org/1998/Math/MathML",
                type
              );
              break;
            default:
              switch (type) {
                case "svg":
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/2000/svg",
                    type
                  );
                  break;
                case "math":
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/1998/Math/MathML",
                    type
                  );
                  break;
                case "script":
                  nextResource = ownerDocument.createElement("div");
                  nextResource.innerHTML = "<script>\x3c/script>";
                  nextResource = nextResource.removeChild(
                    nextResource.firstChild
                  );
                  break;
                case "select":
                  nextResource =
                    "string" === typeof newProps.is
                      ? ownerDocument.createElement("select", {
                          is: newProps.is
                        })
                      : ownerDocument.createElement("select");
                  newProps.multiple
                    ? (nextResource.multiple = !0)
                    : newProps.size && (nextResource.size = newProps.size);
                  break;
                default:
                  nextResource =
                    "string" === typeof newProps.is
                      ? ownerDocument.createElement(type, { is: newProps.is })
                      : ownerDocument.createElement(type);
              }
          }
          nextResource[internalInstanceKey] = workInProgress;
          nextResource[internalPropsKey] = newProps;
          a: for (
            ownerDocument = workInProgress.child;
            null !== ownerDocument;

          ) {
            if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
              nextResource.appendChild(ownerDocument.stateNode);
            else if (
              4 !== ownerDocument.tag &&
              27 !== ownerDocument.tag &&
              null !== ownerDocument.child
            ) {
              ownerDocument.child.return = ownerDocument;
              ownerDocument = ownerDocument.child;
              continue;
            }
            if (ownerDocument === workInProgress) break a;
            for (; null === ownerDocument.sibling; ) {
              if (
                null === ownerDocument.return ||
                ownerDocument.return === workInProgress
              )
                break a;
              ownerDocument = ownerDocument.return;
            }
            ownerDocument.sibling.return = ownerDocument.return;
            ownerDocument = ownerDocument.sibling;
          }
          workInProgress.stateNode = nextResource;
          a: switch (
            (setInitialProperties(nextResource, type, newProps), type)
          ) {
            case "button":
            case "input":
            case "select":
            case "textarea":
              newProps = !!newProps.autoFocus;
              break a;
            case "img":
              newProps = !0;
              break a;
            default:
              newProps = !1;
          }
          newProps && markUpdate(workInProgress);
        }
      }
      bubbleProperties(workInProgress);
      preloadInstanceAndSuspendIfNeeded(
        workInProgress,
        workInProgress.type,
        null === current ? null : current.memoizedProps,
        workInProgress.pendingProps,
        renderLanes
      );
      return null;
    case 6:
      if (current && null != workInProgress.stateNode)
        current.memoizedProps !== newProps && markUpdate(workInProgress);
      else {
        if ("string" !== typeof newProps && null === workInProgress.stateNode)
          throw Error(formatProdErrorMessage(166));
        current = rootInstanceStackCursor.current;
        if (popHydrationState(workInProgress)) {
          current = workInProgress.stateNode;
          renderLanes = workInProgress.memoizedProps;
          newProps = null;
          type = hydrationParentFiber;
          if (null !== type)
            switch (type.tag) {
              case 27:
              case 5:
                newProps = type.memoizedProps;
            }
          current[internalInstanceKey] = workInProgress;
          current =
            current.nodeValue === renderLanes ||
            (null !== newProps && !0 === newProps.suppressHydrationWarning) ||
            checkForUnmatchedText(current.nodeValue, renderLanes)
              ? !0
              : !1;
          current || throwOnHydrationMismatch(workInProgress, !0);
        } else
          (current =
            getOwnerDocumentFromRootContainer(current).createTextNode(
              newProps
            )),
            (current[internalInstanceKey] = workInProgress),
            (workInProgress.stateNode = current);
      }
      bubbleProperties(workInProgress);
      return null;
    case 31:
      renderLanes = workInProgress.memoizedState;
      if (null === current || null !== current.memoizedState) {
        newProps = popHydrationState(workInProgress);
        if (null !== renderLanes) {
          if (null === current) {
            if (!newProps) throw Error(formatProdErrorMessage(318));
            current = workInProgress.memoizedState;
            current = null !== current ? current.dehydrated : null;
            if (!current) throw Error(formatProdErrorMessage(557));
            current[internalInstanceKey] = workInProgress;
          } else
            resetHydrationState(),
              0 === (workInProgress.flags & 128) &&
                (workInProgress.memoizedState = null),
              (workInProgress.flags |= 4);
          bubbleProperties(workInProgress);
          current = !1;
        } else
          (renderLanes = upgradeHydrationErrorsToRecoverable()),
            null !== current &&
              null !== current.memoizedState &&
              (current.memoizedState.hydrationErrors = renderLanes),
            (current = !0);
        if (!current) {
          if (workInProgress.flags & 256)
            return popSuspenseHandler(workInProgress), workInProgress;
          popSuspenseHandler(workInProgress);
          return null;
        }
        if (0 !== (workInProgress.flags & 128))
          throw Error(formatProdErrorMessage(558));
      }
      bubbleProperties(workInProgress);
      return null;
    case 13:
      newProps = workInProgress.memoizedState;
      if (
        null === current ||
        (null !== current.memoizedState &&
          null !== current.memoizedState.dehydrated)
      ) {
        type = popHydrationState(workInProgress);
        if (null !== newProps && null !== newProps.dehydrated) {
          if (null === current) {
            if (!type) throw Error(formatProdErrorMessage(318));
            type = workInProgress.memoizedState;
            type = null !== type ? type.dehydrated : null;
            if (!type) throw Error(formatProdErrorMessage(317));
            type[internalInstanceKey] = workInProgress;
          } else
            resetHydrationState(),
              0 === (workInProgress.flags & 128) &&
                (workInProgress.memoizedState = null),
              (workInProgress.flags |= 4);
          bubbleProperties(workInProgress);
          type = !1;
        } else
          (type = upgradeHydrationErrorsToRecoverable()),
            null !== current &&
              null !== current.memoizedState &&
              (current.memoizedState.hydrationErrors = type),
            (type = !0);
        if (!type) {
          if (workInProgress.flags & 256)
            return popSuspenseHandler(workInProgress), workInProgress;
          popSuspenseHandler(workInProgress);
          return null;
        }
      }
      popSuspenseHandler(workInProgress);
      if (0 !== (workInProgress.flags & 128))
        return (workInProgress.lanes = renderLanes), workInProgress;
      renderLanes = null !== newProps;
      current = null !== current && null !== current.memoizedState;
      renderLanes &&
        ((newProps = workInProgress.child),
        (type = null),
        null !== newProps.alternate &&
          null !== newProps.alternate.memoizedState &&
          null !== newProps.alternate.memoizedState.cachePool &&
          (type = newProps.alternate.memoizedState.cachePool.pool),
        (nextResource = null),
        null !== newProps.memoizedState &&
          null !== newProps.memoizedState.cachePool &&
          (nextResource = newProps.memoizedState.cachePool.pool),
        nextResource !== type && (newProps.flags |= 2048));
      renderLanes !== current &&
        renderLanes &&
        (workInProgress.child.flags |= 8192);
      scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
      bubbleProperties(workInProgress);
      return null;
    case 4:
      return (
        popHostContainer(),
        null === current &&
          listenToAllSupportedEvents(workInProgress.stateNode.containerInfo),
        bubbleProperties(workInProgress),
        null
      );
    case 10:
      return (
        popProvider(workInProgress.type), bubbleProperties(workInProgress), null
      );
    case 19:
      pop(suspenseStackCursor);
      newProps = workInProgress.memoizedState;
      if (null === newProps) return bubbleProperties(workInProgress), null;
      type = 0 !== (workInProgress.flags & 128);
      nextResource = newProps.rendering;
      if (null === nextResource)
        if (type) cutOffTailIfNeeded(newProps, !1);
        else {
          if (
            0 !== workInProgressRootExitStatus ||
            (null !== current && 0 !== (current.flags & 128))
          )
            for (current = workInProgress.child; null !== current; ) {
              nextResource = findFirstSuspended(current);
              if (null !== nextResource) {
                workInProgress.flags |= 128;
                cutOffTailIfNeeded(newProps, !1);
                current = nextResource.updateQueue;
                workInProgress.updateQueue = current;
                scheduleRetryEffect(workInProgress, current);
                workInProgress.subtreeFlags = 0;
                current = renderLanes;
                for (renderLanes = workInProgress.child; null !== renderLanes; )
                  resetWorkInProgress(renderLanes, current),
                    (renderLanes = renderLanes.sibling);
                push(
                  suspenseStackCursor,
                  (suspenseStackCursor.current & 1) | 2
                );
                isHydrating &&
                  pushTreeFork(workInProgress, newProps.treeForkCount);
                return workInProgress.child;
              }
              current = current.sibling;
            }
          null !== newProps.tail &&
            now() > workInProgressRootRenderTargetTime &&
            ((workInProgress.flags |= 128),
            (type = !0),
            cutOffTailIfNeeded(newProps, !1),
            (workInProgress.lanes = 4194304));
        }
      else {
        if (!type)
          if (
            ((current = findFirstSuspended(nextResource)), null !== current)
          ) {
            if (
              ((workInProgress.flags |= 128),
              (type = !0),
              (current = current.updateQueue),
              (workInProgress.updateQueue = current),
              scheduleRetryEffect(workInProgress, current),
              cutOffTailIfNeeded(newProps, !0),
              null === newProps.tail &&
                "hidden" === newProps.tailMode &&
                !nextResource.alternate &&
                !isHydrating)
            )
              return bubbleProperties(workInProgress), null;
          } else
            2 * now() - newProps.renderingStartTime >
              workInProgressRootRenderTargetTime &&
              536870912 !== renderLanes &&
              ((workInProgress.flags |= 128),
              (type = !0),
              cutOffTailIfNeeded(newProps, !1),
              (workInProgress.lanes = 4194304));
        newProps.isBackwards
          ? ((nextResource.sibling = workInProgress.child),
            (workInProgress.child = nextResource))
          : ((current = newProps.last),
            null !== current
              ? (current.sibling = nextResource)
              : (workInProgress.child = nextResource),
            (newProps.last = nextResource));
      }
      if (null !== newProps.tail)
        return (
          (current = newProps.tail),
          (newProps.rendering = current),
          (newProps.tail = current.sibling),
          (newProps.renderingStartTime = now()),
          (current.sibling = null),
          (renderLanes = suspenseStackCursor.current),
          push(
            suspenseStackCursor,
            type ? (renderLanes & 1) | 2 : renderLanes & 1
          ),
          isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount),
          current
        );
      bubbleProperties(workInProgress);
      return null;
    case 22:
    case 23:
      return (
        popSuspenseHandler(workInProgress),
        popHiddenContext(),
        (newProps = null !== workInProgress.memoizedState),
        null !== current
          ? (null !== current.memoizedState) !== newProps &&
            (workInProgress.flags |= 8192)
          : newProps && (workInProgress.flags |= 8192),
        newProps
          ? 0 !== (renderLanes & 536870912) &&
            0 === (workInProgress.flags & 128) &&
            (bubbleProperties(workInProgress),
            workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192))
          : bubbleProperties(workInProgress),
        (renderLanes = workInProgress.updateQueue),
        null !== renderLanes &&
          scheduleRetryEffect(workInProgress, renderLanes.retryQueue),
        (renderLanes = null),
        null !== current &&
          null !== current.memoizedState &&
          null !== current.memoizedState.cachePool &&
          (renderLanes = current.memoizedState.cachePool.pool),
        (newProps = null),
        null !== workInProgress.memoizedState &&
          null !== workInProgress.memoizedState.cachePool &&
          (newProps = workInProgress.memoizedState.cachePool.pool),
        newProps !== renderLanes && (workInProgress.flags |= 2048),
        null !== current && pop(resumedCache),
        null
      );
    case 24:
      return (
        (renderLanes = null),
        null !== current && (renderLanes = current.memoizedState.cache),
        workInProgress.memoizedState.cache !== renderLanes &&
          (workInProgress.flags |= 2048),
        popProvider(CacheContext),
        bubbleProperties(workInProgress),
        null
      );
    case 25:
      return null;
    case 30:
      return null;
  }
  throw Error(formatProdErrorMessage(156, workInProgress.tag));
}
function unwindWork(current, workInProgress) {
  popTreeContext(workInProgress);
  switch (workInProgress.tag) {
    case 1:
      return (
        (current = workInProgress.flags),
        current & 65536
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 3:
      return (
        popProvider(CacheContext),
        popHostContainer(),
        (current = workInProgress.flags),
        0 !== (current & 65536) && 0 === (current & 128)
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 26:
    case 27:
    case 5:
      return popHostContext(workInProgress), null;
    case 31:
      if (null !== workInProgress.memoizedState) {
        popSuspenseHandler(workInProgress);
        if (null === workInProgress.alternate)
          throw Error(formatProdErrorMessage(340));
        resetHydrationState();
      }
      current = workInProgress.flags;
      return current & 65536
        ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
        : null;
    case 13:
      popSuspenseHandler(workInProgress);
      current = workInProgress.memoizedState;
      if (null !== current && null !== current.dehydrated) {
        if (null === workInProgress.alternate)
          throw Error(formatProdErrorMessage(340));
        resetHydrationState();
      }
      current = workInProgress.flags;
      return current & 65536
        ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
        : null;
    case 19:
      return pop(suspenseStackCursor), null;
    case 4:
      return popHostContainer(), null;
    case 10:
      return popProvider(workInProgress.type), null;
    case 22:
    case 23:
      return (
        popSuspenseHandler(workInProgress),
        popHiddenContext(),
        null !== current && pop(resumedCache),
        (current = workInProgress.flags),
        current & 65536
          ? ((workInProgress.flags = (current & -65537) | 128), workInProgress)
          : null
      );
    case 24:
      return popProvider(CacheContext), null;
    case 25:
      return null;
    default:
      return null;
  }
}
function unwindInterruptedWork(current, interruptedWork) {
  popTreeContext(interruptedWork);
  switch (interruptedWork.tag) {
    case 3:
      popProvider(CacheContext);
      popHostContainer();
      break;
    case 26:
    case 27:
    case 5:
      popHostContext(interruptedWork);
      break;
    case 4:
      popHostContainer();
      break;
    case 31:
      null !== interruptedWork.memoizedState &&
        popSuspenseHandler(interruptedWork);
      break;
    case 13:
      popSuspenseHandler(interruptedWork);
      break;
    case 19:
      pop(suspenseStackCursor);
      break;
    case 10:
      popProvider(interruptedWork.type);
      break;
    case 22:
    case 23:
      popSuspenseHandler(interruptedWork);
      popHiddenContext();
      null !== current && pop(resumedCache);
      break;
    case 24:
      popProvider(CacheContext);
  }
}
function commitHookEffectListMount(flags, finishedWork) {
  try {
    var updateQueue = finishedWork.updateQueue,
      lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
    if (null !== lastEffect) {
      var firstEffect = lastEffect.next;
      updateQueue = firstEffect;
      do {
        if ((updateQueue.tag & flags) === flags) {
          lastEffect = void 0;
          var create = updateQueue.create,
            inst = updateQueue.inst;
          lastEffect = create();
          inst.destroy = lastEffect;
        }
        updateQueue = updateQueue.next;
      } while (updateQueue !== firstEffect);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitHookEffectListUnmount(
  flags,
  finishedWork,
  nearestMountedAncestor$jscomp$0
) {
  try {
    var updateQueue = finishedWork.updateQueue,
      lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
    if (null !== lastEffect) {
      var firstEffect = lastEffect.next;
      updateQueue = firstEffect;
      do {
        if ((updateQueue.tag & flags) === flags) {
          var inst = updateQueue.inst,
            destroy = inst.destroy;
          if (void 0 !== destroy) {
            inst.destroy = void 0;
            lastEffect = finishedWork;
            var nearestMountedAncestor = nearestMountedAncestor$jscomp$0,
              destroy_ = destroy;
            try {
              destroy_();
            } catch (error) {
              captureCommitPhaseError(
                lastEffect,
                nearestMountedAncestor,
                error
              );
            }
          }
        }
        updateQueue = updateQueue.next;
      } while (updateQueue !== firstEffect);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitClassCallbacks(finishedWork) {
  var updateQueue = finishedWork.updateQueue;
  if (null !== updateQueue) {
    var instance = finishedWork.stateNode;
    try {
      commitCallbacks(updateQueue, instance);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
}
function safelyCallComponentWillUnmount(
  current,
  nearestMountedAncestor,
  instance
) {
  instance.props = resolveClassComponentProps(
    current.type,
    current.memoizedProps
  );
  instance.state = current.memoizedState;
  try {
    instance.componentWillUnmount();
  } catch (error) {
    captureCommitPhaseError(current, nearestMountedAncestor, error);
  }
}
function safelyAttachRef(current, nearestMountedAncestor) {
  try {
    var ref = current.ref;
    if (null !== ref) {
      switch (current.tag) {
        case 26:
        case 27:
        case 5:
          var instanceToUse = current.stateNode;
          break;
        case 30:
          instanceToUse = current.stateNode;
          break;
        default:
          instanceToUse = current.stateNode;
      }
      "function" === typeof ref
        ? (current.refCleanup = ref(instanceToUse))
        : (ref.current = instanceToUse);
    }
  } catch (error) {
    captureCommitPhaseError(current, nearestMountedAncestor, error);
  }
}
function safelyDetachRef(current, nearestMountedAncestor) {
  var ref = current.ref,
    refCleanup = current.refCleanup;
  if (null !== ref)
    if ("function" === typeof refCleanup)
      try {
        refCleanup();
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      } finally {
        (current.refCleanup = null),
          (current = current.alternate),
          null != current && (current.refCleanup = null);
      }
    else if ("function" === typeof ref)
      try {
        ref(null);
      } catch (error$140) {
        captureCommitPhaseError(current, nearestMountedAncestor, error$140);
      }
    else ref.current = null;
}
function commitHostMount(finishedWork) {
  var type = finishedWork.type,
    props = finishedWork.memoizedProps,
    instance = finishedWork.stateNode;
  try {
    a: switch (type) {
      case "button":
      case "input":
      case "select":
      case "textarea":
        props.autoFocus && instance.focus();
        break a;
      case "img":
        props.src
          ? (instance.src = props.src)
          : props.srcSet && (instance.srcset = props.srcSet);
    }
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function commitHostUpdate(finishedWork, newProps, oldProps) {
  try {
    var domElement = finishedWork.stateNode;
    updateProperties(domElement, finishedWork.type, oldProps, newProps);
    domElement[internalPropsKey] = newProps;
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
function isHostParent(fiber) {
  return (
    5 === fiber.tag ||
    3 === fiber.tag ||
    26 === fiber.tag ||
    (27 === fiber.tag && isSingletonScope(fiber.type)) ||
    4 === fiber.tag
  );
}
function getHostSibling(fiber) {
  a: for (;;) {
    for (; null === fiber.sibling; ) {
      if (null === fiber.return || isHostParent(fiber.return)) return null;
      fiber = fiber.return;
    }
    fiber.sibling.return = fiber.return;
    for (
      fiber = fiber.sibling;
      5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;

    ) {
      if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
      if (fiber.flags & 2) continue a;
      if (null === fiber.child || 4 === fiber.tag) continue a;
      else (fiber.child.return = fiber), (fiber = fiber.child);
    }
    if (!(fiber.flags & 2)) return fiber.stateNode;
  }
}
function insertOrAppendPlacementNodeIntoContainer(node, before, parent) {
  var tag = node.tag;
  if (5 === tag || 6 === tag)
    (node = node.stateNode),
      before
        ? (9 === parent.nodeType
            ? parent.body
            : "HTML" === parent.nodeName
              ? parent.ownerDocument.body
              : parent
          ).insertBefore(node, before)
        : ((before =
            9 === parent.nodeType
              ? parent.body
              : "HTML" === parent.nodeName
                ? parent.ownerDocument.body
                : parent),
          before.appendChild(node),
          (parent = parent._reactRootContainer),
          (null !== parent && void 0 !== parent) ||
            null !== before.onclick ||
            (before.onclick = noop$1));
  else if (
    4 !== tag &&
    (27 === tag &&
      isSingletonScope(node.type) &&
      ((parent = node.stateNode), (before = null)),
    (node = node.child),
    null !== node)
  )
    for (
      insertOrAppendPlacementNodeIntoContainer(node, before, parent),
        node = node.sibling;
      null !== node;

    )
      insertOrAppendPlacementNodeIntoContainer(node, before, parent),
        (node = node.sibling);
}
function insertOrAppendPlacementNode(node, before, parent) {
  var tag = node.tag;
  if (5 === tag || 6 === tag)
    (node = node.stateNode),
      before ? parent.insertBefore(node, before) : parent.appendChild(node);
  else if (
    4 !== tag &&
    (27 === tag && isSingletonScope(node.type) && (parent = node.stateNode),
    (node = node.child),
    null !== node)
  )
    for (
      insertOrAppendPlacementNode(node, before, parent), node = node.sibling;
      null !== node;

    )
      insertOrAppendPlacementNode(node, before, parent), (node = node.sibling);
}
function commitHostSingletonAcquisition(finishedWork) {
  var singleton = finishedWork.stateNode,
    props = finishedWork.memoizedProps;
  try {
    for (
      var type = finishedWork.type, attributes = singleton.attributes;
      attributes.length;

    )
      singleton.removeAttributeNode(attributes[0]);
    setInitialProperties(singleton, type, props);
    singleton[internalInstanceKey] = finishedWork;
    singleton[internalPropsKey] = props;
  } catch (error) {
    captureCommitPhaseError(finishedWork, finishedWork.return, error);
  }
}
var offscreenSubtreeIsHidden = !1,
  offscreenSubtreeWasHidden = !1,
  needsFormReset = !1,
  PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set,
  nextEffect = null;
function commitBeforeMutationEffects(root, firstChild) {
  root = root.containerInfo;
  eventsEnabled = _enabled;
  root = getActiveElementDeep(root);
  if (hasSelectionCapabilities(root)) {
    if ("selectionStart" in root)
      var JSCompiler_temp = {
        start: root.selectionStart,
        end: root.selectionEnd
      };
    else
      a: {
        JSCompiler_temp =
          ((JSCompiler_temp = root.ownerDocument) &&
            JSCompiler_temp.defaultView) ||
          window;
        var selection =
          JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
        if (selection && 0 !== selection.rangeCount) {
          JSCompiler_temp = selection.anchorNode;
          var anchorOffset = selection.anchorOffset,
            focusNode = selection.focusNode;
          selection = selection.focusOffset;
          try {
            JSCompiler_temp.nodeType, focusNode.nodeType;
          } catch (e$20) {
            JSCompiler_temp = null;
            break a;
          }
          var length = 0,
            start = -1,
            end = -1,
            indexWithinAnchor = 0,
            indexWithinFocus = 0,
            node = root,
            parentNode = null;
          b: for (;;) {
            for (var next; ; ) {
              node !== JSCompiler_temp ||
                (0 !== anchorOffset && 3 !== node.nodeType) ||
                (start = length + anchorOffset);
              node !== focusNode ||
                (0 !== selection && 3 !== node.nodeType) ||
                (end = length + selection);
              3 === node.nodeType && (length += node.nodeValue.length);
              if (null === (next = node.firstChild)) break;
              parentNode = node;
              node = next;
            }
            for (;;) {
              if (node === root) break b;
              parentNode === JSCompiler_temp &&
                ++indexWithinAnchor === anchorOffset &&
                (start = length);
              parentNode === focusNode &&
                ++indexWithinFocus === selection &&
                (end = length);
              if (null !== (next = node.nextSibling)) break;
              node = parentNode;
              parentNode = node.parentNode;
            }
            node = next;
          }
          JSCompiler_temp =
            -1 === start || -1 === end ? null : { start: start, end: end };
        } else JSCompiler_temp = null;
      }
    JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
  } else JSCompiler_temp = null;
  selectionInformation = { focusedElem: root, selectionRange: JSCompiler_temp };
  _enabled = !1;
  for (nextEffect = firstChild; null !== nextEffect; )
    if (
      ((firstChild = nextEffect),
      (root = firstChild.child),
      0 !== (firstChild.subtreeFlags & 1028) && null !== root)
    )
      (root.return = firstChild), (nextEffect = root);
    else
      for (; null !== nextEffect; ) {
        firstChild = nextEffect;
        focusNode = firstChild.alternate;
        root = firstChild.flags;
        switch (firstChild.tag) {
          case 0:
            if (
              0 !== (root & 4) &&
              ((root = firstChild.updateQueue),
              (root = null !== root ? root.events : null),
              null !== root)
            )
              for (
                JSCompiler_temp = 0;
                JSCompiler_temp < root.length;
                JSCompiler_temp++
              )
                (anchorOffset = root[JSCompiler_temp]),
                  (anchorOffset.ref.impl = anchorOffset.nextImpl);
            break;
          case 11:
          case 15:
            break;
          case 1:
            if (0 !== (root & 1024) && null !== focusNode) {
              root = void 0;
              JSCompiler_temp = firstChild;
              anchorOffset = focusNode.memoizedProps;
              focusNode = focusNode.memoizedState;
              selection = JSCompiler_temp.stateNode;
              try {
                var resolvedPrevProps = resolveClassComponentProps(
                  JSCompiler_temp.type,
                  anchorOffset
                );
                root = selection.getSnapshotBeforeUpdate(
                  resolvedPrevProps,
                  focusNode
                );
                selection.__reactInternalSnapshotBeforeUpdate = root;
              } catch (error) {
                captureCommitPhaseError(
                  JSCompiler_temp,
                  JSCompiler_temp.return,
                  error
                );
              }
            }
            break;
          case 3:
            if (0 !== (root & 1024))
              if (
                ((root = firstChild.stateNode.containerInfo),
                (JSCompiler_temp = root.nodeType),
                9 === JSCompiler_temp)
              )
                clearContainerSparingly(root);
              else if (1 === JSCompiler_temp)
                switch (root.nodeName) {
                  case "HEAD":
                  case "HTML":
                  case "BODY":
                    clearContainerSparingly(root);
                    break;
                  default:
                    root.textContent = "";
                }
            break;
          case 5:
          case 26:
          case 27:
          case 6:
          case 4:
          case 17:
            break;
          default:
            if (0 !== (root & 1024)) throw Error(formatProdErrorMessage(163));
        }
        root = firstChild.sibling;
        if (null !== root) {
          root.return = firstChild.return;
          nextEffect = root;
          break;
        }
        nextEffect = firstChild.return;
      }
}
function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
  var flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitHookEffectListMount(5, finishedWork);
      break;
    case 1:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      if (flags & 4)
        if (((finishedRoot = finishedWork.stateNode), null === current))
          try {
            finishedRoot.componentDidMount();
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        else {
          var prevProps = resolveClassComponentProps(
            finishedWork.type,
            current.memoizedProps
          );
          current = current.memoizedState;
          try {
            finishedRoot.componentDidUpdate(
              prevProps,
              current,
              finishedRoot.__reactInternalSnapshotBeforeUpdate
            );
          } catch (error$139) {
            captureCommitPhaseError(
              finishedWork,
              finishedWork.return,
              error$139
            );
          }
        }
      flags & 64 && commitClassCallbacks(finishedWork);
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
      break;
    case 3:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      if (
        flags & 64 &&
        ((finishedRoot = finishedWork.updateQueue), null !== finishedRoot)
      ) {
        current = null;
        if (null !== finishedWork.child)
          switch (finishedWork.child.tag) {
            case 27:
            case 5:
              current = finishedWork.child.stateNode;
              break;
            case 1:
              current = finishedWork.child.stateNode;
          }
        try {
          commitCallbacks(finishedRoot, current);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      break;
    case 27:
      null === current &&
        flags & 4 &&
        commitHostSingletonAcquisition(finishedWork);
    case 26:
    case 5:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      null === current && flags & 4 && commitHostMount(finishedWork);
      flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
      break;
    case 12:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      break;
    case 31:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
      break;
    case 13:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
      flags & 64 &&
        ((finishedRoot = finishedWork.memoizedState),
        null !== finishedRoot &&
          ((finishedRoot = finishedRoot.dehydrated),
          null !== finishedRoot &&
            ((finishedWork = retryDehydratedSuspenseBoundary.bind(
              null,
              finishedWork
            )),
            registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
      break;
    case 22:
      flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
      if (!flags) {
        current =
          (null !== current && null !== current.memoizedState) ||
          offscreenSubtreeWasHidden;
        prevProps = offscreenSubtreeIsHidden;
        var prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
        offscreenSubtreeIsHidden = flags;
        (offscreenSubtreeWasHidden = current) && !prevOffscreenSubtreeWasHidden
          ? recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              0 !== (finishedWork.subtreeFlags & 8772)
            )
          : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        offscreenSubtreeIsHidden = prevProps;
        offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
      }
      break;
    case 30:
      break;
    default:
      recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
  }
}
function detachFiberAfterEffects(fiber) {
  var alternate = fiber.alternate;
  null !== alternate &&
    ((fiber.alternate = null), detachFiberAfterEffects(alternate));
  fiber.child = null;
  fiber.deletions = null;
  fiber.sibling = null;
  5 === fiber.tag &&
    ((alternate = fiber.stateNode),
    null !== alternate && detachDeletedInstance(alternate));
  fiber.stateNode = null;
  fiber.return = null;
  fiber.dependencies = null;
  fiber.memoizedProps = null;
  fiber.memoizedState = null;
  fiber.pendingProps = null;
  fiber.stateNode = null;
  fiber.updateQueue = null;
}
var hostParent = null,
  hostParentIsContainer = !1;
function recursivelyTraverseDeletionEffects(
  finishedRoot,
  nearestMountedAncestor,
  parent
) {
  for (parent = parent.child; null !== parent; )
    commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent),
      (parent = parent.sibling);
}
function commitDeletionEffectsOnFiber(
  finishedRoot,
  nearestMountedAncestor,
  deletedFiber
) {
  if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
    try {
      injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
    } catch (err) {}
  switch (deletedFiber.tag) {
    case 26:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      deletedFiber.memoizedState
        ? deletedFiber.memoizedState.count--
        : deletedFiber.stateNode &&
          ((deletedFiber = deletedFiber.stateNode),
          deletedFiber.parentNode.removeChild(deletedFiber));
      break;
    case 27:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
      var prevHostParent = hostParent,
        prevHostParentIsContainer = hostParentIsContainer;
      isSingletonScope(deletedFiber.type) &&
        ((hostParent = deletedFiber.stateNode), (hostParentIsContainer = !1));
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      releaseSingletonInstance(deletedFiber.stateNode);
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      break;
    case 5:
      offscreenSubtreeWasHidden ||
        safelyDetachRef(deletedFiber, nearestMountedAncestor);
    case 6:
      prevHostParent = hostParent;
      prevHostParentIsContainer = hostParentIsContainer;
      hostParent = null;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      if (null !== hostParent)
        if (hostParentIsContainer)
          try {
            (9 === hostParent.nodeType
              ? hostParent.body
              : "HTML" === hostParent.nodeName
                ? hostParent.ownerDocument.body
                : hostParent
            ).removeChild(deletedFiber.stateNode);
          } catch (error) {
            captureCommitPhaseError(
              deletedFiber,
              nearestMountedAncestor,
              error
            );
          }
        else
          try {
            hostParent.removeChild(deletedFiber.stateNode);
          } catch (error) {
            captureCommitPhaseError(
              deletedFiber,
              nearestMountedAncestor,
              error
            );
          }
      break;
    case 18:
      null !== hostParent &&
        (hostParentIsContainer
          ? ((finishedRoot = hostParent),
            clearHydrationBoundary(
              9 === finishedRoot.nodeType
                ? finishedRoot.body
                : "HTML" === finishedRoot.nodeName
                  ? finishedRoot.ownerDocument.body
                  : finishedRoot,
              deletedFiber.stateNode
            ),
            retryIfBlockedOn(finishedRoot))
          : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
      break;
    case 4:
      prevHostParent = hostParent;
      prevHostParentIsContainer = hostParentIsContainer;
      hostParent = deletedFiber.stateNode.containerInfo;
      hostParentIsContainer = !0;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      hostParent = prevHostParent;
      hostParentIsContainer = prevHostParentIsContainer;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
      offscreenSubtreeWasHidden ||
        commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 1:
      offscreenSubtreeWasHidden ||
        (safelyDetachRef(deletedFiber, nearestMountedAncestor),
        (prevHostParent = deletedFiber.stateNode),
        "function" === typeof prevHostParent.componentWillUnmount &&
          safelyCallComponentWillUnmount(
            deletedFiber,
            nearestMountedAncestor,
            prevHostParent
          ));
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 21:
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      break;
    case 22:
      offscreenSubtreeWasHidden =
        (prevHostParent = offscreenSubtreeWasHidden) ||
        null !== deletedFiber.memoizedState;
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
      offscreenSubtreeWasHidden = prevHostParent;
      break;
    default:
      recursivelyTraverseDeletionEffects(
        finishedRoot,
        nearestMountedAncestor,
        deletedFiber
      );
  }
}
function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
  if (
    null === finishedWork.memoizedState &&
    ((finishedRoot = finishedWork.alternate),
    null !== finishedRoot &&
      ((finishedRoot = finishedRoot.memoizedState), null !== finishedRoot))
  ) {
    finishedRoot = finishedRoot.dehydrated;
    try {
      retryIfBlockedOn(finishedRoot);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
}
function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
  if (
    null === finishedWork.memoizedState &&
    ((finishedRoot = finishedWork.alternate),
    null !== finishedRoot &&
      ((finishedRoot = finishedRoot.memoizedState),
      null !== finishedRoot &&
        ((finishedRoot = finishedRoot.dehydrated), null !== finishedRoot)))
  )
    try {
      retryIfBlockedOn(finishedRoot);
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
}
function getRetryCache(finishedWork) {
  switch (finishedWork.tag) {
    case 31:
    case 13:
    case 19:
      var retryCache = finishedWork.stateNode;
      null === retryCache &&
        (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
      return retryCache;
    case 22:
      return (
        (finishedWork = finishedWork.stateNode),
        (retryCache = finishedWork._retryCache),
        null === retryCache &&
          (retryCache = finishedWork._retryCache = new PossiblyWeakSet()),
        retryCache
      );
    default:
      throw Error(formatProdErrorMessage(435, finishedWork.tag));
  }
}
function attachSuspenseRetryListeners(finishedWork, wakeables) {
  var retryCache = getRetryCache(finishedWork);
  wakeables.forEach(function (wakeable) {
    if (!retryCache.has(wakeable)) {
      retryCache.add(wakeable);
      var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
      wakeable.then(retry, retry);
    }
  });
}
function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber) {
  var deletions = parentFiber.deletions;
  if (null !== deletions)
    for (var i = 0; i < deletions.length; i++) {
      var childToDelete = deletions[i],
        root = root$jscomp$0,
        returnFiber = parentFiber,
        parent = returnFiber;
      a: for (; null !== parent; ) {
        switch (parent.tag) {
          case 27:
            if (isSingletonScope(parent.type)) {
              hostParent = parent.stateNode;
              hostParentIsContainer = !1;
              break a;
            }
            break;
          case 5:
            hostParent = parent.stateNode;
            hostParentIsContainer = !1;
            break a;
          case 3:
          case 4:
            hostParent = parent.stateNode.containerInfo;
            hostParentIsContainer = !0;
            break a;
        }
        parent = parent.return;
      }
      if (null === hostParent) throw Error(formatProdErrorMessage(160));
      commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
      hostParent = null;
      hostParentIsContainer = !1;
      root = childToDelete.alternate;
      null !== root && (root.return = null);
      childToDelete.return = null;
    }
  if (parentFiber.subtreeFlags & 13886)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitMutationEffectsOnFiber(parentFiber, root$jscomp$0),
        (parentFiber = parentFiber.sibling);
}
var currentHoistableRoot = null;
function commitMutationEffectsOnFiber(finishedWork, root) {
  var current = finishedWork.alternate,
    flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        (commitHookEffectListUnmount(3, finishedWork, finishedWork.return),
        commitHookEffectListMount(3, finishedWork),
        commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
      break;
    case 1:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      flags & 64 &&
        offscreenSubtreeIsHidden &&
        ((finishedWork = finishedWork.updateQueue),
        null !== finishedWork &&
          ((flags = finishedWork.callbacks),
          null !== flags &&
            ((current = finishedWork.shared.hiddenCallbacks),
            (finishedWork.shared.hiddenCallbacks =
              null === current ? flags : current.concat(flags)))));
      break;
    case 26:
      var hoistableRoot = currentHoistableRoot;
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      if (flags & 4) {
        var currentResource = null !== current ? current.memoizedState : null;
        flags = finishedWork.memoizedState;
        if (null === current)
          if (null === flags)
            if (null === finishedWork.stateNode) {
              a: {
                flags = finishedWork.type;
                current = finishedWork.memoizedProps;
                hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
                b: switch (flags) {
                  case "title":
                    currentResource =
                      hoistableRoot.getElementsByTagName("title")[0];
                    if (
                      !currentResource ||
                      currentResource[internalHoistableMarker] ||
                      currentResource[internalInstanceKey] ||
                      "http://www.w3.org/2000/svg" ===
                        currentResource.namespaceURI ||
                      currentResource.hasAttribute("itemprop")
                    )
                      (currentResource = hoistableRoot.createElement(flags)),
                        hoistableRoot.head.insertBefore(
                          currentResource,
                          hoistableRoot.querySelector("head > title")
                        );
                    setInitialProperties(currentResource, flags, current);
                    currentResource[internalInstanceKey] = finishedWork;
                    markNodeAsHoistable(currentResource);
                    flags = currentResource;
                    break a;
                  case "link":
                    var maybeNodes = getHydratableHoistableCache(
                      "link",
                      "href",
                      hoistableRoot
                    ).get(flags + (current.href || ""));
                    if (maybeNodes)
                      for (var i = 0; i < maybeNodes.length; i++)
                        if (
                          ((currentResource = maybeNodes[i]),
                          currentResource.getAttribute("href") ===
                            (null == current.href || "" === current.href
                              ? null
                              : current.href) &&
                            currentResource.getAttribute("rel") ===
                              (null == current.rel ? null : current.rel) &&
                            currentResource.getAttribute("title") ===
                              (null == current.title ? null : current.title) &&
                            currentResource.getAttribute("crossorigin") ===
                              (null == current.crossOrigin
                                ? null
                                : current.crossOrigin))
                        ) {
                          maybeNodes.splice(i, 1);
                          break b;
                        }
                    currentResource = hoistableRoot.createElement(flags);
                    setInitialProperties(currentResource, flags, current);
                    hoistableRoot.head.appendChild(currentResource);
                    break;
                  case "meta":
                    if (
                      (maybeNodes = getHydratableHoistableCache(
                        "meta",
                        "content",
                        hoistableRoot
                      ).get(flags + (current.content || "")))
                    )
                      for (i = 0; i < maybeNodes.length; i++)
                        if (
                          ((currentResource = maybeNodes[i]),
                          currentResource.getAttribute("content") ===
                            (null == current.content
                              ? null
                              : "" + current.content) &&
                            currentResource.getAttribute("name") ===
                              (null == current.name ? null : current.name) &&
                            currentResource.getAttribute("property") ===
                              (null == current.property
                                ? null
                                : current.property) &&
                            currentResource.getAttribute("http-equiv") ===
                              (null == current.httpEquiv
                                ? null
                                : current.httpEquiv) &&
                            currentResource.getAttribute("charset") ===
                              (null == current.charSet
                                ? null
                                : current.charSet))
                        ) {
                          maybeNodes.splice(i, 1);
                          break b;
                        }
                    currentResource = hoistableRoot.createElement(flags);
                    setInitialProperties(currentResource, flags, current);
                    hoistableRoot.head.appendChild(currentResource);
                    break;
                  default:
                    throw Error(formatProdErrorMessage(468, flags));
                }
                currentResource[internalInstanceKey] = finishedWork;
                markNodeAsHoistable(currentResource);
                flags = currentResource;
              }
              finishedWork.stateNode = flags;
            } else
              mountHoistable(
                hoistableRoot,
                finishedWork.type,
                finishedWork.stateNode
              );
          else
            finishedWork.stateNode = acquireResource(
              hoistableRoot,
              flags,
              finishedWork.memoizedProps
            );
        else
          currentResource !== flags
            ? (null === currentResource
                ? null !== current.stateNode &&
                  ((current = current.stateNode),
                  current.parentNode.removeChild(current))
                : currentResource.count--,
              null === flags
                ? mountHoistable(
                    hoistableRoot,
                    finishedWork.type,
                    finishedWork.stateNode
                  )
                : acquireResource(
                    hoistableRoot,
                    flags,
                    finishedWork.memoizedProps
                  ))
            : null === flags &&
              null !== finishedWork.stateNode &&
              commitHostUpdate(
                finishedWork,
                finishedWork.memoizedProps,
                current.memoizedProps
              );
      }
      break;
    case 27:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      null !== current &&
        flags & 4 &&
        commitHostUpdate(
          finishedWork,
          finishedWork.memoizedProps,
          current.memoizedProps
        );
      break;
    case 5:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 512 &&
        (offscreenSubtreeWasHidden ||
          null === current ||
          safelyDetachRef(current, current.return));
      if (finishedWork.flags & 32) {
        hoistableRoot = finishedWork.stateNode;
        try {
          setTextContent(hoistableRoot, "");
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      flags & 4 &&
        null != finishedWork.stateNode &&
        ((hoistableRoot = finishedWork.memoizedProps),
        commitHostUpdate(
          finishedWork,
          hoistableRoot,
          null !== current ? current.memoizedProps : hoistableRoot
        ));
      flags & 1024 && (needsFormReset = !0);
      break;
    case 6:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      if (flags & 4) {
        if (null === finishedWork.stateNode)
          throw Error(formatProdErrorMessage(162));
        flags = finishedWork.memoizedProps;
        current = finishedWork.stateNode;
        try {
          current.nodeValue = flags;
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      break;
    case 3:
      tagCaches = null;
      hoistableRoot = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(root.containerInfo);
      recursivelyTraverseMutationEffects(root, finishedWork);
      currentHoistableRoot = hoistableRoot;
      commitReconciliationEffects(finishedWork);
      if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
        try {
          retryIfBlockedOn(root.containerInfo);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      needsFormReset &&
        ((needsFormReset = !1), recursivelyResetForms(finishedWork));
      break;
    case 4:
      flags = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(
        finishedWork.stateNode.containerInfo
      );
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      currentHoistableRoot = flags;
      break;
    case 12:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      break;
    case 31:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        ((flags = finishedWork.updateQueue),
        null !== flags &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, flags)));
      break;
    case 13:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      finishedWork.child.flags & 8192 &&
        (null !== finishedWork.memoizedState) !==
          (null !== current && null !== current.memoizedState) &&
        (globalMostRecentFallbackTime = now());
      flags & 4 &&
        ((flags = finishedWork.updateQueue),
        null !== flags &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, flags)));
      break;
    case 22:
      hoistableRoot = null !== finishedWork.memoizedState;
      var wasHidden = null !== current && null !== current.memoizedState,
        prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden,
        prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
      offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || hoistableRoot;
      offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || wasHidden;
      recursivelyTraverseMutationEffects(root, finishedWork);
      offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
      offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
      commitReconciliationEffects(finishedWork);
      if (flags & 8192)
        a: for (
          root = finishedWork.stateNode,
            root._visibility = hoistableRoot
              ? root._visibility & -2
              : root._visibility | 1,
            hoistableRoot &&
              (null === current ||
                wasHidden ||
                offscreenSubtreeIsHidden ||
                offscreenSubtreeWasHidden ||
                recursivelyTraverseDisappearLayoutEffects(finishedWork)),
            current = null,
            root = finishedWork;
          ;

        ) {
          if (5 === root.tag || 26 === root.tag) {
            if (null === current) {
              wasHidden = current = root;
              try {
                if (((currentResource = wasHidden.stateNode), hoistableRoot))
                  (maybeNodes = currentResource.style),
                    "function" === typeof maybeNodes.setProperty
                      ? maybeNodes.setProperty("display", "none", "important")
                      : (maybeNodes.display = "none");
                else {
                  i = wasHidden.stateNode;
                  var styleProp = wasHidden.memoizedProps.style,
                    display =
                      void 0 !== styleProp &&
                      null !== styleProp &&
                      styleProp.hasOwnProperty("display")
                        ? styleProp.display
                        : null;
                  i.style.display =
                    null == display || "boolean" === typeof display
                      ? ""
                      : ("" + display).trim();
                }
              } catch (error) {
                captureCommitPhaseError(wasHidden, wasHidden.return, error);
              }
            }
          } else if (6 === root.tag) {
            if (null === current) {
              wasHidden = root;
              try {
                wasHidden.stateNode.nodeValue = hoistableRoot
                  ? ""
                  : wasHidden.memoizedProps;
              } catch (error) {
                captureCommitPhaseError(wasHidden, wasHidden.return, error);
              }
            }
          } else if (18 === root.tag) {
            if (null === current) {
              wasHidden = root;
              try {
                var instance = wasHidden.stateNode;
                hoistableRoot
                  ? hideOrUnhideDehydratedBoundary(instance, !0)
                  : hideOrUnhideDehydratedBoundary(wasHidden.stateNode, !1);
              } catch (error) {
                captureCommitPhaseError(wasHidden, wasHidden.return, error);
              }
            }
          } else if (
            ((22 !== root.tag && 23 !== root.tag) ||
              null === root.memoizedState ||
              root === finishedWork) &&
            null !== root.child
          ) {
            root.child.return = root;
            root = root.child;
            continue;
          }
          if (root === finishedWork) break a;
          for (; null === root.sibling; ) {
            if (null === root.return || root.return === finishedWork) break a;
            current === root && (current = null);
            root = root.return;
          }
          current === root && (current = null);
          root.sibling.return = root.return;
          root = root.sibling;
        }
      flags & 4 &&
        ((flags = finishedWork.updateQueue),
        null !== flags &&
          ((current = flags.retryQueue),
          null !== current &&
            ((flags.retryQueue = null),
            attachSuspenseRetryListeners(finishedWork, current))));
      break;
    case 19:
      recursivelyTraverseMutationEffects(root, finishedWork);
      commitReconciliationEffects(finishedWork);
      flags & 4 &&
        ((flags = finishedWork.updateQueue),
        null !== flags &&
          ((finishedWork.updateQueue = null),
          attachSuspenseRetryListeners(finishedWork, flags)));
      break;
    case 30:
      break;
    case 21:
      break;
    default:
      recursivelyTraverseMutationEffects(root, finishedWork),
        commitReconciliationEffects(finishedWork);
  }
}
function commitReconciliationEffects(finishedWork) {
  var flags = finishedWork.flags;
  if (flags & 2) {
    try {
      for (
        var hostParentFiber, parentFiber = finishedWork.return;
        null !== parentFiber;

      ) {
        if (isHostParent(parentFiber)) {
          hostParentFiber = parentFiber;
          break;
        }
        parentFiber = parentFiber.return;
      }
      if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
      switch (hostParentFiber.tag) {
        case 27:
          var parent = hostParentFiber.stateNode,
            before = getHostSibling(finishedWork);
          insertOrAppendPlacementNode(finishedWork, before, parent);
          break;
        case 5:
          var parent$141 = hostParentFiber.stateNode;
          hostParentFiber.flags & 32 &&
            (setTextContent(parent$141, ""), (hostParentFiber.flags &= -33));
          var before$142 = getHostSibling(finishedWork);
          insertOrAppendPlacementNode(finishedWork, before$142, parent$141);
          break;
        case 3:
        case 4:
          var parent$143 = hostParentFiber.stateNode.containerInfo,
            before$144 = getHostSibling(finishedWork);
          insertOrAppendPlacementNodeIntoContainer(
            finishedWork,
            before$144,
            parent$143
          );
          break;
        default:
          throw Error(formatProdErrorMessage(161));
      }
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
    finishedWork.flags &= -3;
  }
  flags & 4096 && (finishedWork.flags &= -4097);
}
function recursivelyResetForms(parentFiber) {
  if (parentFiber.subtreeFlags & 1024)
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var fiber = parentFiber;
      recursivelyResetForms(fiber);
      5 === fiber.tag && fiber.flags & 1024 && fiber.stateNode.reset();
      parentFiber = parentFiber.sibling;
    }
}
function recursivelyTraverseLayoutEffects(root, parentFiber) {
  if (parentFiber.subtreeFlags & 8772)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber),
        (parentFiber = parentFiber.sibling);
}
function recursivelyTraverseDisappearLayoutEffects(parentFiber) {
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var finishedWork = parentFiber;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
        recursivelyTraverseDisappearLayoutEffects(finishedWork);
        break;
      case 1:
        safelyDetachRef(finishedWork, finishedWork.return);
        var instance = finishedWork.stateNode;
        "function" === typeof instance.componentWillUnmount &&
          safelyCallComponentWillUnmount(
            finishedWork,
            finishedWork.return,
            instance
          );
        recursivelyTraverseDisappearLayoutEffects(finishedWork);
        break;
      case 27:
        releaseSingletonInstance(finishedWork.stateNode);
      case 26:
      case 5:
        safelyDetachRef(finishedWork, finishedWork.return);
        recursivelyTraverseDisappearLayoutEffects(finishedWork);
        break;
      case 22:
        null === finishedWork.memoizedState &&
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
        break;
      case 30:
        recursivelyTraverseDisappearLayoutEffects(finishedWork);
        break;
      default:
        recursivelyTraverseDisappearLayoutEffects(finishedWork);
    }
    parentFiber = parentFiber.sibling;
  }
}
function recursivelyTraverseReappearLayoutEffects(
  finishedRoot$jscomp$0,
  parentFiber,
  includeWorkInProgressEffects
) {
  includeWorkInProgressEffects =
    includeWorkInProgressEffects && 0 !== (parentFiber.subtreeFlags & 8772);
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var current = parentFiber.alternate,
      finishedRoot = finishedRoot$jscomp$0,
      finishedWork = parentFiber,
      flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        commitHookEffectListMount(4, finishedWork);
        break;
      case 1:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        current = finishedWork;
        finishedRoot = current.stateNode;
        if ("function" === typeof finishedRoot.componentDidMount)
          try {
            finishedRoot.componentDidMount();
          } catch (error) {
            captureCommitPhaseError(current, current.return, error);
          }
        current = finishedWork;
        finishedRoot = current.updateQueue;
        if (null !== finishedRoot) {
          var instance = current.stateNode;
          try {
            var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
            if (null !== hiddenCallbacks)
              for (
                finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0;
                finishedRoot < hiddenCallbacks.length;
                finishedRoot++
              )
                callCallback(hiddenCallbacks[finishedRoot], instance);
          } catch (error) {
            captureCommitPhaseError(current, current.return, error);
          }
        }
        includeWorkInProgressEffects &&
          flags & 64 &&
          commitClassCallbacks(finishedWork);
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 27:
        commitHostSingletonAcquisition(finishedWork);
      case 26:
      case 5:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        includeWorkInProgressEffects &&
          null === current &&
          flags & 4 &&
          commitHostMount(finishedWork);
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 12:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        break;
      case 31:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        includeWorkInProgressEffects &&
          flags & 4 &&
          commitActivityHydrationCallbacks(finishedRoot, finishedWork);
        break;
      case 13:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
        includeWorkInProgressEffects &&
          flags & 4 &&
          commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
        break;
      case 22:
        null === finishedWork.memoizedState &&
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
        safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 30:
        break;
      default:
        recursivelyTraverseReappearLayoutEffects(
          finishedRoot,
          finishedWork,
          includeWorkInProgressEffects
        );
    }
    parentFiber = parentFiber.sibling;
  }
}
function commitOffscreenPassiveMountEffects(current, finishedWork) {
  var previousCache = null;
  null !== current &&
    null !== current.memoizedState &&
    null !== current.memoizedState.cachePool &&
    (previousCache = current.memoizedState.cachePool.pool);
  current = null;
  null !== finishedWork.memoizedState &&
    null !== finishedWork.memoizedState.cachePool &&
    (current = finishedWork.memoizedState.cachePool.pool);
  current !== previousCache &&
    (null != current && current.refCount++,
    null != previousCache && releaseCache(previousCache));
}
function commitCachePassiveMountEffect(current, finishedWork) {
  current = null;
  null !== finishedWork.alternate &&
    (current = finishedWork.alternate.memoizedState.cache);
  finishedWork = finishedWork.memoizedState.cache;
  finishedWork !== current &&
    (finishedWork.refCount++, null != current && releaseCache(current));
}
function recursivelyTraversePassiveMountEffects(
  root,
  parentFiber,
  committedLanes,
  committedTransitions
) {
  if (parentFiber.subtreeFlags & 10256)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitPassiveMountOnFiber(
        root,
        parentFiber,
        committedLanes,
        committedTransitions
      ),
        (parentFiber = parentFiber.sibling);
}
function commitPassiveMountOnFiber(
  finishedRoot,
  finishedWork,
  committedLanes,
  committedTransitions
) {
  var flags = finishedWork.flags;
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      flags & 2048 && commitHookEffectListMount(9, finishedWork);
      break;
    case 1:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 3:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      flags & 2048 &&
        ((finishedRoot = null),
        null !== finishedWork.alternate &&
          (finishedRoot = finishedWork.alternate.memoizedState.cache),
        (finishedWork = finishedWork.memoizedState.cache),
        finishedWork !== finishedRoot &&
          (finishedWork.refCount++,
          null != finishedRoot && releaseCache(finishedRoot)));
      break;
    case 12:
      if (flags & 2048) {
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        finishedRoot = finishedWork.stateNode;
        try {
          var _finishedWork$memoize2 = finishedWork.memoizedProps,
            id = _finishedWork$memoize2.id,
            onPostCommit = _finishedWork$memoize2.onPostCommit;
          "function" === typeof onPostCommit &&
            onPostCommit(
              id,
              null === finishedWork.alternate ? "mount" : "update",
              finishedRoot.passiveEffectDuration,
              -0
            );
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      } else
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
      break;
    case 31:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 13:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      break;
    case 23:
      break;
    case 22:
      _finishedWork$memoize2 = finishedWork.stateNode;
      id = finishedWork.alternate;
      null !== finishedWork.memoizedState
        ? _finishedWork$memoize2._visibility & 2
          ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            )
          : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)
        : _finishedWork$memoize2._visibility & 2
          ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            )
          : ((_finishedWork$memoize2._visibility |= 2),
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              0 !== (finishedWork.subtreeFlags & 10256) || !1
            ));
      flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
      break;
    case 24:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
      flags & 2048 &&
        commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
      break;
    default:
      recursivelyTraversePassiveMountEffects(
        finishedRoot,
        finishedWork,
        committedLanes,
        committedTransitions
      );
  }
}
function recursivelyTraverseReconnectPassiveEffects(
  finishedRoot$jscomp$0,
  parentFiber,
  committedLanes$jscomp$0,
  committedTransitions$jscomp$0,
  includeWorkInProgressEffects
) {
  includeWorkInProgressEffects =
    includeWorkInProgressEffects &&
    (0 !== (parentFiber.subtreeFlags & 10256) || !1);
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    var finishedRoot = finishedRoot$jscomp$0,
      finishedWork = parentFiber,
      committedLanes = committedLanes$jscomp$0,
      committedTransitions = committedTransitions$jscomp$0,
      flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
        commitHookEffectListMount(8, finishedWork);
        break;
      case 23:
        break;
      case 22:
        var instance = finishedWork.stateNode;
        null !== finishedWork.memoizedState
          ? instance._visibility & 2
            ? recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              )
            : recursivelyTraverseAtomicPassiveEffects(
                finishedRoot,
                finishedWork
              )
          : ((instance._visibility |= 2),
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ));
        includeWorkInProgressEffects &&
          flags & 2048 &&
          commitOffscreenPassiveMountEffects(
            finishedWork.alternate,
            finishedWork
          );
        break;
      case 24:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
        includeWorkInProgressEffects &&
          flags & 2048 &&
          commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
        break;
      default:
        recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          includeWorkInProgressEffects
        );
    }
    parentFiber = parentFiber.sibling;
  }
}
function recursivelyTraverseAtomicPassiveEffects(
  finishedRoot$jscomp$0,
  parentFiber
) {
  if (parentFiber.subtreeFlags & 10256)
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var finishedRoot = finishedRoot$jscomp$0,
        finishedWork = parentFiber,
        flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 22:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          flags & 2048 &&
            commitOffscreenPassiveMountEffects(
              finishedWork.alternate,
              finishedWork
            );
          break;
        case 24:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          flags & 2048 &&
            commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        default:
          recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
      }
      parentFiber = parentFiber.sibling;
    }
}
var suspenseyCommitFlag = 8192;
function recursivelyAccumulateSuspenseyCommit(
  parentFiber,
  committedLanes,
  suspendedState
) {
  if (parentFiber.subtreeFlags & suspenseyCommitFlag)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      accumulateSuspenseyCommitOnFiber(
        parentFiber,
        committedLanes,
        suspendedState
      ),
        (parentFiber = parentFiber.sibling);
}
function accumulateSuspenseyCommitOnFiber(
  fiber,
  committedLanes,
  suspendedState
) {
  switch (fiber.tag) {
    case 26:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      fiber.flags & suspenseyCommitFlag &&
        null !== fiber.memoizedState &&
        suspendResource(
          suspendedState,
          currentHoistableRoot,
          fiber.memoizedState,
          fiber.memoizedProps
        );
      break;
    case 5:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      break;
    case 3:
    case 4:
      var previousHoistableRoot = currentHoistableRoot;
      currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
      currentHoistableRoot = previousHoistableRoot;
      break;
    case 22:
      null === fiber.memoizedState &&
        ((previousHoistableRoot = fiber.alternate),
        null !== previousHoistableRoot &&
        null !== previousHoistableRoot.memoizedState
          ? ((previousHoistableRoot = suspenseyCommitFlag),
            (suspenseyCommitFlag = 16777216),
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ),
            (suspenseyCommitFlag = previousHoistableRoot))
          : recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ));
      break;
    default:
      recursivelyAccumulateSuspenseyCommit(
        fiber,
        committedLanes,
        suspendedState
      );
  }
}
function detachAlternateSiblings(parentFiber) {
  var previousFiber = parentFiber.alternate;
  if (
    null !== previousFiber &&
    ((parentFiber = previousFiber.child), null !== parentFiber)
  ) {
    previousFiber.child = null;
    do
      (previousFiber = parentFiber.sibling),
        (parentFiber.sibling = null),
        (parentFiber = previousFiber);
    while (null !== parentFiber);
  }
}
function recursivelyTraversePassiveUnmountEffects(parentFiber) {
  var deletions = parentFiber.deletions;
  if (0 !== (parentFiber.flags & 16)) {
    if (null !== deletions)
      for (var i = 0; i < deletions.length; i++) {
        var childToDelete = deletions[i];
        nextEffect = childToDelete;
        commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
          childToDelete,
          parentFiber
        );
      }
    detachAlternateSiblings(parentFiber);
  }
  if (parentFiber.subtreeFlags & 10256)
    for (parentFiber = parentFiber.child; null !== parentFiber; )
      commitPassiveUnmountOnFiber(parentFiber),
        (parentFiber = parentFiber.sibling);
}
function commitPassiveUnmountOnFiber(finishedWork) {
  switch (finishedWork.tag) {
    case 0:
    case 11:
    case 15:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      finishedWork.flags & 2048 &&
        commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
      break;
    case 3:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    case 12:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    case 22:
      var instance = finishedWork.stateNode;
      null !== finishedWork.memoizedState &&
      instance._visibility & 2 &&
      (null === finishedWork.return || 13 !== finishedWork.return.tag)
        ? ((instance._visibility &= -3),
          recursivelyTraverseDisconnectPassiveEffects(finishedWork))
        : recursivelyTraversePassiveUnmountEffects(finishedWork);
      break;
    default:
      recursivelyTraversePassiveUnmountEffects(finishedWork);
  }
}
function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
  var deletions = parentFiber.deletions;
  if (0 !== (parentFiber.flags & 16)) {
    if (null !== deletions)
      for (var i = 0; i < deletions.length; i++) {
        var childToDelete = deletions[i];
        nextEffect = childToDelete;
        commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
          childToDelete,
          parentFiber
        );
      }
    detachAlternateSiblings(parentFiber);
  }
  for (parentFiber = parentFiber.child; null !== parentFiber; ) {
    deletions = parentFiber;
    switch (deletions.tag) {
      case 0:
      case 11:
      case 15:
        commitHookEffectListUnmount(8, deletions, deletions.return);
        recursivelyTraverseDisconnectPassiveEffects(deletions);
        break;
      case 22:
        i = deletions.stateNode;
        i._visibility & 2 &&
          ((i._visibility &= -3),
          recursivelyTraverseDisconnectPassiveEffects(deletions));
        break;
      default:
        recursivelyTraverseDisconnectPassiveEffects(deletions);
    }
    parentFiber = parentFiber.sibling;
  }
}
function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
  deletedSubtreeRoot,
  nearestMountedAncestor
) {
  for (; null !== nextEffect; ) {
    var fiber = nextEffect;
    switch (fiber.tag) {
      case 0:
      case 11:
      case 15:
        commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
        break;
      case 23:
      case 22:
        if (
          null !== fiber.memoizedState &&
          null !== fiber.memoizedState.cachePool
        ) {
          var cache = fiber.memoizedState.cachePool.pool;
          null != cache && cache.refCount++;
        }
        break;
      case 24:
        releaseCache(fiber.memoizedState.cache);
    }
    cache = fiber.child;
    if (null !== cache) (cache.return = fiber), (nextEffect = cache);
    else
      a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
        cache = nextEffect;
        var sibling = cache.sibling,
          returnFiber = cache.return;
        detachFiberAfterEffects(cache);
        if (cache === fiber) {
          nextEffect = null;
          break a;
        }
        if (null !== sibling) {
          sibling.return = returnFiber;
          nextEffect = sibling;
          break a;
        }
        nextEffect = returnFiber;
      }
  }
}
var DefaultAsyncDispatcher = {
    getCacheForType: function (resourceType) {
      var cache = readContext(CacheContext),
        cacheForType = cache.data.get(resourceType);
      void 0 === cacheForType &&
        ((cacheForType = resourceType()),
        cache.data.set(resourceType, cacheForType));
      return cacheForType;
    },
    cacheSignal: function () {
      return readContext(CacheContext).controller.signal;
    }
  },
  PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map,
  executionContext = 0,
  workInProgressRoot = null,
  workInProgress = null,
  workInProgressRootRenderLanes = 0,
  workInProgressSuspendedReason = 0,
  workInProgressThrownValue = null,
  workInProgressRootDidSkipSuspendedSiblings = !1,
  workInProgressRootIsPrerendering = !1,
  workInProgressRootDidAttachPingListener = !1,
  entangledRenderLanes = 0,
  workInProgressRootExitStatus = 0,
  workInProgressRootSkippedLanes = 0,
  workInProgressRootInterleavedUpdatedLanes = 0,
  workInProgressRootPingedLanes = 0,
  workInProgressDeferredLane = 0,
  workInProgressSuspendedRetryLanes = 0,
  workInProgressRootConcurrentErrors = null,
  workInProgressRootRecoverableErrors = null,
  workInProgressRootDidIncludeRecursiveRenderUpdate = !1,
  globalMostRecentFallbackTime = 0,
  globalMostRecentTransitionTime = 0,
  workInProgressRootRenderTargetTime = Infinity,
  workInProgressTransitions = null,
  legacyErrorBoundariesThatAlreadyFailed = null,
  pendingEffectsStatus = 0,
  pendingEffectsRoot = null,
  pendingFinishedWork = null,
  pendingEffectsLanes = 0,
  pendingEffectsRemainingLanes = 0,
  pendingPassiveTransitions = null,
  pendingRecoverableErrors = null,
  nestedUpdateCount = 0,
  rootWithNestedUpdates = null;
function requestUpdateLane() {
  return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes
    ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes
    : null !== ReactSharedInternals.T
      ? requestTransitionLane()
      : resolveUpdatePriority();
}
function requestDeferredLane() {
  if (0 === workInProgressDeferredLane)
    if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
      var lane = nextTransitionDeferredLane;
      nextTransitionDeferredLane <<= 1;
      0 === (nextTransitionDeferredLane & 3932160) &&
        (nextTransitionDeferredLane = 262144);
      workInProgressDeferredLane = lane;
    } else workInProgressDeferredLane = 536870912;
  lane = suspenseHandlerStackCursor.current;
  null !== lane && (lane.flags |= 32);
  return workInProgressDeferredLane;
}
function scheduleUpdateOnFiber(root, fiber, lane) {
  if (
    (root === workInProgressRoot &&
      (2 === workInProgressSuspendedReason ||
        9 === workInProgressSuspendedReason)) ||
    null !== root.cancelPendingCommit
  )
    prepareFreshStack(root, 0),
      markRootSuspended(
        root,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        !1
      );
  markRootUpdated$1(root, lane);
  if (0 === (executionContext & 2) || root !== workInProgressRoot)
    root === workInProgressRoot &&
      (0 === (executionContext & 2) &&
        (workInProgressRootInterleavedUpdatedLanes |= lane),
      4 === workInProgressRootExitStatus &&
        markRootSuspended(
          root,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          !1
        )),
      ensureRootIsScheduled(root);
}
function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
  if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
  var shouldTimeSlice =
      (!forceSync &&
        0 === (lanes & 127) &&
        0 === (lanes & root$jscomp$0.expiredLanes)) ||
      checkIfRootIsPrerendering(root$jscomp$0, lanes),
    exitStatus = shouldTimeSlice
      ? renderRootConcurrent(root$jscomp$0, lanes)
      : renderRootSync(root$jscomp$0, lanes, !0),
    renderWasConcurrent = shouldTimeSlice;
  do {
    if (0 === exitStatus) {
      workInProgressRootIsPrerendering &&
        !shouldTimeSlice &&
        markRootSuspended(root$jscomp$0, lanes, 0, !1);
      break;
    } else {
      forceSync = root$jscomp$0.current.alternate;
      if (
        renderWasConcurrent &&
        !isRenderConsistentWithExternalStores(forceSync)
      ) {
        exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
        renderWasConcurrent = !1;
        continue;
      }
      if (2 === exitStatus) {
        renderWasConcurrent = lanes;
        if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
          var JSCompiler_inline_result = 0;
        else
          (JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913),
            (JSCompiler_inline_result =
              0 !== JSCompiler_inline_result
                ? JSCompiler_inline_result
                : JSCompiler_inline_result & 536870912
                  ? 536870912
                  : 0);
        if (0 !== JSCompiler_inline_result) {
          lanes = JSCompiler_inline_result;
          a: {
            var root = root$jscomp$0;
            exitStatus = workInProgressRootConcurrentErrors;
            var wasRootDehydrated = root.current.memoizedState.isDehydrated;
            wasRootDehydrated &&
              (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
            JSCompiler_inline_result = renderRootSync(
              root,
              JSCompiler_inline_result,
              !1
            );
            if (2 !== JSCompiler_inline_result) {
              if (
                workInProgressRootDidAttachPingListener &&
                !wasRootDehydrated
              ) {
                root.errorRecoveryDisabledLanes |= renderWasConcurrent;
                workInProgressRootInterleavedUpdatedLanes |=
                  renderWasConcurrent;
                exitStatus = 4;
                break a;
              }
              renderWasConcurrent = workInProgressRootRecoverableErrors;
              workInProgressRootRecoverableErrors = exitStatus;
              null !== renderWasConcurrent &&
                (null === workInProgressRootRecoverableErrors
                  ? (workInProgressRootRecoverableErrors = renderWasConcurrent)
                  : workInProgressRootRecoverableErrors.push.apply(
                      workInProgressRootRecoverableErrors,
                      renderWasConcurrent
                    ));
            }
            exitStatus = JSCompiler_inline_result;
          }
          renderWasConcurrent = !1;
          if (2 !== exitStatus) continue;
        }
      }
      if (1 === exitStatus) {
        prepareFreshStack(root$jscomp$0, 0);
        markRootSuspended(root$jscomp$0, lanes, 0, !0);
        break;
      }
      a: {
        shouldTimeSlice = root$jscomp$0;
        renderWasConcurrent = exitStatus;
        switch (renderWasConcurrent) {
          case 0:
          case 1:
            throw Error(formatProdErrorMessage(345));
          case 4:
            if ((lanes & 4194048) !== lanes) break;
          case 6:
            markRootSuspended(
              shouldTimeSlice,
              lanes,
              workInProgressDeferredLane,
              !workInProgressRootDidSkipSuspendedSiblings
            );
            break a;
          case 2:
            workInProgressRootRecoverableErrors = null;
            break;
          case 3:
          case 5:
            break;
          default:
            throw Error(formatProdErrorMessage(329));
        }
        if (
          (lanes & 62914560) === lanes &&
          ((exitStatus = globalMostRecentFallbackTime + 300 - now()),
          10 < exitStatus)
        ) {
          markRootSuspended(
            shouldTimeSlice,
            lanes,
            workInProgressDeferredLane,
            !workInProgressRootDidSkipSuspendedSiblings
          );
          if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
          pendingEffectsLanes = lanes;
          shouldTimeSlice.timeoutHandle = scheduleTimeout(
            commitRootWhenReady.bind(
              null,
              shouldTimeSlice,
              forceSync,
              workInProgressRootRecoverableErrors,
              workInProgressTransitions,
              workInProgressRootDidIncludeRecursiveRenderUpdate,
              lanes,
              workInProgressDeferredLane,
              workInProgressRootInterleavedUpdatedLanes,
              workInProgressSuspendedRetryLanes,
              workInProgressRootDidSkipSuspendedSiblings,
              renderWasConcurrent,
              "Throttled",
              -0,
              0
            ),
            exitStatus
          );
          break a;
        }
        commitRootWhenReady(
          shouldTimeSlice,
          forceSync,
          workInProgressRootRecoverableErrors,
          workInProgressTransitions,
          workInProgressRootDidIncludeRecursiveRenderUpdate,
          lanes,
          workInProgressDeferredLane,
          workInProgressRootInterleavedUpdatedLanes,
          workInProgressSuspendedRetryLanes,
          workInProgressRootDidSkipSuspendedSiblings,
          renderWasConcurrent,
          null,
          -0,
          0
        );
      }
    }
    break;
  } while (1);
  ensureRootIsScheduled(root$jscomp$0);
}
function commitRootWhenReady(
  root,
  finishedWork,
  recoverableErrors,
  transitions,
  didIncludeRenderPhaseUpdate,
  lanes,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes,
  didSkipSuspendedSiblings,
  exitStatus,
  suspendedCommitReason,
  completedRenderStartTime,
  completedRenderEndTime
) {
  root.timeoutHandle = -1;
  suspendedCommitReason = finishedWork.subtreeFlags;
  if (
    suspendedCommitReason & 8192 ||
    16785408 === (suspendedCommitReason & 16785408)
  ) {
    suspendedCommitReason = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: noop$1
    };
    accumulateSuspenseyCommitOnFiber(
      finishedWork,
      lanes,
      suspendedCommitReason
    );
    var timeoutOffset =
      (lanes & 62914560) === lanes
        ? globalMostRecentFallbackTime - now()
        : (lanes & 4194048) === lanes
          ? globalMostRecentTransitionTime - now()
          : 0;
    timeoutOffset = waitForCommitToBeReady(
      suspendedCommitReason,
      timeoutOffset
    );
    if (null !== timeoutOffset) {
      pendingEffectsLanes = lanes;
      root.cancelPendingCommit = timeoutOffset(
        commitRoot.bind(
          null,
          root,
          finishedWork,
          lanes,
          recoverableErrors,
          transitions,
          didIncludeRenderPhaseUpdate,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes,
          exitStatus,
          suspendedCommitReason,
          null,
          completedRenderStartTime,
          completedRenderEndTime
        )
      );
      markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
      return;
    }
  }
  commitRoot(
    root,
    finishedWork,
    lanes,
    recoverableErrors,
    transitions,
    didIncludeRenderPhaseUpdate,
    spawnedLane,
    updatedLanes,
    suspendedRetryLanes
  );
}
function isRenderConsistentWithExternalStores(finishedWork) {
  for (var node = finishedWork; ; ) {
    var tag = node.tag;
    if (
      (0 === tag || 11 === tag || 15 === tag) &&
      node.flags & 16384 &&
      ((tag = node.updateQueue),
      null !== tag && ((tag = tag.stores), null !== tag))
    )
      for (var i = 0; i < tag.length; i++) {
        var check = tag[i],
          getSnapshot = check.getSnapshot;
        check = check.value;
        try {
          if (!objectIs(getSnapshot(), check)) return !1;
        } catch (error) {
          return !1;
        }
      }
    tag = node.child;
    if (node.subtreeFlags & 16384 && null !== tag)
      (tag.return = node), (node = tag);
    else {
      if (node === finishedWork) break;
      for (; null === node.sibling; ) {
        if (null === node.return || node.return === finishedWork) return !0;
        node = node.return;
      }
      node.sibling.return = node.return;
      node = node.sibling;
    }
  }
  return !0;
}
function markRootSuspended(
  root,
  suspendedLanes,
  spawnedLane,
  didAttemptEntireTree
) {
  suspendedLanes &= ~workInProgressRootPingedLanes;
  suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
  root.suspendedLanes |= suspendedLanes;
  root.pingedLanes &= ~suspendedLanes;
  didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
  didAttemptEntireTree = root.expirationTimes;
  for (var lanes = suspendedLanes; 0 < lanes; ) {
    var index$6 = 31 - clz32(lanes),
      lane = 1 << index$6;
    didAttemptEntireTree[index$6] = -1;
    lanes &= ~lane;
  }
  0 !== spawnedLane &&
    markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
}
function flushSyncWork$1() {
  return 0 === (executionContext & 6)
    ? (flushSyncWorkAcrossRoots_impl(0, !1), !1)
    : !0;
}
function resetWorkInProgressStack() {
  if (null !== workInProgress) {
    if (0 === workInProgressSuspendedReason)
      var interruptedWork = workInProgress.return;
    else
      (interruptedWork = workInProgress),
        (lastContextDependency = currentlyRenderingFiber$1 = null),
        resetHooksOnUnwind(interruptedWork),
        (thenableState$1 = null),
        (thenableIndexCounter$1 = 0),
        (interruptedWork = workInProgress);
    for (; null !== interruptedWork; )
      unwindInterruptedWork(interruptedWork.alternate, interruptedWork),
        (interruptedWork = interruptedWork.return);
    workInProgress = null;
  }
}
function prepareFreshStack(root, lanes) {
  var timeoutHandle = root.timeoutHandle;
  -1 !== timeoutHandle &&
    ((root.timeoutHandle = -1), cancelTimeout(timeoutHandle));
  timeoutHandle = root.cancelPendingCommit;
  null !== timeoutHandle &&
    ((root.cancelPendingCommit = null), timeoutHandle());
  pendingEffectsLanes = 0;
  resetWorkInProgressStack();
  workInProgressRoot = root;
  workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
  workInProgressRootRenderLanes = lanes;
  workInProgressSuspendedReason = 0;
  workInProgressThrownValue = null;
  workInProgressRootDidSkipSuspendedSiblings = !1;
  workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
  workInProgressRootDidAttachPingListener = !1;
  workInProgressSuspendedRetryLanes =
    workInProgressDeferredLane =
    workInProgressRootPingedLanes =
    workInProgressRootInterleavedUpdatedLanes =
    workInProgressRootSkippedLanes =
    workInProgressRootExitStatus =
      0;
  workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors =
    null;
  workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
  0 !== (lanes & 8) && (lanes |= lanes & 32);
  var allEntangledLanes = root.entangledLanes;
  if (0 !== allEntangledLanes)
    for (
      root = root.entanglements, allEntangledLanes &= lanes;
      0 < allEntangledLanes;

    ) {
      var index$4 = 31 - clz32(allEntangledLanes),
        lane = 1 << index$4;
      lanes |= root[index$4];
      allEntangledLanes &= ~lane;
    }
  entangledRenderLanes = lanes;
  finishQueueingConcurrentUpdates();
  return timeoutHandle;
}
function handleThrow(root, thrownValue) {
  currentlyRenderingFiber = null;
  ReactSharedInternals.H = ContextOnlyDispatcher;
  thrownValue === SuspenseException || thrownValue === SuspenseActionException
    ? ((thrownValue = getSuspendedThenable()),
      (workInProgressSuspendedReason = 3))
    : thrownValue === SuspenseyCommitException
      ? ((thrownValue = getSuspendedThenable()),
        (workInProgressSuspendedReason = 4))
      : (workInProgressSuspendedReason =
          thrownValue === SelectiveHydrationException
            ? 8
            : null !== thrownValue &&
                "object" === typeof thrownValue &&
                "function" === typeof thrownValue.then
              ? 6
              : 1);
  workInProgressThrownValue = thrownValue;
  null === workInProgress &&
    ((workInProgressRootExitStatus = 1),
    logUncaughtError(
      root,
      createCapturedValueAtFiber(thrownValue, root.current)
    ));
}
function shouldRemainOnPreviousScreen() {
  var handler = suspenseHandlerStackCursor.current;
  return null === handler
    ? !0
    : (workInProgressRootRenderLanes & 4194048) ===
        workInProgressRootRenderLanes
      ? null === shellBoundary
        ? !0
        : !1
      : (workInProgressRootRenderLanes & 62914560) ===
            workInProgressRootRenderLanes ||
          0 !== (workInProgressRootRenderLanes & 536870912)
        ? handler === shellBoundary
        : !1;
}
function pushDispatcher() {
  var prevDispatcher = ReactSharedInternals.H;
  ReactSharedInternals.H = ContextOnlyDispatcher;
  return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
}
function pushAsyncDispatcher() {
  var prevAsyncDispatcher = ReactSharedInternals.A;
  ReactSharedInternals.A = DefaultAsyncDispatcher;
  return prevAsyncDispatcher;
}
function renderDidSuspendDelayIfPossible() {
  workInProgressRootExitStatus = 4;
  workInProgressRootDidSkipSuspendedSiblings ||
    ((workInProgressRootRenderLanes & 4194048) !==
      workInProgressRootRenderLanes &&
      null !== suspenseHandlerStackCursor.current) ||
    (workInProgressRootIsPrerendering = !0);
  (0 === (workInProgressRootSkippedLanes & 134217727) &&
    0 === (workInProgressRootInterleavedUpdatedLanes & 134217727)) ||
    null === workInProgressRoot ||
    markRootSuspended(
      workInProgressRoot,
      workInProgressRootRenderLanes,
      workInProgressDeferredLane,
      !1
    );
}
function renderRootSync(root, lanes, shouldYieldForPrerendering) {
  var prevExecutionContext = executionContext;
  executionContext |= 2;
  var prevDispatcher = pushDispatcher(),
    prevAsyncDispatcher = pushAsyncDispatcher();
  if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes)
    (workInProgressTransitions = null), prepareFreshStack(root, lanes);
  lanes = !1;
  var exitStatus = workInProgressRootExitStatus;
  a: do
    try {
      if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
        var unitOfWork = workInProgress,
          thrownValue = workInProgressThrownValue;
        switch (workInProgressSuspendedReason) {
          case 8:
            resetWorkInProgressStack();
            exitStatus = 6;
            break a;
          case 3:
          case 2:
          case 9:
          case 6:
            null === suspenseHandlerStackCursor.current && (lanes = !0);
            var reason = workInProgressSuspendedReason;
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
            if (
              shouldYieldForPrerendering &&
              workInProgressRootIsPrerendering
            ) {
              exitStatus = 0;
              break a;
            }
            break;
          default:
            (reason = workInProgressSuspendedReason),
              (workInProgressSuspendedReason = 0),
              (workInProgressThrownValue = null),
              throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
        }
      }
      workLoopSync();
      exitStatus = workInProgressRootExitStatus;
      break;
    } catch (thrownValue$165) {
      handleThrow(root, thrownValue$165);
    }
  while (1);
  lanes && root.shellSuspendCounter++;
  lastContextDependency = currentlyRenderingFiber$1 = null;
  executionContext = prevExecutionContext;
  ReactSharedInternals.H = prevDispatcher;
  ReactSharedInternals.A = prevAsyncDispatcher;
  null === workInProgress &&
    ((workInProgressRoot = null),
    (workInProgressRootRenderLanes = 0),
    finishQueueingConcurrentUpdates());
  return exitStatus;
}
function workLoopSync() {
  for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
}
function renderRootConcurrent(root, lanes) {
  var prevExecutionContext = executionContext;
  executionContext |= 2;
  var prevDispatcher = pushDispatcher(),
    prevAsyncDispatcher = pushAsyncDispatcher();
  workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes
    ? ((workInProgressTransitions = null),
      (workInProgressRootRenderTargetTime = now() + 500),
      prepareFreshStack(root, lanes))
    : (workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
        root,
        lanes
      ));
  a: do
    try {
      if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
        lanes = workInProgress;
        var thrownValue = workInProgressThrownValue;
        b: switch (workInProgressSuspendedReason) {
          case 1:
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
            break;
          case 2:
          case 9:
            if (isThenableResolved(thrownValue)) {
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              replaySuspendedUnitOfWork(lanes);
              break;
            }
            lanes = function () {
              (2 !== workInProgressSuspendedReason &&
                9 !== workInProgressSuspendedReason) ||
                workInProgressRoot !== root ||
                (workInProgressSuspendedReason = 7);
              ensureRootIsScheduled(root);
            };
            thrownValue.then(lanes, lanes);
            break a;
          case 3:
            workInProgressSuspendedReason = 7;
            break a;
          case 4:
            workInProgressSuspendedReason = 5;
            break a;
          case 7:
            isThenableResolved(thrownValue)
              ? ((workInProgressSuspendedReason = 0),
                (workInProgressThrownValue = null),
                replaySuspendedUnitOfWork(lanes))
              : ((workInProgressSuspendedReason = 0),
                (workInProgressThrownValue = null),
                throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
            break;
          case 5:
            var resource = null;
            switch (workInProgress.tag) {
              case 26:
                resource = workInProgress.memoizedState;
              case 5:
              case 27:
                var hostFiber = workInProgress;
                if (
                  resource
                    ? preloadResource(resource)
                    : hostFiber.stateNode.complete
                ) {
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  var sibling = hostFiber.sibling;
                  if (null !== sibling) workInProgress = sibling;
                  else {
                    var returnFiber = hostFiber.return;
                    null !== returnFiber
                      ? ((workInProgress = returnFiber),
                        completeUnitOfWork(returnFiber))
                      : (workInProgress = null);
                  }
                  break b;
                }
            }
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
            break;
          case 6:
            workInProgressSuspendedReason = 0;
            workInProgressThrownValue = null;
            throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
            break;
          case 8:
            resetWorkInProgressStack();
            workInProgressRootExitStatus = 6;
            break a;
          default:
            throw Error(formatProdErrorMessage(462));
        }
      }
      workLoopConcurrentByScheduler();
      break;
    } catch (thrownValue$167) {
      handleThrow(root, thrownValue$167);
    }
  while (1);
  lastContextDependency = currentlyRenderingFiber$1 = null;
  ReactSharedInternals.H = prevDispatcher;
  ReactSharedInternals.A = prevAsyncDispatcher;
  executionContext = prevExecutionContext;
  if (null !== workInProgress) return 0;
  workInProgressRoot = null;
  workInProgressRootRenderLanes = 0;
  finishQueueingConcurrentUpdates();
  return workInProgressRootExitStatus;
}
function workLoopConcurrentByScheduler() {
  for (; null !== workInProgress && !shouldYield(); )
    performUnitOfWork(workInProgress);
}
function performUnitOfWork(unitOfWork) {
  var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  null === next ? completeUnitOfWork(unitOfWork) : (workInProgress = next);
}
function replaySuspendedUnitOfWork(unitOfWork) {
  var next = unitOfWork;
  var current = next.alternate;
  switch (next.tag) {
    case 15:
    case 0:
      next = replayFunctionComponent(
        current,
        next,
        next.pendingProps,
        next.type,
        void 0,
        workInProgressRootRenderLanes
      );
      break;
    case 11:
      next = replayFunctionComponent(
        current,
        next,
        next.pendingProps,
        next.type.render,
        next.ref,
        workInProgressRootRenderLanes
      );
      break;
    case 5:
      resetHooksOnUnwind(next);
    default:
      unwindInterruptedWork(current, next),
        (next = workInProgress =
          resetWorkInProgress(next, entangledRenderLanes)),
        (next = beginWork(current, next, entangledRenderLanes));
  }
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  null === next ? completeUnitOfWork(unitOfWork) : (workInProgress = next);
}
function throwAndUnwindWorkLoop(
  root,
  unitOfWork,
  thrownValue,
  suspendedReason
) {
  lastContextDependency = currentlyRenderingFiber$1 = null;
  resetHooksOnUnwind(unitOfWork);
  thenableState$1 = null;
  thenableIndexCounter$1 = 0;
  var returnFiber = unitOfWork.return;
  try {
    if (
      throwException(
        root,
        returnFiber,
        unitOfWork,
        thrownValue,
        workInProgressRootRenderLanes
      )
    ) {
      workInProgressRootExitStatus = 1;
      logUncaughtError(
        root,
        createCapturedValueAtFiber(thrownValue, root.current)
      );
      workInProgress = null;
      return;
    }
  } catch (error) {
    if (null !== returnFiber) throw ((workInProgress = returnFiber), error);
    workInProgressRootExitStatus = 1;
    logUncaughtError(
      root,
      createCapturedValueAtFiber(thrownValue, root.current)
    );
    workInProgress = null;
    return;
  }
  if (unitOfWork.flags & 32768) {
    if (isHydrating || 1 === suspendedReason) root = !0;
    else if (
      workInProgressRootIsPrerendering ||
      0 !== (workInProgressRootRenderLanes & 536870912)
    )
      root = !1;
    else if (
      ((workInProgressRootDidSkipSuspendedSiblings = root = !0),
      2 === suspendedReason ||
        9 === suspendedReason ||
        3 === suspendedReason ||
        6 === suspendedReason)
    )
      (suspendedReason = suspenseHandlerStackCursor.current),
        null !== suspendedReason &&
          13 === suspendedReason.tag &&
          (suspendedReason.flags |= 16384);
    unwindUnitOfWork(unitOfWork, root);
  } else completeUnitOfWork(unitOfWork);
}
function completeUnitOfWork(unitOfWork) {
  var completedWork = unitOfWork;
  do {
    if (0 !== (completedWork.flags & 32768)) {
      unwindUnitOfWork(
        completedWork,
        workInProgressRootDidSkipSuspendedSiblings
      );
      return;
    }
    unitOfWork = completedWork.return;
    var next = completeWork(
      completedWork.alternate,
      completedWork,
      entangledRenderLanes
    );
    if (null !== next) {
      workInProgress = next;
      return;
    }
    completedWork = completedWork.sibling;
    if (null !== completedWork) {
      workInProgress = completedWork;
      return;
    }
    workInProgress = completedWork = unitOfWork;
  } while (null !== completedWork);
  0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
}
function unwindUnitOfWork(unitOfWork, skipSiblings) {
  do {
    var next = unwindWork(unitOfWork.alternate, unitOfWork);
    if (null !== next) {
      next.flags &= 32767;
      workInProgress = next;
      return;
    }
    next = unitOfWork.return;
    null !== next &&
      ((next.flags |= 32768), (next.subtreeFlags = 0), (next.deletions = null));
    if (
      !skipSiblings &&
      ((unitOfWork = unitOfWork.sibling), null !== unitOfWork)
    ) {
      workInProgress = unitOfWork;
      return;
    }
    workInProgress = unitOfWork = next;
  } while (null !== unitOfWork);
  workInProgressRootExitStatus = 6;
  workInProgress = null;
}
function commitRoot(
  root,
  finishedWork,
  lanes,
  recoverableErrors,
  transitions,
  didIncludeRenderPhaseUpdate,
  spawnedLane,
  updatedLanes,
  suspendedRetryLanes
) {
  root.cancelPendingCommit = null;
  do flushPendingEffects();
  while (0 !== pendingEffectsStatus);
  if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
  if (null !== finishedWork) {
    if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
    didIncludeRenderPhaseUpdate = finishedWork.lanes | finishedWork.childLanes;
    didIncludeRenderPhaseUpdate |= concurrentlyUpdatedLanes;
    markRootFinished(
      root,
      lanes,
      didIncludeRenderPhaseUpdate,
      spawnedLane,
      updatedLanes,
      suspendedRetryLanes
    );
    root === workInProgressRoot &&
      ((workInProgress = workInProgressRoot = null),
      (workInProgressRootRenderLanes = 0));
    pendingFinishedWork = finishedWork;
    pendingEffectsRoot = root;
    pendingEffectsLanes = lanes;
    pendingEffectsRemainingLanes = didIncludeRenderPhaseUpdate;
    pendingPassiveTransitions = transitions;
    pendingRecoverableErrors = recoverableErrors;
    0 !== (finishedWork.subtreeFlags & 10256) ||
    0 !== (finishedWork.flags & 10256)
      ? ((root.callbackNode = null),
        (root.callbackPriority = 0),
        scheduleCallback$1(NormalPriority$1, function () {
          flushPassiveEffects();
          return null;
        }))
      : ((root.callbackNode = null), (root.callbackPriority = 0));
    recoverableErrors = 0 !== (finishedWork.flags & 13878);
    if (0 !== (finishedWork.subtreeFlags & 13878) || recoverableErrors) {
      recoverableErrors = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      transitions = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      spawnedLane = executionContext;
      executionContext |= 4;
      try {
        commitBeforeMutationEffects(root, finishedWork, lanes);
      } finally {
        (executionContext = spawnedLane),
          (ReactDOMSharedInternals.p = transitions),
          (ReactSharedInternals.T = recoverableErrors);
      }
    }
    pendingEffectsStatus = 1;
    flushMutationEffects();
    flushLayoutEffects();
    flushSpawnedWork();
  }
}
function flushMutationEffects() {
  if (1 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
    if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
      rootMutationHasEffect = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      var prevExecutionContext = executionContext;
      executionContext |= 4;
      try {
        commitMutationEffectsOnFiber(finishedWork, root);
        var priorSelectionInformation = selectionInformation,
          curFocusedElem = getActiveElementDeep(root.containerInfo),
          priorFocusedElem = priorSelectionInformation.focusedElem,
          priorSelectionRange = priorSelectionInformation.selectionRange;
        if (
          curFocusedElem !== priorFocusedElem &&
          priorFocusedElem &&
          priorFocusedElem.ownerDocument &&
          containsNode(
            priorFocusedElem.ownerDocument.documentElement,
            priorFocusedElem
          )
        ) {
          if (
            null !== priorSelectionRange &&
            hasSelectionCapabilities(priorFocusedElem)
          ) {
            var start = priorSelectionRange.start,
              end = priorSelectionRange.end;
            void 0 === end && (end = start);
            if ("selectionStart" in priorFocusedElem)
              (priorFocusedElem.selectionStart = start),
                (priorFocusedElem.selectionEnd = Math.min(
                  end,
                  priorFocusedElem.value.length
                ));
            else {
              var doc = priorFocusedElem.ownerDocument || document,
                win = (doc && doc.defaultView) || window;
              if (win.getSelection) {
                var selection = win.getSelection(),
                  length = priorFocusedElem.textContent.length,
                  start$jscomp$0 = Math.min(priorSelectionRange.start, length),
                  end$jscomp$0 =
                    void 0 === priorSelectionRange.end
                      ? start$jscomp$0
                      : Math.min(priorSelectionRange.end, length);
                !selection.extend &&
                  start$jscomp$0 > end$jscomp$0 &&
                  ((curFocusedElem = end$jscomp$0),
                  (end$jscomp$0 = start$jscomp$0),
                  (start$jscomp$0 = curFocusedElem));
                var startMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    start$jscomp$0
                  ),
                  endMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    end$jscomp$0
                  );
                if (
                  startMarker &&
                  endMarker &&
                  (1 !== selection.rangeCount ||
                    selection.anchorNode !== startMarker.node ||
                    selection.anchorOffset !== startMarker.offset ||
                    selection.focusNode !== endMarker.node ||
                    selection.focusOffset !== endMarker.offset)
                ) {
                  var range = doc.createRange();
                  range.setStart(startMarker.node, startMarker.offset);
                  selection.removeAllRanges();
                  start$jscomp$0 > end$jscomp$0
                    ? (selection.addRange(range),
                      selection.extend(endMarker.node, endMarker.offset))
                    : (range.setEnd(endMarker.node, endMarker.offset),
                      selection.addRange(range));
                }
              }
            }
          }
          doc = [];
          for (
            selection = priorFocusedElem;
            (selection = selection.parentNode);

          )
            1 === selection.nodeType &&
              doc.push({
                element: selection,
                left: selection.scrollLeft,
                top: selection.scrollTop
              });
          "function" === typeof priorFocusedElem.focus &&
            priorFocusedElem.focus();
          for (
            priorFocusedElem = 0;
            priorFocusedElem < doc.length;
            priorFocusedElem++
          ) {
            var info = doc[priorFocusedElem];
            info.element.scrollLeft = info.left;
            info.element.scrollTop = info.top;
          }
        }
        _enabled = !!eventsEnabled;
        selectionInformation = eventsEnabled = null;
      } finally {
        (executionContext = prevExecutionContext),
          (ReactDOMSharedInternals.p = previousPriority),
          (ReactSharedInternals.T = rootMutationHasEffect);
      }
    }
    root.current = finishedWork;
    pendingEffectsStatus = 2;
  }
}
function flushLayoutEffects() {
  if (2 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
    if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
      rootHasLayoutEffect = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      var prevExecutionContext = executionContext;
      executionContext |= 4;
      try {
        commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
      } finally {
        (executionContext = prevExecutionContext),
          (ReactDOMSharedInternals.p = previousPriority),
          (ReactSharedInternals.T = rootHasLayoutEffect);
      }
    }
    pendingEffectsStatus = 3;
  }
}
function flushSpawnedWork() {
  if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
    pendingEffectsStatus = 0;
    requestPaint();
    var root = pendingEffectsRoot,
      finishedWork = pendingFinishedWork,
      lanes = pendingEffectsLanes,
      recoverableErrors = pendingRecoverableErrors;
    0 !== (finishedWork.subtreeFlags & 10256) ||
    0 !== (finishedWork.flags & 10256)
      ? (pendingEffectsStatus = 5)
      : ((pendingEffectsStatus = 0),
        (pendingFinishedWork = pendingEffectsRoot = null),
        releaseRootPooledCache(root, root.pendingLanes));
    var remainingLanes = root.pendingLanes;
    0 === remainingLanes && (legacyErrorBoundariesThatAlreadyFailed = null);
    lanesToEventPriority(lanes);
    finishedWork = finishedWork.stateNode;
    if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
      try {
        injectedHook.onCommitFiberRoot(
          rendererID,
          finishedWork,
          void 0,
          128 === (finishedWork.current.flags & 128)
        );
      } catch (err) {}
    if (null !== recoverableErrors) {
      finishedWork = ReactSharedInternals.T;
      remainingLanes = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 2;
      ReactSharedInternals.T = null;
      try {
        for (
          var onRecoverableError = root.onRecoverableError, i = 0;
          i < recoverableErrors.length;
          i++
        ) {
          var recoverableError = recoverableErrors[i];
          onRecoverableError(recoverableError.value, {
            componentStack: recoverableError.stack
          });
        }
      } finally {
        (ReactSharedInternals.T = finishedWork),
          (ReactDOMSharedInternals.p = remainingLanes);
      }
    }
    0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
    ensureRootIsScheduled(root);
    remainingLanes = root.pendingLanes;
    0 !== (lanes & 261930) && 0 !== (remainingLanes & 42)
      ? root === rootWithNestedUpdates
        ? nestedUpdateCount++
        : ((nestedUpdateCount = 0), (rootWithNestedUpdates = root))
      : (nestedUpdateCount = 0);
    flushSyncWorkAcrossRoots_impl(0, !1);
  }
}
function releaseRootPooledCache(root, remainingLanes) {
  0 === (root.pooledCacheLanes &= remainingLanes) &&
    ((remainingLanes = root.pooledCache),
    null != remainingLanes &&
      ((root.pooledCache = null), releaseCache(remainingLanes)));
}
function flushPendingEffects() {
  flushMutationEffects();
  flushLayoutEffects();
  flushSpawnedWork();
  return flushPassiveEffects();
}
function flushPassiveEffects() {
  if (5 !== pendingEffectsStatus) return !1;
  var root = pendingEffectsRoot,
    remainingLanes = pendingEffectsRemainingLanes;
  pendingEffectsRemainingLanes = 0;
  var renderPriority = lanesToEventPriority(pendingEffectsLanes),
    prevTransition = ReactSharedInternals.T,
    previousPriority = ReactDOMSharedInternals.p;
  try {
    ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
    ReactSharedInternals.T = null;
    renderPriority = pendingPassiveTransitions;
    pendingPassiveTransitions = null;
    var root$jscomp$0 = pendingEffectsRoot,
      lanes = pendingEffectsLanes;
    pendingEffectsStatus = 0;
    pendingFinishedWork = pendingEffectsRoot = null;
    pendingEffectsLanes = 0;
    if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
    var prevExecutionContext = executionContext;
    executionContext |= 4;
    commitPassiveUnmountOnFiber(root$jscomp$0.current);
    commitPassiveMountOnFiber(
      root$jscomp$0,
      root$jscomp$0.current,
      lanes,
      renderPriority
    );
    executionContext = prevExecutionContext;
    flushSyncWorkAcrossRoots_impl(0, !1);
    if (
      injectedHook &&
      "function" === typeof injectedHook.onPostCommitFiberRoot
    )
      try {
        injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
      } catch (err) {}
    return !0;
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition),
      releaseRootPooledCache(root, remainingLanes);
  }
}
function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
  sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
  sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
  rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
  null !== rootFiber &&
    (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
}
function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
  if (3 === sourceFiber.tag)
    captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
  else
    for (; null !== nearestMountedAncestor; ) {
      if (3 === nearestMountedAncestor.tag) {
        captureCommitPhaseErrorOnRoot(
          nearestMountedAncestor,
          sourceFiber,
          error
        );
        break;
      } else if (1 === nearestMountedAncestor.tag) {
        var instance = nearestMountedAncestor.stateNode;
        if (
          "function" ===
            typeof nearestMountedAncestor.type.getDerivedStateFromError ||
          ("function" === typeof instance.componentDidCatch &&
            (null === legacyErrorBoundariesThatAlreadyFailed ||
              !legacyErrorBoundariesThatAlreadyFailed.has(instance)))
        ) {
          sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
          error = createClassErrorUpdate(2);
          instance = enqueueUpdate(nearestMountedAncestor, error, 2);
          null !== instance &&
            (initializeClassErrorUpdate(
              error,
              instance,
              nearestMountedAncestor,
              sourceFiber
            ),
            markRootUpdated$1(instance, 2),
            ensureRootIsScheduled(instance));
          break;
        }
      }
      nearestMountedAncestor = nearestMountedAncestor.return;
    }
}
function attachPingListener(root, wakeable, lanes) {
  var pingCache = root.pingCache;
  if (null === pingCache) {
    pingCache = root.pingCache = new PossiblyWeakMap();
    var threadIDs = new Set();
    pingCache.set(wakeable, threadIDs);
  } else
    (threadIDs = pingCache.get(wakeable)),
      void 0 === threadIDs &&
        ((threadIDs = new Set()), pingCache.set(wakeable, threadIDs));
  threadIDs.has(lanes) ||
    ((workInProgressRootDidAttachPingListener = !0),
    threadIDs.add(lanes),
    (root = pingSuspendedRoot.bind(null, root, wakeable, lanes)),
    wakeable.then(root, root));
}
function pingSuspendedRoot(root, wakeable, pingedLanes) {
  var pingCache = root.pingCache;
  null !== pingCache && pingCache.delete(wakeable);
  root.pingedLanes |= root.suspendedLanes & pingedLanes;
  root.warmLanes &= ~pingedLanes;
  workInProgressRoot === root &&
    (workInProgressRootRenderLanes & pingedLanes) === pingedLanes &&
    (4 === workInProgressRootExitStatus ||
    (3 === workInProgressRootExitStatus &&
      (workInProgressRootRenderLanes & 62914560) ===
        workInProgressRootRenderLanes &&
      300 > now() - globalMostRecentFallbackTime)
      ? 0 === (executionContext & 2) && prepareFreshStack(root, 0)
      : (workInProgressRootPingedLanes |= pingedLanes),
    workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes &&
      (workInProgressSuspendedRetryLanes = 0));
  ensureRootIsScheduled(root);
}
function retryTimedOutBoundary(boundaryFiber, retryLane) {
  0 === retryLane && (retryLane = claimNextRetryLane());
  boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
  null !== boundaryFiber &&
    (markRootUpdated$1(boundaryFiber, retryLane),
    ensureRootIsScheduled(boundaryFiber));
}
function retryDehydratedSuspenseBoundary(boundaryFiber) {
  var suspenseState = boundaryFiber.memoizedState,
    retryLane = 0;
  null !== suspenseState && (retryLane = suspenseState.retryLane);
  retryTimedOutBoundary(boundaryFiber, retryLane);
}
function resolveRetryWakeable(boundaryFiber, wakeable) {
  var retryLane = 0;
  switch (boundaryFiber.tag) {
    case 31:
    case 13:
      var retryCache = boundaryFiber.stateNode;
      var suspenseState = boundaryFiber.memoizedState;
      null !== suspenseState && (retryLane = suspenseState.retryLane);
      break;
    case 19:
      retryCache = boundaryFiber.stateNode;
      break;
    case 22:
      retryCache = boundaryFiber.stateNode._retryCache;
      break;
    default:
      throw Error(formatProdErrorMessage(314));
  }
  null !== retryCache && retryCache.delete(wakeable);
  retryTimedOutBoundary(boundaryFiber, retryLane);
}
function scheduleCallback$1(priorityLevel, callback) {
  return scheduleCallback$3(priorityLevel, callback);
}
var firstScheduledRoot = null,
  lastScheduledRoot = null,
  didScheduleMicrotask = !1,
  mightHavePendingSyncWork = !1,
  isFlushingWork = !1,
  currentEventTransitionLane = 0;
function ensureRootIsScheduled(root) {
  root !== lastScheduledRoot &&
    null === root.next &&
    (null === lastScheduledRoot
      ? (firstScheduledRoot = lastScheduledRoot = root)
      : (lastScheduledRoot = lastScheduledRoot.next = root));
  mightHavePendingSyncWork = !0;
  didScheduleMicrotask ||
    ((didScheduleMicrotask = !0), scheduleImmediateRootScheduleTask());
}
function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
  if (!isFlushingWork && mightHavePendingSyncWork) {
    isFlushingWork = !0;
    do {
      var didPerformSomeWork = !1;
      for (var root$170 = firstScheduledRoot; null !== root$170; ) {
        if (!onlyLegacy)
          if (0 !== syncTransitionLanes) {
            var pendingLanes = root$170.pendingLanes;
            if (0 === pendingLanes) var JSCompiler_inline_result = 0;
            else {
              var suspendedLanes = root$170.suspendedLanes,
                pingedLanes = root$170.pingedLanes;
              JSCompiler_inline_result =
                (1 << (31 - clz32(42 | syncTransitionLanes) + 1)) - 1;
              JSCompiler_inline_result &=
                pendingLanes & ~(suspendedLanes & ~pingedLanes);
              JSCompiler_inline_result =
                JSCompiler_inline_result & 201326741
                  ? (JSCompiler_inline_result & 201326741) | 1
                  : JSCompiler_inline_result
                    ? JSCompiler_inline_result | 2
                    : 0;
            }
            0 !== JSCompiler_inline_result &&
              ((didPerformSomeWork = !0),
              performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
          } else
            (JSCompiler_inline_result = workInProgressRootRenderLanes),
              (JSCompiler_inline_result = getNextLanes(
                root$170,
                root$170 === workInProgressRoot ? JSCompiler_inline_result : 0,
                null !== root$170.cancelPendingCommit ||
                  -1 !== root$170.timeoutHandle
              )),
              0 === (JSCompiler_inline_result & 3) ||
                checkIfRootIsPrerendering(root$170, JSCompiler_inline_result) ||
                ((didPerformSomeWork = !0),
                performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
        root$170 = root$170.next;
      }
    } while (didPerformSomeWork);
    isFlushingWork = !1;
  }
}
function processRootScheduleInImmediateTask() {
  processRootScheduleInMicrotask();
}
function processRootScheduleInMicrotask() {
  mightHavePendingSyncWork = didScheduleMicrotask = !1;
  var syncTransitionLanes = 0;
  0 !== currentEventTransitionLane &&
    shouldAttemptEagerTransition() &&
    (syncTransitionLanes = currentEventTransitionLane);
  for (
    var currentTime = now(), prev = null, root = firstScheduledRoot;
    null !== root;

  ) {
    var next = root.next,
      nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
    if (0 === nextLanes)
      (root.next = null),
        null === prev ? (firstScheduledRoot = next) : (prev.next = next),
        null === next && (lastScheduledRoot = prev);
    else if (
      ((prev = root), 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
    )
      mightHavePendingSyncWork = !0;
    root = next;
  }
  (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) ||
    flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
  0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
}
function scheduleTaskForRootDuringMicrotask(root, currentTime) {
  for (
    var suspendedLanes = root.suspendedLanes,
      pingedLanes = root.pingedLanes,
      expirationTimes = root.expirationTimes,
      lanes = root.pendingLanes & -62914561;
    0 < lanes;

  ) {
    var index$5 = 31 - clz32(lanes),
      lane = 1 << index$5,
      expirationTime = expirationTimes[index$5];
    if (-1 === expirationTime) {
      if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
        expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
    } else expirationTime <= currentTime && (root.expiredLanes |= lane);
    lanes &= ~lane;
  }
  currentTime = workInProgressRoot;
  suspendedLanes = workInProgressRootRenderLanes;
  suspendedLanes = getNextLanes(
    root,
    root === currentTime ? suspendedLanes : 0,
    null !== root.cancelPendingCommit || -1 !== root.timeoutHandle
  );
  pingedLanes = root.callbackNode;
  if (
    0 === suspendedLanes ||
    (root === currentTime &&
      (2 === workInProgressSuspendedReason ||
        9 === workInProgressSuspendedReason)) ||
    null !== root.cancelPendingCommit
  )
    return (
      null !== pingedLanes &&
        null !== pingedLanes &&
        cancelCallback$1(pingedLanes),
      (root.callbackNode = null),
      (root.callbackPriority = 0)
    );
  if (
    0 === (suspendedLanes & 3) ||
    checkIfRootIsPrerendering(root, suspendedLanes)
  ) {
    currentTime = suspendedLanes & -suspendedLanes;
    if (currentTime === root.callbackPriority) return currentTime;
    null !== pingedLanes && cancelCallback$1(pingedLanes);
    switch (lanesToEventPriority(suspendedLanes)) {
      case 2:
      case 8:
        suspendedLanes = UserBlockingPriority;
        break;
      case 32:
        suspendedLanes = NormalPriority$1;
        break;
      case 268435456:
        suspendedLanes = IdlePriority;
        break;
      default:
        suspendedLanes = NormalPriority$1;
    }
    pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
    suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
    root.callbackPriority = currentTime;
    root.callbackNode = suspendedLanes;
    return currentTime;
  }
  null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
  root.callbackPriority = 2;
  root.callbackNode = null;
  return 2;
}
function performWorkOnRootViaSchedulerTask(root, didTimeout) {
  if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
    return (root.callbackNode = null), (root.callbackPriority = 0), null;
  var originalCallbackNode = root.callbackNode;
  if (flushPendingEffects() && root.callbackNode !== originalCallbackNode)
    return null;
  var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
  workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
    root,
    root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
    null !== root.cancelPendingCommit || -1 !== root.timeoutHandle
  );
  if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
  performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
  scheduleTaskForRootDuringMicrotask(root, now());
  return null != root.callbackNode && root.callbackNode === originalCallbackNode
    ? performWorkOnRootViaSchedulerTask.bind(null, root)
    : null;
}
function performSyncWorkOnRoot(root, lanes) {
  if (flushPendingEffects()) return null;
  performWorkOnRoot(root, lanes, !0);
}
function scheduleImmediateRootScheduleTask() {
  scheduleMicrotask(function () {
    0 !== (executionContext & 6)
      ? scheduleCallback$3(
          ImmediatePriority,
          processRootScheduleInImmediateTask
        )
      : processRootScheduleInMicrotask();
  });
}
function requestTransitionLane() {
  if (0 === currentEventTransitionLane) {
    var actionScopeLane = currentEntangledLane;
    0 === actionScopeLane &&
      ((actionScopeLane = nextTransitionUpdateLane),
      (nextTransitionUpdateLane <<= 1),
      0 === (nextTransitionUpdateLane & 261888) &&
        (nextTransitionUpdateLane = 256));
    currentEventTransitionLane = actionScopeLane;
  }
  return currentEventTransitionLane;
}
function coerceFormActionProp(actionProp) {
  return null == actionProp ||
    "symbol" === typeof actionProp ||
    "boolean" === typeof actionProp
    ? null
    : "function" === typeof actionProp
      ? actionProp
      : sanitizeURL("" + actionProp);
}
function createFormDataWithSubmitter(form, submitter) {
  var temp = submitter.ownerDocument.createElement("input");
  temp.name = submitter.name;
  temp.value = submitter.value;
  form.id && temp.setAttribute("form", form.id);
  submitter.parentNode.insertBefore(temp, submitter);
  form = new FormData(form);
  temp.parentNode.removeChild(temp);
  return form;
}
function extractEvents$1(
  dispatchQueue,
  domEventName,
  maybeTargetInst,
  nativeEvent,
  nativeEventTarget
) {
  if (
    "submit" === domEventName &&
    maybeTargetInst &&
    maybeTargetInst.stateNode === nativeEventTarget
  ) {
    var action = coerceFormActionProp(
        (nativeEventTarget[internalPropsKey] || null).action
      ),
      submitter = nativeEvent.submitter;
    submitter &&
      ((domEventName = (domEventName = submitter[internalPropsKey] || null)
        ? coerceFormActionProp(domEventName.formAction)
        : submitter.getAttribute("formAction")),
      null !== domEventName && ((action = domEventName), (submitter = null)));
    var event = new SyntheticEvent(
      "action",
      "action",
      null,
      nativeEvent,
      nativeEventTarget
    );
    dispatchQueue.push({
      event: event,
      listeners: [
        {
          instance: null,
          listener: function () {
            if (nativeEvent.defaultPrevented) {
              if (0 !== currentEventTransitionLane) {
                var formData = submitter
                  ? createFormDataWithSubmitter(nativeEventTarget, submitter)
                  : new FormData(nativeEventTarget);
                startHostTransition(
                  maybeTargetInst,
                  {
                    pending: !0,
                    data: formData,
                    method: nativeEventTarget.method,
                    action: action
                  },
                  null,
                  formData
                );
              }
            } else
              "function" === typeof action &&
                (event.preventDefault(),
                (formData = submitter
                  ? createFormDataWithSubmitter(nativeEventTarget, submitter)
                  : new FormData(nativeEventTarget)),
                startHostTransition(
                  maybeTargetInst,
                  {
                    pending: !0,
                    data: formData,
                    method: nativeEventTarget.method,
                    action: action
                  },
                  action,
                  formData
                ));
          },
          currentTarget: nativeEventTarget
        }
      ]
    });
  }
}
for (
  var i$jscomp$inline_1577 = 0;
  i$jscomp$inline_1577 < simpleEventPluginEvents.length;
  i$jscomp$inline_1577++
) {
  var eventName$jscomp$inline_1578 =
      simpleEventPluginEvents[i$jscomp$inline_1577],
    domEventName$jscomp$inline_1579 =
      eventName$jscomp$inline_1578.toLowerCase(),
    capitalizedEvent$jscomp$inline_1580 =
      eventName$jscomp$inline_1578[0].toUpperCase() +
      eventName$jscomp$inline_1578.slice(1);
  registerSimpleEvent(
    domEventName$jscomp$inline_1579,
    "on" + capitalizedEvent$jscomp$inline_1580
  );
}
registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
registerSimpleEvent(ANIMATION_START, "onAnimationStart");
registerSimpleEvent("dblclick", "onDoubleClick");
registerSimpleEvent("focusin", "onFocus");
registerSimpleEvent("focusout", "onBlur");
registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
registerSimpleEvent(TRANSITION_START, "onTransitionStart");
registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
registerTwoPhaseEvent(
  "onChange",
  "change click focusin focusout input keydown keyup selectionchange".split(" ")
);
registerTwoPhaseEvent(
  "onSelect",
  "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
    " "
  )
);
registerTwoPhaseEvent("onBeforeInput", [
  "compositionend",
  "keypress",
  "textInput",
  "paste"
]);
registerTwoPhaseEvent(
  "onCompositionEnd",
  "compositionend focusout keydown keypress keyup mousedown".split(" ")
);
registerTwoPhaseEvent(
  "onCompositionStart",
  "compositionstart focusout keydown keypress keyup mousedown".split(" ")
);
registerTwoPhaseEvent(
  "onCompositionUpdate",
  "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
);
var mediaEventTypes =
    "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
      " "
    ),
  nonDelegatedEvents = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle"
      .split(" ")
      .concat(mediaEventTypes)
  );
function processDispatchQueue(dispatchQueue, eventSystemFlags) {
  eventSystemFlags = 0 !== (eventSystemFlags & 4);
  for (var i = 0; i < dispatchQueue.length; i++) {
    var _dispatchQueue$i = dispatchQueue[i],
      event = _dispatchQueue$i.event;
    _dispatchQueue$i = _dispatchQueue$i.listeners;
    a: {
      var previousInstance = void 0;
      if (eventSystemFlags)
        for (
          var i$jscomp$0 = _dispatchQueue$i.length - 1;
          0 <= i$jscomp$0;
          i$jscomp$0--
        ) {
          var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0],
            instance = _dispatchListeners$i.instance,
            currentTarget = _dispatchListeners$i.currentTarget;
          _dispatchListeners$i = _dispatchListeners$i.listener;
          if (instance !== previousInstance && event.isPropagationStopped())
            break a;
          previousInstance = _dispatchListeners$i;
          event.currentTarget = currentTarget;
          try {
            previousInstance(event);
          } catch (error) {
            reportGlobalError(error);
          }
          event.currentTarget = null;
          previousInstance = instance;
        }
      else
        for (
          i$jscomp$0 = 0;
          i$jscomp$0 < _dispatchQueue$i.length;
          i$jscomp$0++
        ) {
          _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
          instance = _dispatchListeners$i.instance;
          currentTarget = _dispatchListeners$i.currentTarget;
          _dispatchListeners$i = _dispatchListeners$i.listener;
          if (instance !== previousInstance && event.isPropagationStopped())
            break a;
          previousInstance = _dispatchListeners$i;
          event.currentTarget = currentTarget;
          try {
            previousInstance(event);
          } catch (error) {
            reportGlobalError(error);
          }
          event.currentTarget = null;
          previousInstance = instance;
        }
    }
  }
}
function listenToNonDelegatedEvent(domEventName, targetElement) {
  var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
  void 0 === JSCompiler_inline_result &&
    (JSCompiler_inline_result = targetElement[internalEventHandlersKey] =
      new Set());
  var listenerSetKey = domEventName + "__bubble";
  JSCompiler_inline_result.has(listenerSetKey) ||
    (addTrappedEventListener(targetElement, domEventName, 2, !1),
    JSCompiler_inline_result.add(listenerSetKey));
}
function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
  var eventSystemFlags = 0;
  isCapturePhaseListener && (eventSystemFlags |= 4);
  addTrappedEventListener(
    target,
    domEventName,
    eventSystemFlags,
    isCapturePhaseListener
  );
}
var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
function listenToAllSupportedEvents(rootContainerElement) {
  if (!rootContainerElement[listeningMarker]) {
    rootContainerElement[listeningMarker] = !0;
    allNativeEvents.forEach(function (domEventName) {
      "selectionchange" !== domEventName &&
        (nonDelegatedEvents.has(domEventName) ||
          listenToNativeEvent(domEventName, !1, rootContainerElement),
        listenToNativeEvent(domEventName, !0, rootContainerElement));
    });
    var ownerDocument =
      9 === rootContainerElement.nodeType
        ? rootContainerElement
        : rootContainerElement.ownerDocument;
    null === ownerDocument ||
      ownerDocument[listeningMarker] ||
      ((ownerDocument[listeningMarker] = !0),
      listenToNativeEvent("selectionchange", !1, ownerDocument));
  }
}
function addTrappedEventListener(
  targetContainer,
  domEventName,
  eventSystemFlags,
  isCapturePhaseListener
) {
  switch (getEventPriority(domEventName)) {
    case 2:
      var listenerWrapper = dispatchDiscreteEvent;
      break;
    case 8:
      listenerWrapper = dispatchContinuousEvent;
      break;
    default:
      listenerWrapper = dispatchEvent;
  }
  eventSystemFlags = listenerWrapper.bind(
    null,
    domEventName,
    eventSystemFlags,
    targetContainer
  );
  listenerWrapper = void 0;
  !passiveBrowserEventsSupported ||
    ("touchstart" !== domEventName &&
      "touchmove" !== domEventName &&
      "wheel" !== domEventName) ||
    (listenerWrapper = !0);
  isCapturePhaseListener
    ? void 0 !== listenerWrapper
      ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          capture: !0,
          passive: listenerWrapper
        })
      : targetContainer.addEventListener(domEventName, eventSystemFlags, !0)
    : void 0 !== listenerWrapper
      ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          passive: listenerWrapper
        })
      : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
}
function dispatchEventForPluginEventSystem(
  domEventName,
  eventSystemFlags,
  nativeEvent,
  targetInst$jscomp$0,
  targetContainer
) {
  var ancestorInst = targetInst$jscomp$0;
  if (
    0 === (eventSystemFlags & 1) &&
    0 === (eventSystemFlags & 2) &&
    null !== targetInst$jscomp$0
  )
    a: for (;;) {
      if (null === targetInst$jscomp$0) return;
      var nodeTag = targetInst$jscomp$0.tag;
      if (3 === nodeTag || 4 === nodeTag) {
        var container = targetInst$jscomp$0.stateNode.containerInfo;
        if (container === targetContainer) break;
        if (4 === nodeTag)
          for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
            var grandTag = nodeTag.tag;
            if (
              (3 === grandTag || 4 === grandTag) &&
              nodeTag.stateNode.containerInfo === targetContainer
            )
              return;
            nodeTag = nodeTag.return;
          }
        for (; null !== container; ) {
          nodeTag = getClosestInstanceFromNode(container);
          if (null === nodeTag) return;
          grandTag = nodeTag.tag;
          if (
            5 === grandTag ||
            6 === grandTag ||
            26 === grandTag ||
            27 === grandTag
          ) {
            targetInst$jscomp$0 = ancestorInst = nodeTag;
            continue a;
          }
          container = container.parentNode;
        }
      }
      targetInst$jscomp$0 = targetInst$jscomp$0.return;
    }
  batchedUpdates$1(function () {
    var targetInst = ancestorInst,
      nativeEventTarget = getEventTarget(nativeEvent),
      dispatchQueue = [];
    a: {
      var reactName = topLevelEventsToReactNames.get(domEventName);
      if (void 0 !== reactName) {
        var SyntheticEventCtor = SyntheticEvent,
          reactEventType = domEventName;
        switch (domEventName) {
          case "keypress":
            if (0 === getEventCharCode(nativeEvent)) break a;
          case "keydown":
          case "keyup":
            SyntheticEventCtor = SyntheticKeyboardEvent;
            break;
          case "focusin":
            reactEventType = "focus";
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "focusout":
            reactEventType = "blur";
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "beforeblur":
          case "afterblur":
            SyntheticEventCtor = SyntheticFocusEvent;
            break;
          case "click":
            if (2 === nativeEvent.button) break a;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            SyntheticEventCtor = SyntheticMouseEvent;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            SyntheticEventCtor = SyntheticDragEvent;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            SyntheticEventCtor = SyntheticTouchEvent;
            break;
          case ANIMATION_END:
          case ANIMATION_ITERATION:
          case ANIMATION_START:
            SyntheticEventCtor = SyntheticAnimationEvent;
            break;
          case TRANSITION_END:
            SyntheticEventCtor = SyntheticTransitionEvent;
            break;
          case "scroll":
          case "scrollend":
            SyntheticEventCtor = SyntheticUIEvent;
            break;
          case "wheel":
            SyntheticEventCtor = SyntheticWheelEvent;
            break;
          case "copy":
          case "cut":
          case "paste":
            SyntheticEventCtor = SyntheticClipboardEvent;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            SyntheticEventCtor = SyntheticPointerEvent;
            break;
          case "toggle":
          case "beforetoggle":
            SyntheticEventCtor = SyntheticToggleEvent;
        }
        var inCapturePhase = 0 !== (eventSystemFlags & 4),
          accumulateTargetOnly =
            !inCapturePhase &&
            ("scroll" === domEventName || "scrollend" === domEventName),
          reactEventName = inCapturePhase
            ? null !== reactName
              ? reactName + "Capture"
              : null
            : reactName;
        inCapturePhase = [];
        for (
          var instance = targetInst, lastHostComponent;
          null !== instance;

        ) {
          var _instance = instance;
          lastHostComponent = _instance.stateNode;
          _instance = _instance.tag;
          (5 !== _instance && 26 !== _instance && 27 !== _instance) ||
            null === lastHostComponent ||
            null === reactEventName ||
            ((_instance = getListener(instance, reactEventName)),
            null != _instance &&
              inCapturePhase.push(
                createDispatchListener(instance, _instance, lastHostComponent)
              ));
          if (accumulateTargetOnly) break;
          instance = instance.return;
        }
        0 < inCapturePhase.length &&
          ((reactName = new SyntheticEventCtor(
            reactName,
            reactEventType,
            null,
            nativeEvent,
            nativeEventTarget
          )),
          dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
      }
    }
    if (0 === (eventSystemFlags & 7)) {
      a: {
        reactName =
          "mouseover" === domEventName || "pointerover" === domEventName;
        SyntheticEventCtor =
          "mouseout" === domEventName || "pointerout" === domEventName;
        if (
          reactName &&
          nativeEvent !== currentReplayingEvent &&
          (reactEventType =
            nativeEvent.relatedTarget || nativeEvent.fromElement) &&
          (getClosestInstanceFromNode(reactEventType) ||
            reactEventType[internalContainerInstanceKey])
        )
          break a;
        if (SyntheticEventCtor || reactName) {
          reactName =
            nativeEventTarget.window === nativeEventTarget
              ? nativeEventTarget
              : (reactName = nativeEventTarget.ownerDocument)
                ? reactName.defaultView || reactName.parentWindow
                : window;
          if (SyntheticEventCtor) {
            if (
              ((reactEventType =
                nativeEvent.relatedTarget || nativeEvent.toElement),
              (SyntheticEventCtor = targetInst),
              (reactEventType = reactEventType
                ? getClosestInstanceFromNode(reactEventType)
                : null),
              null !== reactEventType &&
                ((accumulateTargetOnly =
                  getNearestMountedFiber(reactEventType)),
                (inCapturePhase = reactEventType.tag),
                reactEventType !== accumulateTargetOnly ||
                  (5 !== inCapturePhase &&
                    27 !== inCapturePhase &&
                    6 !== inCapturePhase)))
            )
              reactEventType = null;
          } else (SyntheticEventCtor = null), (reactEventType = targetInst);
          if (SyntheticEventCtor !== reactEventType) {
            inCapturePhase = SyntheticMouseEvent;
            _instance = "onMouseLeave";
            reactEventName = "onMouseEnter";
            instance = "mouse";
            if ("pointerout" === domEventName || "pointerover" === domEventName)
              (inCapturePhase = SyntheticPointerEvent),
                (_instance = "onPointerLeave"),
                (reactEventName = "onPointerEnter"),
                (instance = "pointer");
            accumulateTargetOnly =
              null == SyntheticEventCtor
                ? reactName
                : getNodeFromInstance(SyntheticEventCtor);
            lastHostComponent =
              null == reactEventType
                ? reactName
                : getNodeFromInstance(reactEventType);
            reactName = new inCapturePhase(
              _instance,
              instance + "leave",
              SyntheticEventCtor,
              nativeEvent,
              nativeEventTarget
            );
            reactName.target = accumulateTargetOnly;
            reactName.relatedTarget = lastHostComponent;
            _instance = null;
            getClosestInstanceFromNode(nativeEventTarget) === targetInst &&
              ((inCapturePhase = new inCapturePhase(
                reactEventName,
                instance + "enter",
                reactEventType,
                nativeEvent,
                nativeEventTarget
              )),
              (inCapturePhase.target = lastHostComponent),
              (inCapturePhase.relatedTarget = accumulateTargetOnly),
              (_instance = inCapturePhase));
            accumulateTargetOnly = _instance;
            if (SyntheticEventCtor && reactEventType)
              b: {
                inCapturePhase = getParent;
                reactEventName = SyntheticEventCtor;
                instance = reactEventType;
                lastHostComponent = 0;
                for (
                  _instance = reactEventName;
                  _instance;
                  _instance = inCapturePhase(_instance)
                )
                  lastHostComponent++;
                _instance = 0;
                for (var tempB = instance; tempB; tempB = inCapturePhase(tempB))
                  _instance++;
                for (; 0 < lastHostComponent - _instance; )
                  (reactEventName = inCapturePhase(reactEventName)),
                    lastHostComponent--;
                for (; 0 < _instance - lastHostComponent; )
                  (instance = inCapturePhase(instance)), _instance--;
                for (; lastHostComponent--; ) {
                  if (
                    reactEventName === instance ||
                    (null !== instance && reactEventName === instance.alternate)
                  ) {
                    inCapturePhase = reactEventName;
                    break b;
                  }
                  reactEventName = inCapturePhase(reactEventName);
                  instance = inCapturePhase(instance);
                }
                inCapturePhase = null;
              }
            else inCapturePhase = null;
            null !== SyntheticEventCtor &&
              accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                reactName,
                SyntheticEventCtor,
                inCapturePhase,
                !1
              );
            null !== reactEventType &&
              null !== accumulateTargetOnly &&
              accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                accumulateTargetOnly,
                reactEventType,
                inCapturePhase,
                !0
              );
          }
        }
      }
      a: {
        reactName = targetInst ? getNodeFromInstance(targetInst) : window;
        SyntheticEventCtor =
          reactName.nodeName && reactName.nodeName.toLowerCase();
        if (
          "select" === SyntheticEventCtor ||
          ("input" === SyntheticEventCtor && "file" === reactName.type)
        )
          var getTargetInstFunc = getTargetInstForChangeEvent;
        else if (isTextInputElement(reactName))
          if (isInputEventSupported)
            getTargetInstFunc = getTargetInstForInputOrChangeEvent;
          else {
            getTargetInstFunc = getTargetInstForInputEventPolyfill;
            var handleEventFunc = handleEventsForInputEventPolyfill;
          }
        else
          (SyntheticEventCtor = reactName.nodeName),
            !SyntheticEventCtor ||
            "input" !== SyntheticEventCtor.toLowerCase() ||
            ("checkbox" !== reactName.type && "radio" !== reactName.type)
              ? targetInst &&
                isCustomElement(targetInst.elementType) &&
                (getTargetInstFunc = getTargetInstForChangeEvent)
              : (getTargetInstFunc = getTargetInstForClickEvent);
        if (
          getTargetInstFunc &&
          (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))
        ) {
          createAndAccumulateChangeEvent(
            dispatchQueue,
            getTargetInstFunc,
            nativeEvent,
            nativeEventTarget
          );
          break a;
        }
        handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
        "focusout" === domEventName &&
          targetInst &&
          "number" === reactName.type &&
          null != targetInst.memoizedProps.value &&
          setDefaultValue(reactName, "number", reactName.value);
      }
      handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
      switch (domEventName) {
        case "focusin":
          if (
            isTextInputElement(handleEventFunc) ||
            "true" === handleEventFunc.contentEditable
          )
            (activeElement = handleEventFunc),
              (activeElementInst = targetInst),
              (lastSelection = null);
          break;
        case "focusout":
          lastSelection = activeElementInst = activeElement = null;
          break;
        case "mousedown":
          mouseDown = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          mouseDown = !1;
          constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
          break;
        case "selectionchange":
          if (skipSelectionChangeEvent) break;
        case "keydown":
        case "keyup":
          constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
      }
      var fallbackData;
      if (canUseCompositionEvent)
        b: {
          switch (domEventName) {
            case "compositionstart":
              var eventType = "onCompositionStart";
              break b;
            case "compositionend":
              eventType = "onCompositionEnd";
              break b;
            case "compositionupdate":
              eventType = "onCompositionUpdate";
              break b;
          }
          eventType = void 0;
        }
      else
        isComposing
          ? isFallbackCompositionEnd(domEventName, nativeEvent) &&
            (eventType = "onCompositionEnd")
          : "keydown" === domEventName &&
            229 === nativeEvent.keyCode &&
            (eventType = "onCompositionStart");
      eventType &&
        (useFallbackCompositionData &&
          "ko" !== nativeEvent.locale &&
          (isComposing || "onCompositionStart" !== eventType
            ? "onCompositionEnd" === eventType &&
              isComposing &&
              (fallbackData = getData())
            : ((root = nativeEventTarget),
              (startText = "value" in root ? root.value : root.textContent),
              (isComposing = !0))),
        (handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType)),
        0 < handleEventFunc.length &&
          ((eventType = new SyntheticCompositionEvent(
            eventType,
            domEventName,
            null,
            nativeEvent,
            nativeEventTarget
          )),
          dispatchQueue.push({ event: eventType, listeners: handleEventFunc }),
          fallbackData
            ? (eventType.data = fallbackData)
            : ((fallbackData = getDataFromCustomEvent(nativeEvent)),
              null !== fallbackData && (eventType.data = fallbackData))));
      if (
        (fallbackData = canUseTextInputEvent
          ? getNativeBeforeInputChars(domEventName, nativeEvent)
          : getFallbackBeforeInputChars(domEventName, nativeEvent))
      )
        (eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput")),
          0 < eventType.length &&
            ((handleEventFunc = new SyntheticCompositionEvent(
              "onBeforeInput",
              "beforeinput",
              null,
              nativeEvent,
              nativeEventTarget
            )),
            dispatchQueue.push({
              event: handleEventFunc,
              listeners: eventType
            }),
            (handleEventFunc.data = fallbackData));
      extractEvents$1(
        dispatchQueue,
        domEventName,
        targetInst,
        nativeEvent,
        nativeEventTarget
      );
    }
    processDispatchQueue(dispatchQueue, eventSystemFlags);
  });
}
function createDispatchListener(instance, listener, currentTarget) {
  return {
    instance: instance,
    listener: listener,
    currentTarget: currentTarget
  };
}
function accumulateTwoPhaseListeners(targetFiber, reactName) {
  for (
    var captureName = reactName + "Capture", listeners = [];
    null !== targetFiber;

  ) {
    var _instance2 = targetFiber,
      stateNode = _instance2.stateNode;
    _instance2 = _instance2.tag;
    (5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2) ||
      null === stateNode ||
      ((_instance2 = getListener(targetFiber, captureName)),
      null != _instance2 &&
        listeners.unshift(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ),
      (_instance2 = getListener(targetFiber, reactName)),
      null != _instance2 &&
        listeners.push(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ));
    if (3 === targetFiber.tag) return listeners;
    targetFiber = targetFiber.return;
  }
  return [];
}
function getParent(inst) {
  if (null === inst) return null;
  do inst = inst.return;
  while (inst && 5 !== inst.tag && 27 !== inst.tag);
  return inst ? inst : null;
}
function accumulateEnterLeaveListenersForEvent(
  dispatchQueue,
  event,
  target,
  common,
  inCapturePhase
) {
  for (
    var registrationName = event._reactName, listeners = [];
    null !== target && target !== common;

  ) {
    var _instance3 = target,
      alternate = _instance3.alternate,
      stateNode = _instance3.stateNode;
    _instance3 = _instance3.tag;
    if (null !== alternate && alternate === common) break;
    (5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3) ||
      null === stateNode ||
      ((alternate = stateNode),
      inCapturePhase
        ? ((stateNode = getListener(target, registrationName)),
          null != stateNode &&
            listeners.unshift(
              createDispatchListener(target, stateNode, alternate)
            ))
        : inCapturePhase ||
          ((stateNode = getListener(target, registrationName)),
          null != stateNode &&
            listeners.push(
              createDispatchListener(target, stateNode, alternate)
            )));
    target = target.return;
  }
  0 !== listeners.length &&
    dispatchQueue.push({ event: event, listeners: listeners });
}
var NORMALIZE_NEWLINES_REGEX = /\r\n?/g,
  NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
function normalizeMarkupForTextOrAttribute(markup) {
  return ("string" === typeof markup ? markup : "" + markup)
    .replace(NORMALIZE_NEWLINES_REGEX, "\n")
    .replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
}
function checkForUnmatchedText(serverText, clientText) {
  clientText = normalizeMarkupForTextOrAttribute(clientText);
  return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
}
function setProp(domElement, tag, key, value, props, prevValue) {
  switch (key) {
    case "children":
      "string" === typeof value
        ? "body" === tag ||
          ("textarea" === tag && "" === value) ||
          setTextContent(domElement, value)
        : ("number" === typeof value || "bigint" === typeof value) &&
          "body" !== tag &&
          setTextContent(domElement, "" + value);
      break;
    case "className":
      setValueForKnownAttribute(domElement, "class", value);
      break;
    case "tabIndex":
      setValueForKnownAttribute(domElement, "tabindex", value);
      break;
    case "dir":
    case "role":
    case "viewBox":
    case "width":
    case "height":
      setValueForKnownAttribute(domElement, key, value);
      break;
    case "style":
      setValueForStyles(domElement, value, prevValue);
      break;
    case "data":
      if ("object" !== tag) {
        setValueForKnownAttribute(domElement, "data", value);
        break;
      }
    case "src":
    case "href":
      if ("" === value && ("a" !== tag || "href" !== key)) {
        domElement.removeAttribute(key);
        break;
      }
      if (
        null == value ||
        "function" === typeof value ||
        "symbol" === typeof value ||
        "boolean" === typeof value
      ) {
        domElement.removeAttribute(key);
        break;
      }
      value = sanitizeURL("" + value);
      domElement.setAttribute(key, value);
      break;
    case "action":
    case "formAction":
      if ("function" === typeof value) {
        domElement.setAttribute(
          key,
          "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
        );
        break;
      } else
        "function" === typeof prevValue &&
          ("formAction" === key
            ? ("input" !== tag &&
                setProp(domElement, tag, "name", props.name, props, null),
              setProp(
                domElement,
                tag,
                "formEncType",
                props.formEncType,
                props,
                null
              ),
              setProp(
                domElement,
                tag,
                "formMethod",
                props.formMethod,
                props,
                null
              ),
              setProp(
                domElement,
                tag,
                "formTarget",
                props.formTarget,
                props,
                null
              ))
            : (setProp(domElement, tag, "encType", props.encType, props, null),
              setProp(domElement, tag, "method", props.method, props, null),
              setProp(domElement, tag, "target", props.target, props, null)));
      if (
        null == value ||
        "symbol" === typeof value ||
        "boolean" === typeof value
      ) {
        domElement.removeAttribute(key);
        break;
      }
      value = sanitizeURL("" + value);
      domElement.setAttribute(key, value);
      break;
    case "onClick":
      null != value && (domElement.onclick = noop$1);
      break;
    case "onScroll":
      null != value && listenToNonDelegatedEvent("scroll", domElement);
      break;
    case "onScrollEnd":
      null != value && listenToNonDelegatedEvent("scrollend", domElement);
      break;
    case "dangerouslySetInnerHTML":
      if (null != value) {
        if ("object" !== typeof value || !("__html" in value))
          throw Error(formatProdErrorMessage(61));
        key = value.__html;
        if (null != key) {
          if (null != props.children) throw Error(formatProdErrorMessage(60));
          domElement.innerHTML = key;
        }
      }
      break;
    case "multiple":
      domElement.multiple =
        value && "function" !== typeof value && "symbol" !== typeof value;
      break;
    case "muted":
      domElement.muted =
        value && "function" !== typeof value && "symbol" !== typeof value;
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
      if (
        null == value ||
        "function" === typeof value ||
        "boolean" === typeof value ||
        "symbol" === typeof value
      ) {
        domElement.removeAttribute("xlink:href");
        break;
      }
      key = sanitizeURL("" + value);
      domElement.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "xlink:href",
        key
      );
      break;
    case "contentEditable":
    case "spellCheck":
    case "draggable":
    case "value":
    case "autoReverse":
    case "externalResourcesRequired":
    case "focusable":
    case "preserveAlpha":
      null != value && "function" !== typeof value && "symbol" !== typeof value
        ? domElement.setAttribute(key, "" + value)
        : domElement.removeAttribute(key);
      break;
    case "inert":
    case "allowFullScreen":
    case "async":
    case "autoPlay":
    case "controls":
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
      value && "function" !== typeof value && "symbol" !== typeof value
        ? domElement.setAttribute(key, "")
        : domElement.removeAttribute(key);
      break;
    case "capture":
    case "download":
      !0 === value
        ? domElement.setAttribute(key, "")
        : !1 !== value &&
            null != value &&
            "function" !== typeof value &&
            "symbol" !== typeof value
          ? domElement.setAttribute(key, value)
          : domElement.removeAttribute(key);
      break;
    case "cols":
    case "rows":
    case "size":
    case "span":
      null != value &&
      "function" !== typeof value &&
      "symbol" !== typeof value &&
      !isNaN(value) &&
      1 <= value
        ? domElement.setAttribute(key, value)
        : domElement.removeAttribute(key);
      break;
    case "rowSpan":
    case "start":
      null == value ||
      "function" === typeof value ||
      "symbol" === typeof value ||
      isNaN(value)
        ? domElement.removeAttribute(key)
        : domElement.setAttribute(key, value);
      break;
    case "popover":
      listenToNonDelegatedEvent("beforetoggle", domElement);
      listenToNonDelegatedEvent("toggle", domElement);
      setValueForAttribute(domElement, "popover", value);
      break;
    case "xlinkActuate":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:actuate",
        value
      );
      break;
    case "xlinkArcrole":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:arcrole",
        value
      );
      break;
    case "xlinkRole":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:role",
        value
      );
      break;
    case "xlinkShow":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:show",
        value
      );
      break;
    case "xlinkTitle":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:title",
        value
      );
      break;
    case "xlinkType":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/1999/xlink",
        "xlink:type",
        value
      );
      break;
    case "xmlBase":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:base",
        value
      );
      break;
    case "xmlLang":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:lang",
        value
      );
      break;
    case "xmlSpace":
      setValueForNamespacedAttribute(
        domElement,
        "http://www.w3.org/XML/1998/namespace",
        "xml:space",
        value
      );
      break;
    case "is":
      setValueForAttribute(domElement, "is", value);
      break;
    case "innerText":
    case "textContent":
      break;
    default:
      if (
        !(2 < key.length) ||
        ("o" !== key[0] && "O" !== key[0]) ||
        ("n" !== key[1] && "N" !== key[1])
      )
        (key = aliases.get(key) || key),
          setValueForAttribute(domElement, key, value);
  }
}
function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
  switch (key) {
    case "style":
      setValueForStyles(domElement, value, prevValue);
      break;
    case "dangerouslySetInnerHTML":
      if (null != value) {
        if ("object" !== typeof value || !("__html" in value))
          throw Error(formatProdErrorMessage(61));
        key = value.__html;
        if (null != key) {
          if (null != props.children) throw Error(formatProdErrorMessage(60));
          domElement.innerHTML = key;
        }
      }
      break;
    case "children":
      "string" === typeof value
        ? setTextContent(domElement, value)
        : ("number" === typeof value || "bigint" === typeof value) &&
          setTextContent(domElement, "" + value);
      break;
    case "onScroll":
      null != value && listenToNonDelegatedEvent("scroll", domElement);
      break;
    case "onScrollEnd":
      null != value && listenToNonDelegatedEvent("scrollend", domElement);
      break;
    case "onClick":
      null != value && (domElement.onclick = noop$1);
      break;
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
    case "innerHTML":
    case "ref":
      break;
    case "innerText":
    case "textContent":
      break;
    default:
      if (!registrationNameDependencies.hasOwnProperty(key))
        a: {
          if (
            "o" === key[0] &&
            "n" === key[1] &&
            ((props = key.endsWith("Capture")),
            (tag = key.slice(2, props ? key.length - 7 : void 0)),
            (prevValue = domElement[internalPropsKey] || null),
            (prevValue = null != prevValue ? prevValue[key] : null),
            "function" === typeof prevValue &&
              domElement.removeEventListener(tag, prevValue, props),
            "function" === typeof value)
          ) {
            "function" !== typeof prevValue &&
              null !== prevValue &&
              (key in domElement
                ? (domElement[key] = null)
                : domElement.hasAttribute(key) &&
                  domElement.removeAttribute(key));
            domElement.addEventListener(tag, value, props);
            break a;
          }
          key in domElement
            ? (domElement[key] = value)
            : !0 === value
              ? domElement.setAttribute(key, "")
              : setValueForAttribute(domElement, key, value);
        }
  }
}
function setInitialProperties(domElement, tag, props) {
  switch (tag) {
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
      listenToNonDelegatedEvent("error", domElement);
      listenToNonDelegatedEvent("load", domElement);
      var hasSrc = !1,
        hasSrcSet = !1,
        propKey;
      for (propKey in props)
        if (props.hasOwnProperty(propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "src":
                hasSrc = !0;
                break;
              case "srcSet":
                hasSrcSet = !0;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(formatProdErrorMessage(137, tag));
              default:
                setProp(domElement, tag, propKey, propValue, props, null);
            }
        }
      hasSrcSet &&
        setProp(domElement, tag, "srcSet", props.srcSet, props, null);
      hasSrc && setProp(domElement, tag, "src", props.src, props, null);
      return;
    case "input":
      listenToNonDelegatedEvent("invalid", domElement);
      var defaultValue = (propKey = propValue = hasSrcSet = null),
        checked = null,
        defaultChecked = null;
      for (hasSrc in props)
        if (props.hasOwnProperty(hasSrc)) {
          var propValue$184 = props[hasSrc];
          if (null != propValue$184)
            switch (hasSrc) {
              case "name":
                hasSrcSet = propValue$184;
                break;
              case "type":
                propValue = propValue$184;
                break;
              case "checked":
                checked = propValue$184;
                break;
              case "defaultChecked":
                defaultChecked = propValue$184;
                break;
              case "value":
                propKey = propValue$184;
                break;
              case "defaultValue":
                defaultValue = propValue$184;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (null != propValue$184)
                  throw Error(formatProdErrorMessage(137, tag));
                break;
              default:
                setProp(domElement, tag, hasSrc, propValue$184, props, null);
            }
        }
      initInput(
        domElement,
        propKey,
        defaultValue,
        checked,
        defaultChecked,
        propValue,
        hasSrcSet,
        !1
      );
      return;
    case "select":
      listenToNonDelegatedEvent("invalid", domElement);
      hasSrc = propValue = propKey = null;
      for (hasSrcSet in props)
        if (
          props.hasOwnProperty(hasSrcSet) &&
          ((defaultValue = props[hasSrcSet]), null != defaultValue)
        )
          switch (hasSrcSet) {
            case "value":
              propKey = defaultValue;
              break;
            case "defaultValue":
              propValue = defaultValue;
              break;
            case "multiple":
              hasSrc = defaultValue;
            default:
              setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
          }
      tag = propKey;
      props = propValue;
      domElement.multiple = !!hasSrc;
      null != tag
        ? updateOptions(domElement, !!hasSrc, tag, !1)
        : null != props && updateOptions(domElement, !!hasSrc, props, !0);
      return;
    case "textarea":
      listenToNonDelegatedEvent("invalid", domElement);
      propKey = hasSrcSet = hasSrc = null;
      for (propValue in props)
        if (
          props.hasOwnProperty(propValue) &&
          ((defaultValue = props[propValue]), null != defaultValue)
        )
          switch (propValue) {
            case "value":
              hasSrc = defaultValue;
              break;
            case "defaultValue":
              hasSrcSet = defaultValue;
              break;
            case "children":
              propKey = defaultValue;
              break;
            case "dangerouslySetInnerHTML":
              if (null != defaultValue) throw Error(formatProdErrorMessage(91));
              break;
            default:
              setProp(domElement, tag, propValue, defaultValue, props, null);
          }
      initTextarea(domElement, hasSrc, hasSrcSet, propKey);
      return;
    case "option":
      for (checked in props)
        if (
          props.hasOwnProperty(checked) &&
          ((hasSrc = props[checked]), null != hasSrc)
        )
          switch (checked) {
            case "selected":
              domElement.selected =
                hasSrc &&
                "function" !== typeof hasSrc &&
                "symbol" !== typeof hasSrc;
              break;
            default:
              setProp(domElement, tag, checked, hasSrc, props, null);
          }
      return;
    case "dialog":
      listenToNonDelegatedEvent("beforetoggle", domElement);
      listenToNonDelegatedEvent("toggle", domElement);
      listenToNonDelegatedEvent("cancel", domElement);
      listenToNonDelegatedEvent("close", domElement);
      break;
    case "iframe":
    case "object":
      listenToNonDelegatedEvent("load", domElement);
      break;
    case "video":
    case "audio":
      for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
        listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
      break;
    case "image":
      listenToNonDelegatedEvent("error", domElement);
      listenToNonDelegatedEvent("load", domElement);
      break;
    case "details":
      listenToNonDelegatedEvent("toggle", domElement);
      break;
    case "embed":
    case "source":
    case "link":
      listenToNonDelegatedEvent("error", domElement),
        listenToNonDelegatedEvent("load", domElement);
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
      for (defaultChecked in props)
        if (
          props.hasOwnProperty(defaultChecked) &&
          ((hasSrc = props[defaultChecked]), null != hasSrc)
        )
          switch (defaultChecked) {
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(formatProdErrorMessage(137, tag));
            default:
              setProp(domElement, tag, defaultChecked, hasSrc, props, null);
          }
      return;
    default:
      if (isCustomElement(tag)) {
        for (propValue$184 in props)
          props.hasOwnProperty(propValue$184) &&
            ((hasSrc = props[propValue$184]),
            void 0 !== hasSrc &&
              setPropOnCustomElement(
                domElement,
                tag,
                propValue$184,
                hasSrc,
                props,
                void 0
              ));
        return;
      }
  }
  for (defaultValue in props)
    props.hasOwnProperty(defaultValue) &&
      ((hasSrc = props[defaultValue]),
      null != hasSrc &&
        setProp(domElement, tag, defaultValue, hasSrc, props, null));
}
function updateProperties(domElement, tag, lastProps, nextProps) {
  switch (tag) {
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
      var name = null,
        type = null,
        value = null,
        defaultValue = null,
        lastDefaultValue = null,
        checked = null,
        defaultChecked = null;
      for (propKey in lastProps) {
        var lastProp = lastProps[propKey];
        if (lastProps.hasOwnProperty(propKey) && null != lastProp)
          switch (propKey) {
            case "checked":
              break;
            case "value":
              break;
            case "defaultValue":
              lastDefaultValue = lastProp;
            default:
              nextProps.hasOwnProperty(propKey) ||
                setProp(domElement, tag, propKey, null, nextProps, lastProp);
          }
      }
      for (var propKey$201 in nextProps) {
        var propKey = nextProps[propKey$201];
        lastProp = lastProps[propKey$201];
        if (
          nextProps.hasOwnProperty(propKey$201) &&
          (null != propKey || null != lastProp)
        )
          switch (propKey$201) {
            case "type":
              type = propKey;
              break;
            case "name":
              name = propKey;
              break;
            case "checked":
              checked = propKey;
              break;
            case "defaultChecked":
              defaultChecked = propKey;
              break;
            case "value":
              value = propKey;
              break;
            case "defaultValue":
              defaultValue = propKey;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (null != propKey)
                throw Error(formatProdErrorMessage(137, tag));
              break;
            default:
              propKey !== lastProp &&
                setProp(
                  domElement,
                  tag,
                  propKey$201,
                  propKey,
                  nextProps,
                  lastProp
                );
          }
      }
      updateInput(
        domElement,
        value,
        defaultValue,
        lastDefaultValue,
        checked,
        defaultChecked,
        type,
        name
      );
      return;
    case "select":
      propKey = value = defaultValue = propKey$201 = null;
      for (type in lastProps)
        if (
          ((lastDefaultValue = lastProps[type]),
          lastProps.hasOwnProperty(type) && null != lastDefaultValue)
        )
          switch (type) {
            case "value":
              break;
            case "multiple":
              propKey = lastDefaultValue;
            default:
              nextProps.hasOwnProperty(type) ||
                setProp(
                  domElement,
                  tag,
                  type,
                  null,
                  nextProps,
                  lastDefaultValue
                );
          }
      for (name in nextProps)
        if (
          ((type = nextProps[name]),
          (lastDefaultValue = lastProps[name]),
          nextProps.hasOwnProperty(name) &&
            (null != type || null != lastDefaultValue))
        )
          switch (name) {
            case "value":
              propKey$201 = type;
              break;
            case "defaultValue":
              defaultValue = type;
              break;
            case "multiple":
              value = type;
            default:
              type !== lastDefaultValue &&
                setProp(
                  domElement,
                  tag,
                  name,
                  type,
                  nextProps,
                  lastDefaultValue
                );
          }
      tag = defaultValue;
      lastProps = value;
      nextProps = propKey;
      null != propKey$201
        ? updateOptions(domElement, !!lastProps, propKey$201, !1)
        : !!nextProps !== !!lastProps &&
          (null != tag
            ? updateOptions(domElement, !!lastProps, tag, !0)
            : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
      return;
    case "textarea":
      propKey = propKey$201 = null;
      for (defaultValue in lastProps)
        if (
          ((name = lastProps[defaultValue]),
          lastProps.hasOwnProperty(defaultValue) &&
            null != name &&
            !nextProps.hasOwnProperty(defaultValue))
        )
          switch (defaultValue) {
            case "value":
              break;
            case "children":
              break;
            default:
              setProp(domElement, tag, defaultValue, null, nextProps, name);
          }
      for (value in nextProps)
        if (
          ((name = nextProps[value]),
          (type = lastProps[value]),
          nextProps.hasOwnProperty(value) && (null != name || null != type))
        )
          switch (value) {
            case "value":
              propKey$201 = name;
              break;
            case "defaultValue":
              propKey = name;
              break;
            case "children":
              break;
            case "dangerouslySetInnerHTML":
              if (null != name) throw Error(formatProdErrorMessage(91));
              break;
            default:
              name !== type &&
                setProp(domElement, tag, value, name, nextProps, type);
          }
      updateTextarea(domElement, propKey$201, propKey);
      return;
    case "option":
      for (var propKey$217 in lastProps)
        if (
          ((propKey$201 = lastProps[propKey$217]),
          lastProps.hasOwnProperty(propKey$217) &&
            null != propKey$201 &&
            !nextProps.hasOwnProperty(propKey$217))
        )
          switch (propKey$217) {
            case "selected":
              domElement.selected = !1;
              break;
            default:
              setProp(
                domElement,
                tag,
                propKey$217,
                null,
                nextProps,
                propKey$201
              );
          }
      for (lastDefaultValue in nextProps)
        if (
          ((propKey$201 = nextProps[lastDefaultValue]),
          (propKey = lastProps[lastDefaultValue]),
          nextProps.hasOwnProperty(lastDefaultValue) &&
            propKey$201 !== propKey &&
            (null != propKey$201 || null != propKey))
        )
          switch (lastDefaultValue) {
            case "selected":
              domElement.selected =
                propKey$201 &&
                "function" !== typeof propKey$201 &&
                "symbol" !== typeof propKey$201;
              break;
            default:
              setProp(
                domElement,
                tag,
                lastDefaultValue,
                propKey$201,
                nextProps,
                propKey
              );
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
      for (var propKey$222 in lastProps)
        (propKey$201 = lastProps[propKey$222]),
          lastProps.hasOwnProperty(propKey$222) &&
            null != propKey$201 &&
            !nextProps.hasOwnProperty(propKey$222) &&
            setProp(domElement, tag, propKey$222, null, nextProps, propKey$201);
      for (checked in nextProps)
        if (
          ((propKey$201 = nextProps[checked]),
          (propKey = lastProps[checked]),
          nextProps.hasOwnProperty(checked) &&
            propKey$201 !== propKey &&
            (null != propKey$201 || null != propKey))
        )
          switch (checked) {
            case "children":
            case "dangerouslySetInnerHTML":
              if (null != propKey$201)
                throw Error(formatProdErrorMessage(137, tag));
              break;
            default:
              setProp(
                domElement,
                tag,
                checked,
                propKey$201,
                nextProps,
                propKey
              );
          }
      return;
    default:
      if (isCustomElement(tag)) {
        for (var propKey$227 in lastProps)
          (propKey$201 = lastProps[propKey$227]),
            lastProps.hasOwnProperty(propKey$227) &&
              void 0 !== propKey$201 &&
              !nextProps.hasOwnProperty(propKey$227) &&
              setPropOnCustomElement(
                domElement,
                tag,
                propKey$227,
                void 0,
                nextProps,
                propKey$201
              );
        for (defaultChecked in nextProps)
          (propKey$201 = nextProps[defaultChecked]),
            (propKey = lastProps[defaultChecked]),
            !nextProps.hasOwnProperty(defaultChecked) ||
              propKey$201 === propKey ||
              (void 0 === propKey$201 && void 0 === propKey) ||
              setPropOnCustomElement(
                domElement,
                tag,
                defaultChecked,
                propKey$201,
                nextProps,
                propKey
              );
        return;
      }
  }
  for (var propKey$232 in lastProps)
    (propKey$201 = lastProps[propKey$232]),
      lastProps.hasOwnProperty(propKey$232) &&
        null != propKey$201 &&
        !nextProps.hasOwnProperty(propKey$232) &&
        setProp(domElement, tag, propKey$232, null, nextProps, propKey$201);
  for (lastProp in nextProps)
    (propKey$201 = nextProps[lastProp]),
      (propKey = lastProps[lastProp]),
      !nextProps.hasOwnProperty(lastProp) ||
        propKey$201 === propKey ||
        (null == propKey$201 && null == propKey) ||
        setProp(domElement, tag, lastProp, propKey$201, nextProps, propKey);
}
function isLikelyStaticResource(initiatorType) {
  switch (initiatorType) {
    case "css":
    case "script":
    case "font":
    case "img":
    case "image":
    case "input":
    case "link":
      return !0;
    default:
      return !1;
  }
}
function estimateBandwidth() {
  if ("function" === typeof performance.getEntriesByType) {
    for (
      var count = 0,
        bits = 0,
        resourceEntries = performance.getEntriesByType("resource"),
        i = 0;
      i < resourceEntries.length;
      i++
    ) {
      var entry = resourceEntries[i],
        transferSize = entry.transferSize,
        initiatorType = entry.initiatorType,
        duration = entry.duration;
      if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
        initiatorType = 0;
        duration = entry.responseEnd;
        for (i += 1; i < resourceEntries.length; i++) {
          var overlapEntry = resourceEntries[i],
            overlapStartTime = overlapEntry.startTime;
          if (overlapStartTime > duration) break;
          var overlapTransferSize = overlapEntry.transferSize,
            overlapInitiatorType = overlapEntry.initiatorType;
          overlapTransferSize &&
            isLikelyStaticResource(overlapInitiatorType) &&
            ((overlapEntry = overlapEntry.responseEnd),
            (initiatorType +=
              overlapTransferSize *
              (overlapEntry < duration
                ? 1
                : (duration - overlapStartTime) /
                  (overlapEntry - overlapStartTime))));
        }
        --i;
        bits += (8 * (transferSize + initiatorType)) / (entry.duration / 1e3);
        count++;
        if (10 < count) break;
      }
    }
    if (0 < count) return bits / count / 1e6;
  }
  return navigator.connection &&
    ((count = navigator.connection.downlink), "number" === typeof count)
    ? count
    : 5;
}
var eventsEnabled = null,
  selectionInformation = null;
function getOwnerDocumentFromRootContainer(rootContainerElement) {
  return 9 === rootContainerElement.nodeType
    ? rootContainerElement
    : rootContainerElement.ownerDocument;
}
function getOwnHostContext(namespaceURI) {
  switch (namespaceURI) {
    case "http://www.w3.org/2000/svg":
      return 1;
    case "http://www.w3.org/1998/Math/MathML":
      return 2;
    default:
      return 0;
  }
}
function getChildHostContextProd(parentNamespace, type) {
  if (0 === parentNamespace)
    switch (type) {
      case "svg":
        return 1;
      case "math":
        return 2;
      default:
        return 0;
    }
  return 1 === parentNamespace && "foreignObject" === type
    ? 0
    : parentNamespace;
}
function shouldSetTextContent(type, props) {
  return (
    "textarea" === type ||
    "noscript" === type ||
    "string" === typeof props.children ||
    "number" === typeof props.children ||
    "bigint" === typeof props.children ||
    ("object" === typeof props.dangerouslySetInnerHTML &&
      null !== props.dangerouslySetInnerHTML &&
      null != props.dangerouslySetInnerHTML.__html)
  );
}
var currentPopstateTransitionEvent = null;
function shouldAttemptEagerTransition() {
  var event = window.event;
  if (event && "popstate" === event.type) {
    if (event === currentPopstateTransitionEvent) return !1;
    currentPopstateTransitionEvent = event;
    return !0;
  }
  currentPopstateTransitionEvent = null;
  return !1;
}
var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0,
  cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0,
  localPromise = "function" === typeof Promise ? Promise : void 0,
  scheduleMicrotask =
    "function" === typeof queueMicrotask
      ? queueMicrotask
      : "undefined" !== typeof localPromise
        ? function (callback) {
            return localPromise
              .resolve(null)
              .then(callback)
              .catch(handleErrorInNextTick);
          }
        : scheduleTimeout;
function handleErrorInNextTick(error) {
  setTimeout(function () {
    throw error;
  });
}
function isSingletonScope(type) {
  return "head" === type;
}
function clearHydrationBoundary(parentInstance, hydrationInstance) {
  var node = hydrationInstance,
    depth = 0;
  do {
    var nextNode = node.nextSibling;
    parentInstance.removeChild(node);
    if (nextNode && 8 === nextNode.nodeType)
      if (((node = nextNode.data), "/$" === node || "/&" === node)) {
        if (0 === depth) {
          parentInstance.removeChild(nextNode);
          retryIfBlockedOn(hydrationInstance);
          return;
        }
        depth--;
      } else if (
        "$" === node ||
        "$?" === node ||
        "$~" === node ||
        "$!" === node ||
        "&" === node
      )
        depth++;
      else if ("html" === node)
        releaseSingletonInstance(parentInstance.ownerDocument.documentElement);
      else if ("head" === node) {
        node = parentInstance.ownerDocument.head;
        releaseSingletonInstance(node);
        for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
          var nextNode$jscomp$0 = node$jscomp$0.nextSibling,
            nodeName = node$jscomp$0.nodeName;
          node$jscomp$0[internalHoistableMarker] ||
            "SCRIPT" === nodeName ||
            "STYLE" === nodeName ||
            ("LINK" === nodeName &&
              "stylesheet" === node$jscomp$0.rel.toLowerCase()) ||
            node.removeChild(node$jscomp$0);
          node$jscomp$0 = nextNode$jscomp$0;
        }
      } else
        "body" === node &&
          releaseSingletonInstance(parentInstance.ownerDocument.body);
    node = nextNode;
  } while (node);
  retryIfBlockedOn(hydrationInstance);
}
function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
  var node = suspenseInstance;
  suspenseInstance = 0;
  do {
    var nextNode = node.nextSibling;
    1 === node.nodeType
      ? isHidden
        ? ((node._stashedDisplay = node.style.display),
          (node.style.display = "none"))
        : ((node.style.display = node._stashedDisplay || ""),
          "" === node.getAttribute("style") && node.removeAttribute("style"))
      : 3 === node.nodeType &&
        (isHidden
          ? ((node._stashedText = node.nodeValue), (node.nodeValue = ""))
          : (node.nodeValue = node._stashedText || ""));
    if (nextNode && 8 === nextNode.nodeType)
      if (((node = nextNode.data), "/$" === node))
        if (0 === suspenseInstance) break;
        else suspenseInstance--;
      else
        ("$" !== node && "$?" !== node && "$~" !== node && "$!" !== node) ||
          suspenseInstance++;
    node = nextNode;
  } while (node);
}
function clearContainerSparingly(container) {
  var nextNode = container.firstChild;
  nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
  for (; nextNode; ) {
    var node = nextNode;
    nextNode = nextNode.nextSibling;
    switch (node.nodeName) {
      case "HTML":
      case "HEAD":
      case "BODY":
        clearContainerSparingly(node);
        detachDeletedInstance(node);
        continue;
      case "SCRIPT":
      case "STYLE":
        continue;
      case "LINK":
        if ("stylesheet" === node.rel.toLowerCase()) continue;
    }
    container.removeChild(node);
  }
}
function canHydrateInstance(instance, type, props, inRootOrSingleton) {
  for (; 1 === instance.nodeType; ) {
    var anyProps = props;
    if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
      if (
        !inRootOrSingleton &&
        ("INPUT" !== instance.nodeName || "hidden" !== instance.type)
      )
        break;
    } else if (!inRootOrSingleton)
      if ("input" === type && "hidden" === instance.type) {
        var name = null == anyProps.name ? null : "" + anyProps.name;
        if (
          "hidden" === anyProps.type &&
          instance.getAttribute("name") === name
        )
          return instance;
      } else return instance;
    else if (!instance[internalHoistableMarker])
      switch (type) {
        case "meta":
          if (!instance.hasAttribute("itemprop")) break;
          return instance;
        case "link":
          name = instance.getAttribute("rel");
          if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
            break;
          else if (
            name !== anyProps.rel ||
            instance.getAttribute("href") !==
              (null == anyProps.href || "" === anyProps.href
                ? null
                : anyProps.href) ||
            instance.getAttribute("crossorigin") !==
              (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) ||
            instance.getAttribute("title") !==
              (null == anyProps.title ? null : anyProps.title)
          )
            break;
          return instance;
        case "style":
          if (instance.hasAttribute("data-precedence")) break;
          return instance;
        case "script":
          name = instance.getAttribute("src");
          if (
            (name !== (null == anyProps.src ? null : anyProps.src) ||
              instance.getAttribute("type") !==
                (null == anyProps.type ? null : anyProps.type) ||
              instance.getAttribute("crossorigin") !==
                (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) &&
            name &&
            instance.hasAttribute("async") &&
            !instance.hasAttribute("itemprop")
          )
            break;
          return instance;
        default:
          return instance;
      }
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) break;
  }
  return null;
}
function canHydrateTextInstance(instance, text, inRootOrSingleton) {
  if ("" === text) return null;
  for (; 3 !== instance.nodeType; ) {
    if (
      (1 !== instance.nodeType ||
        "INPUT" !== instance.nodeName ||
        "hidden" !== instance.type) &&
      !inRootOrSingleton
    )
      return null;
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) return null;
  }
  return instance;
}
function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
  for (; 8 !== instance.nodeType; ) {
    if (
      (1 !== instance.nodeType ||
        "INPUT" !== instance.nodeName ||
        "hidden" !== instance.type) &&
      !inRootOrSingleton
    )
      return null;
    instance = getNextHydratable(instance.nextSibling);
    if (null === instance) return null;
  }
  return instance;
}
function isSuspenseInstancePending(instance) {
  return "$?" === instance.data || "$~" === instance.data;
}
function isSuspenseInstanceFallback(instance) {
  return (
    "$!" === instance.data ||
    ("$?" === instance.data && "loading" !== instance.ownerDocument.readyState)
  );
}
function registerSuspenseInstanceRetry(instance, callback) {
  var ownerDocument = instance.ownerDocument;
  if ("$~" === instance.data) instance._reactRetry = callback;
  else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
    callback();
  else {
    var listener = function () {
      callback();
      ownerDocument.removeEventListener("DOMContentLoaded", listener);
    };
    ownerDocument.addEventListener("DOMContentLoaded", listener);
    instance._reactRetry = listener;
  }
}
function getNextHydratable(node) {
  for (; null != node; node = node.nextSibling) {
    var nodeType = node.nodeType;
    if (1 === nodeType || 3 === nodeType) break;
    if (8 === nodeType) {
      nodeType = node.data;
      if (
        "$" === nodeType ||
        "$!" === nodeType ||
        "$?" === nodeType ||
        "$~" === nodeType ||
        "&" === nodeType ||
        "F!" === nodeType ||
        "F" === nodeType
      )
        break;
      if ("/$" === nodeType || "/&" === nodeType) return null;
    }
  }
  return node;
}
var previousHydratableOnEnteringScopedSingleton = null;
function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
  hydrationInstance = hydrationInstance.nextSibling;
  for (var depth = 0; hydrationInstance; ) {
    if (8 === hydrationInstance.nodeType) {
      var data = hydrationInstance.data;
      if ("/$" === data || "/&" === data) {
        if (0 === depth)
          return getNextHydratable(hydrationInstance.nextSibling);
        depth--;
      } else
        ("$" !== data &&
          "$!" !== data &&
          "$?" !== data &&
          "$~" !== data &&
          "&" !== data) ||
          depth++;
    }
    hydrationInstance = hydrationInstance.nextSibling;
  }
  return null;
}
function getParentHydrationBoundary(targetInstance) {
  targetInstance = targetInstance.previousSibling;
  for (var depth = 0; targetInstance; ) {
    if (8 === targetInstance.nodeType) {
      var data = targetInstance.data;
      if (
        "$" === data ||
        "$!" === data ||
        "$?" === data ||
        "$~" === data ||
        "&" === data
      ) {
        if (0 === depth) return targetInstance;
        depth--;
      } else ("/$" !== data && "/&" !== data) || depth++;
    }
    targetInstance = targetInstance.previousSibling;
  }
  return null;
}
function resolveSingletonInstance(type, props, rootContainerInstance) {
  props = getOwnerDocumentFromRootContainer(rootContainerInstance);
  switch (type) {
    case "html":
      type = props.documentElement;
      if (!type) throw Error(formatProdErrorMessage(452));
      return type;
    case "head":
      type = props.head;
      if (!type) throw Error(formatProdErrorMessage(453));
      return type;
    case "body":
      type = props.body;
      if (!type) throw Error(formatProdErrorMessage(454));
      return type;
    default:
      throw Error(formatProdErrorMessage(451));
  }
}
function releaseSingletonInstance(instance) {
  for (var attributes = instance.attributes; attributes.length; )
    instance.removeAttributeNode(attributes[0]);
  detachDeletedInstance(instance);
}
var preloadPropsMap = new Map(),
  preconnectsSet = new Set();
function getHoistableRoot(container) {
  return "function" === typeof container.getRootNode
    ? container.getRootNode()
    : 9 === container.nodeType
      ? container
      : container.ownerDocument;
}
var previousDispatcher = ReactDOMSharedInternals.d;
ReactDOMSharedInternals.d = {
  f: flushSyncWork,
  r: requestFormReset,
  D: prefetchDNS,
  C: preconnect,
  L: preload,
  m: preloadModule,
  X: preinitScript,
  S: preinitStyle,
  M: preinitModuleScript
};
function flushSyncWork() {
  var previousWasRendering = previousDispatcher.f(),
    wasRendering = flushSyncWork$1();
  return previousWasRendering || wasRendering;
}
function requestFormReset(form) {
  var formInst = getInstanceFromNode(form);
  null !== formInst && 5 === formInst.tag && "form" === formInst.type
    ? requestFormReset$1(formInst)
    : previousDispatcher.r(form);
}
var globalDocument = "undefined" === typeof document ? null : document;
function preconnectAs(rel, href, crossOrigin) {
  var ownerDocument = globalDocument;
  if (ownerDocument && "string" === typeof href && href) {
    var limitedEscapedHref =
      escapeSelectorAttributeValueInsideDoubleQuotes(href);
    limitedEscapedHref =
      'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
    "string" === typeof crossOrigin &&
      (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
    preconnectsSet.has(limitedEscapedHref) ||
      (preconnectsSet.add(limitedEscapedHref),
      (rel = { rel: rel, crossOrigin: crossOrigin, href: href }),
      null === ownerDocument.querySelector(limitedEscapedHref) &&
        ((href = ownerDocument.createElement("link")),
        setInitialProperties(href, "link", rel),
        markNodeAsHoistable(href),
        ownerDocument.head.appendChild(href)));
  }
}
function prefetchDNS(href) {
  previousDispatcher.D(href);
  preconnectAs("dns-prefetch", href, null);
}
function preconnect(href, crossOrigin) {
  previousDispatcher.C(href, crossOrigin);
  preconnectAs("preconnect", href, crossOrigin);
}
function preload(href, as, options) {
  previousDispatcher.L(href, as, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href && as) {
    var preloadSelector =
      'link[rel="preload"][as="' +
      escapeSelectorAttributeValueInsideDoubleQuotes(as) +
      '"]';
    "image" === as
      ? options && options.imageSrcSet
        ? ((preloadSelector +=
            '[imagesrcset="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(
              options.imageSrcSet
            ) +
            '"]'),
          "string" === typeof options.imageSizes &&
            (preloadSelector +=
              '[imagesizes="' +
              escapeSelectorAttributeValueInsideDoubleQuotes(
                options.imageSizes
              ) +
              '"]'))
        : (preloadSelector +=
            '[href="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(href) +
            '"]')
      : (preloadSelector +=
          '[href="' +
          escapeSelectorAttributeValueInsideDoubleQuotes(href) +
          '"]');
    var key = preloadSelector;
    switch (as) {
      case "style":
        key = getStyleKey(href);
        break;
      case "script":
        key = getScriptKey(href);
    }
    preloadPropsMap.has(key) ||
      ((href = assign(
        {
          rel: "preload",
          href:
            "image" === as && options && options.imageSrcSet ? void 0 : href,
          as: as
        },
        options
      )),
      preloadPropsMap.set(key, href),
      null !== ownerDocument.querySelector(preloadSelector) ||
        ("style" === as &&
          ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) ||
        ("script" === as &&
          ownerDocument.querySelector(getScriptSelectorFromKey(key))) ||
        ((as = ownerDocument.createElement("link")),
        setInitialProperties(as, "link", href),
        markNodeAsHoistable(as),
        ownerDocument.head.appendChild(as)));
  }
}
function preloadModule(href, options) {
  previousDispatcher.m(href, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href) {
    var as = options && "string" === typeof options.as ? options.as : "script",
      preloadSelector =
        'link[rel="modulepreload"][as="' +
        escapeSelectorAttributeValueInsideDoubleQuotes(as) +
        '"][href="' +
        escapeSelectorAttributeValueInsideDoubleQuotes(href) +
        '"]',
      key = preloadSelector;
    switch (as) {
      case "audioworklet":
      case "paintworklet":
      case "serviceworker":
      case "sharedworker":
      case "worker":
      case "script":
        key = getScriptKey(href);
    }
    if (
      !preloadPropsMap.has(key) &&
      ((href = assign({ rel: "modulepreload", href: href }, options)),
      preloadPropsMap.set(key, href),
      null === ownerDocument.querySelector(preloadSelector))
    ) {
      switch (as) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
            return;
      }
      as = ownerDocument.createElement("link");
      setInitialProperties(as, "link", href);
      markNodeAsHoistable(as);
      ownerDocument.head.appendChild(as);
    }
  }
}
function preinitStyle(href, precedence, options) {
  previousDispatcher.S(href, precedence, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && href) {
    var styles = getResourcesFromRoot(ownerDocument).hoistableStyles,
      key = getStyleKey(href);
    precedence = precedence || "default";
    var resource = styles.get(key);
    if (!resource) {
      var state = { loading: 0, preload: null };
      if (
        (resource = ownerDocument.querySelector(
          getStylesheetSelectorFromKey(key)
        ))
      )
        state.loading = 5;
      else {
        href = assign(
          { rel: "stylesheet", href: href, "data-precedence": precedence },
          options
        );
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForStylesheet(href, options);
        var link = (resource = ownerDocument.createElement("link"));
        markNodeAsHoistable(link);
        setInitialProperties(link, "link", href);
        link._p = new Promise(function (resolve, reject) {
          link.onload = resolve;
          link.onerror = reject;
        });
        link.addEventListener("load", function () {
          state.loading |= 1;
        });
        link.addEventListener("error", function () {
          state.loading |= 2;
        });
        state.loading |= 4;
        insertStylesheet(resource, precedence, ownerDocument);
      }
      resource = {
        type: "stylesheet",
        instance: resource,
        count: 1,
        state: state
      };
      styles.set(key, resource);
    }
  }
}
function preinitScript(src, options) {
  previousDispatcher.X(src, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && src) {
    var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts,
      key = getScriptKey(src),
      resource = scripts.get(key);
    resource ||
      ((resource = ownerDocument.querySelector(getScriptSelectorFromKey(key))),
      resource ||
        ((src = assign({ src: src, async: !0 }, options)),
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForScript(src, options),
        (resource = ownerDocument.createElement("script")),
        markNodeAsHoistable(resource),
        setInitialProperties(resource, "link", src),
        ownerDocument.head.appendChild(resource)),
      (resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }),
      scripts.set(key, resource));
  }
}
function preinitModuleScript(src, options) {
  previousDispatcher.M(src, options);
  var ownerDocument = globalDocument;
  if (ownerDocument && src) {
    var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts,
      key = getScriptKey(src),
      resource = scripts.get(key);
    resource ||
      ((resource = ownerDocument.querySelector(getScriptSelectorFromKey(key))),
      resource ||
        ((src = assign({ src: src, async: !0, type: "module" }, options)),
        (options = preloadPropsMap.get(key)) &&
          adoptPreloadPropsForScript(src, options),
        (resource = ownerDocument.createElement("script")),
        markNodeAsHoistable(resource),
        setInitialProperties(resource, "link", src),
        ownerDocument.head.appendChild(resource)),
      (resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }),
      scripts.set(key, resource));
  }
}
function getResource(type, currentProps, pendingProps, currentResource) {
  var JSCompiler_inline_result = (JSCompiler_inline_result =
    rootInstanceStackCursor.current)
    ? getHoistableRoot(JSCompiler_inline_result)
    : null;
  if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
  switch (type) {
    case "meta":
    case "title":
      return null;
    case "style":
      return "string" === typeof pendingProps.precedence &&
        "string" === typeof pendingProps.href
        ? ((currentProps = getStyleKey(pendingProps.href)),
          (pendingProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles),
          (currentResource = pendingProps.get(currentProps)),
          currentResource ||
            ((currentResource = {
              type: "style",
              instance: null,
              count: 0,
              state: null
            }),
            pendingProps.set(currentProps, currentResource)),
          currentResource)
        : { type: "void", instance: null, count: 0, state: null };
    case "link":
      if (
        "stylesheet" === pendingProps.rel &&
        "string" === typeof pendingProps.href &&
        "string" === typeof pendingProps.precedence
      ) {
        type = getStyleKey(pendingProps.href);
        var styles$243 = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles,
          resource$244 = styles$243.get(type);
        resource$244 ||
          ((JSCompiler_inline_result =
            JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result),
          (resource$244 = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }),
          styles$243.set(type, resource$244),
          (styles$243 = JSCompiler_inline_result.querySelector(
            getStylesheetSelectorFromKey(type)
          )) &&
            !styles$243._p &&
            ((resource$244.instance = styles$243),
            (resource$244.state.loading = 5)),
          preloadPropsMap.has(type) ||
            ((pendingProps = {
              rel: "preload",
              as: "style",
              href: pendingProps.href,
              crossOrigin: pendingProps.crossOrigin,
              integrity: pendingProps.integrity,
              media: pendingProps.media,
              hrefLang: pendingProps.hrefLang,
              referrerPolicy: pendingProps.referrerPolicy
            }),
            preloadPropsMap.set(type, pendingProps),
            styles$243 ||
              preloadStylesheet(
                JSCompiler_inline_result,
                type,
                pendingProps,
                resource$244.state
              )));
        if (currentProps && null === currentResource)
          throw Error(formatProdErrorMessage(528, ""));
        return resource$244;
      }
      if (currentProps && null !== currentResource)
        throw Error(formatProdErrorMessage(529, ""));
      return null;
    case "script":
      return (
        (currentProps = pendingProps.async),
        (pendingProps = pendingProps.src),
        "string" === typeof pendingProps &&
        currentProps &&
        "function" !== typeof currentProps &&
        "symbol" !== typeof currentProps
          ? ((currentProps = getScriptKey(pendingProps)),
            (pendingProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableScripts),
            (currentResource = pendingProps.get(currentProps)),
            currentResource ||
              ((currentResource = {
                type: "script",
                instance: null,
                count: 0,
                state: null
              }),
              pendingProps.set(currentProps, currentResource)),
            currentResource)
          : { type: "void", instance: null, count: 0, state: null }
      );
    default:
      throw Error(formatProdErrorMessage(444, type));
  }
}
function getStyleKey(href) {
  return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
}
function getStylesheetSelectorFromKey(key) {
  return 'link[rel="stylesheet"][' + key + "]";
}
function stylesheetPropsFromRawProps(rawProps) {
  return assign({}, rawProps, {
    "data-precedence": rawProps.precedence,
    precedence: null
  });
}
function preloadStylesheet(ownerDocument, key, preloadProps, state) {
  ownerDocument.querySelector('link[rel="preload"][as="style"][' + key + "]")
    ? (state.loading = 1)
    : ((key = ownerDocument.createElement("link")),
      (state.preload = key),
      key.addEventListener("load", function () {
        return (state.loading |= 1);
      }),
      key.addEventListener("error", function () {
        return (state.loading |= 2);
      }),
      setInitialProperties(key, "link", preloadProps),
      markNodeAsHoistable(key),
      ownerDocument.head.appendChild(key));
}
function getScriptKey(src) {
  return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
}
function getScriptSelectorFromKey(key) {
  return "script[async]" + key;
}
function acquireResource(hoistableRoot, resource, props) {
  resource.count++;
  if (null === resource.instance)
    switch (resource.type) {
      case "style":
        var instance = hoistableRoot.querySelector(
          'style[data-href~="' +
            escapeSelectorAttributeValueInsideDoubleQuotes(props.href) +
            '"]'
        );
        if (instance)
          return (
            (resource.instance = instance),
            markNodeAsHoistable(instance),
            instance
          );
        var styleProps = assign({}, props, {
          "data-href": props.href,
          "data-precedence": props.precedence,
          href: null,
          precedence: null
        });
        instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
          "style"
        );
        markNodeAsHoistable(instance);
        setInitialProperties(instance, "style", styleProps);
        insertStylesheet(instance, props.precedence, hoistableRoot);
        return (resource.instance = instance);
      case "stylesheet":
        styleProps = getStyleKey(props.href);
        var instance$249 = hoistableRoot.querySelector(
          getStylesheetSelectorFromKey(styleProps)
        );
        if (instance$249)
          return (
            (resource.state.loading |= 4),
            (resource.instance = instance$249),
            markNodeAsHoistable(instance$249),
            instance$249
          );
        instance = stylesheetPropsFromRawProps(props);
        (styleProps = preloadPropsMap.get(styleProps)) &&
          adoptPreloadPropsForStylesheet(instance, styleProps);
        instance$249 = (
          hoistableRoot.ownerDocument || hoistableRoot
        ).createElement("link");
        markNodeAsHoistable(instance$249);
        var linkInstance = instance$249;
        linkInstance._p = new Promise(function (resolve, reject) {
          linkInstance.onload = resolve;
          linkInstance.onerror = reject;
        });
        setInitialProperties(instance$249, "link", instance);
        resource.state.loading |= 4;
        insertStylesheet(instance$249, props.precedence, hoistableRoot);
        return (resource.instance = instance$249);
      case "script":
        instance$249 = getScriptKey(props.src);
        if (
          (styleProps = hoistableRoot.querySelector(
            getScriptSelectorFromKey(instance$249)
          ))
        )
          return (
            (resource.instance = styleProps),
            markNodeAsHoistable(styleProps),
            styleProps
          );
        instance = props;
        if ((styleProps = preloadPropsMap.get(instance$249)))
          (instance = assign({}, props)),
            adoptPreloadPropsForScript(instance, styleProps);
        hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
        styleProps = hoistableRoot.createElement("script");
        markNodeAsHoistable(styleProps);
        setInitialProperties(styleProps, "link", instance);
        hoistableRoot.head.appendChild(styleProps);
        return (resource.instance = styleProps);
      case "void":
        return null;
      default:
        throw Error(formatProdErrorMessage(443, resource.type));
    }
  else
    "stylesheet" === resource.type &&
      0 === (resource.state.loading & 4) &&
      ((instance = resource.instance),
      (resource.state.loading |= 4),
      insertStylesheet(instance, props.precedence, hoistableRoot));
  return resource.instance;
}
function insertStylesheet(instance, precedence, root) {
  for (
    var nodes = root.querySelectorAll(
        'link[rel="stylesheet"][data-precedence],style[data-precedence]'
      ),
      last = nodes.length ? nodes[nodes.length - 1] : null,
      prior = last,
      i = 0;
    i < nodes.length;
    i++
  ) {
    var node = nodes[i];
    if (node.dataset.precedence === precedence) prior = node;
    else if (prior !== last) break;
  }
  prior
    ? prior.parentNode.insertBefore(instance, prior.nextSibling)
    : ((precedence = 9 === root.nodeType ? root.head : root),
      precedence.insertBefore(instance, precedence.firstChild));
}
function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
  null == stylesheetProps.crossOrigin &&
    (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
  null == stylesheetProps.referrerPolicy &&
    (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
  null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
}
function adoptPreloadPropsForScript(scriptProps, preloadProps) {
  null == scriptProps.crossOrigin &&
    (scriptProps.crossOrigin = preloadProps.crossOrigin);
  null == scriptProps.referrerPolicy &&
    (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
  null == scriptProps.integrity &&
    (scriptProps.integrity = preloadProps.integrity);
}
var tagCaches = null;
function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
  if (null === tagCaches) {
    var cache = new Map();
    var caches = (tagCaches = new Map());
    caches.set(ownerDocument, cache);
  } else
    (caches = tagCaches),
      (cache = caches.get(ownerDocument)),
      cache || ((cache = new Map()), caches.set(ownerDocument, cache));
  if (cache.has(type)) return cache;
  cache.set(type, null);
  ownerDocument = ownerDocument.getElementsByTagName(type);
  for (caches = 0; caches < ownerDocument.length; caches++) {
    var node = ownerDocument[caches];
    if (
      !(
        node[internalHoistableMarker] ||
        node[internalInstanceKey] ||
        ("link" === type && "stylesheet" === node.getAttribute("rel"))
      ) &&
      "http://www.w3.org/2000/svg" !== node.namespaceURI
    ) {
      var nodeKey = node.getAttribute(keyAttribute) || "";
      nodeKey = type + nodeKey;
      var existing = cache.get(nodeKey);
      existing ? existing.push(node) : cache.set(nodeKey, [node]);
    }
  }
  return cache;
}
function mountHoistable(hoistableRoot, type, instance) {
  hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
  hoistableRoot.head.insertBefore(
    instance,
    "title" === type ? hoistableRoot.querySelector("head > title") : null
  );
}
function isHostHoistableType(type, props, hostContext) {
  if (1 === hostContext || null != props.itemProp) return !1;
  switch (type) {
    case "meta":
    case "title":
      return !0;
    case "style":
      if (
        "string" !== typeof props.precedence ||
        "string" !== typeof props.href ||
        "" === props.href
      )
        break;
      return !0;
    case "link":
      if (
        "string" !== typeof props.rel ||
        "string" !== typeof props.href ||
        "" === props.href ||
        props.onLoad ||
        props.onError
      )
        break;
      switch (props.rel) {
        case "stylesheet":
          return (
            (type = props.disabled),
            "string" === typeof props.precedence && null == type
          );
        default:
          return !0;
      }
    case "script":
      if (
        props.async &&
        "function" !== typeof props.async &&
        "symbol" !== typeof props.async &&
        !props.onLoad &&
        !props.onError &&
        props.src &&
        "string" === typeof props.src
      )
        return !0;
  }
  return !1;
}
function preloadResource(resource) {
  return "stylesheet" === resource.type && 0 === (resource.state.loading & 3)
    ? !1
    : !0;
}
function suspendResource(state, hoistableRoot, resource, props) {
  if (
    "stylesheet" === resource.type &&
    ("string" !== typeof props.media ||
      !1 !== matchMedia(props.media).matches) &&
    0 === (resource.state.loading & 4)
  ) {
    if (null === resource.instance) {
      var key = getStyleKey(props.href),
        instance = hoistableRoot.querySelector(
          getStylesheetSelectorFromKey(key)
        );
      if (instance) {
        hoistableRoot = instance._p;
        null !== hoistableRoot &&
          "object" === typeof hoistableRoot &&
          "function" === typeof hoistableRoot.then &&
          (state.count++,
          (state = onUnsuspend.bind(state)),
          hoistableRoot.then(state, state));
        resource.state.loading |= 4;
        resource.instance = instance;
        markNodeAsHoistable(instance);
        return;
      }
      instance = hoistableRoot.ownerDocument || hoistableRoot;
      props = stylesheetPropsFromRawProps(props);
      (key = preloadPropsMap.get(key)) &&
        adoptPreloadPropsForStylesheet(props, key);
      instance = instance.createElement("link");
      markNodeAsHoistable(instance);
      var linkInstance = instance;
      linkInstance._p = new Promise(function (resolve, reject) {
        linkInstance.onload = resolve;
        linkInstance.onerror = reject;
      });
      setInitialProperties(instance, "link", props);
      resource.instance = instance;
    }
    null === state.stylesheets && (state.stylesheets = new Map());
    state.stylesheets.set(resource, hoistableRoot);
    (hoistableRoot = resource.state.preload) &&
      0 === (resource.state.loading & 3) &&
      (state.count++,
      (resource = onUnsuspend.bind(state)),
      hoistableRoot.addEventListener("load", resource),
      hoistableRoot.addEventListener("error", resource));
  }
}
var estimatedBytesWithinLimit = 0;
function waitForCommitToBeReady(state, timeoutOffset) {
  state.stylesheets &&
    0 === state.count &&
    insertSuspendedStylesheets(state, state.stylesheets);
  return 0 < state.count || 0 < state.imgCount
    ? function (commit) {
        var stylesheetTimer = setTimeout(function () {
          state.stylesheets &&
            insertSuspendedStylesheets(state, state.stylesheets);
          if (state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        }, 6e4 + timeoutOffset);
        0 < state.imgBytes &&
          0 === estimatedBytesWithinLimit &&
          (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
        var imgTimer = setTimeout(
          function () {
            state.waitingForImages = !1;
            if (
              0 === state.count &&
              (state.stylesheets &&
                insertSuspendedStylesheets(state, state.stylesheets),
              state.unsuspend)
            ) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null;
              unsuspend();
            }
          },
          (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) +
            timeoutOffset
        );
        state.unsuspend = commit;
        return function () {
          state.unsuspend = null;
          clearTimeout(stylesheetTimer);
          clearTimeout(imgTimer);
        };
      }
    : null;
}
function onUnsuspend() {
  this.count--;
  if (0 === this.count && (0 === this.imgCount || !this.waitingForImages))
    if (this.stylesheets) insertSuspendedStylesheets(this, this.stylesheets);
    else if (this.unsuspend) {
      var unsuspend = this.unsuspend;
      this.unsuspend = null;
      unsuspend();
    }
}
var precedencesByRoot = null;
function insertSuspendedStylesheets(state, resources) {
  state.stylesheets = null;
  null !== state.unsuspend &&
    (state.count++,
    (precedencesByRoot = new Map()),
    resources.forEach(insertStylesheetIntoRoot, state),
    (precedencesByRoot = null),
    onUnsuspend.call(state));
}
function insertStylesheetIntoRoot(root, resource) {
  if (!(resource.state.loading & 4)) {
    var precedences = precedencesByRoot.get(root);
    if (precedences) var last = precedences.get(null);
    else {
      precedences = new Map();
      precedencesByRoot.set(root, precedences);
      for (
        var nodes = root.querySelectorAll(
            "link[data-precedence],style[data-precedence]"
          ),
          i = 0;
        i < nodes.length;
        i++
      ) {
        var node = nodes[i];
        if (
          "LINK" === node.nodeName ||
          "not all" !== node.getAttribute("media")
        )
          precedences.set(node.dataset.precedence, node), (last = node);
      }
      last && precedences.set(null, last);
    }
    nodes = resource.instance;
    node = nodes.getAttribute("data-precedence");
    i = precedences.get(node) || last;
    i === last && precedences.set(null, nodes);
    precedences.set(node, nodes);
    this.count++;
    last = onUnsuspend.bind(this);
    nodes.addEventListener("load", last);
    nodes.addEventListener("error", last);
    i
      ? i.parentNode.insertBefore(nodes, i.nextSibling)
      : ((root = 9 === root.nodeType ? root.head : root),
        root.insertBefore(nodes, root.firstChild));
    resource.state.loading |= 4;
  }
}
var HostTransitionContext = {
  $$typeof: REACT_CONTEXT_TYPE,
  Provider: null,
  Consumer: null,
  _currentValue: sharedNotPendingObject,
  _currentValue2: sharedNotPendingObject,
  _threadCount: 0
};
function FiberRootNode(
  containerInfo,
  tag,
  hydrate,
  identifierPrefix,
  onUncaughtError,
  onCaughtError,
  onRecoverableError,
  onDefaultTransitionIndicator,
  formState
) {
  this.tag = 1;
  this.containerInfo = containerInfo;
  this.pingCache = this.current = this.pendingChildren = null;
  this.timeoutHandle = -1;
  this.callbackNode =
    this.next =
    this.pendingContext =
    this.context =
    this.cancelPendingCommit =
      null;
  this.callbackPriority = 0;
  this.expirationTimes = createLaneMap(-1);
  this.entangledLanes =
    this.shellSuspendCounter =
    this.errorRecoveryDisabledLanes =
    this.expiredLanes =
    this.warmLanes =
    this.pingedLanes =
    this.suspendedLanes =
    this.pendingLanes =
      0;
  this.entanglements = createLaneMap(0);
  this.hiddenUpdates = createLaneMap(null);
  this.identifierPrefix = identifierPrefix;
  this.onUncaughtError = onUncaughtError;
  this.onCaughtError = onCaughtError;
  this.onRecoverableError = onRecoverableError;
  this.pooledCache = null;
  this.pooledCacheLanes = 0;
  this.formState = formState;
  this.incompleteTransitions = new Map();
}
function createFiberRoot(
  containerInfo,
  tag,
  hydrate,
  initialChildren,
  hydrationCallbacks,
  isStrictMode,
  identifierPrefix,
  formState,
  onUncaughtError,
  onCaughtError,
  onRecoverableError,
  onDefaultTransitionIndicator
) {
  containerInfo = new FiberRootNode(
    containerInfo,
    tag,
    hydrate,
    identifierPrefix,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    onDefaultTransitionIndicator,
    formState
  );
  tag = 1;
  !0 === isStrictMode && (tag |= 24);
  isStrictMode = createFiberImplClass(3, null, null, tag);
  containerInfo.current = isStrictMode;
  isStrictMode.stateNode = containerInfo;
  tag = createCache();
  tag.refCount++;
  containerInfo.pooledCache = tag;
  tag.refCount++;
  isStrictMode.memoizedState = {
    element: initialChildren,
    isDehydrated: hydrate,
    cache: tag
  };
  initializeUpdateQueue(isStrictMode);
  return containerInfo;
}
function getContextForSubtree(parentComponent) {
  if (!parentComponent) return emptyContextObject;
  parentComponent = emptyContextObject;
  return parentComponent;
}
function updateContainerImpl(
  rootFiber,
  lane,
  element,
  container,
  parentComponent,
  callback
) {
  parentComponent = getContextForSubtree(parentComponent);
  null === container.context
    ? (container.context = parentComponent)
    : (container.pendingContext = parentComponent);
  container = createUpdate(lane);
  container.payload = { element: element };
  callback = void 0 === callback ? null : callback;
  null !== callback && (container.callback = callback);
  element = enqueueUpdate(rootFiber, container, lane);
  null !== element &&
    (scheduleUpdateOnFiber(element, rootFiber, lane),
    entangleTransitions(element, rootFiber, lane));
}
function markRetryLaneImpl(fiber, retryLane) {
  fiber = fiber.memoizedState;
  if (null !== fiber && null !== fiber.dehydrated) {
    var a = fiber.retryLane;
    fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
  }
}
function markRetryLaneIfNotHydrated(fiber, retryLane) {
  markRetryLaneImpl(fiber, retryLane);
  (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
}
function attemptContinuousHydration(fiber) {
  if (13 === fiber.tag || 31 === fiber.tag) {
    var root = enqueueConcurrentRenderForLane(fiber, 67108864);
    null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
    markRetryLaneIfNotHydrated(fiber, 67108864);
  }
}
function attemptHydrationAtCurrentPriority(fiber) {
  if (13 === fiber.tag || 31 === fiber.tag) {
    var lane = requestUpdateLane();
    lane = getBumpedLaneForHydrationByLane(lane);
    var root = enqueueConcurrentRenderForLane(fiber, lane);
    null !== root && scheduleUpdateOnFiber(root, fiber, lane);
    markRetryLaneIfNotHydrated(fiber, lane);
  }
}
var _enabled = !0;
function dispatchDiscreteEvent(
  domEventName,
  eventSystemFlags,
  container,
  nativeEvent
) {
  var prevTransition = ReactSharedInternals.T;
  ReactSharedInternals.T = null;
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    (ReactDOMSharedInternals.p = 2),
      dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition);
  }
}
function dispatchContinuousEvent(
  domEventName,
  eventSystemFlags,
  container,
  nativeEvent
) {
  var prevTransition = ReactSharedInternals.T;
  ReactSharedInternals.T = null;
  var previousPriority = ReactDOMSharedInternals.p;
  try {
    (ReactDOMSharedInternals.p = 8),
      dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
  } finally {
    (ReactDOMSharedInternals.p = previousPriority),
      (ReactSharedInternals.T = prevTransition);
  }
}
function dispatchEvent(
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  if (_enabled) {
    var blockedOn = findInstanceBlockingEvent(nativeEvent);
    if (null === blockedOn)
      dispatchEventForPluginEventSystem(
        domEventName,
        eventSystemFlags,
        nativeEvent,
        return_targetInst,
        targetContainer
      ),
        clearIfContinuousEvent(domEventName, nativeEvent);
    else if (
      queueIfContinuousEvent(
        blockedOn,
        domEventName,
        eventSystemFlags,
        targetContainer,
        nativeEvent
      )
    )
      nativeEvent.stopPropagation();
    else if (
      (clearIfContinuousEvent(domEventName, nativeEvent),
      eventSystemFlags & 4 &&
        -1 < discreteReplayableEvents.indexOf(domEventName))
    ) {
      for (; null !== blockedOn; ) {
        var fiber = getInstanceFromNode(blockedOn);
        if (null !== fiber)
          switch (fiber.tag) {
            case 3:
              fiber = fiber.stateNode;
              if (fiber.current.memoizedState.isDehydrated) {
                var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                if (0 !== lanes) {
                  var root = fiber;
                  root.pendingLanes |= 2;
                  for (root.entangledLanes |= 2; lanes; ) {
                    var lane = 1 << (31 - clz32(lanes));
                    root.entanglements[1] |= lane;
                    lanes &= ~lane;
                  }
                  ensureRootIsScheduled(fiber);
                  0 === (executionContext & 6) &&
                    ((workInProgressRootRenderTargetTime = now() + 500),
                    flushSyncWorkAcrossRoots_impl(0, !1));
                }
              }
              break;
            case 31:
            case 13:
              (root = enqueueConcurrentRenderForLane(fiber, 2)),
                null !== root && scheduleUpdateOnFiber(root, fiber, 2),
                flushSyncWork$1(),
                markRetryLaneIfNotHydrated(fiber, 2);
          }
        fiber = findInstanceBlockingEvent(nativeEvent);
        null === fiber &&
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            return_targetInst,
            targetContainer
          );
        if (fiber === blockedOn) break;
        blockedOn = fiber;
      }
      null !== blockedOn && nativeEvent.stopPropagation();
    } else
      dispatchEventForPluginEventSystem(
        domEventName,
        eventSystemFlags,
        nativeEvent,
        null,
        targetContainer
      );
  }
}
function findInstanceBlockingEvent(nativeEvent) {
  nativeEvent = getEventTarget(nativeEvent);
  return findInstanceBlockingTarget(nativeEvent);
}
var return_targetInst = null;
function findInstanceBlockingTarget(targetNode) {
  return_targetInst = null;
  targetNode = getClosestInstanceFromNode(targetNode);
  if (null !== targetNode) {
    var nearestMounted = getNearestMountedFiber(targetNode);
    if (null === nearestMounted) targetNode = null;
    else {
      var tag = nearestMounted.tag;
      if (13 === tag) {
        targetNode = getSuspenseInstanceFromFiber(nearestMounted);
        if (null !== targetNode) return targetNode;
        targetNode = null;
      } else if (31 === tag) {
        targetNode = getActivityInstanceFromFiber(nearestMounted);
        if (null !== targetNode) return targetNode;
        targetNode = null;
      } else if (3 === tag) {
        if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
          return 3 === nearestMounted.tag
            ? nearestMounted.stateNode.containerInfo
            : null;
        targetNode = null;
      } else nearestMounted !== targetNode && (targetNode = null);
    }
  }
  return_targetInst = targetNode;
  return null;
}
function getEventPriority(domEventName) {
  switch (domEventName) {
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
    case "resize":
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
    case "scroll":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 8;
    case "message":
      switch (getCurrentPriorityLevel()) {
        case ImmediatePriority:
          return 2;
        case UserBlockingPriority:
          return 8;
        case NormalPriority$1:
        case LowPriority:
          return 32;
        case IdlePriority:
          return 268435456;
        default:
          return 32;
      }
    default:
      return 32;
  }
}
var hasScheduledReplayAttempt = !1,
  queuedFocus = null,
  queuedDrag = null,
  queuedMouse = null,
  queuedPointers = new Map(),
  queuedPointerCaptures = new Map(),
  queuedExplicitHydrationTargets = [],
  discreteReplayableEvents =
    "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
      " "
    );
function clearIfContinuousEvent(domEventName, nativeEvent) {
  switch (domEventName) {
    case "focusin":
    case "focusout":
      queuedFocus = null;
      break;
    case "dragenter":
    case "dragleave":
      queuedDrag = null;
      break;
    case "mouseover":
    case "mouseout":
      queuedMouse = null;
      break;
    case "pointerover":
    case "pointerout":
      queuedPointers.delete(nativeEvent.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      queuedPointerCaptures.delete(nativeEvent.pointerId);
  }
}
function accumulateOrCreateContinuousQueuedReplayableEvent(
  existingQueuedEvent,
  blockedOn,
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  if (
    null === existingQueuedEvent ||
    existingQueuedEvent.nativeEvent !== nativeEvent
  )
    return (
      (existingQueuedEvent = {
        blockedOn: blockedOn,
        domEventName: domEventName,
        eventSystemFlags: eventSystemFlags,
        nativeEvent: nativeEvent,
        targetContainers: [targetContainer]
      }),
      null !== blockedOn &&
        ((blockedOn = getInstanceFromNode(blockedOn)),
        null !== blockedOn && attemptContinuousHydration(blockedOn)),
      existingQueuedEvent
    );
  existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
  blockedOn = existingQueuedEvent.targetContainers;
  null !== targetContainer &&
    -1 === blockedOn.indexOf(targetContainer) &&
    blockedOn.push(targetContainer);
  return existingQueuedEvent;
}
function queueIfContinuousEvent(
  blockedOn,
  domEventName,
  eventSystemFlags,
  targetContainer,
  nativeEvent
) {
  switch (domEventName) {
    case "focusin":
      return (
        (queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedFocus,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "dragenter":
      return (
        (queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedDrag,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "mouseover":
      return (
        (queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedMouse,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )),
        !0
      );
    case "pointerover":
      var pointerId = nativeEvent.pointerId;
      queuedPointers.set(
        pointerId,
        accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedPointers.get(pointerId) || null,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        )
      );
      return !0;
    case "gotpointercapture":
      return (
        (pointerId = nativeEvent.pointerId),
        queuedPointerCaptures.set(
          pointerId,
          accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedPointerCaptures.get(pointerId) || null,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          )
        ),
        !0
      );
  }
  return !1;
}
function attemptExplicitHydrationTarget(queuedTarget) {
  var targetInst = getClosestInstanceFromNode(queuedTarget.target);
  if (null !== targetInst) {
    var nearestMounted = getNearestMountedFiber(targetInst);
    if (null !== nearestMounted)
      if (((targetInst = nearestMounted.tag), 13 === targetInst)) {
        if (
          ((targetInst = getSuspenseInstanceFromFiber(nearestMounted)),
          null !== targetInst)
        ) {
          queuedTarget.blockedOn = targetInst;
          runWithPriority(queuedTarget.priority, function () {
            attemptHydrationAtCurrentPriority(nearestMounted);
          });
          return;
        }
      } else if (31 === targetInst) {
        if (
          ((targetInst = getActivityInstanceFromFiber(nearestMounted)),
          null !== targetInst)
        ) {
          queuedTarget.blockedOn = targetInst;
          runWithPriority(queuedTarget.priority, function () {
            attemptHydrationAtCurrentPriority(nearestMounted);
          });
          return;
        }
      } else if (
        3 === targetInst &&
        nearestMounted.stateNode.current.memoizedState.isDehydrated
      ) {
        queuedTarget.blockedOn =
          3 === nearestMounted.tag
            ? nearestMounted.stateNode.containerInfo
            : null;
        return;
      }
  }
  queuedTarget.blockedOn = null;
}
function attemptReplayContinuousQueuedEvent(queuedEvent) {
  if (null !== queuedEvent.blockedOn) return !1;
  for (
    var targetContainers = queuedEvent.targetContainers;
    0 < targetContainers.length;

  ) {
    var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
    if (null === nextBlockedOn) {
      nextBlockedOn = queuedEvent.nativeEvent;
      var nativeEventClone = new nextBlockedOn.constructor(
        nextBlockedOn.type,
        nextBlockedOn
      );
      currentReplayingEvent = nativeEventClone;
      nextBlockedOn.target.dispatchEvent(nativeEventClone);
      currentReplayingEvent = null;
    } else
      return (
        (targetContainers = getInstanceFromNode(nextBlockedOn)),
        null !== targetContainers &&
          attemptContinuousHydration(targetContainers),
        (queuedEvent.blockedOn = nextBlockedOn),
        !1
      );
    targetContainers.shift();
  }
  return !0;
}
function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
  attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
}
function replayUnblockedEvents() {
  hasScheduledReplayAttempt = !1;
  null !== queuedFocus &&
    attemptReplayContinuousQueuedEvent(queuedFocus) &&
    (queuedFocus = null);
  null !== queuedDrag &&
    attemptReplayContinuousQueuedEvent(queuedDrag) &&
    (queuedDrag = null);
  null !== queuedMouse &&
    attemptReplayContinuousQueuedEvent(queuedMouse) &&
    (queuedMouse = null);
  queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
  queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
}
function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
  queuedEvent.blockedOn === unblocked &&
    ((queuedEvent.blockedOn = null),
    hasScheduledReplayAttempt ||
      ((hasScheduledReplayAttempt = !0),
      Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        replayUnblockedEvents
      )));
}
var lastScheduledReplayQueue = null;
function scheduleReplayQueueIfNeeded(formReplayingQueue) {
  lastScheduledReplayQueue !== formReplayingQueue &&
    ((lastScheduledReplayQueue = formReplayingQueue),
    Scheduler.unstable_scheduleCallback(
      Scheduler.unstable_NormalPriority,
      function () {
        lastScheduledReplayQueue === formReplayingQueue &&
          (lastScheduledReplayQueue = null);
        for (var i = 0; i < formReplayingQueue.length; i += 3) {
          var form = formReplayingQueue[i],
            submitterOrAction = formReplayingQueue[i + 1],
            formData = formReplayingQueue[i + 2];
          if ("function" !== typeof submitterOrAction)
            if (null === findInstanceBlockingTarget(submitterOrAction || form))
              continue;
            else break;
          var formInst = getInstanceFromNode(form);
          null !== formInst &&
            (formReplayingQueue.splice(i, 3),
            (i -= 3),
            startHostTransition(
              formInst,
              {
                pending: !0,
                data: formData,
                method: form.method,
                action: submitterOrAction
              },
              submitterOrAction,
              formData
            ));
        }
      }
    ));
}
function retryIfBlockedOn(unblocked) {
  function unblock(queuedEvent) {
    return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
  }
  null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
  null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
  null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
  queuedPointers.forEach(unblock);
  queuedPointerCaptures.forEach(unblock);
  for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
    var queuedTarget = queuedExplicitHydrationTargets[i];
    queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
  }
  for (
    ;
    0 < queuedExplicitHydrationTargets.length &&
    ((i = queuedExplicitHydrationTargets[0]), null === i.blockedOn);

  )
    attemptExplicitHydrationTarget(i),
      null === i.blockedOn && queuedExplicitHydrationTargets.shift();
  i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
  if (null != i)
    for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
      var form = i[queuedTarget],
        submitterOrAction = i[queuedTarget + 1],
        formProps = form[internalPropsKey] || null;
      if ("function" === typeof submitterOrAction)
        formProps || scheduleReplayQueueIfNeeded(i);
      else if (formProps) {
        var action = null;
        if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
          if (
            ((form = submitterOrAction),
            (formProps = submitterOrAction[internalPropsKey] || null))
          )
            action = formProps.formAction;
          else {
            if (null !== findInstanceBlockingTarget(form)) continue;
          }
        else action = formProps.action;
        "function" === typeof action
          ? (i[queuedTarget + 1] = action)
          : (i.splice(queuedTarget, 3), (queuedTarget -= 3));
        scheduleReplayQueueIfNeeded(i);
      }
    }
}
function defaultOnDefaultTransitionIndicator() {
  function handleNavigate(event) {
    event.canIntercept &&
      "react-transition" === event.info &&
      event.intercept({
        handler: function () {
          return new Promise(function (resolve) {
            return (pendingResolve = resolve);
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
  }
  function handleNavigateComplete() {
    null !== pendingResolve && (pendingResolve(), (pendingResolve = null));
    isCancelled || setTimeout(startFakeNavigation, 20);
  }
  function startFakeNavigation() {
    if (!isCancelled && !navigation.transition) {
      var currentEntry = navigation.currentEntry;
      currentEntry &&
        null != currentEntry.url &&
        navigation.navigate(currentEntry.url, {
          state: currentEntry.getState(),
          info: "react-transition",
          history: "replace"
        });
    }
  }
  if ("object" === typeof navigation) {
    var isCancelled = !1,
      pendingResolve = null;
    navigation.addEventListener("navigate", handleNavigate);
    navigation.addEventListener("navigatesuccess", handleNavigateComplete);
    navigation.addEventListener("navigateerror", handleNavigateComplete);
    setTimeout(startFakeNavigation, 100);
    return function () {
      isCancelled = !0;
      navigation.removeEventListener("navigate", handleNavigate);
      navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
      navigation.removeEventListener("navigateerror", handleNavigateComplete);
      null !== pendingResolve && (pendingResolve(), (pendingResolve = null));
    };
  }
}
function ReactDOMRoot(internalRoot) {
  this._internalRoot = internalRoot;
}
ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render =
  function (children) {
    var root = this._internalRoot;
    if (null === root) throw Error(formatProdErrorMessage(409));
    var current = root.current,
      lane = requestUpdateLane();
    updateContainerImpl(current, lane, children, root, null, null);
  };
ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount =
  function () {
    var root = this._internalRoot;
    if (null !== root) {
      this._internalRoot = null;
      var container = root.containerInfo;
      updateContainerImpl(root.current, 2, null, root, null, null);
      flushSyncWork$1();
      container[internalContainerInstanceKey] = null;
    }
  };
function ReactDOMHydrationRoot(internalRoot) {
  this._internalRoot = internalRoot;
}
ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function (target) {
  if (target) {
    var updatePriority = resolveUpdatePriority();
    target = { blockedOn: null, target: target, priority: updatePriority };
    for (
      var i = 0;
      i < queuedExplicitHydrationTargets.length &&
      0 !== updatePriority &&
      updatePriority < queuedExplicitHydrationTargets[i].priority;
      i++
    );
    queuedExplicitHydrationTargets.splice(i, 0, target);
    0 === i && attemptExplicitHydrationTarget(target);
  }
};
var isomorphicReactPackageVersion$jscomp$inline_1840 = React.version;
if (
  "19.2.7" !==
  isomorphicReactPackageVersion$jscomp$inline_1840
)
  throw Error(
    formatProdErrorMessage(
      527,
      isomorphicReactPackageVersion$jscomp$inline_1840,
      "19.2.7"
    )
  );
ReactDOMSharedInternals.findDOMNode = function (componentOrElement) {
  var fiber = componentOrElement._reactInternals;
  if (void 0 === fiber) {
    if ("function" === typeof componentOrElement.render)
      throw Error(formatProdErrorMessage(188));
    componentOrElement = Object.keys(componentOrElement).join(",");
    throw Error(formatProdErrorMessage(268, componentOrElement));
  }
  componentOrElement = findCurrentFiberUsingSlowPath(fiber);
  componentOrElement =
    null !== componentOrElement
      ? findCurrentHostFiberImpl(componentOrElement)
      : null;
  componentOrElement =
    null === componentOrElement ? null : componentOrElement.stateNode;
  return componentOrElement;
};
var internals$jscomp$inline_2347 = {
  bundleType: 0,
  version: "19.2.7",
  rendererPackageName: "react-dom",
  currentDispatcherRef: ReactSharedInternals,
  reconcilerVersion: "19.2.7"
};
if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
  var hook$jscomp$inline_2348 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (
    !hook$jscomp$inline_2348.isDisabled &&
    hook$jscomp$inline_2348.supportsFiber
  )
    try {
      (rendererID = hook$jscomp$inline_2348.inject(
        internals$jscomp$inline_2347
      )),
        (injectedHook = hook$jscomp$inline_2348);
    } catch (err) {}
}
exports.createRoot = function (container, options) {
  if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
  var isStrictMode = !1,
    identifierPrefix = "",
    onUncaughtError = defaultOnUncaughtError,
    onCaughtError = defaultOnCaughtError,
    onRecoverableError = defaultOnRecoverableError;
  null !== options &&
    void 0 !== options &&
    (!0 === options.unstable_strictMode && (isStrictMode = !0),
    void 0 !== options.identifierPrefix &&
      (identifierPrefix = options.identifierPrefix),
    void 0 !== options.onUncaughtError &&
      (onUncaughtError = options.onUncaughtError),
    void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError),
    void 0 !== options.onRecoverableError &&
      (onRecoverableError = options.onRecoverableError));
  options = createFiberRoot(
    container,
    1,
    !1,
    null,
    null,
    isStrictMode,
    identifierPrefix,
    null,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    defaultOnDefaultTransitionIndicator
  );
  container[internalContainerInstanceKey] = options.current;
  listenToAllSupportedEvents(container);
  return new ReactDOMRoot(options);
};
exports.hydrateRoot = function (container, initialChildren, options) {
  if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
  var isStrictMode = !1,
    identifierPrefix = "",
    onUncaughtError = defaultOnUncaughtError,
    onCaughtError = defaultOnCaughtError,
    onRecoverableError = defaultOnRecoverableError,
    formState = null;
  null !== options &&
    void 0 !== options &&
    (!0 === options.unstable_strictMode && (isStrictMode = !0),
    void 0 !== options.identifierPrefix &&
      (identifierPrefix = options.identifierPrefix),
    void 0 !== options.onUncaughtError &&
      (onUncaughtError = options.onUncaughtError),
    void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError),
    void 0 !== options.onRecoverableError &&
      (onRecoverableError = options.onRecoverableError),
    void 0 !== options.formState && (formState = options.formState));
  initialChildren = createFiberRoot(
    container,
    1,
    !0,
    initialChildren,
    null != options ? options : null,
    isStrictMode,
    identifierPrefix,
    formState,
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    defaultOnDefaultTransitionIndicator
  );
  initialChildren.context = getContextForSubtree(null);
  options = initialChildren.current;
  isStrictMode = requestUpdateLane();
  isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
  identifierPrefix = createUpdate(isStrictMode);
  identifierPrefix.callback = null;
  enqueueUpdate(options, identifierPrefix, isStrictMode);
  options = isStrictMode;
  initialChildren.current.lanes = options;
  markRootUpdated$1(initialChildren, options);
  ensureRootIsScheduled(initialChildren);
  container[internalContainerInstanceKey] = initialChildren.current;
  listenToAllSupportedEvents(container);
  return new ReactDOMHydrationRoot(initialChildren);
};
exports.version = "19.2.7";

},
"scheduler":function(require,module,exports){
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";
function push(heap, node) {
  var index = heap.length;
  heap.push(node);
  a: for (; 0 < index; ) {
    var parentIndex = (index - 1) >>> 1,
      parent = heap[parentIndex];
    if (0 < compare(parent, node))
      (heap[parentIndex] = node), (heap[index] = parent), (index = parentIndex);
    else break a;
  }
}
function peek(heap) {
  return 0 === heap.length ? null : heap[0];
}
function pop(heap) {
  if (0 === heap.length) return null;
  var first = heap[0],
    last = heap.pop();
  if (last !== first) {
    heap[0] = last;
    a: for (
      var index = 0, length = heap.length, halfLength = length >>> 1;
      index < halfLength;

    ) {
      var leftIndex = 2 * (index + 1) - 1,
        left = heap[leftIndex],
        rightIndex = leftIndex + 1,
        right = heap[rightIndex];
      if (0 > compare(left, last))
        rightIndex < length && 0 > compare(right, left)
          ? ((heap[index] = right),
            (heap[rightIndex] = last),
            (index = rightIndex))
          : ((heap[index] = left),
            (heap[leftIndex] = last),
            (index = leftIndex));
      else if (rightIndex < length && 0 > compare(right, last))
        (heap[index] = right), (heap[rightIndex] = last), (index = rightIndex);
      else break a;
    }
  }
  return first;
}
function compare(a, b) {
  var diff = a.sortIndex - b.sortIndex;
  return 0 !== diff ? diff : a.id - b.id;
}
exports.unstable_now = void 0;
if ("object" === typeof performance && "function" === typeof performance.now) {
  var localPerformance = performance;
  exports.unstable_now = function () {
    return localPerformance.now();
  };
} else {
  var localDate = Date,
    initialTime = localDate.now();
  exports.unstable_now = function () {
    return localDate.now() - initialTime;
  };
}
var taskQueue = [],
  timerQueue = [],
  taskIdCounter = 1,
  currentTask = null,
  currentPriorityLevel = 3,
  isPerformingWork = !1,
  isHostCallbackScheduled = !1,
  isHostTimeoutScheduled = !1,
  needsPaint = !1,
  localSetTimeout = "function" === typeof setTimeout ? setTimeout : null,
  localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null,
  localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
function advanceTimers(currentTime) {
  for (var timer = peek(timerQueue); null !== timer; ) {
    if (null === timer.callback) pop(timerQueue);
    else if (timer.startTime <= currentTime)
      pop(timerQueue),
        (timer.sortIndex = timer.expirationTime),
        push(taskQueue, timer);
    else break;
    timer = peek(timerQueue);
  }
}
function handleTimeout(currentTime) {
  isHostTimeoutScheduled = !1;
  advanceTimers(currentTime);
  if (!isHostCallbackScheduled)
    if (null !== peek(taskQueue))
      (isHostCallbackScheduled = !0),
        isMessageLoopRunning ||
          ((isMessageLoopRunning = !0), schedulePerformWorkUntilDeadline());
    else {
      var firstTimer = peek(timerQueue);
      null !== firstTimer &&
        requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
    }
}
var isMessageLoopRunning = !1,
  taskTimeoutID = -1,
  frameInterval = 5,
  startTime = -1;
function shouldYieldToHost() {
  return needsPaint
    ? !0
    : exports.unstable_now() - startTime < frameInterval
      ? !1
      : !0;
}
function performWorkUntilDeadline() {
  needsPaint = !1;
  if (isMessageLoopRunning) {
    var currentTime = exports.unstable_now();
    startTime = currentTime;
    var hasMoreWork = !0;
    try {
      a: {
        isHostCallbackScheduled = !1;
        isHostTimeoutScheduled &&
          ((isHostTimeoutScheduled = !1),
          localClearTimeout(taskTimeoutID),
          (taskTimeoutID = -1));
        isPerformingWork = !0;
        var previousPriorityLevel = currentPriorityLevel;
        try {
          b: {
            advanceTimers(currentTime);
            for (
              currentTask = peek(taskQueue);
              null !== currentTask &&
              !(
                currentTask.expirationTime > currentTime && shouldYieldToHost()
              );

            ) {
              var callback = currentTask.callback;
              if ("function" === typeof callback) {
                currentTask.callback = null;
                currentPriorityLevel = currentTask.priorityLevel;
                var continuationCallback = callback(
                  currentTask.expirationTime <= currentTime
                );
                currentTime = exports.unstable_now();
                if ("function" === typeof continuationCallback) {
                  currentTask.callback = continuationCallback;
                  advanceTimers(currentTime);
                  hasMoreWork = !0;
                  break b;
                }
                currentTask === peek(taskQueue) && pop(taskQueue);
                advanceTimers(currentTime);
              } else pop(taskQueue);
              currentTask = peek(taskQueue);
            }
            if (null !== currentTask) hasMoreWork = !0;
            else {
              var firstTimer = peek(timerQueue);
              null !== firstTimer &&
                requestHostTimeout(
                  handleTimeout,
                  firstTimer.startTime - currentTime
                );
              hasMoreWork = !1;
            }
          }
          break a;
        } finally {
          (currentTask = null),
            (currentPriorityLevel = previousPriorityLevel),
            (isPerformingWork = !1);
        }
        hasMoreWork = void 0;
      }
    } finally {
      hasMoreWork
        ? schedulePerformWorkUntilDeadline()
        : (isMessageLoopRunning = !1);
    }
  }
}
var schedulePerformWorkUntilDeadline;
if ("function" === typeof localSetImmediate)
  schedulePerformWorkUntilDeadline = function () {
    localSetImmediate(performWorkUntilDeadline);
  };
else if ("undefined" !== typeof MessageChannel) {
  var channel = new MessageChannel(),
    port = channel.port2;
  channel.port1.onmessage = performWorkUntilDeadline;
  schedulePerformWorkUntilDeadline = function () {
    port.postMessage(null);
  };
} else
  schedulePerformWorkUntilDeadline = function () {
    localSetTimeout(performWorkUntilDeadline, 0);
  };
function requestHostTimeout(callback, ms) {
  taskTimeoutID = localSetTimeout(function () {
    callback(exports.unstable_now());
  }, ms);
}
exports.unstable_IdlePriority = 5;
exports.unstable_ImmediatePriority = 1;
exports.unstable_LowPriority = 4;
exports.unstable_NormalPriority = 3;
exports.unstable_Profiling = null;
exports.unstable_UserBlockingPriority = 2;
exports.unstable_cancelCallback = function (task) {
  task.callback = null;
};
exports.unstable_forceFrameRate = function (fps) {
  0 > fps || 125 < fps
    ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      )
    : (frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5);
};
exports.unstable_getCurrentPriorityLevel = function () {
  return currentPriorityLevel;
};
exports.unstable_next = function (eventHandler) {
  switch (currentPriorityLevel) {
    case 1:
    case 2:
    case 3:
      var priorityLevel = 3;
      break;
    default:
      priorityLevel = currentPriorityLevel;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
};
exports.unstable_requestPaint = function () {
  needsPaint = !0;
};
exports.unstable_runWithPriority = function (priorityLevel, eventHandler) {
  switch (priorityLevel) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
      break;
    default:
      priorityLevel = 3;
  }
  var previousPriorityLevel = currentPriorityLevel;
  currentPriorityLevel = priorityLevel;
  try {
    return eventHandler();
  } finally {
    currentPriorityLevel = previousPriorityLevel;
  }
};
exports.unstable_scheduleCallback = function (
  priorityLevel,
  callback,
  options
) {
  var currentTime = exports.unstable_now();
  "object" === typeof options && null !== options
    ? ((options = options.delay),
      (options =
        "number" === typeof options && 0 < options
          ? currentTime + options
          : currentTime))
    : (options = currentTime);
  switch (priorityLevel) {
    case 1:
      var timeout = -1;
      break;
    case 2:
      timeout = 250;
      break;
    case 5:
      timeout = 1073741823;
      break;
    case 4:
      timeout = 1e4;
      break;
    default:
      timeout = 5e3;
  }
  timeout = options + timeout;
  priorityLevel = {
    id: taskIdCounter++,
    callback: callback,
    priorityLevel: priorityLevel,
    startTime: options,
    expirationTime: timeout,
    sortIndex: -1
  };
  options > currentTime
    ? ((priorityLevel.sortIndex = options),
      push(timerQueue, priorityLevel),
      null === peek(taskQueue) &&
        priorityLevel === peek(timerQueue) &&
        (isHostTimeoutScheduled
          ? (localClearTimeout(taskTimeoutID), (taskTimeoutID = -1))
          : (isHostTimeoutScheduled = !0),
        requestHostTimeout(handleTimeout, options - currentTime)))
    : ((priorityLevel.sortIndex = timeout),
      push(taskQueue, priorityLevel),
      isHostCallbackScheduled ||
        isPerformingWork ||
        ((isHostCallbackScheduled = !0),
        isMessageLoopRunning ||
          ((isMessageLoopRunning = !0), schedulePerformWorkUntilDeadline())));
  return priorityLevel;
};
exports.unstable_shouldYield = shouldYieldToHost;
exports.unstable_wrapCallback = function (callback) {
  var parentPriorityLevel = currentPriorityLevel;
  return function () {
    var previousPriorityLevel = currentPriorityLevel;
    currentPriorityLevel = parentPriorityLevel;
    try {
      return callback.apply(this, arguments);
    } finally {
      currentPriorityLevel = previousPriorityLevel;
    }
  };
};

}};const cache={};function require(id){if(cache[id])return cache[id].exports;if(!modules[id])throw new Error("Missing bundled module: "+id);const module={exports:{}};cache[id]=module;modules[id](require,module,module.exports);return module.exports;}const React=require("react");const ReactDOM=require("react-dom/client");
const TABLE_GUIDE = globalThis.MEAL_PLAN_DATA?.guide || { "trips": [{ "week": "2026-W46", "cart": 225.82, "range": null, "paid": 234.7, "receipts": 1, "rewards": null, "storeSavings": null }, { "week": "2026-W47", "cart": 298.5, "range": null, "paid": 269.3, "receipts": 1, "rewards": null, "storeSavings": null }, { "week": "2026-W49", "cart": null, "range": [135, 150], "paid": 221.6, "receipts": 1, "rewards": 25, "storeSavings": null }, { "week": "2026-W50", "cart": 153, "range": null, "paid": 208.9, "receipts": 1, "rewards": null, "storeSavings": null }, { "week": "2026-W51", "cart": 180.5, "range": null, "paid": 177.05, "receipts": 1, "rewards": null, "storeSavings": 54.33 }, { "week": "2026-W52", "cart": 186.5, "range": null, "paid": 169.68, "receipts": 1, "rewards": null, "storeSavings": 15.51 }], "prices": [{ "week": "2026-W51", "food": "salmon", "name": "Salmon 16 oz", "size": 453.59237, "unit": "g", "paid": 8.99, "regular": 8.99, "reward": 0 }, { "week": "2026-W51", "food": null, "name": "Baby bok choy", "size": 317.514659, "unit": "g", "paid": 1.91, "regular": 2.09, "reward": 0 }, { "week": "2026-W51", "food": null, "name": "Yellow onions", "size": 612.3496995, "unit": "g", "paid": 1.23, "regular": 1.74, "reward": 0 }, { "week": "2026-W51", "food": null, "name": "Savoy cabbage", "size": 521.6312255, "unit": "g", "paid": 2.09, "regular": 2.29, "reward": 0 }, { "week": "2026-W51", "food": null, "name": "Yellow squash", "size": 508.02345440000005, "unit": "g", "paid": 1.83, "regular": 2.23, "reward": 0 }, { "week": "2026-W52", "food": "cabbage", "name": "Green cabbage", "size": 984.2954429, "unit": "g", "paid": 2.15, "regular": 2.15, "reward": 0 }, { "week": "2026-W52", "food": null, "name": "Purple cauliflower", "size": 1034.1906036, "unit": "g", "paid": 9.1, "regular": 9.1, "reward": 0 }], "exceptions": { "2026-W53": { "daysOff": ["2026-12-31", "2027-01-01"], "notes": "Soup both lunches. Add two adults from Friday supper including dessert through Sunday. Match each guest portion to Jake’s. Shop only through Sunday. Laine uses existing leftovers for all four daytime slots Monday through Wednesday. Exclude extra snacks from the cart.", "laineDaytimeLeftovers": ["2026-12-28", "2026-12-29", "2026-12-30"] }, "2027-W01": { "daysOff": ["2027-01-04", "2027-01-05"], "extraAdults": { "2027-01-04": { "Breakfast": 2, "Lunch": 2, "Dinner": 2 }, "2027-01-05": { "Breakfast": 2, "Lunch": 2, "Dinner": 2 } }, "notes": "Monday and Tuesday at home, three shared keto meals for four both days. Each guest gets the same portion as Jake at every meal. Show total and net carbs. No office containers or mini-meals those two days. Revert to the usual household after Tuesday dinner. Only this week's cart covers these meals. Serve grilled cabbage steaks for four at Monday dinner, or Tuesday dinner if that pairs better. Include them only once.", "requestedSides": [{ "name": "Grilled cabbage steaks", "preferredDate": "2027-01-04", "alternateDate": "2027-01-05", "meal": "Dinner", "servings": 4 }] } } };
const fetch = (...args) => globalThis.ShireMobile ? globalThis.ShireMobile.request(...args) : globalThis.fetch(...args);
const BOOK_RECIPES = globalThis.MEAL_PLAN_DATA?.recipeBook || [{ "id": "oikos-cheesecake-yogurt", "name": "Cheesecake Greek yogurt cups", "recipeCategory": "Snack", "yieldCount": 5, "timing": { "workingMinutes": 3, "totalMinutes": 13 }, "ingredients": [{ "foodKey": "oikosproplain", "nutritionKey": "Oikos Pro plain yogurt (25 g protein per 170 g)", "item": "Oikos Pro plain Greek yogurt — 1 full 32 oz tub (907 g)", "quantity": 907, "unit": "g" }, { "foodKey": "cheesecakepudding", "nutritionKey": "Jell-O Zero Sugar Cheesecake instant pudding mix (dry)", "item": "Jell-O Zero Sugar Cheesecake instant pudding mix — 1 dry packet (28 g)", "quantity": 28, "unit": "g" }], "note": "The sugar-free pudding mix adds 4 g of carbs per portion. Use the dry mix straight from the packet and skip the milk.", "steps": ["Empty the whole tub into a mixing bowl. Stir the yogurt until smooth.", "Sprinkle in the dry cheesecake pudding mix a little at a time, whisking as you go. Scrape the sides and bottom to work out any lumps.", "Divide into five equal cups and refrigerate for 10 minutes to thicken. Keep chilled."], "portionGrams": 187, "macros": { "cal": 190.72941176470584, "protein": 26.67647058823529, "fat": 3.734705882352941, "totalCarbs": 10.40235294117647, "fiber": 0, "netCarbs": true, "carbs": 10.40235294117647 }, "macrosNote": "Per portion · about 187 g · makes 5" }];
const SHIRE_FOOTER_ART = "data:image/webp;base64,UklGRi4gAABXRUJQVlA4WAoAAAAgAAAA1AIADgEASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZWUDggQB4AAJCiAJ0BKtUCDwE+bTaXSSQipSEicsnAoA2JaW7lUBFShFzOB84f1LtX/uv9c/HP07/GPnX7f+T/9//bDpBdO/9z0J/j32b/L/4b91fjD/D/5rw/+PP+l6gX41/PP8F+aX939VHZ+AC/Rf6h/2f8X5CX9/6RfZf/p+4D+tvqT3+nq3sCf1P/U+rf/k//H/d+mn619hP+e/3r/lCwD8vSXbLOymmHt7L0l2yzspph7ey9Jdss7KaYe3svSXbLOymmHt7L0l2yzspph7eyzOWdlNMPb2XpLtlnZTOzv/h98LAHLFamIH5ekuODzFF5rwK3w7Q/4plfRUxurtFlbyDToC89llEorKyhz1V2xHvUf+v573te4y9Jdss7KaYe3sIocGDXnnamZJdss3SLjdZBPG0hVOSTTjBmCBvdfbBGFx7fRRcsBhXU/ukeVXvFCz3Qs9BXZPlMLqtL0EaYe3svSXMzlr72RtbV6mI2wceKnXmDqtt6DrBxuMyHUgFdgIgRnlA2ylTb9FQimkdOV31ejodiNWYiuv7ml/xnscO1GRrg1ETZolqxr6wuA4mEEdf9922GoVO7NAWgAe3svSXbLOyRF89DP0c0cmPCEW+QEgNsEHofUPfbUimB2GnqjyortetN9w4t+AyHwFFIkjpdpkmiPubyRP65Mv73mN1zltk18qOBZs59pGMXWGgAnA/wwjCXDXthoAhSHN6S7ZZ2UzunuEBp1Nib6HBZNIp49341pTGEbcIGEl4I4kCM+WDhyOZBYiazPE3YDTVkabVHTZcx5VUSNDn6Hivh0ACb/x2YGIl0xbq0Q4NtM+PdjdqljKaYe3svSTSrcLBRzUccexVkd8SdHVdW0LtF+MQeVm76c0HIZgS0yAywLqZE5X2Qo0l5TO/afDgNIAV4O81k4URcrI1Qw+z09gDzVL0TJcUjP4GrQ8W1c84e3svSXbLNKUhTNBmxQx1fHz0RaEjJ+vXpLjSzyAip/HtLUkHNMiKURSevQjWtx42PTFij2tnMgxMwB91GoiJ17fgstquwnUsqMpph7ey9FhWawwxlnYxRs4s10c2wpFL1YWB+WLRalWPA+66mRoucmGu/vQ1m0V8LrYi7Ilj34Yz2IBwcqsHLQyr5ZjR65g3aTrgmIYzEeYtcPb2XpLtlnV78XqFiOr2EktPL24uq8R6NR2kH5W9IQ/s771v32Ldq4BsERa5K8pZVyz/7Qj06bOGUgU7o2Eeb/tw/gWtamSW5ES93qarcsqvemt4RdMZdiBbuTBimQA6bU5AjlGA2FAaWM78sTHzVOkx+yqLIt8OQS1GU0w9vZekmeW0TSDESeK0zA++OKJPkmmWcMEVCKD8r3QNVL1Uz/bNAGFCBkQtv3sdCrw5LJfE0D7qFq/wxXpCYtj8LCKV9hBCYem6qh6QIIVTCJGWMc1NFkKuJhiJo1yFoR5b/6bpxw1Z8GgqJF+hA9g2WdlNMPb18V4AEatUdfQPKN8hvwLylmfArCatrEIXTerKjK96olVlsG7q/QDpv3r/p64CCkhqUhORW57RJF1WZNR+arPZOc6PDgxehyRdbYMi6FUCysFMQfl6S7P/a0l1Xv7DSa/5lLQY9uB4FTCGr+IUEatX2Nw8a5vSXbLOymm+9hYw9vZeku2WdYjw03lVcRtbgSr12Uf2/ASM+Ug9TTD29l6S7ZZ2U0w9vZeku2WdlNMPjvL0l2yzspph7ey9Jdss7KaYe3svSXbLOqgAA/v+loAAAACReao0Fy+tGEm5k/2yNDh4x2WzGWTE54gA/RWmK1KryKgldegShG684hBKiTdfMwtlqYxi10xTpy1CPjWGGD0MBNhMbIWeYi0GWYGe6FF9R9n0d4NN4u4Iltss6H2lCAWtq81GQvoyxuxVVO47uGiZvC4VOBC4DzMHEpWe9flYPqgrtdzRLlAKr2HQNdqHvm2SRgezrxASLVpLsOCW4ZKncvDKcKA6Texkw7wteA88Tw3MOdc7B34zwPmwJUPR6HtnKwtQkfgtfJbU1e/k5vpY0f9rP1yaBIsvnoi+w/YiELpwKewRNjn8iSsVUYZpCuGRvAyrnEUjPC7UlSAuNX69Inl/IKE+HbJGcip0HpC+7bdwCdE/oV7DaO8QJT6poph7nf+ezXxD5j7qverGnwauOTWP6dffV24Zync80+T23/sG5w7MztwiPAYDQd5+1jAq1iN1j1t9HQnibsBhZ5N+31WD1/KieICX07DMPVFE/leWF3nTJpDAPROKQ/rqDXxHeQoi0LZxfA9KIrurc3/Q9sD1IIj3uGRd/O/PFo6TM67JC4rnTiG0G2N/cHurOLeQ42Hn5Dfa/MQdVgjYgkbwbD1lSh/PXz8oJaQiXjAUMU9scw0NmKh2gXdhSBViXYfFd1KIBhgJF/wNtgpG1fW/JFnxJ1ighi8CNkaqQDYE5SzfMINriYPv7ibpsu8ZiLW901eHffWEkPDhUgzCDrT28nqBNX+GeYSxHOvkpa++90ydGQZu3pD26eZNmx4JPuBfU8tDuk2ghZmejN86ewianPR1+F0tw+0fR5y9FAQO+MMv+Pk7Z9+ZNGWunsmcnB8tyMtPTLG/SE4nebXoRSY3qeJ7HO9AnribknTO0wQE9+G09U55pkrCuXK2bO9v8+kZxBNtrZ3JnOWQ8MYqtXi12VsPq+1bDPWIjOtJF7D0cktEImSDWtoeafpH11fyrbi6DyNuVaSdvHi2Zpu00AaielbDUnemiImNYzTxyt+5KPWWLdQDLAM768G3NHP/qZLf+XE2+bG0I6/4a8o1a9xJBDxJIVZULCKzxc1pwLpTeavyvV4dcAd557SOzxaicJg6fpl3BZhJ5NG5h210tAFf6P2Sh1YpQLgwzNXKuu9CvyeKKyV8pK6tsB5uFp81M2TSLHgvdtR2VqdyeCc0RBQ4q2jIIx1yLosnoS0g1ehQ1VmkbeysIBdGkXKK4L9bsFaONHHbmgv2n5hSZjpgaXvluPV/MfBGSdUEGHCzpHWac/uAoEV837yf+4RjV+ZSJODPePySfjEO3DUHxDljUP9dHne47PHHehVxp/wGrAMgPA8ZemEKoVdEU9Vg2Bzh27bAWEz6TaQRTmMhkYwLWLXOZV42IOSLQpiI+ekth1Vp58GdsRfz6MnQLPYF0hTSMfVHZCf/qn8A5voi0f0knh/1hGviLy4DJJ7U2+Kz8ktDAlV9c10ct2UkSjVYEeV4pLCN4LRLcyOh170f/IAI1vITLTKw8bOkGXdRgMykqml9JiJXhiSZ2BEm6Reag+qyi106XxfBhJodv36mtnJeNGH7GpDblTETVI3QvamlbVZPVuA4+Ht5o6GFErdxm4kz1NPOmdOmnOo4efS2RpAPR97fc9eyUsoXsQLiCqaPlSnseSKh/dOg7/wgoKuYJ/aSq2tsJBk9RUcMP8i/0TA1eRRJ2K+kdWyS6voqz/ktbbWQtbBqa5hHYgzxfK2yTvgdqb+6tM/IYIzCKcFMX+8taRLlOBOryplgCltAK8Gcvmnn5q+irKiNBN/JosVlU5a+pVpnpMHpB3iBArCrabgftpExXTIwWzRn8Ezbu/0EbGtTaMhNtSqYa0DnxOKXhNJGeC3qLng8WAxuA+UjTKYb//zKnu+PB0AAFa0wWuZzqAYX36NzJ3MC5UpA3tf507DOesMNyAvOVtChjqwuxFYePTUQ6rxsU1snT3yWdWeSuh3ZAqwPSTYwCjwI3wXPxyIB5ZD/7NZMHpci+eEeTufkPvZXx2hLrhv9odVqChSwpllyyqJX1yPlZJMoaYOcTle1hLFCH/z5dB/BsYaUKaVrjDDLQ2uU6O/BauHNWjGLft1Ox3+GH3ga2DPJD931JEu0VjVyervdDI3I6nF6uBuUj0dpJkXW0ySO20dRYPeamegrVwoov0PYCo4nXcXb+Lc0Hou6UTjWa9E//tFR1TvrrB1vD4acG9jfwNN4j1B0j6vO8VrhSKCp8A+72sp4ecONpBbBj4Q25fB0VxwK0rzFHJsgZUaJiG+Df/2JQ8QF0Tow/NoRd5YpA91q+YEOTStCWhPDwc0585/JCnpOVmOODq7VzTtJ3fvrAROXvhTSHUSvpVZFoBCa0a0HcsCfm8TDnRXxhem7oSpX30Yu2+XTaZw+xLeNXH7Z40PsrVsFn7Db6rFjdDJ6ngcc4eG/9vyM7uo5HKozb5YpT41lUABbVmOTjA3LCrz1qaR4vEjl7rQci08dmglni4tqSxK4BObLBuGMX1e5XISW478vJI8PNmaAX7wRVqvrpXw4gC/qPeM59vwF/subvlD0ATMTgzmhrhEEKphQrVF/jFmXXxCiXIg2061oQUWY8OeFwZB+2hbPLC4KPfe/9t/rutDLcvyO6y6x57e9P+XUE4mOuL+AbICbLBHuQELPFDBTxrtRV8hj0ABanhVRKK8cdwqkmJrkq6XtOX1z7zm7Vb7xtpro/Ddan5+zcl7zVuLvyQnnvwhAdDNpAHWFttARP1qu8l4j4uuUQ47BPMktT0UE21B8F/bNLLX+Z/qSDRv5n09eQARU6puEhqJLAQgrF+AgVyayQ7kDCx4f70maBgzme5cBPHBjWjrAfMIlBDkr0+LADOi8X5NoXpVHm9j9z+GJ7lC1CgO5lThjzyfumciWx2duBZWdcWC1KsTHsWNUZLRq0It8pfA28wiAwFVGj8CmmOf2Ht5pBz9jPBoRvXujFzQftiWq2QOh3tH7ED97Iiass1cKVM6oL7mX/mj6Bqm+ZZ1eY6F6c5BpsxRFdFMfxmC2kSvfqcbiZlvoZjdaXKgSjCgogcLZRsDfTYzAA4ua22yAw06Cn/4U2QPIXbqIx21/ypl6E3qud+UD0Ecf7PlAzpdL8qmmIejDGc4SaqsYxyrfaEkXh6oAM4GcSR/l+Wl9n9U17r9csm5bZKIGr6WW72omoqxOFpZQy75yKYcvMksKlmGZK0HNRyQUuz5TMQzoOIJ773ABGrYU94rPXUitKZhU8/hL7Nra6a9GGa5+2E/FrdITGQ4JKTP3O9TUIyoBVS4ezrfxK186OSKrR+fYTVR4KN3b0ImgK14aQJhIth5L1QRcWUw6VNISNr6LzTShMv03T1rBEsryCLJMccStPKG+ufCVFJY1atfDNa2G9sW6PsCL/QMaXKvTYvBusskYmIN7hw/ueE2afllnGaM8Dnwz3R6gsiTjgi5xxREWMfLcLxeQXI04t60bIThta5v79tG8WxgS4u6s2amTCreQ5F6zds/wkjKhx8Q7x25t70fP04raJpka60Zx4JsFoBdYcVnamJQ7lxZnC0gtSq56aZKG+zkIcCDj5rYZ42S5enrHOLUOOtqtEeoGwaR8I1A6CQHOds9L58eIZ9WC+Kmz/5xw6wPns4bezctT1rgACfSL0uMN4Q3ftP2ENPKZldn0/IKhOdS267V8ZsTP79INbmt89cwTJB+VMCzXOLaw4MGlGiePjwdO6FCYjPL0SeWD0kmaJQU3RIDwFHDCtnwuDsboORrN1lgtLvsLd0Ym3QgK/SNcFZqINm/vvC9D7uGQZVCcu7NlsyIMpgUxHNQZGN5tMjatnucYP9UUr9uP485wJlcex3GmFjpjb6X5gR/d0ulYcOltV/7O8Cd1UW3DzOKm4pmnb5PwkSpsPCl3NqYXwnl2hK6uy5jVlblslpJ2AjUUzQIBLMbfNUcg75AAwHtrP28bxiolhO+Wj0ShZiWFb8DcphlO0AP9lqFj0rItqj/F1f0XIxnxygr182q74U5NDYSpnF7GcWN0o2IVdlr+P4Jrj00bPvpnj+IN2IyUMux5twNxJlff1dz6qfz5FEHkkIAY/rZwDXnF/N0/8TpKskEW3PeF9e8bcv4+5A3q3nsuLIwcy1EzfmVdiQ9G/4oi9W3i742n9VAC5HwHMoT5a1lvY0XubbWL5oOFFgQGjid4Vh9U7x+FTPpsurtWnEZAC/94AbOOFbdOtIVYbdS493jNf6HXNKf7wWAqFYYEObDEeu61hjWusKo9xaB4XHusMd6gXiK/QkVoHOeSrSbu8NCMzgk8Wh/C+gHlj2tta8Y95LTIUSZZXUzgTGjtW8TeDS4/m2SGicai4cgZY+3jDj50Tr8WhBLbyCK8DzC0JLexVd6yCxNqzmISaqGBP2OHmHVycSTtby+DekTYlkZAZi7/wctVLpUtLSTV5+h2E8W7FRc5/7f3pE5vcfN3UV5YgWruvdw/lOj9fktDQDsy/VRTM+hCPg131qk9m/xP03TwgvGQ5oHMZn2m/njcN885vJD75rLtImSRz3j7TaJlqrU0LU7rpo1ZcVY1chqTIjwO6bzUdvvlZZBcX9T1liUjDrZAiQKj+klga8G+XKQ5ri8bUrnq5D4wbb/aSkX4A9+sWrIe9aJvgo4lhVrQ+rM6zHX9SZy5bQfiXJdD90ohDA3RP5jFaY5Rb2myH7uwiUsFvyp748ysyfa6FY2UyKX7wqxd0DuQEJoBe0EDfohCeM8+7AlvBAfrMEv5Z5uIPHIhJOnbMVfSPCHwyAUx4cQ1SRBVmVRfNz9wPf/WHLztdG16dMsM1U+rWh6kbbuG0bz553R0IyrAg91bQm+6+2iPJxerITmNeu2V5HtnkahwO7WuGajso6XFAU8C6rNwkic83wFH40e3XmZEMTLJi9/JDnD753s79FHd1mEuA8NNCGj3VE/1JsTLDN/759sb9oo6QZOixc++VPjGMpdEHI2fNw48GPZeqzaMhKAVv6eEUm8CINvbd/J07ehYhbYcbQkKxGQxbXp9v6Rc3YvHEUB+iSdU+iErYej3KUxMTN5wAAXk8rFd/8RaeDIMBhTeRAfpQe+PP9mpHdH+uask+8RYspk59ShvLUdT++Z20QgLDVUGFF9p0YpOFVCTOuX0joiNS0K+rWeeLC4JrQxROiqupfV5P+NTh7HOtujidZzyMYRDJ1t0h1x77PffeYrCPcjl5m27WYpX7vCptTgYFcJfXRveQuIavjlsuyV2rPiXnXFxSzSYuX3d6Bt/G1Ong0Tty06YEUPi8MDVEVZfSCTkdW4jKohcoLBhKiEXia3MQUlj7YaK+Xifun/u34YwOjPeUDJ1ObRNQxD1+JAxUjTSbIsYRG+YByCEcg8o1fRFSMx6jPwZliACd7INUoYpEiKXt7GNP2T2RwoVzrleDEcgb8CW48sCFLflg3X/22u/UUG+uR+fDg+qTDYn6nDK+d53wP5ZFHR1wo8REqHT5Pyy4ElmdWHutrpNSLlF6vbPUZ3xA1+JSl2i9ytlGfm5XxcVRibYqfy2qd+mK+nx8m1xS26Qk/clp8QwrbqI/gHeudZ5q87VojRCjzCjBf2DiL/Ss/uryGErv//6P5jdmjdS2pelGcYn/Z+0eNJ1rnsBpbXJSX7NhVXhXUmDIPP0mRmUAfsv+urLzZ8d8C5UTFIaZDa4wJQoZb1/SIK/AQ4nfHoHrebH5th8Ft1ldO8xgBLY4+IwrbWuOZYN9fd8ZFNos2Jhc3xnL+GbKgN3QarD5LOBKlxYaz7gQV9ortuF4CoLHoitUxVS2I7sz4oa+V7Dum6o/kDvtmFVC0/hcFI5TelHlD49RrkWZ/kaNreE2F9LsOWyu3I/lFXgPE/xDHUdq83bpVo065LPrlCAqQARkCu/bGuPSnLCJvRHvyOeHoHobL7YMXvQN4kLXPpoczggNHS/+ovTMUl1nKoEa2J9gYseG9IWC63UnbmfqnbKf/+IGtabt/JLNO0FI0UvLVw1y4DzjI0PcniI91KI+tUzeFgzGbaR2EiykxzCSiT6nxfzuXd5XPhYM54u2zA4Z1KEzVdpYvSM24i2Xdxr9V9k6UIEdMlPjOdVd97LWD7n2R15T06+dsuGHeBMonIKgG8xnYXQpGafdc+xBeCyNS1RDNJEkTn1aR4gv5bWkGwU5bmTw8bRw1BBfywJHUxLKeRmEFdRkH4Zw47mgyjU4XCjNh2IRkjNOwDv1QpjmRexB72gHLgIkACpxnoU/8dN4lb8a1WTvHox2X1A8V3xLgLar5d+w8OUNiGMtie8zU9PBTOGTkkDJeXkXImZHMlCsmAYCI3vIkAjlSKyWKqDr99Wf2lsWLTlHSY0bNChfaoxmKLAwGuT0+Opl1d9w/OZ93SqvoH5oNkWzvWlEKepJM1wzQ6g1eVoRD+WfpA9QoDqFJG9eRMQqWodYQOG2dR6sw7Or9spz85Ocv9NcKQbAQRnPgyXofF2CNDp0o3JODLTqoE9RjOqGqNf4PvrD96GJaBcRLYUnAgS/pjeyfpvJ8s3Lg7NxSK8TPG8dzotl8iyOeRxuboD14v5g+oFrnee9Nf4qyc6MCHNlw5LDwf8eoCIEcG2Ugf04cYZLyQNUrGK/HwBhz4gKqQzEYt3VFSi/ZtXHqQI1s/MErJ2yfbMCt/+N0H4G9qV/8h+m8eKMBY7/P8CU9pSIOfrjXEOrvCRrnuoKCCO1MLEtEo8xmqX7ITqnMp/kGTSe9BN2D2kwmhYdwRyCb0kZI1nwg91qs1sT/aOlTbq3fu+u55l6NqeODWxAORR9Rgdj2WUQvYPT49nL0z39W5dFZbUlX8W/s0WX9xZN8dW5WgQtqW5UszjU5XzpGXUj5fR/+GNkiaAfCVgE4hwHWW/qhMjx62bLv0M0X2dKWlC4hsdxMRMFpzGL+oKHCsfiV2bQiQDCI/5eXDhEr21K3duWIXG1SB2kUC9nua/Ahrjdd3YvNCkOPr39l2HMsxMf8SEPT9N3SZSLk4J2N2T9bMl87VXX/2BLqrRjVvsasFlLQwO2bpuOflSN4MECOOYIp53pWiPsHMmEv5D4xHULzhs54G9pEQ2C+7BsuJ58CscGGFKVTOabi612jWl/utBxpMghmgv10GMwKO0oOQe9SRy5rpPXBfyblCaHMLmWQCT32GQRxnL5rmdzAnDUSoNWY4xfI2jeDxRcji5i7vCGLEpU6nB1huPmPD5IWNuOG/EZiv2CpWhm1qKNbiOvtVcYfd1bQrg52UnUaypdSCjKbBk4IEP7x1WKIyLOQxO5KlExshr14qp8CSvp9A0NVcmj6r/duL0//DiCs1/kuHgyUANlU+54AheIoS6XJWW+Rnyzi4WaGLYZu4Ae2QvJzDr6qbT+FxeWHwp49XywN4Bd7+LXzW+r2CuWhEARr7yKgQXwIrbp98TZP3YbK2jBZAB37RYPbzqf+VrP/A9Gc639xcTm2bXl/kqHXFOsBAUIsB2JxuWOl17YxssNEpmrspsOm6jVJKXLrKavbAzsd595c+pFoppEYNtTLmaoyvfjIDzgX1CF5bzmGuspBgelMVlpqSFDmYX9aZwMih5s4hV6/7VbLQ1H7RK5tKahhABHYb9TazDNqUDGtsk5mBekdJPt+04wL/yJoolkN5L0U4IHdEFwImT9q12AWdi63fidW8KimYhqLiE/CYkrfn8uK/ygQ4f8VwBulHi1xqXioGYVhJgIFoEheRXdehtWFd+BZRth79jOHy1qbASY9MqzlcQjnhMmmyX17euTlNqBsgAB8nHTEdqWw/Pibp1lkyGYqIsrEDKkp7gWVtbnwOzFl1U324WQ1bNyN9aipE0kIwbl4bKkWbEqY3bsihyAZemDTLFXP4qfOh2l9iz06x48BNJEYO6NDG6UyDKh2Zl9qV+edr8myw0a1uEcGIFYR71z+gRifiILa/Ge4GqY8UQOc5zKiDJh0Er4pp7EXoJbP3XsJV2AUyKJGVuQGbdmJcYuIDU/7b4LoDTz+YdOg3xKavkX/ieWa6OuM74Jwez4K+trgliJl0jVM6MJlk94OwU7uH6zKSmsEc2xn2X+S1uimivSu1ICwQI21g2cM8i5uR5sFj79gleZ1v6CoT+0AR758YCmHD8bOkIDbuS3RR83P5AjBLOupICNVbsO+bDd8vftN1Imzdw4dg2CQMWmgUPV88QsSJKUT3AUWesn6Z9G3gZzUR4QwnUL4ScMQJq/Vfc+n9R7FDJY9LJ8AHkggEzxrrZmvhxqQC22MZ0bFh5EzcxkESaS9u0VqMOd4LO14tNcROwQWHP/9bzKwc/KuqlrL7CaqrZOQPdfpT53Jmz1paV5T925jaIhpa/0Tma7h7QoM79ym2NDlvddvaABKNR6UXUy1g83DCENqHuaq/A700ah+Nx+Y8YjeBamkZqH54na6NRqsdDkWa+AeLgqQ7GmchkZ5pUOZq4vvoKxL7RgkCAU0AAlDIaD/n8+7zqSLweFftmpbTyPO9alOjSPr7keweqf596/X/FOU1m9LyitVdr9XSB32ugroBOBayh0Hjxot3bw21/A3TVZZgK3yAddy8cESgAAAAAAAAA=";
const { useState, useEffect, useContext, createContext, useCallback, useRef, useMemo } = React;
// ── Config ────────────────────────────────────────────────────────────
const WEEK_REGISTRY = [
    { id: "2026-W19", label: "Week of May 4, 2026" },
    { id: "2026-W20", label: "Week of May 11, 2026" },
    { id: "2026-W21", label: "Week of May 18, 2026" },
    { id: "2026-W22", label: "Week of May 25, 2026" },
    { id: "2026-W23", label: "Week of June 1, 2026" },
    { id: "2026-W24", label: "Week of June 8, 2026" },
    { id: "2026-W26", label: "Week of June 22, 2026" },
    { id: "2026-W29", label: "Week of July 13, 2026" },
    { id: "2026-W31", label: "Week of July 27, 2026" },
    { id: "2026-W32", label: "Week of August 3, 2026" },
    { id: "2026-W33", label: "Week of August 10, 2026" },
    { id: "2026-W35", label: "Week of August 24, 2026" },
    { id: "2026-W36", label: "Week of August 31, 2026" },
    { id: "2026-W38", label: "Week of September 14, 2026" },
    { id: "2026-W43", label: "Week of October 19, 2026" },
    { id: "2026-W44", label: "Week of October 26, 2026" },
    { id: "2026-W45", label: "Week of November 2, 2026" },
    { id: "2026-W46", label: "Week of November 9, 2026" },
    { id: "2026-W47", label: "Week of November 16, 2026" },
    { id: "2026-W48", label: "Week of November 23, 2026" },
    { id: "2026-W49", label: "Week of November 30, 2026", optional: true },
    { id: "2026-W50", label: "Week of December 7, 2026" },
    { id: "2026-W51", label: "Week of December 14, 2026" },
    { id: "2026-W52", label: "Week of December 21, 2026" },
    { id: "2026-W53", label: "Dec 28, 2026 – Jan 3, 2027" },
];
const CURRENT_WEEK_ID = "2026-W53";
const ACTIVE_WEEK_ID = globalThis.MEAL_PLAN_DATA?.active || CURRENT_WEEK_ID;
const WATER_GLASSES = 8;
const WATER_OZ_EACH = 16;
const WATER_TOTAL_OZ = 128;
const WATER_KEY = "jl_water";
const RATINGS_KEY = "jl_ratings";
const DARK_KEY = "jl_dark";
// ── Context ───────────────────────────────────────────────────────────
const SubsCtx = createContext({ subs: {}, setSub: () => { } });
const useSubs = () => useContext(SubsCtx);
const DropCtx = createContext({ openKey: null, setOpenKey: () => { } });
const useDrop = () => useContext(DropCtx);
const NutCtx = createContext({});
const useNut = () => useContext(NutCtx);
const DarkCtx = createContext(false);
const useDark = () => useContext(DarkCtx);
// ── Theme ─────────────────────────────────────────────────────────────
function getT(dark) {
    return dark ? {
        bg: "#131e17", card: "#202d22", border: "#46523d",
        accent: "#c7d3a4", accentSoft: "#2d3c2c",
        gold: "#dfc68f", goldSoft: "#302b1e",
        green: "#9dd0aa", greenSoft: "#203928",
        blue: "#a7d6f4", blueSoft: "#182c3b",
        text: "#f0eddf", textMid: "#d1d5c6", textLight: "#bac4b0",
        divider: "#52604b", tag: "#2d3929", tagBorder: "#617056",
        inputBg: "#273326",
    } : {
        bg: "#f4f0e5", card: "#fffdf7", border: "#ded7c3",
        accent: "#3d613f", accentSoft: "#e9efdf",
        gold: "#87612b", goldSoft: "#fdf4e3",
        green: "#3a6b4a", greenSoft: "#edf5ed",
        blue: "#2e5a7a", blueSoft: "#eef3f7",
        text: "#283d2e", textMid: "#58624c", textLight: "#69705c",
        divider: "#e8dfc8", tag: "#f5f0e8", tagBorder: "#e0d5c0",
        inputBg: "#faf7f2",
    };
}
const CLR = { cal: "#c8814a", protein: "#6b9e6b", carbs: "#c8a96a", fat: "#7a9ec0", fiber: "#9e7ab5" };
const MICRO_CLR = {
    sodium: "#e07040", potassium: "#6b9e6b", calcium: "#c8a96a", vitamin_d: "#e8c040",
    magnesium: "#7ab0c0", zinc: "#a07ab0", vitamin_c: "#e8804a", vitamin_b12: "#6ab08a",
    iron: "#c05050", vitamin_a: "#e0a030", folate: "#70a870", phosphorus: "#8090c0", selenium: "#b08060",
    fiber: "#9e7ab5"
};
// ── Water helpers ─────────────────────────────────────────────────────
function getTodayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function loadWater() {
    try {
        const { date, glasses } = JSON.parse(localStorage.getItem(WATER_KEY) || '{}');
        if (date === getTodayKey() && Array.isArray(glasses) && glasses.length === WATER_GLASSES &&
            glasses.every(v => typeof v === 'boolean'))
            return glasses;
    }
    catch { }
    return Array(WATER_GLASSES).fill(true);
}
function saveWater(g) { try {
    localStorage.setItem(WATER_KEY, JSON.stringify({ date: getTodayKey(), glasses: g }));
}
catch { } }
// ── Rating helpers ────────────────────────────────────────────────────
function loadRatings() { try {
    return JSON.parse(localStorage.getItem(RATINGS_KEY) || "{}");
}
catch {
    return {};
} }
function saveRatings(r) { try {
    localStorage.setItem(RATINGS_KEY, JSON.stringify(r));
}
catch { } }
const RATING_LABELS = {
    0: "Hard pass", 1: "Not our thing", 2: "Wouldn't make again", 3: "Missing something",
    4: "It'll do", 5: "Solid middle ground", 6: "Genuinely enjoyed it", 7: "Would request this again",
    8: "Really hit the spot", 9: "Borderline perfect", 10: "Make this every week!"
};
const SUBMIT_BTNS = [
    "🫒 That's a keeper", "🍋 Squeeze it in", "🧑‍🍳 Chef's kiss — save it",
    "🦐 Reel it in", "🥗 Toss & save", "🫙 Jar that rating",
    "🌿 Fresh take — saved", "🍳 Plate it", "🧄 Lock it in", "🥂 Done — saved",
];
;
// Only group dishes that look alike. Slot IDs can refer to different foods each week.
const photoAliases = new Map([
    ['cheddar & pork bites', 'pork breakfast bites & cheese'],
    ['pecan yogurt cream', 'vanilla-pecan yogurt'],
    ['creamy oikos with pecans', 'vanilla-pecan yogurt'],
    ['creamed cottage & almond crunch', 'cottage cheese & almond plate'],
]);
function photoKey(name) {
    const key = name.trim().toLowerCase().replace(/\s+/g, ' ');
    return photoAliases.get(key) || key;
}
// Index all recipes first so week order doesn't affect missing-photo lookups.
function reuseRecipePhotos(weeks) {
    const recipes = weeks.flatMap(w => [
        ...(w.dinners || []),
        ...(w.dinners || []).flatMap(d => d.desserts || []),
        ...(w.weekendMeals || []),
        ...(w.laineChoices || []).flatMap(group => group.options),
        w.jakeLunch, ...(w.jakePlannedExtras || []), ...(w.extras || []),
    ]).filter(meal => typeof meal?.name === 'string' && meal.name.trim());
    const photos = new Map();
    for (const meal of recipes) {
        if (meal.photo?.src)
            photos.set(photoKey(meal.name), meal.photo);
    }
    for (const meal of recipes) {
        if (meal.photo)
            continue;
        const photo = photos.get(photoKey(meal.name));
        if (photo)
            meal.photo = { ...photo, alt: 'Serving suggestion for ' + meal.name };
    }
    return weeks;
}
;
// Week-scoped choices. Pure helpers are shared with the regression tests.
function normalizeWeekPicks(week, raw) {
    const result = {};
    for (const slot of week.laineChoices || []) {
        const valid = new Set(slot.options.map(o => o.id));
        const used = new Set();
        for (const day of (week.laineChoiceDays || [0, 1, 2, 3, 4])) {
            const code = raw?.[day]?.[slot.id];
            if (valid.has(code) && !used.has(code)) {
                (result[day] || (result[day] = {}))[slot.id] = code;
                used.add(code);
            }
        }
    }
    return result;
}
function availableWeekChoices(week, picks, day, slotId) {
    const slot = (week.laineChoices || []).find(s => s.id === slotId);
    const used = new Set(Array.from({ length: day }, (_, i) => picks?.[i]?.[slotId]).filter(Boolean));
    return (slot?.options || []).filter(o => !used.has(o.id));
}
function assignWeekPick(week, raw, day, slotId, code) {
    const next = normalizeWeekPicks(week, raw);
    if (!Number.isInteger(day) || !(week.laineChoiceDays || [0, 1, 2, 3, 4]).includes(day))
        return next;
    if (!availableWeekChoices(week, next, day, slotId).some(o => o.id === code))
        return next;
    next[day] = { ...next[day], [slotId]: code };
    // Moving a future selection to an earlier day clears that future duplicate.
    for (let later = day + 1; later < 5; later++) {
        if (next[later]?.[slotId] === code)
            delete next[later][slotId];
    }
    return normalizeWeekPicks(week, next);
}
function sumMealMacros(meals) {
    const sum = { cal: 0, protein: 0, carbs: 0, totalCarbs: 0, fat: 0, fiber: 0, netCarbs: true };
    for (const m of meals) {
        if (m?.macros?.estimatedCaloriesOnly || m?.macros?.macrosPartial)
            sum.macrosPartial = true;
        for (const k of ['cal', 'protein', 'carbs', 'totalCarbs', 'fat', 'fiber'])
            sum[k] += Number(m?.macros?.[k]) || 0;
    }
    return sum;
}
function weekChoiceKey(week) { return 'jl_meal_choices_' + week.id; }
function readWeekPicks(week) {
    try {
        return normalizeWeekPicks(week, JSON.parse(localStorage.getItem(weekChoiceKey(week)) || '{}'));
    }
    catch {
        return {};
    }
}
function choiceOption(week, id) {
    return (week.laineChoices || []).flatMap(s => s.options).find(o => o.id === id);
}
function nutritionForWeekDay(week, person, day, picks, sample = false) {
    const base = week.nutritionDays[person][day];
    if (base.leftoversExcluded || base.unplanned || (week.unplannedDays || []).includes(day) || person === 'jake' || (week.laineSharedDays || [5, 6]).includes(day) || sample)
        return { ...base, total: sumMealMacros(base.meals) };
    const dinner = week.dinners[day];
    const meals = dinner.unplanned ? [] : [{ name: dinner.name, macros: dinner.laine }];
    for (const dessert of dinner.desserts || [])
        if (!dessert.unplanned)
            meals.push({ name: dessert.name, macros: dessert.laine });
    let count = 0;
    for (const slot of week.laineChoices) {
        const option = choiceOption(week, picks?.[day]?.[slot.id]);
        if (option) {
            meals.push({ name: option.name, macros: option.macros });
            count++;
        }
    }
    return { ...base, meals, total: sumMealMacros(meals), complete: count === 4 && !base.omitted?.length, missingChoices: 4 - count };
}
function scaledLunchIngredients(lunch, count) {
    const factor = count / lunch.batchDays;
    return lunch.ingredients.map(i => {
        const quantity = Math.round(i.quantity * factor * 100) / 100;
        if (i.displayQuantity != null && i.displayUnit) {
            const displayQuantity = Math.round(i.displayQuantity * factor * 100) / 100;
            return { ...i, quantity, displayQuantity, item: `${i.itemName} — ${displayQuantity} ${i.displayUnit}` };
        }
        return { ...i, quantity, item: i.foodKey === 'butter' ? `${i.itemName} — ${formatButterTablespoons(quantity)}` : `${i.itemName} — ${quantity} ${i.unit}${['chicken', 'pork', 'turkey', 'beef'].includes(i.foodKey) ? ' raw' : ''}` };
    });
}
function scaledLunchSteps(lunch, count) {
    const f = count / lunch.batchDays;
    const values = { chicken: lunch.batchQuantities.chicken * f, paprika: Math.round(1.5 * f * 100) / 100, oregano: Math.round(.75 * f * 100) / 100, count, ...Object.fromEntries(Object.entries(lunch.batchStepQuantities || {}).map(([k, v]) => [k, Math.round(v * f * 100) / 100])) };
    return lunch.batchMethodTemplates.map(s => s.replace(/\{(\w+)\}/g, (_, k) => values[k]));
}
// Recipe butter is sliced by the tablespoon. Nutrition quantities remain in grams.
function formatButterTablespoons(grams) {
    const eighths = Math.round(Number(grams) / 14 * 8), whole = Math.floor(eighths / 8), rest = eighths % 8;
    const fractions = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'];
    return (whole ? (String(whole) + (rest ? ' ' : '')) : '') + (fractions[rest] || (!whole ? '0' : '')) + ' tbsp';
}
function recipeIngredientText(ing) {
    if (!(ing.foodKey === 'butter' || ing.nutritionKey === 'Butter') || !['g', 'g_raw'].includes(ing.unit))
        return ing.item;
    const pq = ing.personQuantities || {};
    if (pq.jake != null && pq.laine != null)
        return 'Butter — Jake ' + formatButterTablespoons(pq.jake) + ', Laine ' + formatButterTablespoons(pq.laine);
    return 'Butter — ' + formatButterTablespoons(ing.quantity);
}
;
// Feedback is local-first; the optional Worker syncs independent person/meal records.
const FeedbackWeekContext = React.createContext(null);
const FeedbackContext = React.createContext(null);
const FB_KEY = 'jl_feedback_v2', FB_CONFIG = 'jl_feedback_config_v2', FB_ACK = 'jl_feedback_ack_v2';
const fbRead = (key, fallback = {}) => { try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
}
catch {
    return fallback;
} };
const fbWrite = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const fbNorm = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const fbId = (week, key, person) => 'meal:' + encodeURIComponent(week) + ':' + encodeURIComponent(key) + ':' + person;
const fbTime = r => Date.parse(r?.updated_at || '') || 0;
const fbMerge = (a, b) => { const result = { ...a }; for (const r of b) {
    if (!result[r.id] || fbTime(r) > fbTime(result[r.id]))
        result[r.id] = r;
} return result; };
const fbPending = (rows, acks, person) => Object.values(rows).filter(r => r.rater === person && acks[r.id] !== r.updated_at);
function fbDownload(data, name) {
    if (globalThis.ShireMobile)
        return globalThis.ShireMobile.exportFeedback(data);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function FeedbackProvider({ children }) {
    const [config, setConfig] = useState(() => fbRead(FB_CONFIG));
    const [local, setLocal] = useState(() => fbRead(FB_KEY));
    const [acks, setAcks] = useState(() => fbRead(FB_ACK));
    const [seed, setSeed] = useState(() => window.MEAL_PLAN_DATA?.preferences?.feedback || []);
    const [status, setStatus] = useState('');
    const busy = useRef(false);
    useEffect(() => { if (window.MEAL_PLAN_DATA)
        return; fetch('data/preferences.json', { cache: 'no-cache' }).then(r => { if (!r.ok)
        throw Error('HTTP ' + r.status); return r.json(); }).then(d => setSeed(d.feedback || [])).catch(() => setStatus('Historical feedback unavailable; local feedback still works.')); }, []);
    useEffect(() => { const handler = e => { if (e.key === FB_KEY)
        setLocal(fbRead(FB_KEY)); if (e.key === FB_ACK)
        setAcks(fbRead(FB_ACK)); }; window.addEventListener('storage', handler); return () => window.removeEventListener('storage', handler); }, []);
    function configure(c) { fbWrite(FB_CONFIG, c); setConfig(c); setStatus('Settings saved.'); }
    const sync = useCallback(async () => {
        if (busy.current || !config.url || !config.code || !['Jake', 'Laine'].includes(config.person))
            return;
        busy.current = true;
        setStatus('Syncing…');
        try {
            const pending = fbPending(fbRead(FB_KEY), fbRead(FB_ACK), config.person);
            const url = config.url.replace(/\/+$/, '') + '/feedback';
            const headers = { 'Authorization': 'Bearer ' + config.code, 'Content-Type': 'application/json' };
            const request = async (method, body) => { const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); if (!res.ok)
                throw Error('HTTP ' + res.status); return res.json(); };
            // Send one at a time: acknowledgement only follows a successful write.
            for (const r of pending) {
                const response = await request('POST', r);
                if (response.person !== config.person || response.record?.id !== r.id)
                    throw Error('Wrong identity or invalid acknowledgement');
                const current = fbRead(FB_KEY);
                const next = fbMerge(current, [response.record]);
                if (current[r.id]?.updated_at === r.updated_at)
                    next[r.id] = response.record;
                fbWrite(FB_KEY, next);
                setLocal(next);
                const ack = { ...fbRead(FB_ACK), [r.id]: response.record.updated_at };
                fbWrite(FB_ACK, ack);
                setAcks(ack);
            }
            const remote = await request('GET');
            if (remote.person !== config.person)
                throw Error('Access code belongs to another person');
            if (!Array.isArray(remote.feedback))
                throw Error('Invalid response');
            const next = fbMerge(fbRead(FB_KEY), remote.feedback);
            const ack = { ...fbRead(FB_ACK) };
            for (const r of remote.feedback)
                ack[r.id] = r.updated_at;
            fbWrite(FB_KEY, next);
            fbWrite(FB_ACK, ack);
            setLocal(next);
            setAcks(ack);
            setStatus('Synced · ' + new Date().toLocaleTimeString());
        }
        catch (e) {
            setStatus('Sync unavailable: ' + e.message + '. Saved feedback remains on this device.');
        }
        finally {
            busy.current = false;
        }
    }, [config]);
    useEffect(() => { sync(); const online = () => sync(); window.addEventListener('online', online); const timer = setInterval(sync, 60000); return () => { window.removeEventListener('online', online); clearInterval(timer); }; }, [sync]);
    function save(r) { const next = { ...fbRead(FB_KEY), [r.id]: r }; fbWrite(FB_KEY, next); setLocal(next); setStatus('Saved on this device.'); sync(); }
    const all = fbMerge(Object.fromEntries(seed.map(r => [r.id, r])), Object.values(local));
    return React.createElement(FeedbackContext.Provider, { value: { config, configure, local, acks, rows: Object.values(all), status, sync, save } }, children);
}
function FeedbackSettings() {
    const fb = useContext(FeedbackContext);
    const T = getT(useDark());
    const [person, setPerson] = useState(fb.config.person || '');
    const [url, setUrl] = useState(fb.config.url || '');
    const [code, setCode] = useState(fb.config.code || '');
    const [msg, setMsg] = useState('');
    const [showCode, setShowCode] = useState(false);
    function apply() {
        try {
            setShowCode(false);
            if (globalThis.ShireMobile) {
                if (!person)
                    throw Error('Choose a person.');
                fb.configure({ person, url: code.trim() ? globalThis.ShireMobile.api : '', code: code.trim() });
                setMsg(code.trim() ? 'Saved.' : 'Only on this phone.');
                return;
            }
            if (url.trim()) {
                const u = new URL(url.trim());
                if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash)
                    throw Error('Enter an HTTPS Worker URL without credentials or query.');
            }
            if ((url.trim() && !code.trim()) || (!url.trim() && code.trim()))
                throw Error('Enter both URL and access code, or leave both blank.');
            if (!person)
                throw Error('Choose a person.');
            fb.configure({ person, url: url.trim().replace(/\/+$/, ''), code: code.trim() });
            setMsg('Saved.');
        }
        catch (e) {
            setMsg(e.message);
        }
    }
    const pending = fbPending(fb.local, fb.acks, fb.config.person).length;
    const style = { width: '100%', boxSizing: 'border-box', padding: 8, margin: '5px 0 10px', background: T.card, color: T.text, border: `1px solid ${T.border}`, borderRadius: 8 };
    return React.createElement("details", { className: "choice-card", name: "table-option", onToggle: e => { if (!e.currentTarget.open)
            setShowCode(false); } },
        React.createElement("summary", null,
            "Meal feedback ",
            React.createElement("span", null,
                fb.config.person || 'Choose your name',
                pending ? ' · ' + pending + ' unsynced' : '')),
        React.createElement("p", { className: "muted" }, "Set your identity once on this phone. Ratings and optional notes are saved separately. Feedback syncs when connected; no GitHub credentials required."),
        React.createElement("label", null,
            "Who is rating?",
            React.createElement("select", { style: style, value: person, onChange: e => setPerson(e.target.value) },
                React.createElement("option", { value: "" }, "Select"),
                React.createElement("option", null, "Jake"),
                React.createElement("option", null, "Laine"))),
        !globalThis.ShireMobile && React.createElement("label", null,
            "Shared sync URL",
            React.createElement("input", { style: style, type: "url", value: url, onChange: e => setUrl(e.target.value), placeholder: "https://\u2026workers.dev" })),
        React.createElement("div", null,
            React.createElement("label", { htmlFor: "personal-access-code" }, "Personal access code"),
            React.createElement("div", { style: { position: 'relative', margin: '5px 0 10px' } },
                React.createElement("input", { id: "personal-access-code", style: { ...style, margin: 0, paddingRight: 56, minHeight: 44 }, type: showCode ? 'text' : 'password', autoComplete: "off", autoCapitalize: "none", spellCheck: false, value: code, onChange: e => setCode(e.target.value) }),
                React.createElement("button", { type: "button", "aria-label": showCode ? 'Hide personal access code' : 'Show personal access code', title: showCode ? 'Hide access code' : 'Show access code', onClick: () => setShowCode(v => !v), style: { position: 'absolute', right: 2, top: '50%', transform: 'translateY(-50%)', width: 44, height: 44, display: 'grid', placeItems: 'center', padding: 4, border: 0, borderRadius: 8, background: 'transparent', color: T.text, cursor: 'pointer' } },
                    React.createElement("svg", { width: "34", height: "28", viewBox: "0 0 36 30", fill: "none", "aria-hidden": "true" },
                        React.createElement("path", { d: "M3 15c3-3 3-7 7-9l-1 4 5-4 3 4 4-5 3 5 4-3c0 4 3 5 5 8-4 5-9 8-15 8S7 20 3 15Z", fill: "#a83e21", stroke: "#78321f", strokeWidth: "1.2", strokeLinejoin: "round" }),
                        React.createElement("path", { d: "M4.5 16Q18 4 31.5 16 18 27 4.5 16Z", fill: "#f4b34c", stroke: "#d76d2b", strokeWidth: "1.3" }),
                        React.createElement("path", { d: "M8 16Q18 8 28 16 18 23 8 16Z", fill: "#ffd78a" }),
                        React.createElement("path", { d: "M18 9c-3 4-3 10 0 14 3-4 3-10 0-14Z", fill: "#381d19" }),
                        showCode && React.createElement("path", { d: "M5 27 31 3", stroke: T.card, strokeWidth: "5", strokeLinecap: "round" }),
                        showCode && React.createElement("path", { d: "M5 27 31 3", stroke: T.text, strokeWidth: "2.5", strokeLinecap: "round" }))))),
        React.createElement("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
            React.createElement("button", { className: "shire-button", onClick: apply }, "Save settings"),
            React.createElement("button", { className: "shire-button", onClick: fb.sync }, "Sync now"),
            React.createElement("button", { className: "shire-button", onClick: () => fbDownload({ schema_version: 1, export_type: 'meal_feedback', feedback: [...Object.values(fbRead('jl_feedback_v1')), ...Object.values(fb.local)], legacy_ratings: fbRead('jl_ratings') }, 'meal-feedback-' + new Date().toISOString().slice(0, 10) + '.json') }, "Export feedback")),
        React.createElement("p", { role: "status", className: "muted" },
            msg,
            " ",
            fb.status),
        React.createElement("p", { className: "muted" }, "Notes may become public in the GitHub repository. The access code is stored on this device only; do not share it or commit it."));
}
;
// Recipe quantities in storage are always for the original cook(s). Each extra
// shared portion matches Jake. Never rescale temperatures or cooking times.
function servingCount(recipe, rows) {
    const p = recipe.guestPlan, n = rows[p.key]?.count;
    return Number.isInteger(n) && n >= 0 && n <= 12 ? n : p.defaultCount;
}
function servingNumber(n) { return String(Math.round(n * 1000) / 1000); }
function amountLabel(q, unit) {
    return servingNumber(q) + ' ' + unit + (['egg', 'clove', 'cube'].includes(unit) && Math.abs(q - 1) > 1e-7 ? 's' : '');
}
function scaleForTable(recipe, guests, singleContainer = false) {
    const p = recipe.guestPlan;
    if (!p)
        return recipe;
    const size = singleContainer ? 1 : p.baseCount + guests;
    const scale = singleContainer ? 1 / p.baseCount : 1 + guests * p.perGuest;
    const values = { count: size, trays: Math.ceil(size / 3), water: servingNumber(p.water * scale) };
    values.sheets = values.trays === 1 ? 'one sheet pan' : values.trays + ' sheet pans';
    values.skillets = values.trays === 1 ? 'one shallow ovenproof skillet' : values.trays + ' shallow ovenproof skillets';
    const ingredients = recipe.ingredients.map(i => {
        const q = i.displayQuantity * scale;
        values[i.foodKey] = servingNumber(q);
        let amount = amountLabel(q, i.displayUnit);
        if (i.displayUnit === 'egg') {
            const whole = Math.floor(q + 1e-9), extra = Math.round((q - whole) * 50 * 1e6) / 1e6;
            values.separateEggs = 'Separate ' + amountLabel(whole, 'egg') + '.';
            if (extra > 0) {
                amount = amountLabel(whole, 'egg') + ' + ' + servingNumber(extra) + ' g beaten egg';
                values.separateEggs += ' Beat one more egg separately and stir ' + servingNumber(extra) + ' g of it into the yolks.';
            }
        }
        return { ...i, quantity: i.quantity * scale, displayQuantity: q, item: i.itemName + ' — ' + amount };
    });
    const fill = text => text.replace(/\{(\w+)\}/g, (_, key) => values[key]).replace('Divide into 1 equal portions.', 'Fill one container.');
    const steps = p.method.map(fill).map(s => singleContainer ? s.replace('Divide into 1 equal portions.', 'Fill one container.') : s);
    if (size > 4)
        steps.unshift('Use extra pans or cook in waves so the food fits in one layer. Allow extra time. Keep the same temperature and check each batch separately.');
    const serving = { instructions: fill(p.divide) };
    if (p.parts) {
        const cue = p.plating;
        if (p.parts.every(part => part === p.parts[0])) {
            serving.comparison = size + ' equal portions';
            serving.instructions = serving.instructions.replace('to the same weight', 'evenly');
        }
        else if (guests) {
            const company = guests === 1 ? 'the guest' : guests === 2 ? 'both guests' : 'the ' + guests + ' guests';
            serving.comparison = cue.comparison;
            serving.instructions = 'Jake and ' + company + ' get equal portions. ' + (cue.example || serving.instructions);
        }
        else {
            serving.shares = cue.pair;
            if (/^Weigh .* separately\./.test(serving.instructions))
                serving.instructions = serving.instructions.replace(/^Weigh /, 'Divide ');
            else if (cue.example)
                serving.instructions = cue.example;
        }
    }
    else if (guests && !steps.includes(serving.instructions) && !recipe.batchDays)
        steps.push(serving.instructions);
    return { ...recipe, ingredients, steps, serving, guests, yieldCount: size,
        ...(p.devices ? { methodVariables: values } : {}),
        ...(recipe.batchDays ? { batchDays: size, originalBatch: recipe } : {}) };
}
function servingCartItem(row, q) {
    const s = row.packSpec, grams = q * s.gramsPerUnit;
    const packs = Math.max(0, Math.ceil((q - s.stock) / s.packQty - 1e-9));
    const cost = Math.round(packs * s.price * 100) / 100;
    let pack = packs ? packs + ' x ' + s.packName : 'Use stock';
    if (s.stock)
        pack = amountLabel(Math.min(q, s.stock), row.unit) + ' from stock' + (packs ? ' + ' + pack : '');
    if (s.pantry && packs)
        pack = 'Check stock, ' + pack + ' if out';
    const lbs = grams / 453.59237;
    const mass = servingNumber(grams) + ' g (' + lbs.toFixed(3) + ' lb)';
    let amount = amountLabel(q, row.unit);
    if (row.unit === 'egg')
        amount = amountLabel(Math.ceil(q - 1e-9), 'egg') + ' (about ' + servingNumber(grams) + ' g used / ' + lbs.toFixed(2) + ' lb)';
    else if (row.unit === 'g')
        amount = mass;
    else if (grams)
        amount += ' / ' + mass;
    return { ...row, recipeQuantity: q, grams: grams || null, lbs: grams ? lbs : null, package: pack,
        allowance: s.pantry ? 0 : cost, restockAllowance: s.pantry ? cost : 0, onHand: s.pantry || !packs,
        display: row.itemName + ' — ' + amount + '. ' + pack, pricing: null };
}
// One visit per ISO week. Stable meal positions are Mon breakfast (0) through
// Sun dinner (20). Dessert follows dinner unless its own control is changed.
function validVisitRange(v) {
    return !!v && Number.isInteger(v.start) && Number.isInteger(v.end) &&
        v.start >= 0 && v.start <= v.end && v.end <= 20 && Number.isInteger(v.count) && v.count >= 0 && v.count <= 12;
}
const VISIT_MEALS = ['Breakfast', 'Lunch', 'Dinner'];
function visitSlots(week) {
    const slots = [];
    const recipes = [...week.weekendMeals, ...week.dinners];
    for (const meal of recipes) {
        const day = week.dayDates.indexOf(meal.date), kind = VISIT_MEALS.indexOf(meal.recipeCategory);
        if (day < 0 || kind < 0 || !meal.guestPlan?.parts || meal.unplanned)
            continue;
        const date = new Date(meal.date + 'T12:00:00');
        const plans = [meal, ...(meal.desserts || [])].filter(r => r.guestPlan?.parts).map(r => r.guestPlan);
        slots.push({ slot: day * 3 + kind, plans,
            short: date.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + VISIT_MEALS[kind].toLowerCase() });
    }
    return slots.sort((a, b) => a.slot - b.slot);
}
function weekVisit(week, rows) {
    const slots = visitSlots(week);
    if (!slots.length)
        return null;
    const days = week.dayDates.map((date, day) => ({
        label: new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }),
        meals: slots.filter(s => Math.floor(s.slot / 3) === day).map(s => s.slot % 3)
    }));
    const id = week.id + '/__visit';
    const planned = slots.filter(s => s.plans.some(p => p.defaultCount > 0));
    const defaults = { start: (planned[0] || slots[0]).slot, end: (planned[planned.length - 1] || slots[slots.length - 1]).slot,
        count: planned[0]?.plans.find(p => p.defaultCount > 0)?.defaultCount || 0 };
    const row = rows[id];
    const useRange = validVisitRange(row) && !row.restore &&
        slots.some(s => s.slot === row.start) && slots.some(s => s.slot === row.end);
    const range = useRange ? { start: row.start, end: row.end, count: row.count } : defaults;
    const perMeal = {}, overrides = [];
    for (const { slot, plans } of slots)
        for (const p of plans) {
            const scheduled = useRange ? (slot >= range.start && slot <= range.end ? range.count : 0) : p.defaultCount;
            const saved = rows[p.key];
            const custom = !!saved && !saved.follow && Number.isInteger(saved.count) && saved.count >= 0 && saved.count <= 12 &&
                (!row?.cutoff || Date.parse(saved.updated_at) > row.cutoff);
            const count = custom ? saved.count : scheduled;
            if (custom)
                overrides.push(p.key);
            perMeal[p.key] = { scheduled, custom, count };
        }
    const active = slots.filter(s => s.plans.some(p => perMeal[p.key].count > 0));
    const changed = slots.some(s => s.plans.some(p => perMeal[p.key].count !== p.defaultCount));
    return { id, slots, days, range, defaults, perMeal, overrides, changed, active, customRange: !!useRange,
        version: row?.updated_at || '', cutoff: row?.cutoff || 0 };
}
function visitSummary(visit) {
    if (!visit.active.length)
        return 'None planned';
    const first = visit.active[0], last = visit.active[visit.active.length - 1];
    const regular = visit.active.flatMap(s => s.plans.map(p => visit.perMeal[p.key].count));
    const between = visit.slots.filter(s => s.slot >= first.slot && s.slot <= last.slot);
    if (visit.active.length !== between.length || !regular.every(n => n === regular[0])) {
        return 'Custom counts · ' + visit.active.length + (visit.active.length === 1 ? ' meal' : ' meals');
    }
    return regular[0] + (first === last ? ' for ' + first.short : ' from ' + first.short + ' to ' + last.short);
}
// Keep an incomplete day/meal choice local to the form. The shared value is
// still the same inclusive pair of meal positions used by the scheduler.
function visitDraft(range) {
    return { ...range, startDay: Math.floor(range.start / 3), endDay: Math.floor(range.end / 3) };
}
function visitSelection(days, draft, field, value) {
    if (field === 'count')
        return Number.isInteger(value) && value >= 0 && value <= 12 ? { ...draft, count: value } : draft;
    const edge = field === 'startDay' || field === 'start' ? 'start' : 'end';
    const other = edge === 'start' ? 'end' : 'start';
    const next = { ...draft };
    if (field === edge + 'Day') {
        if (!Number.isInteger(value) || !days[value])
            return draft;
        next[field] = value;
        const choices = days[value].meals;
        const previous = draft[edge] === null ? null : draft[edge] % 3;
        // Keep the chosen meal if the new day offers it. A dinner-only day
        // automatically selects Dinner even when the previous meal was Breakfast.
        const kind = choices.includes(previous) ? previous : edge === 'start' ? choices[0] : choices[choices.length - 1];
        next[edge] = kind == null ? null : value * 3 + kind;
    }
    else if (field === edge) {
        const day = draft[edge + 'Day'];
        if (value !== null && !days[day].meals.includes(value))
            return draft;
        next[edge] = value === null ? null : day * 3 + value;
    }
    else
        return draft;
    // Both day lists always include the whole week, even for a one-meal visit.
    if (next.startDay > next.endDay || (next.start !== null && next.end !== null && next.start > next.end)) {
        next[other + 'Day'] = next[edge + 'Day'];
        next[other] = next[edge];
    }
    return next;
}
// Inventory is confirmed for a particular ISO week, ingredient and unit.
// The draft may already account for this stock. Never add it a second time.
function withCarryover(item, weekId, inventory) {
    const saved = inventory['stock/' + weekId + '/' + item.id];
    if (!saved || saved.unit !== item.unit || saved.name !== item.itemName || !Number.isFinite(saved.qty)
        || saved.qty <= item.packSpec.stock)
        return item;
    return { ...item, carried: saved.qty, packSpec: { ...item.packSpec, stock: saved.qty } };
}
function servedWeek(week, rows, inventory = {}) {
    if (!week?.guestServingVersion)
        return week;
    const totals = new Map(), baseTotals = new Map(), byId = new Map(), visit = week.calendarVisit || weekVisit(week, rows);
    function serve(recipe, repeats = 1) {
        if (!recipe?.guestPlan)
            return recipe;
        for (const i of recipe.ingredients)
            baseTotals.set(i.foodKey, (baseTotals.get(i.foodKey) || 0) + i.displayQuantity * repeats);
        const setting = visit?.perMeal[recipe.guestPlan.key];
        const meal = scaleForTable(recipe, setting?.count ?? servingCount(recipe, rows));
        if (setting) {
            meal.scheduledGuests = setting.scheduled;
            meal.customGuests = setting.custom;
        }
        for (const i of meal.ingredients)
            totals.set(i.foodKey, (totals.get(i.foodKey) || 0) + i.displayQuantity * repeats);
        byId.set(meal.id, meal);
        return meal;
    }
    const dinners = week.dinners.map(d => ({ ...serve(d), desserts: (d.desserts || []).map(r => serve(r)) }));
    const weekendMeals = week.weekendMeals.map(r => serve(r));
    const laineChoices = week.laineChoices.map(s => ({ ...s, options: s.options.map(r => serve(r)) }));
    const jakeLunch = week.jakeLunchDays.length ? serve(week.jakeLunch) : week.jakeLunch;
    const jakePlannedExtras = (week.jakePlannedExtras || []).map(r => serve(r, r.days.length));
    const extras = (week.extras || []).map(r => byId.get(r.id) || r);
    const prepPlan = (week.prepPlan || []).map((line, i) => {
        const format = week.prepRecipes?.[i];
        if (!format)
            return line;
        const meal = byId.get(format.recipe);
        if (!meal)
            return '';
        const values = Object.fromEntries(meal.ingredients.map(a => [a.foodKey, servingNumber(a.displayQuantity)]));
        values.count = meal.yieldCount;
        return format.text.replace(/\{(\w+)\}/g, (_, k) => values[k]).replace('1 containers promptly', '1 container promptly');
    });
    if (week.id === '2026-W53')
        for (let i = 0; i < prepPlan.length; i++)
            prepPlan[i] = prepPlan[i].replace('Weigh each empty soup pot before filling it. Subtract the pot weight from the full weight before splitting the finished soup. ', '');
    const shopping = Object.fromEntries(Object.entries(week.shopping).map(([group, items]) => [
        group, items.map(i => servingCartItem(withCarryover(i, week.id, inventory), Number((totals.get(i.id) || 0).toFixed(8))))
    ]));
    const shoppingItems = Object.values(shopping).flat();
    const packageCart = shoppingItems.reduce((sum, i) => sum + Math.round(i.allowance * 100), 0) / 100;
    const baseForTwo = shoppingItems.reduce((sum, i) => sum + Math.round(servingCartItem(i, baseTotals.get(i.id)).allowance * 100), 0) / 100;
    const guestCost = Math.round((packageCart - baseForTwo) * 100) / 100;
    const subtitle = visit?.changed ? '' : week.subtitle;
    return { ...week, visit, subtitle, dinners, weekendMeals, laineChoices, jakeLunch, jakePlannedExtras, extras, prepPlan,
        shopping, shoppingItems, budget: { ...week.budget, baseForTwo, guestCost, packageCart, workingEstimate: packageCart + week.budget.buffer } };
}
;
const ServingContext = React.createContext(null);
const PORTIONS_KEY = 'jl_shared_servings_v1';
function validPortion(row) {
    return row && typeof row.id === 'string' && /^\d{4}-W\d{2}\/[\w-]{1,100}$/.test(row.id)
        && Number.isInteger(row.count) && row.count >= 0 && row.count <= 12 && fbTime(row) > 0
        && (row.id.endsWith('/__visit') ? validVisitRange(row) && Number.isSafeInteger(row.cutoff) &&
            row.cutoff >= 0 && row.cutoff <= fbTime(row) && typeof row.restore === 'boolean' :
            row.follow === undefined || typeof row.follow === 'boolean');
}
function useSharedServings(config) {
    const [rows, setRows] = useState(() => fbRead(PORTIONS_KEY));
    const [status, setStatus] = useState('');
    const store = useRef(rows), inFlight = useRef(false), rerun = useRef(false);
    const active = useRef(config);
    active.current = config;
    const connected = config.url && config.code && ['Jake', 'Laine'].includes(config.person);
    function update(row) {
        const next = { ...store.current, [row.id]: row };
        store.current = next;
        setRows(next);
        try {
            fbWrite(PORTIONS_KEY, next);
        }
        catch {
            setStatus('Browser storage unavailable. Keep this page open until synced.');
        }
    }
    function accept(remote) {
        if (!validPortion(remote))
            throw Error('Invalid guest data');
        const local = store.current[remote.id];
        if (!local || fbTime(remote) > fbTime(local) ||
            (fbTime(remote) === fbTime(local) && (local.pending || local.count !== remote.count ||
                local.start !== remote.start || local.end !== remote.end || local.cutoff !== remote.cutoff ||
                local.restore !== remote.restore || local.follow !== remote.follow))) {
            update({ ...remote, pending: false });
        }
    }
    const sync = useCallback(async () => {
        if (!connected)
            return;
        if (inFlight.current) {
            rerun.current = true;
            return;
        }
        inFlight.current = true;
        setStatus('Syncing guest counts…');
        const request = async (row) => {
            const res = await fetch(config.url.replace(/\/+$/, '') + '/servings', {
                method: row ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(12000),
                headers: { Authorization: 'Bearer ' + config.code, 'Content-Type': 'application/json' },
                body: row ? JSON.stringify({ id: row.id, count: row.count, updated_at: row.updated_at, editor: config.person,
                    start: row.start, end: row.end, restore: row.restore, cutoff: row.cutoff, follow: row.follow }) : undefined
            });
            if (!res.ok)
                throw Error('HTTP ' + res.status);
            const data = await res.json();
            if (active.current !== config || data.person !== config.person)
                throw Error('Check sync settings');
            return data;
        };
        try {
            // Verify the active identity before submitting pending offline changes.
            const data = await request();
            if (!Array.isArray(data.servings))
                throw Error('Invalid guest data');
            data.servings.forEach(accept);
            for (const row of Object.values(store.current).filter(r => r.pending)) {
                if (active.current !== config)
                    break;
                const { record } = await request(row);
                if (record?.id !== row.id || !validPortion(record) ||
                    (row.follow !== undefined && record.follow === undefined))
                    throw Error('Missing acknowledgement');
                accept(record);
            }
            if (active.current === config)
                setStatus('Guest counts synced · ' + new Date().toLocaleTimeString());
        }
        catch (e) {
            if (active.current === config)
                setStatus('Guest sync unavailable. Changes pending on this device. ' + e.message);
        }
        finally {
            inFlight.current = false;
            if (rerun.current) {
                rerun.current = false;
                window.dispatchEvent(new Event('jl-guest-retry'));
            }
        }
    }, [config, connected]);
    useEffect(() => {
        function refresh(event) {
            if (event.key !== PORTIONS_KEY)
                return;
            const changes = fbRead(PORTIONS_KEY);
            const next = { ...store.current };
            for (const r of Object.values(changes)) {
                if (validPortion(r) && fbTime(r) >= fbTime(next[r.id]))
                    next[r.id] = r;
            }
            store.current = next;
            setRows(next);
        }
        function visible() { if (!document.hidden)
            sync(); }
        window.addEventListener('storage', refresh);
        window.addEventListener('online', sync);
        window.addEventListener('focus', visible);
        window.addEventListener('jl-guest-retry', sync);
        document.addEventListener('visibilitychange', visible);
        sync();
        const timer = setInterval(visible, 30000);
        return () => {
            clearInterval(timer);
            window.removeEventListener('storage', refresh);
            window.removeEventListener('online', sync);
            window.removeEventListener('focus', visible);
            window.removeEventListener('jl-guest-retry', sync);
            document.removeEventListener('visibilitychange', visible);
        };
    }, [sync]);
    function write(record) {
        if (!validPortion(record))
            return;
        update(record);
        sync();
    }
    function change(id, count, follow = false) {
        const visit = store.current[id.split('/')[0] + '/__visit'];
        const updated_at = new Date(Math.max(Date.now(), fbTime(store.current[id]) + 1, fbTime(visit) + 1)).toISOString();
        write({ id, count, updated_at, pending: true, ...(follow ? { follow: true } : {}) });
    }
    function schedule(visit, range, keep = true, restore = false) {
        if (!validVisitRange(range))
            return;
        const latest = Math.max(fbTime(store.current[visit.id]), ...Object.keys(visit.perMeal).map(k => fbTime(store.current[k])));
        const stamp = Math.max(Date.now(), latest + 1);
        write({ id: visit.id, start: range.start, end: range.end, count: range.count, restore,
            cutoff: keep && !restore && range.count > 0 ? visit.cutoff : stamp, updated_at: new Date(stamp).toISOString(), pending: true });
    }
    return { rows, change, schedule, sync, status: connected ? status : 'Guest counts are local. Connect both devices in Settings → Meal feedback to share them.' };
}
function ServingControl({ meal }) {
    const svc = useContext(ServingContext);
    const T = getT(useDark());
    const [open, setOpen] = useState(false);
    const p = meal.guestPlan;
    if (!svc || !p || meal.guests == null)
        return null;
    const goal = meal.scheduledGuests ?? p.defaultCount;
    const individual = meal.scheduledGuests == null;
    const setCount = n => { setOpen(false); svc.change(p.key, n, !individual && n === goal); };
    const reset = (meal.customGuests || meal.guests !== goal) &&
        React.createElement("button", { type: "button", className: "quiet-button", onClick: () => setCount(goal) }, individual ? 'Reset to ' + goal : 'Use schedule (' + (goal ? '+' + goal : 'none') + ')');
    const invite = !meal.guests && React.createElement("label", { className: "hobbit-invite" },
        React.createElement("input", { type: "checkbox", checked: open, "aria-label": 'Invite a hobbit for ' + meal.name, onChange: e => setOpen(e.target.checked) }),
        "Invite a hobbit");
    if (invite && !open)
        return React.createElement("div", { className: "hobbit-line" },
            invite,
            reset);
    return React.createElement("div", { style: { margin: '12px 0', padding: '10px 12px', background: T.accentSoft, borderRadius: 12, color: T.accent } },
        React.createElement("div", { style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', fontSize: 14 } },
            invite || React.createElement("strong", null, "Extra servings"),
            React.createElement("select", { "aria-label": 'Extra servings for ' + meal.name, value: meal.guests, onChange: e => setCount(Number(e.target.value)), style: { fontSize: 16, padding: '7px 12px', borderRadius: 9, background: T.card, color: T.text, border: '1px solid ' + T.border } }, Array.from({ length: 13 }, (_, i) => React.createElement("option", { key: i, value: i }, i ? '+' + i : 'None'))),
            React.createElement("span", null,
                meal.yieldCount,
                " total"),
            reset),
        React.createElement("div", { style: { fontSize: 12, lineHeight: 1.6, marginTop: 5 } },
            meal.guests > 0 ? React.createElement(React.Fragment, null,
                "Each extra \u00B7 ",
                Math.round(p.macros.cal),
                " kcal \u00B7 ",
                p.macros.totalCarbs.toFixed(1),
                " g total carbs \u00B7 ",
                p.macros.carbs.toFixed(1),
                " g net. ") : null,
            p.parts?.every(part => part === p.parts[0]) ? 'Everyone gets the same serving. ' :
                p.parts && p.parts[0] === p.parts[2] ? 'Each extra serving matches Jake’s portion. ' : 'Each extra is one more portion of this recipe. ',
            "Provisions update automatically. ",
            svc.rows[p.key]?.pending ? 'Pending sync.' : ''));
}
function VisitForm({ visit, svc }) {
    const [draft, setDraft] = useState(() => visitDraft(visit.range));
    const [keep, setKeep] = useState(true);
    const { start, end, count } = draft;
    const range = { start, end, count };
    const edit = (field, value) => setDraft(visitSelection(visit.days, draft, field, value));
    const valid = validVisitRange(range);
    const selected = valid ? visit.slots.filter(s => s.slot >= start && s.slot <= end) : [];
    const planned = selected.filter(s => !visit.paused?.has(s.plans[0].key));
    const desserts = selected.flatMap(s => s.plans.slice(1)).filter(p => !visit.paused?.has(p.key)).length;
    const exceptions = visit.overrides.length;
    const changed = count !== visit.range.count || start !== visit.range.start || end !== visit.range.end;
    const ready = valid && (count ? changed || (!keep && exceptions > 0) : visit.active.length > 0 || changed);
    const endpoint = (edge, title) => {
        const day = draft[edge + 'Day'];
        const { label, meals } = visit.days[day];
        return React.createElement("div", { role: "group", "aria-label": title + ' meal', className: "visit-endpoint" },
            React.createElement("label", null,
                title,
                " meal",
                React.createElement("select", { "aria-label": title + ' day', value: day, onChange: e => edit(edge + 'Day', Number(e.target.value)) }, visit.days.map((d, i) => React.createElement("option", { key: i, value: i }, d.label)))),
            React.createElement("div", { className: "visit-ticks" }, VISIT_MEALS.map((name, kind) => {
                const available = meals.includes(kind);
                return React.createElement("label", { key: name, className: available ? '' : 'unavailable' },
                    React.createElement("input", { type: "checkbox", "aria-label": title + ' meal, ' + label + ' ' + name.toLowerCase(), disabled: !available, checked: available && draft[edge] === day * 3 + kind, onChange: e => edit(edge, e.target.checked ? kind : null) }),
                    name);
            })));
    };
    const noMeals = [draft.startDay, draft.endDay].find(day => !visit.days[day].meals.length);
    return React.createElement("form", { className: "visit-form", onSubmit: e => {
            e.preventDefault();
            if (ready)
                svc.schedule(visit, range, keep);
        } },
        React.createElement("div", { className: "visit-fields" },
            endpoint('start', 'First'),
            endpoint('end', 'Last'),
            React.createElement("label", { className: "visit-count" },
                "Extra guests",
                React.createElement("select", { value: count, onChange: e => edit('count', Number(e.target.value)) }, Array.from({ length: 13 }, (_, n) => React.createElement("option", { key: n, value: n }, n || 'None'))))),
        React.createElement("p", { className: "muted", "aria-live": "polite" }, noMeals !== undefined ?
            'No shared meals on ' + visit.days[noMeals].label + '. Choose another day.' :
            !valid ? 'Select one meal for each day.' : count ?
                React.createElement(React.Fragment, null,
                    planned.length,
                    " shared ",
                    planned.length === 1 ? 'meal' : 'meals',
                    desserts ? ' and ' + desserts + (desserts === 1 ? ' dessert' : ' desserts') : '',
                    ". ",
                    visit.paused?.size ? 'Off-menu meals stay excluded. ' : '',
                    "Adjust any meal on its card.") :
                'Clear this week’s shared guest counts, including individual changes.'),
        exceptions > 0 && range.count > 0 && React.createElement("label", { className: "visit-keep" },
            React.createElement("input", { type: "checkbox", checked: keep, onChange: e => setKeep(e.target.checked) }),
            "Keep ",
            exceptions,
            " individual ",
            exceptions === 1 ? 'change' : 'changes',
            ", even outside the visit"),
        React.createElement("div", { className: "visit-actions" },
            React.createElement("button", { type: "submit", className: "shire-button selected", disabled: !ready }, range.count ? 'Apply schedule' : 'Clear guests'),
            (visit.changed || visit.customRange || exceptions > 0) &&
                React.createElement("button", { type: "button", className: "quiet-button", onClick: () => svc.schedule(visit, visit.defaults, false, true) }, "Restore planned meals")));
}
function VisitingGuests({ week }) {
    const svc = useContext(ServingContext);
    const visit = week.visit;
    if (!svc || !visit)
        return null;
    return React.createElement("details", { className: "choice-card visit-panel", name: "table-option" },
        React.createElement("summary", null,
            "Visiting guests ",
            React.createElement("span", null, visitSummary(visit))),
        React.createElement(VisitForm, { key: visit.id + visit.version, visit: visit, svc: svc }),
        React.createElement(ServingStatus, { week: week }));
}
function ServingStatus() {
    const svc = useContext(ServingContext);
    return React.createElement("div", { className: "visit-status" },
        React.createElement("span", { role: "status", className: "muted" }, svc.status),
        React.createElement("button", { className: "quiet-button", onClick: svc.sync }, "Sync servings"));
}
;
// Private cross-device choices are independent of the public feedback export.
const HouseholdContext = createContext({ rows: {}, person: '', status: '' });
const HOME_KEY = 'jl_household_v1';
const favoriteId = (person, name) => 'favorite/' + person + '/' + fbNorm(name);
const isReview = typeof SHIRE_PREVIEW !== 'undefined' && SHIRE_PREVIEW;
function useHousehold(config, shopping = false) {
    const [rows, setRows] = useState(() => fbRead(HOME_KEY));
    const [lastSync, setLastSync] = useState('');
    const [status, setStatus] = useState('');
    const [volatile, setVolatile] = useState(false);
    const store = useRef(rows), busy = useRef(false), again = useRef(false), active = useRef(config);
    active.current = config;
    const { person, url, code } = config;
    const connected = !isReview && url && code && ['Jake', 'Laine'].includes(person);
    function persist(next) {
        store.current = next;
        setRows(next);
        try {
            fbWrite(HOME_KEY, next);
            setVolatile(false);
        }
        catch {
            setVolatile(true);
        }
    }
    function merge(list, remote = true) {
        let next = store.current;
        for (const row of list) {
            if (!row || !/^(favorite|stock|buy|clear|extra|plan|schedule|cooked|swap|protein|price|checkout)\//.test(row.id) || !fbTime(row))
                continue;
            const old = next[row.id];
            if (fbTime(row) > fbTime(old) || (fbTime(row) === fbTime(old) && old.pending && (remote || !row.pending))) {
                if (next === store.current)
                    next = { ...next };
                next[row.id] = { ...row, pending: remote ? false : row.pending };
            }
        }
        if (next !== store.current)
            persist(next);
    }
    const sync = useCallback(async () => {
        if (!connected)
            return;
        if (busy.current) {
            again.current = true;
            return;
        }
        busy.current = true;
        async function request(row) {
            const response = await fetch(url.replace(/\/+$/, '') + '/household', {
                method: row ? 'POST' : 'GET', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000),
                headers: { Authorization: 'Bearer ' + code, 'Content-Type': 'application/json' },
                body: row ? JSON.stringify({ ...row, editor: person }) : undefined
            });
            if (!response.ok)
                throw Error();
            const data = await response.json();
            if (active.current !== config || data.person !== person)
                throw Error();
            return data;
        }
        try {
            merge((await request()).rows);
            for (const row of Object.values(store.current)) {
                if (!row.pending || (row.person && row.person !== person))
                    continue;
                if (active.current !== config)
                    break;
                const result = await request(row);
                if (result.record?.id !== row.id || fbTime(result.record) < fbTime(row))
                    throw Error();
                merge([result.record]);
            }
            if (active.current === config) {
                setLastSync(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }));
                setStatus('');
            }
        }
        catch {
            if (active.current === config)
                setStatus('Sharing unavailable. Changes stay here until sync resumes.');
        }
        finally {
            busy.current = false;
            if (again.current) {
                again.current = false;
                window.dispatchEvent(new Event('jl-home-refresh'));
            }
        }
    }, [config, connected]);
    useEffect(() => {
        function storage(e) { if (e.key === HOME_KEY)
            merge(Object.values(fbRead(HOME_KEY)), false); }
        function refresh() { if (!document.hidden)
            sync(); }
        const events = ['focus', 'online', 'jl-home-refresh'];
        events.forEach(e => window.addEventListener(e, refresh));
        window.addEventListener('storage', storage);
        document.addEventListener('visibilitychange', refresh);
        const timer = setInterval(refresh, shopping ? 8000 : 30000);
        sync();
        return () => {
            events.forEach(e => window.removeEventListener(e, refresh));
            window.removeEventListener('storage', storage);
            document.removeEventListener('visibilitychange', refresh);
            clearInterval(timer);
        };
    }, [sync, shopping]);
    function migrate(records) {
        const next = { ...store.current };
        for (const r of records)
            if (!next[r.id])
                next[r.id] = { ...r, updated_at: '2000-01-01T00:00:00.000Z', pending: !isReview };
        persist(next);
        sync();
    }
    function saveMany(changes) {
        const next = { ...store.current };
        for (const row of changes) {
            const stamp = Math.max(Date.now(), fbTime(next[row.id]) + 1);
            next[row.id] = { ...row, updated_at: new Date(stamp).toISOString(), pending: !isReview };
        }
        persist(next);
        sync();
    }
    function save(row) { saveMany([row]); }
    return { rows, save, saveMany, migrate, person, sync, connected, lastSync, status: volatile ? 'Device storage unavailable. Keep this tab open.' : status || (isReview ? '' : !connected ? 'On this device only' : '') };
}
function Favorite({ name }) {
    const home = useContext(HouseholdContext);
    const [hint, show] = useState(false);
    const { person, rows } = home;
    const id = favoriteId(person, name), on = !!rows[id]?.starred;
    const label = person ? (on ? 'Remove from ' : 'Add to ') + person + '’s favorites' : 'Choose your name in Settings → Meal feedback to save favorites';
    return React.createElement(React.Fragment, null,
        React.createElement("button", { className: "favorite-star", type: "button", "aria-label": label + ' · ' + name, title: label, "aria-pressed": on, onClick: () => {
                if (!person) {
                    show(!hint);
                    return;
                }
                home.save({ kind: 'favorite', id, person, name, starred: !on });
            } }, on ? '★' : '☆'),
        hint && !person && React.createElement("small", { className: "favorite-hint", role: "status" },
            label,
            "."));
}
function CarryItem({ item, saved, estimate, target, home }) {
    const [edit, setEdit] = useState(false);
    const [value, setValue] = useState('');
    const id = 'stock/' + target + '/' + item.id;
    const qty = saved?.qty || 0;
    const record = n => { home.save({ kind: 'stock', id, name: item.itemName, qty: n, unit: item.unit, required: item.recipeQuantity }); setEdit(false); };
    return React.createElement("div", { className: "stock-row" },
        React.createElement("div", null,
            React.createElement("strong", null, item.itemName),
            React.createElement("small", null, qty ? 'Saved for next week · ' + amountLabel(qty, item.unit) : 'About ' + amountLabel(estimate, item.unit) + ' left'),
            qty > 0 && saved.required != null && item.recipeQuantity > saved.required + 1e-7 &&
                React.createElement("small", null, "More is planned now. Check what\u2019s left before shopping.")),
        edit ? React.createElement("form", { onSubmit: e => { e.preventDefault(); if (value !== '' && Number(value) >= 0)
                record(Number(value)); } },
            React.createElement("label", null,
                React.createElement("input", { type: "number", step: "any", min: "0", max: "100000", required: true, autoFocus: true, "aria-label": 'Remaining ' + item.itemName + ' in ' + item.unit, value: value, onChange: e => setValue(e.target.value) }),
                " ",
                item.unit),
            React.createElement("button", { type: "submit", className: "shire-button" }, "Save"),
            React.createElement("button", { type: "button", className: "quiet-button", onClick: () => setEdit(false) }, "Cancel")) : React.createElement("div", null,
            React.createElement("button", { className: "shire-button", onClick: () => { setValue(String(qty || estimate)); setEdit(true); } }, qty ? 'Edit' : 'Confirm amount'),
            qty > 0 && React.createElement("button", { className: "quiet-button", onClick: () => record(0) }, "Remove")));
}
function Carryover({ week }) {
    const home = useContext(HouseholdContext);
    if (!week?.guestServingVersion)
        return null;
    const items = [...week.shoppingItems, ...releasedPurchases(home.raw || week, week, home.rows)];
    const { checks } = shoppingSnapshot({ ...week, shoppingItems: items }, home.rows);
    const target = nextShoppingWeek(week.dayDates[0]);
    const entries = items.map(item => {
        const state = provisionState(item, checks[item.id]);
        const saved = home.rows['stock/' + target + '/' + item.id];
        const estimate = state.done ? Math.floor((state.covered - item.recipeQuantity + 1e-7) * 100) / 100 : 0;
        return { item, saved, estimate };
    }).filter(r => r.estimate > 0 || r.saved?.qty > 0);
    const confirmed = entries.filter(e => e.saved?.qty > 0).length;
    return React.createElement("details", { className: "choice-card carryover" },
        React.createElement("summary", null,
            "Save for next week",
            confirmed ? ' · ' + confirmed + ' confirmed' : ''),
        React.createElement("p", { className: "muted" }, "Estimates use the packs you checked in Provisions, less this week\u2019s recipes. Confirm what\u2019s actually left when you\u2019re done cooking. Only saved amounts count toward next week."),
        !entries.length && React.createElement("p", { className: "muted" }, "Check off a package with some to spare to see it here."),
        entries.map(r => React.createElement(CarryItem, { key: r.item.id, ...r, target: target, home: home })),
        home.status && React.createElement("small", { role: "status" }, home.status));
}
;
// Every purchase has an independent version. Clear masks just the versions seen
// by the shopper. Undo removes the mask without rewriting newer purchases.
function extraKey(week, text) {
    return 'extra/' + week + '/' + text.trim().toLowerCase().normalize('NFKC').replace(/\s+/g, ' ').replaceAll('/', '∕');
}
function purchase(week, item, mark) {
    return { kind: 'buy', id: 'buy/' + week + '/' + item.id, name: item.itemName || item.id, mark: mark || false };
}
function shoppingSnapshot(week, rows) {
    const id = 'clear/' + week.id;
    const last = rows[id];
    const mask = last?.mask || {};
    const targets = {}, checks = {}, added = [], legacy = [];
    const version = r => String(fbTime(r));
    const old = fbRead('jl_shop_' + week.id);
    for (const item of week.shoppingItems) {
        let r = rows['buy/' + week.id + '/' + item.id];
        if (!r && old[item.id]) {
            r = purchase(week.id, item, old[item.id]);
            legacy.push(r);
        }
        if (r && r.mark && mask[r.id] !== version(r)) {
            checks[item.id] = r.mark;
            targets[r.id] = version(r);
        }
    }
    const extras = Object.values(rows).filter(r => r.kind === 'extra' && r.id.startsWith('extra/' + week.id + '/'));
    const oldExtras = fbRead('jl_added_' + week.id, []);
    if (Array.isArray(oldExtras))
        for (const item of oldExtras) {
            if (!item?.text?.trim())
                continue;
            const name = item.text.trim().slice(0, 100), key = extraKey(week.id, name);
            if (!rows[key] && !extras.some(r => r.id === key)) {
                const r = { id: key, kind: 'extra', name, qty: String(item.qty || '').slice(0, 80), done: !!item.count, removed: false };
                extras.push(r);
                legacy.push(r);
            }
        }
    for (const r of extras)
        if (!r.removed) {
            const done = r.done && mask[r.id] !== version(r);
            added.push({ ...r, done });
            if (done)
                targets[r.id] = version(r);
        }
    added.sort((a, b) => a.name.localeCompare(b.name));
    const clear = { id, name: 'Clear checks', kind: 'clear', mask: { ...mask, ...targets }, previous: mask };
    const undo = last?.previous ? { id, name: 'Restore checks', kind: 'clear', mask: last.previous, previous: null } : null;
    return { checks, added, clear, undo, legacy, canClear: Object.keys(targets).length > 0 };
}
function SharedListStatus({ home }) {
    const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
    useEffect(() => {
        const update = () => setOnline(navigator.onLine !== false);
        window.addEventListener('online', update);
        window.addEventListener('offline', update);
        return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
    }, []);
    const waiting = Object.values(home.rows).filter(r => r.pending && (!r.person || r.person === home.person)).length;
    const text = isReview ? 'Preview · this tab only' : !online ? 'Offline · will retry when connected' :
        home.status || (waiting ? 'Saving changes…' : home.lastSync ? 'Shared · ' + home.lastSync : 'Connecting…');
    return React.createElement("small", { className: "shared-state", role: "status" },
        text,
        waiting > 0 && !isReview ? ' · ' + waiting + ' pending' : '',
        home.connected && React.createElement("button", { type: "button", className: "quiet-button", onClick: home.sync }, "Sync now"));
}
;
// Use the calendar date (not the phone's UTC offset) to select an ISO week.
function shiftDay(day, by) {
    const date = new Date(day + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + by);
    return date.toISOString().slice(0, 10);
}
function journeyWeek(date) {
    const first = shiftDay(date, -((new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7));
    return { first, last: shiftDay(first, 6), id: nextShoppingWeek(shiftDay(first, -7)) };
}
const journeyNotes = { use: 'Ingredients to use', avoid: 'Ingredients to avoid', request: 'Requested meals',
    occasion: 'Special occasions', budget: 'Budget adjustments', other: 'Additional notes' };
const journeyDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const journeyMeals = ['Breakfast', 'Lunch', 'Dinner'];
const slotLabel = i => journeyDays[Math.floor(i / 3)] + ' · ' + journeyMeals[i % 3];
const planKey = (week, person) => 'plan/' + week + '/' + person;
function planningLines(form) {
    const lines = [];
    if (form.friday)
        lines.push('Working Friday · ' + form.friday);
    if (form.off.length)
        lines.push('Other days off · ' + form.off.map(n => journeyDays[n]).join(', '));
    if (form.team)
        lines.push('Thursday team lunch · ' + form.team);
    if (form.guests !== null)
        lines.push(form.guests ? form.guests + ' guests · ' + slotLabel(form.start) + ' to ' + slotLabel(form.end) : 'No visitors');
    for (const [k, label] of Object.entries(journeyNotes))
        if (form[k]?.trim())
            lines.push(label + ' · ' + form[k].trim());
    return lines;
}
function JourneyForm({ target, home }) {
    const { person, rows } = home;
    const id = planKey(target.id, person);
    const base = rows[id];
    const [draft, edit] = useState(null);
    const local = 'jl_journey_' + id;
    const [saved, tell] = useState('');
    const blank = { friday: '', team: '', off: [], guests: null, start: 0, end: 20, use: '', avoid: '', request: '', occasion: '', budget: '', other: '' };
    const pending = draft || fbRead(local, null);
    const f = pending?.form || base?.form || blank;
    const conflict = pending && pending.stamp !== fbTime(base);
    function change(fields) {
        const next = { form: { ...f, ...fields }, stamp: pending?.stamp ?? fbTime(base) };
        tell('');
        edit(next);
        try {
            fbWrite(local, next);
        }
        catch {
            tell('Storage unavailable. Save before leaving.');
        }
    }
    function discard() { try {
        fbWrite(local, null);
    }
    catch { } edit(null); tell(''); }
    function submit(e) {
        e.preventDefault();
        if (!pending || conflict)
            return;
        home.save({ kind: 'plan', name: 'The Next Journey', id, person, form: f });
        discard();
        tell(isReview ? 'Saved for this preview.' : 'Saved on this device.');
    }
    return React.createElement("form", { className: "journey-form", onSubmit: submit },
        React.createElement("strong", null,
            person,
            "\u2019s plans"),
        React.createElement("div", { className: "field-grid" }, Object.entries({ friday: 'Working Friday?', team: 'Thursday team lunch?' }).map(([key, title]) => React.createElement("label", { key: key },
            title,
            React.createElement("select", { value: f[key], onChange: e => change({ [key]: e.target.value }) },
                React.createElement("option", { value: "" }, "Undecided"),
                React.createElement("option", null, "Yes"),
                React.createElement("option", null, "No"))))),
        React.createElement("fieldset", null,
            React.createElement("legend", null, "Other days off"),
            React.createElement("div", { className: "off-days" }, journeyDays.slice(0, 4).map((day, n) => React.createElement("label", { key: day },
                React.createElement("input", { type: "checkbox", checked: f.off.includes(n), onChange: e => change({ off: e.target.checked ? [...f.off, n].sort() : f.off.filter(j => j !== n) }) }),
                day.slice(0, 3))))),
        React.createElement("label", null,
            "Visitors",
            React.createElement("select", { value: f.guests ?? '', onChange: e => change({ guests: e.target.value === '' ? null : +e.target.value }) },
                React.createElement("option", { value: "" }, "Undecided"),
                Array.from({ length: 13 }, (_, i) => React.createElement("option", { key: i, value: i }, i || 'None')))),
        f.guests > 0 && React.createElement("div", { className: "field-grid" }, ['start', 'end'].map(edge => React.createElement("fieldset", { className: "journey-visit", key: edge },
            React.createElement("legend", null, edge === 'start' ? 'First meal' : 'Last meal'),
            React.createElement("select", { value: Math.floor(f[edge] / 3), "aria-label": edge === 'start' ? 'First visitor day' : 'Last visitor day', onChange: e => change(journeyEdge(f, edge, 3 * Number(e.target.value) + f[edge] % 3)) }, journeyDays.map((d, i) => React.createElement("option", { key: d, value: i }, d))),
            React.createElement("div", { className: "visit-ticks" }, journeyMeals.map((d, i) => React.createElement("label", { key: d },
                React.createElement("input", { type: "checkbox", checked: f[edge] % 3 === i, "aria-label": edge + ' ' + d, onChange: () => change(journeyEdge(f, edge, Math.floor(f[edge] / 3) * 3 + i)) }),
                d)))))),
        React.createElement("div", { className: "field-grid" }, Object.entries(journeyNotes).map(([k, title]) => React.createElement("label", { key: k },
            title,
            React.createElement("textarea", { rows: 2, maxLength: 600, value: f[k], onChange: e => change({ [k]: e.target.value }) })))),
        conflict && React.createElement("p", { role: "alert" },
            "This week changed on another device. Your draft is still here.",
            React.createElement("button", { type: "button", className: "quiet-button", onClick: () => edit({ ...pending, stamp: fbTime(base) }) }, "Keep my draft"),
            React.createElement("button", { type: "button", className: "quiet-button", onClick: discard }, "Use saved version")),
        React.createElement("div", { className: "field-row" },
            React.createElement("button", { className: "shire-button selected", disabled: !pending || !!conflict }, "Save week"),
            pending && !conflict && React.createElement("button", { type: "button", className: "quiet-button", onClick: discard }, "Discard draft"),
            React.createElement("small", { role: "status" }, saved || (pending ? 'Draft on this device' : base ? 'Saved' : ''))));
}
function journeyEdge(form, edge, n) {
    const next = { [edge]: n };
    if (edge === 'start' && n > form.end)
        next.end = n;
    if (edge === 'end' && n < form.start)
        next.start = n;
    return next;
}
function NextJourney({ week }) {
    const home = useContext(HouseholdContext);
    const first = shiftDay(week.dayDates[0], 7);
    const [date, choose] = useState(first);
    const target = journeyWeek(date);
    const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
    const note = typeof TABLE_GUIDE === 'undefined' ? null : TABLE_GUIDE.exceptions[target.id]?.notes;
    return React.createElement("details", { className: "choice-card next-journey" },
        React.createElement("summary", null,
            "The Next Journey ",
            React.createElement("span", { className: "muted" }, "\u00B7 Plan a future week")),
        React.createElement("div", { className: "journey-body" },
            React.createElement("div", { className: "field-row" },
                React.createElement("button", { className: "shire-button", disabled: target.first <= first, "aria-label": "Previous week", onClick: () => choose(shiftDay(target.first, -7)) }, "\u2039"),
                React.createElement("strong", null,
                    long(target.first),
                    " \u2013 ",
                    long(target.last)),
                React.createElement("button", { className: "shire-button", "aria-label": "Later week", onClick: () => choose(shiftDay(target.first, 7)) }, "\u203A")),
            React.createElement("label", { className: "date-field" },
                "Jump to any future date ",
                React.createElement("input", { type: "date", min: first, value: date, onChange: e => { if (e.target.value >= first && e.target.validity.valid)
                        choose(e.target.value); } })),
            note && React.createElement("div", { className: "journey-note" },
                React.createElement("strong", null, "Already planned"),
                React.createElement("p", null, note)),
            ['Jake', 'Laine'].map(person => {
                const entry = home.rows[planKey(target.id, person)];
                const lines = entry ? planningLines(entry.form) : [];
                return lines.length ? React.createElement("div", { key: person, className: "journey-note" },
                    React.createElement("strong", null,
                        person,
                        "\u2019s saved requests"),
                    lines.map(line => React.createElement("p", { key: line }, line))) : null;
            }),
            home.person ? React.createElement(JourneyForm, { key: planKey(target.id, home.person), target: target, home: home }) :
                React.createElement("p", { className: "muted" }, "Choose your name in Settings \u2192 Meal feedback to add requests. Each cook has a separate form."),
            React.createElement("p", { className: "muted" }, "Save requests for the selected Monday\u2013Sunday menu. Split visits that cross Sunday between the two weeks. This week\u2019s meals stay as they are."),
            React.createElement(SharedListStatus, { home: home })));
}
;
const cash = n => Number.isFinite(n) ? '$' + n.toFixed(2) : '—';
const roundMoney = n => Math.round(n * 100) / 100;
const marketGuide = () => typeof TABLE_GUIDE === 'undefined' ? { trips: [], prices: [] } : TABLE_GUIDE;
function medianPrice(prices) {
    const sorted = [...prices].sort((a, b) => a - b), n = sorted.length;
    return n ? (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2 : null;
}
function observations(item, week, rows) {
    const series = new Map();
    const add = r => {
        if (r.week > week || r.unit !== item.unit || !(r.size > 0) || r.paid == null)
            return;
        const factor = item.packSpec.packQty / r.size;
        series.set(r.week, { week: r.week, paid: r.paid * factor,
            ordinary: (r.paid + r.reward) * factor, regular: r.regular == null ? null : r.regular * factor });
    };
    for (const r of marketGuide().prices)
        if (r.food === item.id)
            add(r);
    for (const r of Object.values(rows)) {
        if (r.kind !== 'price' || r.name !== item.itemName || r.id.split('/')[2] !== item.id)
            continue;
        add({ ...r, week: r.id.split('/')[1] });
    }
    return [...series.values()].sort((a, b) => a.week.localeCompare(b.week));
}
function priceForPlan(item, week, rows) {
    const history = observations(item, week, rows);
    const last = history.at(-1);
    const current = last?.week === week ? last : null;
    const earlier = history.filter(r => r.week < week).slice(-6);
    const typical = earlier.length >= 2 ? medianPrice(earlier.map(r => r.ordinary)) : null;
    // One-time rewards lower the receipt, not the cost of the next package.
    const estimate = current?.ordinary ?? typical ?? item.packSpec.price;
    return { ...item, packSpec: { ...item.packSpec, price: roundMoney(estimate) },
        priceInfo: { last, typical, estimate, high: typical > 0 && estimate > 1.2 * typical,
            basis: current ? 'entered price' : typical != null ? 'recent median' : 'menu estimate' } };
}
function checkoutHistory(rows) {
    const trips = new Map(marketGuide().trips.map(t => [t.week, t]));
    for (const r of Object.values(rows)) {
        if (r.kind !== 'checkout' || r.paid == null)
            continue;
        const week = r.id.split('/')[1];
        trips.set(week, { ...r, week });
    }
    return [...trips.values()].sort((a, b) => b.week.localeCompare(a.week));
}
function PriceForm({ week, item, home }) {
    const id = 'price/' + week.id + '/' + item.id;
    const saved = home.rows[id];
    const [input, edit] = useState({});
    const val = key => input[key] ?? saved?.[key] ?? '';
    const paid = +val('paid'), bonus = +val('reward'), regular = val('regular') === '' ? null : +val('regular');
    const invalid = regular != null && paid + bonus > regular + .001;
    const amount = +val('size') || item.packSpec.packQty;
    function record(remove) {
        home.save({ id, name: item.itemName, kind: 'price', unit: item.unit, size: amount,
            regular: remove ? null : regular, reward: remove ? 0 : bonus, paid: remove ? null : paid });
        edit({});
    }
    return React.createElement("form", { className: "price-form", onSubmit: e => { e.preventDefault(); if (!invalid)
            record(false); } },
        React.createElement("p", null, "Record one week\u2019s combined totals for this item. Include only rewards applied to this item. The estimate uses the price before personal rewards."),
        React.createElement("div", { className: "field-grid" },
            React.createElement("label", null,
                "Amount bought (",
                item.unit,
                ")",
                React.createElement("input", { type: "number", step: "any", min: "0.001", max: "100000", required: true, value: val('size') === '' && input.size === undefined ? item.packSpec.packQty : val('size'), onChange: e => edit({ ...input, size: e.target.value }) })),
            Object.entries({ paid: 'Paid ($)', regular: 'Regular price ($)', reward: 'Rewards used ($)' }).map(([key, label]) => React.createElement("label", { key: key },
                label,
                React.createElement("input", { type: "number", inputMode: "decimal", min: "0", max: "100000", step: ".01", required: key === 'paid', placeholder: key === 'reward' ? '0.00' : key === 'regular' ? 'Optional' : '0.00', value: val(key), onChange: e => edit({ ...input, [key]: e.target.value }) })))),
        invalid ? React.createElement("p", { role: "alert" }, "Paid plus rewards exceeds the regular price.") : val('paid') !== '' && React.createElement("p", null,
            "Store savings \u00B7 ",
            cash(regular === null ? null : regular - paid - bonus),
            " \u00B7 Rewards \u00B7 ",
            cash(bonus),
            " \u00B7 Paid per ",
            item.packSpec.packName,
            " \u00B7 ",
            cash(paid * item.packSpec.packQty / amount)),
        React.createElement("div", { className: "field-row" },
            React.createElement("button", { className: "shire-button", disabled: invalid || !Object.keys(input).length }, "Save price"),
            saved?.paid != null && React.createElement(React.Fragment, null,
                React.createElement("small", null, "Saved for this week"),
                React.createElement("button", { className: "quiet-button", type: "button", onClick: () => record(true) }, "Remove price"))));
}
function CheckoutForm({ home, week }) {
    const id = 'checkout/' + week.id;
    const saved = home.rows[id];
    const [input, edit] = useState({});
    const val = key => input[key] ?? saved?.[key] ?? '';
    const amount = key => val(key) === '' ? null : +val(key);
    function record(remove) {
        const keep = saved?.paid != null;
        home.save({ id, kind: 'checkout', name: 'Grocery checkout', cart: keep ? saved.cart : week.budget.packageCart,
            guestCost: keep ? saved.guestCost : week.budget.guestCost || 0, paid: remove ? null : amount('paid'),
            rewards: remove ? null : amount('rewards'), storeSavings: remove ? null : amount('storeSavings') });
        edit({});
    }
    return React.createElement("form", { className: "price-form", onSubmit: e => { e.preventDefault(); record(false); } },
        React.createElement("p", null, "Enter the combined total of this week\u2019s receipts. The first save keeps today\u2019s estimate for comparison. Blank savings stay unknown."),
        React.createElement("div", { className: "field-grid" }, Object.entries({ paid: 'Total paid ($)', storeSavings: 'Store savings ($)', rewards: 'Rewards redeemed ($)' }).map(([k, label]) => React.createElement("label", { key: k },
            label,
            React.createElement("input", { type: "number", inputMode: "decimal", min: "0", max: "100000", step: ".01", required: k === 'paid', value: val(k), placeholder: k === 'paid' ? '0.00' : 'Optional', onChange: e => edit({ ...input, [k]: e.target.value }) })))),
        React.createElement("div", { className: "field-row" },
            React.createElement("button", { className: "shire-button", disabled: !Object.keys(input).length }, "Save checkout"),
            saved?.paid != null && React.createElement("button", { type: "button", className: "quiet-button", onClick: () => record(true) }, "Remove checkout")));
}
function cheaperSwaps(home) {
    if (!home.raw || !home.current?.guestServingVersion)
        return [];
    const now = home.current;
    const choices = [];
    for (const meal of [...now.dinners, ...now.weekendMeals]) {
        if (!meal.swap)
            continue;
        let best = null;
        const options = meal.swap.selected ? [{ id: '' }, ...meal.swap.options] : meal.swap.options;
        for (const opt of options) {
            if (opt.id === meal.swap.selected)
                continue;
            const change = cardChoice(meal, opt.id);
            const trial = projectMenu(home.raw, home.portions, { ...home.rows, [change.id]: change }, home.db);
            const saving = roundMoney(now.budget.packageCart - trial.budget.packageCart);
            if (saving <= 0 || saving <= (best?.saving || 0))
                continue;
            const other = findPlate(trial, meal.id);
            best = { meal, other, saving, option: opt.id, change: other.jake.protein - meal.jake.protein };
        }
        if (best)
            choices.push(best);
    }
    return choices.sort((a, b) => b.saving - a.saving);
}
function SavingsOptions({ home }) {
    const suggestions = useMemo(() => cheaperSwaps(home), [home.current, home.rows, home.raw, home.portions, home.db]);
    if (!suggestions.length)
        return React.createElement("p", null, "No supported swap reduces the current package estimate.");
    return React.createElement(React.Fragment, null,
        React.createElement("p", null, "Each saving assumes one change before shopping. Previously bought packs may reduce the savings."),
        suggestions.map(({ meal, other, saving, option, change }) => React.createElement("details", { className: "savings-choice", key: meal.id + option },
            React.createElement("summary", null,
                meal.day,
                " \u00B7 save ",
                cash(saving)),
            React.createElement("p", null,
                other.name,
                " \u00B7 ",
                signedQty(change, 'g protein'),
                " for Jake vs. current"),
            React.createElement(SwapPanel, { key: meal.swap.selected, meal: meal, suggestion: option }))));
}
function MarketLedger({ week }) {
    const home = useContext(HouseholdContext);
    const [food, choose] = useState('');
    const [ideas, show] = useState(false);
    if (!week.guestServingVersion)
        return null;
    const items = [...week.shoppingItems].sort((a, b) => Number(!!b.priceInfo?.high) - Number(!!a.priceInfo?.high) || a.itemName.localeCompare(b.itemName));
    const item = items.find(i => i.id === food) || items[0];
    const trips = checkoutHistory(home.rows);
    const high = items.filter(i => i.priceInfo?.high);
    const history = marketGuide().prices;
    return React.createElement("details", { className: "choice-card market-ledger" },
        React.createElement("summary", null,
            "Grocery prices & spending",
            high.length ? ' · ' + high.length + ' above usual' : ''),
        React.createElement("div", { className: "price-body" },
            React.createElement("div", { className: "price-totals" }, [['Household', week.budget.baseForTwo], ['Extra servings', week.budget.guestCost], ['Package estimate', week.budget.packageCart]].map(([k, v]) => React.createElement("div", { key: k },
                React.createElement("small", null, k),
                React.createElement("strong", null, cash(v))))),
            React.createElement("p", null, "Extra servings count only the additional packages needed, including one-off guests. Pantry restock, unpriced extras and the buffer are separate."),
            React.createElement("details", null,
                React.createElement("summary", null, "Prices by ingredient"),
                React.createElement("p", null, "Typical is the median of up to six earlier weeks with a comparable quantity, before personal rewards. It needs two observations. Last paid includes rewards. A flag means the estimate is over 20% above typical."),
                React.createElement("div", { className: "table-scroll" },
                    React.createElement("table", { className: "shire-table" },
                        React.createElement("thead", null,
                            React.createElement("tr", null,
                                React.createElement("th", null, "Ingredient \u00B7 pack"),
                                React.createElement("th", null, "Typical"),
                                React.createElement("th", null, "Last paid"),
                                React.createElement("th", null, "Estimate"))),
                        React.createElement("tbody", null, items.map(i => React.createElement("tr", { key: i.id },
                            React.createElement("th", null,
                                i.itemName,
                                React.createElement("small", null, i.packSpec.packName)),
                            React.createElement("td", null, cash(i.priceInfo?.typical)),
                            React.createElement("td", null,
                                cash(i.priceInfo?.last?.paid),
                                React.createElement("small", null, i.priceInfo?.last?.week)),
                            React.createElement("td", null,
                                cash(i.packSpec.price),
                                React.createElement("small", null,
                                    i.priceInfo?.high ? 'Above usual · ' : '',
                                    i.priceInfo?.basis))))))),
                React.createElement("p", null, "Only measured weights and identified pack sizes are comparable. A dash means the receipt did not establish a matching price.")),
            React.createElement("details", null,
                React.createElement("summary", null, "Record a receipt price"),
                React.createElement("label", null,
                    "Ingredient",
                    React.createElement("select", { value: item.id, onChange: e => choose(e.target.value) }, items.map(i => React.createElement("option", { key: i.id, value: i.id }, i.itemName)))),
                React.createElement(PriceForm, { key: item.id, item: item, week: week, home: home })),
            React.createElement("details", { onToggle: e => { if (e.target === e.currentTarget)
                    show(e.currentTarget.open); } },
                React.createElement("summary", null, "Lower-cost swaps"),
                ideas && React.createElement(SavingsOptions, { home: home })),
            React.createElement("details", null,
                React.createElement("summary", null, "Weekly checkout history"),
                React.createElement(CheckoutForm, { week: week, home: home }),
                React.createElement("div", { className: "table-scroll" },
                    React.createElement("table", { className: "shire-table" },
                        React.createElement("thead", null,
                            React.createElement("tr", null,
                                React.createElement("th", null, "Week"),
                                React.createElement("th", null, "Estimate"),
                                React.createElement("th", null, "Paid"),
                                React.createElement("th", null, "Difference"),
                                React.createElement("th", null, "Store savings"),
                                React.createElement("th", null, "Rewards"))),
                        React.createElement("tbody", null, trips.map(t => React.createElement("tr", { key: t.week },
                            React.createElement("th", null, t.week),
                            React.createElement("td", null, t.range ? t.range.map(cash).join('–') : cash(t.cart)),
                            React.createElement("td", null, cash(t.paid)),
                            React.createElement("td", null, t.cart == null ? '—' : (t.paid < t.cart ? '−' : t.paid > t.cart ? '+' : '') + cash(Math.abs(t.paid - t.cart))),
                            React.createElement("td", null, cash(t.storeSavings)),
                            React.createElement("td", null, cash(t.rewards))))))),
                React.createElement("p", null, "Whole receipts may include bulk purchases, pantry supplies and extras. Differences do not measure menu accuracy on their own. Each week appears once. A saved checkout replaces that week\u2019s imported total.")),
            !!history.length && React.createElement("details", null,
                React.createElement("summary", null, "Measured receipt prices"),
                React.createElement("div", { className: "table-scroll" },
                    React.createElement("table", { className: "shire-table" },
                        React.createElement("thead", null,
                            React.createElement("tr", null,
                                React.createElement("th", null, "Week"),
                                React.createElement("th", null, "Item"),
                                React.createElement("th", null, "Listed / lb"),
                                React.createElement("th", null, "Paid / lb"))),
                        React.createElement("tbody", null, [...history].reverse().map((r, n) => React.createElement("tr", { key: n },
                            React.createElement("td", null, r.week),
                            React.createElement("th", null, r.name),
                            React.createElement("td", null, cash(r.regular == null ? null : r.regular * 453.59237 / r.size)),
                            React.createElement("td", null, cash(r.paid * 453.59237 / r.size))))))),
                React.createElement("p", null, "Historical prices calculated from reported weights or pack sizes. These are not current store quotes."))));
}
;
// Variations replace a complete cooking method for a known dish. Always start
// from the unscaled household recipe, then add guests once through servedWeek.
const variationStyles = {
    '2026-12-28-dinner': 'pepper', '2026-12-29-dinner': 'lemon',
    '2026-12-30-dinner': 'ginger', '2026-12-31-dinner': 'dijon',
    '2027-01-01-dinner': 'caper', '2027-01-02-lunch': 'poblano',
    '2027-01-03-lunch': 'thyme', '2027-01-03-dinner': 'grits'
};
const alternateFoods = {
    // New packs are planning estimates. Reuse the week's exact pack if present.
    loin: ['Pork loin', 'Pork loin, raw', 453.59, '1 lb', 4.50],
    salmon: ['Atlantic salmon (raw)', 'Atlantic salmon, raw', 453.59, '1 lb fillet', 12],
    ribeye: ['Ribeye steak (raw, lean and fat)', 'Boneless ribeye, raw', 453.59, '1 lb steak', 17],
    // Week 46 pack estimate. Nutrition already allows for the bone in the raw weight.
    lamb: ['Lamb shoulder chops (raw, bone-in)', 'Bone-in lamb shoulder chops', 680.39, '1.5 lb pack', 14],
    chicken: ['Chicken thighs (boneless, skinless)', 'Boneless skinless thighs', 453.59, '1 lb', 4.75],
    groundchicken: ['Plain ground chicken (raw)', 'Plain ground chicken', 453.59, '1 lb tray', 7],
    turkey: ['Ground turkey 93/7', 'Ground turkey, 93% lean', 453.59, '1 lb tray', 8],
    broccoli: ['Broccoli florets', 'Broccoli florets', 340, '12 oz bag', 3.5],
    beans: ['Green beans', 'Green beans', 340, '12 oz bag', 3.5]
};
const swapId = meal => 'swap/' + (meal.swapKey || meal.guestPlan.key);
const proteinTarget = rows => rows['protein/Jake']?.grams || 203;
const findPlate = (week, id) => [...week.dinners, ...week.weekendMeals].find(m => m.id === id);
const signedQty = (number, unit) => ((Math.abs(number) < .05) ? '0' : (number > 0 ? '+' : '−') + Number(Math.abs(number).toFixed(1))) + ' ' + unit;
function swapChoices(meal) {
    if (!meal?.guestPlan?.parts || meal.unplanned)
        return [];
    const type = meal.swapStyle || variationStyles[meal.id];
    const has = key => meal.ingredients.some(i => i.foodKey === key && i.displayUnit === 'g');
    const options = [];
    function add(changes, label, title, steps, divide, example, work, total, advancePrep, prep) {
        if (!changes.length || !changes.every(([a, b]) => has(a) && !has(b) && alternateFoods[b]))
            return;
        options.push({ id: changes.map(([, b]) => b).join('-'), changes, label, title, steps, divide, example,
            timing: { workingMinutes: work, totalMinutes: total, ...(advancePrep ? { advancePrep } : {}) }, prep });
    }
    const [a, b] = meal.guestPlan.parts;
    const split = (food, rest) => 'For every ' + a + ' equal pieces of ' + food + ' on Jake’s plate, give Laine ' + b + '. Divide ' + rest + ' the same way.';
    const pork = [['chicken', 'loin']];
    const porkStep = 'Cut {loin} g trimmed raw pork loin into even medallions. Season with pepper. Sear in the remaining oil in a wide skillet, turning until the centers reach 145°F. Rest at least 3 minutes before slicing.';
    if (type === 'pepper' || type === 'caper') {
        const pepper = type === 'pepper', sides = pepper ? 'the kale and pepper sauce' : 'the zucchini and lemon-caper sauce';
        add(pork, 'Pork loin', pepper ? 'Pork medallions with roasted peppers & Parmesan cream' : 'Lemon-caper pork with crisp Parmesan zucchini', [meal.guestPlan.method[0], porkStep, pepper ?
                'Soften the garlic in the pan for 30 seconds. Add cream and roasted peppers. Simmer until thick, then stir in Parmesan off the heat. Slice the rested pork.' :
                'Stir capers and cream into the hot skillet and scrape the pan. Simmer until thick. Off heat whisk in cold butter and lemon juice. Slice the rested pork.'], 'Divide the sliced pork separately from ' + sides + '.', split('pork', sides), 22, 38, '', type === 'caper' ? ['Lay out the chicken and zucchini', 'Lay out the pork and zucchini'] : null);
    }
    if (type === 'ginger')
        add(pork, 'Pork loin', 'Ginger pork, sesame cabbage & crisp bacon', [
            meal.guestPlan.method[0],
            'Cut {loin} g pork loin into even medallions. Brown in half the olive oil until 145°F at the center. Rest at least 3 minutes, then slice thinly.',
            'Sear shredded cabbage in the remaining oil. Add the ginger mixture and toss until glossy. Fold in the sliced pork and finish with crisp bacon.'
        ], meal.guestPlan.divide, meal.guestPlan.plating.example, 22, 32);
    if (type === 'poblano')
        add(pork, 'Pork loin', 'Roasted poblano & pork chowder', [
            'Broil the poblano until blistered, 6–8 minutes. Cover 5 minutes, then peel, seed and dice.',
            'Cut {loin} g pork into medallions. Sear in butter to 145°F. Rest at least 3 minutes before dicing.',
            'Soften garlic and cumin in the pot. Add {broth} g broth, poblano and cream cheese. Blend smooth. Stir in cream and simmer until thick. Fold in diced pork and warm through.'
        ], meal.guestPlan.divide, meal.guestPlan.plating.example, 23, 40);
    if (type === 'thyme') {
        const from = has('turkey') ? 'turkey' : 'groundchicken', to = from === 'turkey' ? 'groundchicken' : 'turkey';
        const meat = to === 'turkey' ? 'turkey' : 'chicken';
        add([[from, to]], 'Ground ' + meat, 'Thyme ' + meat + ' chowder with celery & bacon', [
            'Crisp the chopped bacon. Drain it and pour off the fat. Brown {' + to + '} g ground ' + meat + ' in small crumbles until 165°F. Remove it. Soften diced celery in butter with pepper and thyme for 4 minutes.',
            'Simmer cauliflower in {broth} g broth until tender, about 12 minutes. Blend smooth. Stir in cream and reduce uncovered until thick.',
            'Return the cooked ' + meat + ' to the soup and heat through. Stir in half the bacon, then top each bowl with the rest.'
        ], meal.guestPlan.divide, meal.guestPlan.plating.example, 20, 38);
    }
    if (type === 'grits')
        add([['shrimp', 'salmon']], 'Salmon', 'Garlic butter salmon over cheddar cauliflower grits', [
            meal.guestPlan.method[0],
            'Dry {salmon} g salmon and season with smoked paprika and pepper. Sear in half the butter over medium heat, turning gently until the thickest part reaches 145°F.',
            'Transfer to a plate. Soften garlic in remaining butter for 30 seconds. Stir in lemon juice off the heat and drizzle over salmon.'
        ], 'Divide salmon, grits and garlic butter separately.', split('salmon', 'the grits and garlic butter'), 22, 35, 'Thaw frozen salmon in the refrigerator as directed on the package.', ['Sunday’s shrimp', 'Sunday’s salmon']);
    if (type === 'lemon' || type === 'dijon') {
        const lemon = type === 'lemon', original = lemon ? (has('salmon') ? 'salmon' : 'cod') : 'steak';
        const origSide = has('broccoli') ? 'broccoli' : 'beans';
        const otherSide = origSide === 'beans' ? 'broccoli' : 'beans';
        for (const meat of (lemon ? [original, ...(original === 'cod' ? ['salmon'] : []), 'ribeye'] : [original, 'ribeye', 'lamb'])) {
            for (const veg of [origSide, otherSide]) {
                const changes = [];
                if (meat !== original)
                    changes.push([original, meat]);
                if (veg !== origSide)
                    changes.push([origSide, veg]);
                const title = { cod: 'Cod', salmon: 'Salmon', steak: 'Sirloin', ribeye: 'Ribeye', lamb: 'Bone-in lamb shoulder chops' }[meat];
                const steak = meat === 'steak' || meat === 'ribeye', side = veg === 'broccoli' ? 'broccoli' : 'green beans';
                const label = [meat !== original ? title : '', veg !== origSide ? side : ''].filter(Boolean).join(' + ');
                const vegetable = 'Heat oven to 425°F. Dry the ' + side + ' and ' + (veg === 'broccoli' ? 'cut into small florets. ' : 'trim the ends. ') +
                    'Toss with oil on {sheets}. Roast ' + (veg === 'broccoli' ? '18–22' : '16–20') + ' minutes, turning halfway.';
                if (meat === 'lamb') {
                    const plating = 'Carve the meat off the bones and slice across the grain. ' + split('lamb', 'the ' + side + ' and Dijon pan jus');
                    add(changes, label, title + ' with Dijon pan jus & roasted ' + side, [
                        vegetable + ' Dissolve {bouillon} cube in {water} ml hot water.',
                        'Pat {lamb} g raw bone-in lamb shoulder chops dry. Pepper both sides and brown in a hot skillet without crowding. Lower the heat and baste with half the butter.',
                        'Cook to 145°F in the thickest part, checking away from the bone. Rest at least 3 minutes.',
                        'Pour off excess fat, keeping the browned bits. Soften the garlic for 30 seconds. Add bouillon, scrape the pan and reduce by half. Stir in Dijon and cream. Simmer until the sauce coats a spoon, then whisk in the remaining butter off heat.'
                    ], plating, plating, 24, 42);
                    continue;
                }
                let steps;
                if (lemon && steak)
                    steps = [vegetable,
                        'Mix almond flour and Parmesan with half the melted butter. Spread thinly on parchment and bake 5–8 minutes until golden. Break into crumbs over the roasted ' + side + '.',
                        'Pat {ribeye} g ribeye dry. Season with pepper and sear in a hot skillet, turning until 145°F in the center. Rest at least 3 minutes before slicing.',
                        'Reduce heat. Soften garlic in the remaining butter for 30 seconds. Stir in lemon juice off heat and spoon over the steak.'];
                else if (lemon)
                    steps = [vegetable,
                        'Pat {' + meat + '} g ' + meat + ' dry. Season with pepper. Melt half the butter and mix it with Parmesan and almond flour. Press over the fish.',
                        'Roast the fish on a separate lined pan until the center reaches 145°F, about ' + (meat === 'salmon' ? '12–16' : '10–14') + ' minutes. Soften the garlic in remaining butter and add lemon juice off the heat. Spoon around the crust.'];
                else
                    steps = [vegetable + ' Dissolve {bouillon} cube in {water} ml hot water.',
                        'Pat {' + meat + '} g ' + title.toLowerCase() + ' dry. Pepper both sides. Sear in a hot skillet. Lower heat and baste with half the butter until 145°F. Rest at least 3 minutes.',
                        'Soften the garlic in the skillet. Add bouillon and reduce by half. Stir in Dijon and cream, simmer until thick, then whisk in the last butter off heat. Slice the steak.'];
                const sauce = lemon ? 'lemon butter' : 'Dijon pan jus';
                add(changes, label, title + ' with ' + sauce + ' & ' + (lemon ? 'Parmesan almond ' : 'roasted ') + side, steps, 'Weigh the ' + title.toLowerCase() + ' and ' + side + ' separately. Split the ' + sauce + ' in the same proportions.', split(title.toLowerCase(), 'the ' + side + ' and ' + sauce), steak ? 24 : 18, steak ? 42 : 36, steak ? '' : 'Thaw frozen fish in the refrigerator according to package instructions.', lemon && meat !== original ? ['Thaw Tuesday’s ' + original + ' as directed on the bag.', steak ? '' : 'Thaw Tuesday’s salmon according to package instructions.'] : null);
            }
        }
    }
    return options;
}
function substituteMeal(original, option, db) {
    const foodQuantities = { jake: { ...original.foodQuantities.jake }, laine: { ...original.foodQuantities.laine } };
    const macros = { jake: { ...original.jake }, laine: { ...original.laine } };
    const ingredients = original.ingredients.map(i => {
        const pair = option.changes.find(([from]) => i.foodKey === from);
        if (!pair)
            return i;
        const to = pair[1], [nutritionKey, itemName] = alternateFoods[to];
        const old = db[i.nutritionKey], next = db[nutritionKey];
        const grams = Math.round(i.quantity / old.serving_qty * old.cal * next.serving_qty / next.cal);
        const personQuantities = {};
        for (const p of ['jake', 'laine']) {
            const before = i.personQuantities[p], share = before / i.quantity;
            const amount = grams * share;
            personQuantities[p] = amount;
            delete foodQuantities[p][i.foodKey];
            foodQuantities[p][to] = amount;
            const delta = k => amount * (next[k] || 0) / next.serving_qty - before * (old[k] || 0) / old.serving_qty;
            for (const k of ['cal', 'protein', 'fat', 'fiber'])
                macros[p][k] += delta(k);
            macros[p].totalCarbs += delta('carbs');
            macros[p].carbs = macros[p].totalCarbs - macros[p].fiber;
        }
        return { foodKey: to, nutritionKey, itemName, displayQuantity: grams, displayUnit: 'g', quantity: grams,
            personQuantities, unit: next.serving_unit, item: itemName + ' — ' + grams + ' g' };
    });
    const gp = original.guestPlan;
    return { ...original, ...macros, ingredients, foodQuantities, photo: null, timing: option.timing,
        note: '', description: '', name: option.title, steps: option.steps, stepSections: null,
        guestPlan: { ...gp, macros: macros.jake, method: option.steps, divide: option.divide, plating: { ...gp.plating, example: option.example } } };
}
function applyVariations(raw, rows, db) {
    const byId = new Map(), moves = [], prepPlan = [...raw.prepPlan];
    function change(m) {
        const options = swapChoices(m).filter(o => o.changes.every(([from, to]) => db[m.ingredients.find(i => i.foodKey === from).nutritionKey]?.cal > 0 && db[alternateFoods[to][0]]?.cal > 0));
        if (!options.length)
            return m;
        const record = rows[swapId(m)];
        const choice = options.find(o => record?.source === m.name && o.id === record.option);
        const result = choice ? substituteMeal(m, choice, db) : { ...m };
        result.swap = { selected: choice?.id || '', original: m.name, options: options.map(({ id, label }) => ({ id, label })) };
        if (choice) {
            byId.set(m.id, result);
            const use = journeyDays[raw.dayDates.indexOf(m.date)].slice(0, 3) + ' ' + m.recipeCategory.toLowerCase();
            for (const [from, to] of choice.changes)
                moves.push({ from, to, use });
            if (choice.prep)
                prepPlan.forEach((text, i) => { prepPlan[i] = text.replace(...choice.prep).replace(/  +/g, ' '); });
        }
        return result;
    }
    const dinners = raw.dinners.map(change), weekendMeals = raw.weekendMeals.map(change);
    const week = { ...raw, dinners, weekendMeals, prepPlan };
    if (!moves.length)
        return week;
    const shopping = Object.fromEntries(Object.entries(raw.shopping).map(([k, v]) => [k, v.map(r => ({ ...r, uses: [...r.uses] }))]));
    const items = new Map(Object.values(shopping).flat().map(i => [i.id, i]));
    for (const { from, to, use } of moves) {
        const src = items.get(from);
        src.uses = src.uses.filter(u => u !== use);
        if (!items.has(to)) {
            const [, itemName, packQty, packName, price] = alternateFoods[to];
            const cat = ['broccoli', 'beans'].includes(to) ? 'Produce' : 'Meat & seafood';
            const next = { id: to, itemName, unit: 'g', uses: [], packSpec: { packQty, packName, price, stock: 0, pantry: false, gramsPerUnit: 1 } };
            items.set(to, next);
            (shopping[cat] ?? (shopping[cat] = [])).push(next);
        }
        const dest = items.get(to);
        if (!dest.uses.includes(use))
            dest.uses.push(use);
    }
    const needed = new Set([...dinners, ...dinners.flatMap(m => m.desserts || []), ...weekendMeals, ...(raw.jakeLunchDays.length ? [raw.jakeLunch] : []),
        ...(raw.jakePlannedExtras || []), ...raw.laineChoices.flatMap(s => s.options)].flatMap(m => (m?.ingredients || []).map(i => i.foodKey)));
    for (const category in shopping) {
        shopping[category] = shopping[category].filter(i => needed.has(i.id)).map(i => ({ ...i, mealUses: i.uses }));
        if (!shopping[category].length)
            delete shopping[category];
    }
    const nutritionDays = {};
    for (const p of ['jake', 'laine'])
        nutritionDays[p] = raw.nutritionDays[p].map(day => {
            const meals = day.meals.map(entry => {
                const r = byId.get(entry.id);
                return r ? { ...entry, name: r.name, macros: r[p] } : entry;
            });
            return { ...day, meals, plannedCalories: sumMealMacros(meals).cal };
        });
    return { ...week, shopping, shoppingItems: Object.values(shopping).flat(), nutritionDays };
}
function projectMenu(raw, portions, rows, db) {
    if (!raw?.guestServingVersion)
        return raw;
    const base = applyVariations(raw, rows, db);
    const alt = rows['schedule/' + raw.id]?.entries?.length ? applyCalendar(base, rows['schedule/' + raw.id], portions) : base;
    const shopping = Object.fromEntries(Object.entries(alt.shopping).map(([cat, items]) => [cat, items.map(i => priceForPlan(i, alt.id, rows))]));
    const result = servedWeek({ ...alt, shopping }, portions, rows);
    // A partial reserve (such as this week's 400 g of pork) can turn into a
    // purchase. Keep it in the shopping aisle when a swap uses the reserve.
    const stock = result.shopping['On hand'] || [];
    const toBuy = stock.filter(i => !i.onHand);
    if (toBuy.length) {
        const groups = { ...result.shopping, 'On hand': stock.filter(i => i.onHand) };
        for (const i of toBuy) {
            const aisle = i.id === 'loin' ? 'Meat & seafood' : 'Additional groceries';
            groups[aisle] = [...(groups[aisle] || []), i];
        }
        if (!groups['On hand'].length)
            delete groups['On hand'];
        return { ...result, shopping: groups, shoppingItems: Object.values(groups).flat() };
    }
    return result;
}
function cardChoice(meal, option) {
    return { kind: 'swap', id: swapId(meal), name: meal.swap.original, source: meal.swap.original, option };
}
function dayProtein(week, meal, person = 'jake') {
    const day = week.dayDates.indexOf(meal.date);
    const result = nutritionForWeekDay(week, person, day, readWeekPicks(week));
    return { ...result.total, complete: !!result.complete && !result.leftoversExcluded && !result.unplanned && !result.unplannedSupper &&
            !result.calorieAllowance && !result.total.macrosPartial };
}
function SwapNote({ meal, week, home, prospective = false }) {
    const source = findPlate(prospective ? home.current : home.raw, meal.id);
    const day = dayProtein(week, meal), target = proteinTarget(home.rows);
    const gap = target - day.protein;
    const diff = meal.jake.protein - source.jake.protein;
    const dayName = week.plannedDays[week.dayDates.indexOf(meal.date)];
    return React.createElement("div", { className: "swap-note", role: "status" },
        React.createElement("strong", null,
            dayName,
            " \u00B7 Jake"),
        React.createElement("p", null,
            signedQty(meal.jake.cal - source.jake.cal, 'kcal'),
            " \u00B7 ",
            signedQty(diff, 'g protein'),
            " vs. ",
            prospective ? 'the current meal' : 'the original meal',
            "."),
        React.createElement("p", null, day.complete ? React.createElement(React.Fragment, null,
            prospective ? 'This would put you ' : 'You’re ',
            Math.abs(gap) < .05 ? 'at your protein target' :
                Number(Math.abs(gap).toFixed(1)) + ' g ' + (gap > 0 ? 'under' : 'over') + ' your ' + target + ' g protein target',
            " for ",
            dayName,
            ". ",
            Number(day.protein.toFixed(1)),
            " g planned before shakes.") :
            React.createElement(React.Fragment, null,
                "Partial day \u00B7 ",
                Number(day.protein.toFixed(1)),
                " g protein listed. Unplanned food and shakes are excluded.")),
        day.carbs > 20 && React.createElement("p", null,
            "Check net carbs \u00B7 ",
            day.carbs.toFixed(1),
            " g in the listed meals."));
}
function ProteinSetting() {
    const home = useContext(HouseholdContext);
    const value = proteinTarget(home.rows);
    const [input, set] = useState(null);
    if (home.person !== 'Jake')
        return React.createElement("p", { className: "muted" },
            "Jake\u2019s protein target \u00B7 ",
            value,
            " g. Choose Jake in Settings \u2192 Meal feedback to edit it.");
    return React.createElement("form", { className: "field-row protein-setting", onSubmit: e => {
            e.preventDefault();
            home.save({ kind: 'protein', id: 'protein/Jake', name: 'Daily protein', person: 'Jake', grams: Number(input) });
            set(null);
        } },
        React.createElement("label", null,
            "Jake\u2019s daily protein ",
            React.createElement("input", { type: "number", min: 1, max: 500, required: true, value: input ?? value, onChange: e => set(e.target.value) }),
            " g"),
        input !== null && React.createElement("button", { className: "shire-button" }, "Save target"));
}
function SwapPanel({ meal, suggestion = null }) {
    const home = useContext(HouseholdContext);
    const [pick, setPick] = useState(suggestion);
    useEffect(() => { setPick(suggestion); }, [meal.swap.selected, suggestion]);
    const { selected, options, original } = meal.swap;
    if (!home.raw || !home.current)
        return null;
    const draft = pick ?? selected;
    const change = cardChoice(meal, draft);
    const week = draft === selected ? home.current : projectMenu(home.raw, home.portions, { ...home.rows, [change.id]: change }, home.db);
    const other = findPlate(week, meal.id);
    const cost = week.budget.packageCart - home.current.budget.packageCart;
    const current = home.current;
    return React.createElement("div", { className: "swap-area" },
        React.createElement("details", { className: "swap-panel", open: suggestion !== null ? true : undefined },
            React.createElement("summary", null, selected ? 'Change or undo substitution' : 'Swap ingredients'),
            React.createElement("label", null,
                "Choose a variation",
                React.createElement("select", { "aria-label": 'Substitute in ' + original, value: draft, onChange: e => setPick(e.target.value) },
                    React.createElement("option", { value: "" },
                        "Original \u00B7 ",
                        original),
                    options.map(o => React.createElement("option", { key: o.id, value: o.id }, o.label)))),
            draft !== selected && React.createElement(React.Fragment, null,
                React.createElement("strong", null, other.name),
                React.createElement("p", null, other.ingredients.filter(i => !meal.ingredients.some(a => a.foodKey === i.foodKey)).map(i => i.item).join(' · ')),
                React.createElement("p", null,
                    "Weekly groceries \u00B7 $",
                    week.budget.packageCart.toFixed(2),
                    " (",
                    Math.abs(cost) < .005 ? 'no change' : (cost > 0 ? '+' : '−') + '$' + Math.abs(cost).toFixed(2),
                    ")"),
                React.createElement(SwapNote, { meal: other, week: week, home: home, prospective: true }),
                React.createElement("p", null,
                    "Laine \u00B7 ",
                    signedQty(other.laine.cal - meal.laine.cal, 'kcal'),
                    " \u00B7 ",
                    signedQty(other.laine.protein - meal.laine.protein, 'g protein'),
                    " vs. current"),
                React.createElement("div", { className: "field-row" },
                    React.createElement("button", { className: "shire-button selected", onClick: () => { home.save(change); setPick(null); } }, draft ? 'Apply swap' : 'Restore original'),
                    React.createElement("button", { className: "quiet-button", onClick: () => setPick(null) }, "Cancel"))),
            selected && draft === selected && React.createElement("button", { className: "quiet-button", onClick: () => { home.save(cardChoice(meal, '')); setPick(null); } }, "Restore original"),
            React.createElement(ProteinSetting, null),
            React.createElement("small", null, "Matches calories first using raw weights. Pack prices are estimates. Changes apply to this meal for both cooks.")),
        selected && draft === selected && React.createElement(SwapNote, { meal: meal, week: current, home: home }));
}
;
// Calendar slots own guests and dates. Recipe IDs own substitutions and notes.
// Keep a swap in one household row so no phone can observe half an exchange.
const calendarModes = { cook: 'Cook as planned', leftovers: 'Using leftovers', out: 'Eating out', skip: 'Skip this meal' };
const calendarId = w => 'schedule/' + w.id;
const calendarMeals = w => [...w.dinners, ...w.weekendMeals, ...w.dinners.flatMap(m => m.desserts || [])];
const calendarLabel = m => new Date(m.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + m.recipeCategory.toLowerCase();
const workKey = d => 'packed-' + d;
function calendarEntries(w, record) {
    const slots = calendarMeals(w).filter(m => m.guestPlan?.parts);
    const defs = new Map(slots.map(m => [m.id, m.recipeCategory]));
    for (const d of w.jakeLunchDays)
        defs.set(workKey(d), 'Packed ' + d);
    const original = Array.from(defs.keys(), slot => ({ slot, recipe: slot, mode: 'cook', note: '' }));
    if (!Array.isArray(record?.entries))
        return original;
    const map = new Map(record.entries.map(e => [e.slot, e]));
    const result = original.map(e => map.get(e.slot) || e);
    if (map.size !== record.entries.length || new Set(result.map(e => e.recipe)).size !== defs.size ||
        record.entries.some(e => !defs.has(e.slot) || defs.get(e.slot) !== defs.get(e.recipe) ||
            !Object.hasOwn(calendarModes, e.mode) || typeof e.note !== 'string' || e.note.length > 180))
        return original;
    return result;
}
function editCalendar(w, rows, slot, action, target = '', note = '') {
    const id = calendarId(w), entries = calendarEntries(w, rows[id]).map(e => ({ ...e }));
    const a = entries.find(e => e.slot === slot);
    if (action === 'move') {
        const b = entries.find(e => e.slot === target);
        // Move into an off night by trading places with the off-night marker.
        const family = id => calendarMeals(w).find(m => m.id === id)?.recipeCategory;
        if (!a || !b || a === b || !family(a.slot) || family(a.slot) !== family(b.slot))
            throw Error('Choose a matching meal.');
        for (const field of ['recipe', 'mode', 'note'])
            [a[field], b[field]] = [b[field], a[field]];
    }
    else if (action !== 'reset') {
        a.mode = action;
        a.note = action === 'leftovers' ? note.trim().slice(0, 180) : '';
    }
    return { id, kind: 'schedule', name: 'Meal calendar', entries: action === 'reset' ? [] :
            entries.filter(e => e.recipe !== e.slot || e.mode !== 'cook') };
}
function applyCalendar(w, record, portions) {
    const entries = calendarEntries(w, record);
    if (!entries.some(e => e.recipe !== e.slot || e.mode !== 'cook'))
        return w;
    const state = new Map(entries.map(e => [e.slot, e]));
    const original = calendarMeals(w), source = new Map(original.map(m => [m.id, m]));
    const scheduled = new Map();
    function place(slot) {
        const e = state.get(slot.id);
        if (!e)
            return slot;
        const r = source.get(e.recipe);
        const where = { slotId: slot.id, date: slot.date, day: slot.day, recipeCategory: slot.recipeCategory, mode: e.mode,
            movedFrom: slot.id === r.id ? '' : calendarLabel(r), heldName: r.name };
        const meal = e.mode !== 'cook' ? { ...where, id: r.id, name: calendarModes[e.mode], note: e.note, unplanned: true } :
            { ...r, ...where, note: where.movedFrom ? '' : r.note, desserts: [], swapKey: r.guestPlan.key, guestPlan: { ...r.guestPlan,
                    key: slot.guestPlan.key, defaultCount: slot.guestPlan.defaultCount } };
        scheduled.set(slot.id, meal);
        return meal;
    }
    const dinners = w.dinners.map(m => ({ ...place(m), desserts: (m.desserts || []).map(place) }));
    const weekendMeals = w.weekendMeals.map(place);
    const jakeLunchDays = w.jakeLunchDays.filter(d => state.get(workKey(d)).mode === 'cook');
    const removed = w.jakeLunchDays.length - jakeLunchDays.length;
    let jakeLunch = w.jakeLunch;
    if (removed && jakeLunch) {
        const n = jakeLunchDays.length;
        if (!n)
            jakeLunch = null;
        else {
            const factor = n / w.jakeLunchDays.length;
            jakeLunch = { ...jakeLunch, batchDays: n, note: 'Pack for ' + jakeLunchDays.map(d => w.plannedDays[d]).join(', ') + '.',
                guestPlan: { ...jakeLunch.guestPlan, baseCount: n, perGuest: 1 / n },
                ingredients: jakeLunch.ingredients.map(i => ({ ...i, quantity: i.quantity * factor, displayQuantity: i.displayQuantity * factor })) };
        }
    }
    const nutritionDays = {};
    for (const p of ['jake', 'laine'])
        nutritionDays[p] = w.nutritionDays[p].map((day, d) => {
            const omitted = [];
            const meals = day.meals.flatMap(m => {
                if (p === 'jake' && m.id === w.jakeLunch?.id && !jakeLunchDays.includes(d)) {
                    omitted.push('Lunch · ' + calendarModes[state.get(workKey(d)).mode]);
                    return [];
                }
                const r = scheduled.get(m.id);
                if (!r)
                    return [m];
                if (r.unplanned) {
                    omitted.push(r.recipeCategory + ' · ' + r.name);
                    return [];
                }
                return [{ ...m, id: r.id, name: r.name, macros: r[p] }];
            });
            return { ...day, meals, omitted, complete: day.complete && !omitted.length, plannedCalories: sumMealMacros(meals).cal };
        });
    // Rebuild uses from the actual recipes, preserving personal snacks and batch tags.
    const oldTags = new Set(original.map(calendarLabel));
    const uses = new Map();
    for (const r of scheduled.values())
        for (const i of r.ingredients || []) {
            if (!uses.has(i.foodKey))
                uses.set(i.foodKey, new Set());
            uses.get(i.foodKey).add(calendarLabel(r));
        }
    const shopping = {};
    for (const [cat, items] of Object.entries(w.shopping)) {
        const list = items.map(i => {
            const tags = [...i.uses.filter(t => !oldTags.has(t) && (jakeLunch || t !== 'Jake lunches')), ...(uses.get(i.id) || [])];
            return { ...i, uses: tags, mealUses: tags };
        }).filter(i => i.uses.length);
        if (list.length)
            shopping[cat] = list;
    }
    const prepPlan = [], prepRecipes = {};
    // Week 53's combined notes mention particular days. Replace dated shared prep
    // with the selected recipes' own timing, leaving work prep and storage intact.
    w.prepPlan.forEach((line, i) => {
        const rule = w.prepRecipes?.[i];
        if (rule?.recipe === w.jakeLunch?.id && !jakeLunch)
            return;
        if (!rule && /^(Monday night|Friday morning|Weekend) •/.test(line) && w.id === '2026-W53')
            return;
        if (rule)
            prepRecipes[prepPlan.length] = rule;
        prepPlan.push(line);
    });
    if (w.id === '2026-W53')
        prepPlan.push('Throughout the week • Split bacon by recipe and freeze later portions. Keep opened broth chilled. Make each soup fresh.');
    for (const date of w.dayDates)
        for (const r of scheduled.values())
            if (r.date === date && r.timing?.advancePrep) {
                prepPlan.push(r.day + ' • ' + r.timing.advancePrep);
            }
    const visit = weekVisit(w, portions);
    if (visit) {
        const live = new Set([...scheduled.values()].map(m => m.guestPlan?.key));
        visit.paused = new Set([...visit.slots.flatMap(s => s.plans)].filter(p => !live.has(p.key)).map(p => p.key));
        visit.active = visit.active.map(s => ({ ...s, plans: s.plans.filter(p => live.has(p.key)) })).filter(s => s.plans.some(p => visit.perMeal[p.key].count));
    }
    return { ...w, dinners, weekendMeals, jakeLunch, jakeLunchDays, prepPlan, prepRecipes, nutritionDays,
        calendar: entries, calendarVisit: visit, shopping, shoppingItems: Object.values(shopping).flat(),
        subtitle: 'The week reflects your changes. Guest counts stay with the day.',
        lunchScheduleNote: removed ? (jakeLunch ? 'Packed lunches · ' + jakeLunchDays.map(d => w.plannedDays[d]).join(', ') : 'No packed lunches this week.') : w.lunchScheduleNote,
        nutritionNote: 'Totals cover listed food only. Days with meals off the menu are excluded from full-day averages. Shakes and unlisted leftovers are separate.' };
}
// Keep purchases available to the existing carryover form even when a change
// eliminates the ingredient from every recipe. Never estimate unconfirmed stock.
function releasedPurchases(raw, week, rows) {
    const known = new Map(raw.shoppingItems.map(i => [i.id, i]));
    for (const [id, [, itemName, packQty, packName, price]] of Object.entries(alternateFoods)) {
        if (!known.has(id))
            known.set(id, { id, itemName, unit: 'g', packSpec: { packQty, packName, price, pantry: false, stock: 0, gramsPerUnit: 1 } });
    }
    const present = new Set(week.shoppingItems.map(i => i.id));
    return [...known.values()].filter(i => !present.has(i.id) && rows['buy/' + week.id + '/' + i.id]?.mark)
        .map(i => ({ ...i, recipeQuantity: 0, uses: [] }));
}
;
function CalendarEditor({ meal, packed, close }) {
    const home = useContext(HouseholdContext);
    const { current, raw, rows } = home;
    const [day, setDay] = useState(raw.jakeLunchDays[0]);
    const slot = packed ? workKey(day) : meal.slotId || meal.id;
    const entry = calendarEntries(raw, rows[calendarId(raw)]).find(e => e.slot === slot);
    const [action, choose] = useState('');
    const [target, move] = useState('');
    const [note, write] = useState('');
    const [dessert, also] = useState(false);
    if (!entry)
        return null;
    const options = packed ? [] : calendarMeals(current).filter(m => m.recipeCategory === meal.recipeCategory &&
        (m.slotId || m.id) !== slot && (m.slotId || m.guestPlan?.parts));
    const changed = action && (action !== 'move' || target);
    let change = changed ? editCalendar(raw, rows, slot, action, target, note) : null;
    const sweet = meal?.desserts?.[0];
    const pair = sweet && ['out', 'skip', 'leftovers'].includes(action) && !sweet.unplanned;
    if (pair && dessert)
        change = editCalendar(raw, { ...rows, [change.id]: change }, sweet.slotId || sweet.id, action);
    const trial = change ? projectMenu(raw, home.portions, { ...rows, [change.id]: change }, home.db) : null;
    const affected = trial ? calendarMeals(trial).filter(m => [slot, target].includes(m.slotId || m.id)) : [];
    const cost = w => provisionSummary(w, shoppingSnapshot(w, rows).checks).estimate.remaining;
    const diff = trial ? roundMoney(cost(trial) - cost(current)) : 0;
    return React.createElement("div", { className: "table-form" },
        React.createElement("strong", null, "Change of plans"),
        packed && React.createElement("label", null,
            "Work lunch",
            React.createElement("select", { value: day, onChange: e => { setDay(+e.target.value); choose(''); write(''); } }, raw.jakeLunchDays.map(d => React.createElement("option", { key: d, value: d }, raw.plannedDays[d])))),
        React.createElement("p", null, entry.mode === 'cook' ? (packed ? raw.jakeLunch.name : meal.name) : calendarModes[entry.mode] + (entry.note ? ' · ' + entry.note : '')),
        React.createElement("div", { className: "table-actions" }, [...(options.length ? [['move', 'Move or swap']] : []), ...Object.entries(calendarModes)].map(([k, v]) => k === entry.mode && k !== 'leftovers' ? null : React.createElement("button", { type: "button", key: k, "aria-pressed": k === action, className: 'shire-button' + (k === action ? ' selected' : ''), onClick: () => { choose(k); write(entry.note); also(false); } }, k === 'cook' ? 'Restore recipe' : v))),
        action === 'move' && React.createElement("label", null,
            "Trade places with",
            React.createElement("select", { value: target, onChange: e => move(e.target.value) },
                React.createElement("option", { value: "" }, "Choose a day\u2026"),
                options.map(m => React.createElement("option", { value: m.slotId || m.id, key: m.id },
                    m.day.split(' ·')[0],
                    " \u00B7 ",
                    m.name)))),
        action === 'leftovers' && React.createElement("label", null,
            "What\u2019s on hand? ",
            React.createElement("small", null, "Optional"),
            React.createElement("input", { maxLength: 180, placeholder: "Extra pork loin", value: note, onChange: e => write(e.target.value) })),
        pair && React.createElement("label", null,
            React.createElement("input", { type: "checkbox", checked: dessert, onChange: e => also(e.target.checked) }),
            " Include dessert in this change"),
        action === 'move' && React.createElement("small", null, "Guests and desserts stay on their dates. Ingredient swaps travel with the recipe."),
        !packed && entry.recipe !== slot && React.createElement("small", null,
            "Originally scheduled for ",
            calendarLabel(calendarMeals(raw).find(m => m.id === entry.recipe)),
            "."),
        trial && React.createElement("div", { className: "table-outlook", role: "status" },
            affected.map(m => React.createElement("p", { key: m.id },
                React.createElement("b", null, m.day.split(' ·')[0]),
                " \u00B7 ",
                m.name,
                m.yieldCount ? ' · ' + m.yieldCount + ' plates' : '')),
            packed && React.createElement("p", null,
                trial.jakeLunch?.batchDays || 0,
                " packed portions"),
            action === 'move' && affected.map(m => React.createElement("small", { key: m.date },
                m.day.split(' ·')[0],
                " \u00B7 ",
                ['jake', 'laine'].map(p => {
                    const total = dayProtein(trial, m, p);
                    return (p === 'jake' ? 'Jake ' : 'Laine ') + Math.round(total.cal) + ' kcal' + (total.complete ? '' : ' listed');
                }).join(' · '))),
            React.createElement("p", null,
                "Groceries left to buy \u00B7 ",
                React.createElement("b", null, cash(cost(trial))),
                " ",
                diff ? '(' + (diff < 0 ? '−' : '+') + cash(Math.abs(diff)) + ')' : '(unchanged)'),
            action !== 'move' && action !== 'cook' && action !== 'reset' && React.createElement("small", null, "Off-menu food stays out of nutrition totals. Check Pantry for any purchased ingredients left over."),
            action === 'reset' && React.createElement("p", null, "This restores all dates and meals. Guest counts, substitutions and notes stay saved.")),
        React.createElement("div", { className: "table-actions" },
            trial && React.createElement("button", { type: "button", className: "shire-button selected", onClick: () => { home.save(change); close(); } }, action === 'reset' ? 'Confirm reset' : 'Apply change'),
            React.createElement("button", { type: "button", className: "quiet-button", onClick: close }, "Cancel"),
            current.calendar && action !== 'reset' && React.createElement("button", { type: "button", className: "quiet-button", onClick: () => choose('reset') }, "Reset weekly schedule\u2026")));
}
function TableTools({ meal, packed = false, calendar = false }) {
    const home = useContext(HouseholdContext), week = useContext(FeedbackWeekContext);
    const [panel, set] = useState('');
    if (!home.current?.guestServingVersion || week !== home.current.id)
        return null;
    const toggle = name => set(panel === name ? '' : name);
    const close = () => set('');
    const id = meal?.slotId || meal?.id;
    const key = home.rows[calendarId(home.current)]?.updated_at || '';
    const log = meal && home.rows[cookingKey(week, meal, home.person)];
    return React.createElement("div", { className: "table-tools" },
        React.createElement("div", { className: "table-actions" },
            meal?.steps?.length > 0 && !meal.unplanned && React.createElement(CookButton, { meal: meal, week: week }),
            (packed || calendar) && React.createElement("button", { type: "button", className: "tool-link", "aria-expanded": panel === 'plans', onClick: () => toggle('plans') }, "Change of plans"),
            meal && !meal.unplanned && React.createElement("button", { type: "button", className: "tool-link", "aria-expanded": panel === 'log', onClick: () => toggle('log') },
                log?.result ? '✓ ' : '',
                "What we made")),
        panel === 'plans' && React.createElement(CalendarEditor, { key: key + id, meal: meal, packed: packed, close: close }),
        panel === 'log' && React.createElement(KitchenLog, { key: week + id + home.person, meal: meal, home: home, close: close }));
}
;
// Resolve cooking instructions after substitutions, calendar moves and guest scaling.
// Only explicitly supported recipes get a picker. Never convert oven minutes by a ratio.
const kitchenStyles = {
    '2026-12-28-dinner': 'pepper', '2026-12-29-dinner': 'lemon', '2026-12-30-dinner': 'ginger',
    '2026-12-31-dinner': 'dijon', '2027-01-01-dinner': 'caper', '2027-01-02-dinner': 'boats',
    '2027-01-03-dinner': 'grits', '2027-01-02-lunch': 'poblano'
};
// New weeks can supply their own full methods without an APK update. Each
// swap must opt in independently, so a changed protein never inherits a timer.
function menuMethods(meal) {
    const config = meal.guestPlan.devices[meal.swap?.selected || 'base'];
    const vars = meal.methodVariables;
    const text = x => typeof x === 'string' && x.trim();
    if (!vars || !text(config?.original) || !Array.isArray(config.options))
        return [];
    const methods = [{ id: 'original', label: config.original, detail: '', steps: meal.steps, timing: meal.timing }];
    function expand(o) {
        if (!o || !text(o.detail) || !Array.isArray(o.method) || !o.method.length || !o.method.every(text) ||
            !Number.isInteger(o.workingMinutes) || o.workingMinutes < 1 || !Number.isInteger(o.totalMinutes) || o.totalMinutes < o.workingMinutes)
            return null;
        const fill = s => s.replace(/\{(\w+)\}/g, (match, key) => Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match);
        const steps = o.method.map(fill), detail = fill(o.detail);
        if ([...steps, detail].some(s => /[{}]|\b(?:undefined|NaN)\b/.test(s)))
            return null;
        return { steps, detail, timing: { ...meal.timing, workingMinutes: o.workingMinutes, totalMinutes: o.totalMinutes } };
    }
    for (const o of config.options) {
        if (!text(o?.id) || !/^[a-z][a-z0-9-]*$/.test(o.id) || !text(o.label) || methods.some(m => m.id === o.id || m.label === o.label))
            continue;
        const option = expand(o);
        if (option)
            methods.push({ id: o.id, label: o.label, ...option, parallel: o.id === 'air' ? expand(o.parallel) : null });
    }
    return methods.length > 1 ? methods : [];
}
function recipeMethods(meal) {
    if (!meal?.guestPlan?.method?.length || !meal.guestPlan.key || !meal.yieldCount || meal.unplanned || !meal.steps?.length || meal.stepSections?.length)
        return [];
    if (meal.guestPlan.devices)
        return menuMethods(meal);
    const options = [];
    const original = (label, detail = '') => options.push({ id: 'original', label, detail, timing: meal.timing, steps: meal.steps });
    const air = (detail, work, total, steps) => options.push({ id: 'air', label: 'Air fryer', detail,
        timing: { ...meal.timing, workingMinutes: work, totalMinutes: total }, steps });
    const pan = (detail, work, total, steps) => options.push({ id: 'pan', label: 'Stovetop', detail,
        timing: { ...meal.timing, workingMinutes: work, totalMinutes: total }, steps });
    const style = meal.methodStyle || kitchenStyles[meal.id];
    const ingredient = key => meal.ingredients.find(i => i.foodKey === key);
    const has = (...keys) => keys.every(k => !!ingredient(k));
    const qty = key => amountLabel(ingredient(key).displayQuantity, ingredient(key).displayUnit);
    // The bulk-cooking reminder is outside the recipe's own numbered steps.
    const steps = meal.steps.slice(-meal.guestPlan.method.length);
    const side = has('beans') ? 'green beans' : has('broccoli') ? 'broccoli' : '';
    const fish = has('cod') ? 'cod' : has('salmon') ? 'salmon' : '';
    const meat = has('chicken') ? 'chicken' : has('loin') ? 'pork' : '';
    const vegPrep = side === 'green beans' ? 'Trim the green beans' : 'Cut the broccoli into small florets';
    const vegetable = vegPrep + ' and dry well. Toss with the olive oil. Air fry at 380°F for ' +
        (side === 'green beans' ? '7–9' : '8–10') + ' minutes, shaking halfway, until tender with browned edges.';
    const basket = 'Use a single layer and leave space between pieces. Cook extra batches separately.';
    if (style === 'lemon' && fish && side && has('flour', 'parm', 'butter', 'oil', 'garlic', 'lemon')) {
        const grams = qty(fish);
        original('Oven', 'Roast the fish and vegetables in the oven.');
        const prep = 'Pat ' + grams + ' thawed ' + fish + ' dry and season with pepper. Melt the butter. Mix half with the almond flour and Parmesan, then press a thin, even crust onto the top of each fillet.';
        const sauce = 'Gently soften the garlic in the remaining butter. Remove from the heat, stir in the lemon juice and spoon around the ' + fish + ' so the crust stays crisp.';
        const skilletSide = vegPrep + '. Heat the oil in a wide skillet. Add the ' + side + ' and a splash of water. Cover for 3–4 minutes, then uncover and toss until the water evaporates and the edges brown.';
        const vegTime = side === 'green beans' ? '10–15' : '7–10';
        const fishTime = fish === 'cod' ? '12–16' : '9–13';
        const veg = vegPrep + '. Pat dry, toss with the olive oil and spread in the basket. Roast or air fry at 400°F for ' + vegTime + ' minutes. Shake halfway and remove when browned and tender.';
        const fillets = 'Bake or air fry the ' + fish + ' at 400°F for ' + fishTime + ' minutes. Do not flip. Check thin pieces early. If the thickest part is below 145°F, cook another 2 minutes and recheck. Repeat until each fillet reaches 145°F.';
        const finish = 'While the fish cooks, soften the garlic in the remaining butter over low heat. Off the heat, stir in the lemon juice. Once the ' + fish + ' is cooked, plate it with the ' + side + ' and spoon the sauce around the fish to keep the crust crisp.';
        air('Cook the vegetables first, then the fish in the same basket.', 17, fish === 'cod' ? 39 : 36, [
            veg,
            'While the vegetables cook, ' + prep[0].toLowerCase() + prep.slice(1) + ' Once the vegetables are ready, transfer them to a clean plate and cover loosely.',
            'Set the fish crust-side up in a single layer, leaving gaps. ' + fillets, finish
        ]);
        options[1].parallel = {
            detail: 'One zone for the ' + side + ', one for the ' + fish + '. Use a shared finish time if available.',
            timing: { ...meal.timing, workingMinutes: 16, totalMinutes: fish === 'cod' ? 26 : 24 },
            steps: [vegPrep + ' and dry thoroughly. ' + prep,
                'Toss the ' + side + ' in the olive oil and spread in one basket. Lay the ' + fish + ' crust-side up in the other, leaving gaps. Set both zones to 400°F. ' + (fish === 'cod' && side === 'green beans' ? 'The beans may need a minute’s head start. ' : '') + 'Use a shared finish or start the longer cook first. Start each timer when its basket starts.',
                'Vegetables · Roast or air fry the ' + side + ' for ' + vegTime + ' minutes, shaking halfway. Check early and remove when tender and browned.',
                'Fish · ' + fillets, finish]
        };
        pan('Toast the crust separately and spoon it over the seared fish.', 20, 28, [
            'Pat ' + grams + ' thawed ' + fish + ' dry and season with pepper. Melt half the butter in a nonstick skillet. Stir in the almond flour and Parmesan. Toast over medium-low heat for 2–3 minutes, stirring until golden. Tip onto a plate.',
            skilletSide.replace('the oil', 'half the oil') + ' Transfer to a serving dish.',
            'Heat the remaining oil in the skillet over medium heat. Sear the ' + fish + ' for 3–4 minutes. Turn gently and cook another 2–5 minutes, checking for 145°F in the thickest part. Transfer to plates and top with the toasted crumbs.',
            sauce
        ]);
    }
    else if (style === 'lemon' && side && has('ribeye', 'flour', 'parm', 'butter', 'oil', 'garlic', 'lemon') && steps.length === 4) {
        original('Oven + skillet');
        air('Air fry the ' + side + '. Sear the ribeye in a skillet.', 24, 33, [
            'Toast the almond flour and Parmesan in half the butter in a skillet over medium-low heat for 2–3 minutes, stirring until golden. Tip onto a plate and wipe the skillet clean.',
            vegetable + ' Start the steak while the vegetables cook.', steps[2], steps[3] + ' Scatter the crumbs over the ' + side + '.'
        ]);
    }
    else if (style === 'dijon' && side && has('oil', 'dijon', 'bouillon') && /Dissolve /.test(steps[0])) {
        const stock = steps[0].slice(steps[0].indexOf('Dissolve '));
        original('Oven + skillet');
        air('Air fry the ' + side + '. Keep the pan juices for the Dijon sauce.', 23, 34, [
            stock + ' ' + vegetable + ' Use batches if crowded. Start the meat while the vegetables cook.', ...steps.slice(1)
        ]);
        pan('Use the same skillet for the vegetables, meat and pan sauce.', 24, 36, [
            stock + ' ' + vegPrep + '. Sauté in oil for 3–4 minutes. Add a splash of water and cover until just tender. Transfer to a plate and wipe the skillet dry.', ...steps.slice(1)
        ]);
    }
    else if (style === 'caper' && meat && has('zuc', 'oil', 'parm', 'capers') && steps.length === 3) {
        original('Oven + skillet');
        air('Air fry the zucchini. Make the lemon-caper sauce in the meat skillet.', 22, 30, [
            'Cut ' + qty('zuc') + ' zucchini into thick spears. Pat dry, coat in half the oil and press Parmesan onto the cut faces. ' + basket + ' Air fry cheese-side up at 390°F for 8–11 minutes, until golden. Start the ' + meat + ' while they cook.', ...steps.slice(1)
        ]);
    }
    else if (style === 'pepper' && meat && has('pepper', 'kale', 'oil', 'parm', 'cream') && steps.length === 3) {
        original('Oven + skillet');
        pan('Char the peppers and crisp the kale on the stove.', 24, 32, [
            'Slice the pepper and dry the torn kale. Heat half the oil in a wide skillet. Char the pepper strips for 6–8 minutes and set aside. Crisp the kale in the same pan in small batches for 2–3 minutes each. Transfer to a plate.',
            steps[1], steps[2].replace('roasted peppers', 'charred peppers')
        ]);
        air('Air fry the pepper. Crisp the kale in the skillet.', 23, 32, [
            'Slice the pepper and dry the torn kale. Toss the pepper with a quarter of the oil. Air fry at 390°F for 9–12 minutes, shaking halfway, until charred at the edges.',
            'While the pepper cooks, heat another quarter of the oil in the skillet. Toss the kale in small batches for 2–3 minutes until crisp at the edges and set aside.', steps[1], steps[2]
        ]);
    }
    else if (style === 'ginger' && meat && has('cabbage', 'oil', 'bacon', 'soy', 'ginger') && steps.length === 3) {
        original('Stovetop');
        air('Air fry the ' + meat + ' while you make the bacon and cabbage.', 19, 32, [
            meat === 'chicken' ? 'Coat ' + qty('chicken') + ' boneless chicken thighs with half the olive oil. ' + basket + ' Air fry at 380°F for 14–18 minutes, turning halfway. Check each thigh for 165°F at the thickest point. Slice thinly.' :
                'Cut ' + qty('loin') + ' pork loin into even 1-inch medallions. Coat with half the olive oil. ' + basket + ' Air fry at 390°F for 9–13 minutes, turning halfway. Cook to 145°F in the center, then rest for at least 3 minutes before slicing.',
            'While the ' + meat + ' cooks, ' + steps[0][0].toLowerCase() + steps[0].slice(1),
            'Sear the shredded cabbage in the remaining olive oil over high heat. When the edges color, add the sliced ' + meat + ' and ginger mixture. Toss until glossy and finish with the crisp bacon.'
        ]);
    }
    else if (style === 'boats' && has('sausage', 'zuc', 'cheddar', 'oil', 'pepper') && steps.length === 3) {
        original('Oven + skillet');
        air('Air fry the shells and filled boats. Brown the pork in a skillet.', 24, 35, [
            'Halve ' + qty('zuc') + ' zucchini lengthwise and scoop out the centers. Save the flesh. Brush the shells with oil and air fry cut-side up at 375°F for 6–8 minutes. Blot away any liquid.',
            steps[1],
            'Spoon the cooked filling into the shells and press the cheddar on top. Fit the boats in a single layer. Air fry at 375°F for 5–8 minutes, until bubbling and 165°F at the center. Repeat in batches as needed.'
        ]);
    }
    else if (style === 'grits' && (fish === 'salmon' || has('shrimp')) && has('cauli', 'cheddar', 'garlic', 'butter', 'lemon') && steps.length === 3) {
        const salmon = fish === 'salmon', protein = salmon ? 'salmon' : 'shrimp';
        original('Stovetop');
        air('Air fry the ' + protein + '. Keep the cauliflower grits warm on the stove.', 20, 32, [
            steps[0],
            'Pat ' + qty(protein) + ' thawed ' + protein + ' dry and coat with half the melted butter, smoked paprika and pepper. ' + basket +
                (salmon ? ' Air fry at 390°F for 8–12 minutes until the thickest part reaches 145°F.' : ' Air fry at 400°F for 5–7 minutes, turning halfway, until pearly and opaque throughout.'),
            'Soften the garlic in the remaining butter in a small pan for 30 seconds. Remove from the heat and stir in lemon juice. Spoon over the ' + protein + ' and serve with the grits.'
        ]);
    }
    else if (style === 'poblano' && meat && has('poblano', 'broth', 'cc')) {
        original('Broiler + pot');
        air('Blister the poblano in the basket and finish the soup in a pot.', 22, 43, [
            'Air fry the whole poblano at 400°F for 10–14 minutes, turning halfway, until blistered all over.',
            'Cover in a bowl for 5 minutes, then peel, seed and dice.' + (meat === 'chicken' ? ' Meanwhile, cut ' + qty('chicken') + ' chicken into bite-size pieces.' : ''),
            ...steps.slice(1)
        ]);
    }
    return options;
}
// Each recipe and ingredient swap keeps its own selection on this device.
// Original session keys remain identical to earlier versions of Cook.
function mealWithMethod(meal, choice) {
    const option = meal.methods.find(o => o.id === choice?.id) || meal.methods[0];
    const parallel = !!option.parallel && choice?.parallel === true;
    const selected = parallel ? option.parallel : option;
    const extra = meal.yieldCount > 2 && option.id !== 'original';
    return { ...meal, methodId: option.id, methodName: option.label, parallel, hasZones: !!option.parallel,
        steps: selected.steps, timing: selected.timing,
        equipmentNote: [selected.detail, extra ? 'Allow extra time for batches. Check each batch separately.' : ''].filter(Boolean).join(' ') };
}
function MethodDinnerCard({ dinner, methods, ...props }) {
    const { load } = useContext(KitchenContext);
    const week = dinner.guestPlan.key.split('/')[0];
    const cookKey = 'jl_cook_' + week + '_' + dinner.id;
    const methodKey = 'jl_device_' + week + '_' + dinner.id + '_' + (dinner.swap?.selected || 'base');
    const meal = mealWithMethod({ ...dinner, methods, cookKey, methodKey }, load(methodKey));
    return React.createElement(DinnerView, { ...props, dinner: meal });
}
function CookingMethodPicker({ meal, inCook = false }) {
    const { load, chooseMethod } = useContext(KitchenContext);
    const saved = load(meal.cookKey);
    const locked = !!Object.keys(saved?.timers || {}).length;
    const change = (id, parallel = load(meal.methodKey)?.parallel === true) => chooseMethod(meal, { id, parallel });
    return React.createElement("div", { className: "method-picker" },
        React.createElement("div", { className: "method-switch", role: "group", "aria-label": "Cooking method" }, meal.methods.map(o => React.createElement("button", { type: "button", key: o.id, disabled: locked, onClick: () => change(o.id), "aria-pressed": meal.methodId === o.id }, o.label))),
        meal.hasZones && React.createElement("div", { className: "method-baskets", role: "group", "aria-label": "Air fryer setup" },
            React.createElement("span", null, "Air fryer setup"),
            ['One basket', 'Two zones'].map((label, i) => React.createElement("button", { type: "button", key: label, disabled: locked, onClick: () => change(meal.methodId, i === 1), "aria-pressed": meal.parallel === (i === 1) }, label))),
        React.createElement("small", { "aria-live": "polite" }, meal.equipmentNote),
        locked ? React.createElement("small", null, "Dismiss or cancel timers in Cook before changing methods.") :
            saved?.page > 0 && validCookSave(saved, meal) && React.createElement("small", null, "Changing methods restarts the steps and keeps your ingredient checks."),
        inCook && React.createElement(RecipeTiming, { recipe: meal }));
}
;
// Only durations in the selected recipe become timers. Time ranges prompt at
// their lower bound. A running timer is an absolute deadline, not a tick count.
function recipeTimers(step) {
    const found = [];
    const time = /(\d+(?:\.\d+)?)(?:\s*(?:–|-|to)\s*(\d+))?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi;
    for (const m of step.matchAll(time)) {
        const unit = m[3][0].toLowerCase();
        const seconds = Number(m[1]) * (unit === 'h' ? 3600 : unit === 'm' ? 60 : 1);
        if (seconds > 0)
            found.push({ seconds, label: m[2] ? 'Check at ' + m[1] + ' ' + m[3] : m[0] });
    }
    return found;
}
const kitchenAliases = { loin: 'loin|pork|medallions', beans: 'green beans|beans', cauli: 'cauliflower', cc: 'cream cheese',
    choc: 'chocolate|ganache', parm: 'parmesan', flour: 'almond flour|flour', pepper: 'peppers?', radish: 'radishes|radish',
    sweet: 'sweetener|monk fruit', steak: 'steak|sirloin', lamb: 'lamb|chops?', zuc: 'zucchini|boats', oil: 'oil', egg: 'eggs?|yolks?|whites?',
    pecan: 'pecans?|nuts', chicken: 'chicken|thighs', cod: 'cod|fish', salmon: 'salmon|fish', groundchicken: 'chicken', poblano: 'poblanos?' };
function ingredientsAtStep(meal, text) {
    return meal.ingredients.filter(i => {
        const words = kitchenAliases[i.foodKey] || i.foodKey;
        return words && /^[a-z |?]+$/i.test(words) && new RegExp('\\b(?:' + words + ')\\b', 'i').test(text);
    });
}
function clockText(seconds) {
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
function useKitchenScreen() {
    const [lit, set] = useState(false);
    useEffect(() => {
        let live = true, lock;
        async function hold() {
            if (!live || document.hidden || !navigator.wakeLock || lock && !lock.released)
                return;
            try {
                const handle = await navigator.wakeLock.request('screen');
                if (!live) {
                    handle.release();
                    return;
                }
                lock = handle;
                set(true);
                handle.addEventListener('release', () => { if (live && handle === lock)
                    set(false); });
            }
            catch {
                if (live)
                    set(false);
            }
        }
        hold();
        document.addEventListener('visibilitychange', hold);
        return () => { live = false; document.removeEventListener('visibilitychange', hold); lock?.release().catch(() => { }); };
    }, []);
    return lit;
}
const KitchenContext = createContext(null);
const cookVersion = meal => [meal.name, meal.yieldCount, ...meal.steps].join('|');
function timerToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}
function timerSnapshot(meal) {
    // Keep only the step information needed to return from an alert, never recipe photos.
    const { name, yieldCount, steps, timing, serving, methodName, parallel } = meal;
    return { name, yieldCount, steps, timing, serving, methodName, parallel, ingredients: meal.ingredients.map(({ foodKey, item }) => ({ foodKey, item })) };
}
function validCookSave(old, meal) {
    return old?.version === cookVersion(meal) && old.checked && old.timers && Number.isInteger(old.page) &&
        old.page >= 0 && old.page <= meal.steps.length + 1;
}
function KitchenProvider({ children }) {
    const phone = globalThis.ShireMobile;
    const [active, setActive] = useState(null);
    const [info, setInfo] = useState(null);
    const [, refreshMethods] = useState(0);
    const memory = useRef(new Map());
    const load = key => memory.current.has(key) ? memory.current.get(key) : fbRead(key, null);
    function write(key, data) {
        try {
            fbWrite(key, data);
            memory.current.delete(key);
            return true;
        }
        catch {
            memory.current.set(key, data);
            return false;
        }
    }
    function chooseMethod(meal, choice) {
        const key = meal.cookKey, old = load(key);
        if (Object.keys(old?.timers || {}).length)
            return;
        const next = mealWithMethod(meal, choice);
        if (next.methodId === meal.methodId && next.parallel === meal.parallel)
            return;
        const persisted = write(meal.methodKey, choice);
        if (active?.key === key || validCookSave(old, meal)) {
            const checked = active?.key === key ? active.state.checked : old.checked;
            const state = { checked, timers: {}, version: cookVersion(next), page: 0 };
            const saved = write(key, state);
            if (active?.key === key)
                setActive({ key, meal: next, state, volatile: !saved || !persisted });
        }
        refreshMethods(n => n + 1);
    }
    function focus(token) {
        if (!/^[a-f0-9]{32}$/.test(token))
            return;
        const keys = new Set(memory.current.keys());
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key?.startsWith('jl_cook_'))
                    keys.add(key);
            }
        }
        catch { }
        for (const key of keys) {
            const saved = load(key), meal = saved?.timerRecipe;
            if (!meal || !Array.isArray(meal.steps) || !validCookSave(saved, meal))
                continue;
            const t = Object.values(saved.timers).find(t => t.token === token);
            if (!t || !Number.isInteger(t.step) || t.step < 1 || t.step > meal.steps.length)
                continue;
            document.querySelector('#table-settings[open]')?.close();
            const state = { ...saved, page: t.step };
            setActive({ meal, key, state, volatile: !write(key, state) });
            return;
        }
    }
    const command = useCallback(async (action, data = {}) => {
        if (!phone?.cookTimer)
            return;
        try {
            const result = await phone.cookTimer(action, data);
            setInfo(result);
            if (result.focus)
                focus(result.focus);
        }
        catch {
            setInfo({ access: 'error', armed: [] });
        }
    }, [phone]);
    useEffect(() => {
        if (!phone?.cookTimer)
            return;
        const refresh = () => command('status');
        refresh();
        window.addEventListener('shire-timer-refresh', refresh);
        return () => window.removeEventListener('shire-timer-refresh', refresh);
    }, [phone, command]);
    function arm(t, meal) {
        command('start', { token: t.token, until: t.until, step: t.step, recipe: meal.name, label: t.label });
    }
    function open(key, meal) {
        const old = load(key);
        // Never replace a running session after a recipe swap or a guest-count change.
        if (Object.keys(old?.timers || {}).length && !validCookSave(old, meal) && old.timerRecipe && validCookSave(old, old.timerRecipe))
            meal = old.timerRecipe;
        const state = validCookSave(old, meal) ? { ...old, timers: { ...old.timers } } :
            { version: cookVersion(meal), checked: {}, page: 0, timers: {} };
        // Upgrade still-running foreground timers the first time an older session is resumed.
        let migrated = false;
        if (phone?.cookTimer)
            for (const [id, t] of Object.entries(state.timers)) {
                if (!t.token && t.until > Date.now()) {
                    state.timers[id] = { ...t, token: timerToken() };
                    arm(state.timers[id], meal);
                    migrated = true;
                }
            }
        if (migrated)
            state.timerRecipe = timerSnapshot(meal);
        setActive({ key, meal, state, volatile: migrated ? !write(key, state) : memory.current.has(key) });
    }
    function store(state) {
        const { key, meal } = active;
        if (phone?.cookTimer) {
            const old = load(key);
            if (old?.version && old.version !== state.version) {
                for (const t of Object.values(old.timers || {}))
                    if (t.token)
                        command('cancel', { token: t.token });
            }
            if (Object.keys(state.timers).length)
                state.timerRecipe = state.timerRecipe || timerSnapshot(meal);
            else
                delete state.timerRecipe;
        }
        setActive({ ...active, state, volatile: !write(key, state) });
    }
    return React.createElement(KitchenContext.Provider, { value: { load, open, chooseMethod, info, command, arm, native: !!phone?.cookTimer } },
        children,
        active && React.createElement(CookingView, { key: active.key, meal: active.meal, state: active.state, save: store, volatile: active.volatile, quit: () => setActive(null), finish: () => { write(active.key, null); setActive(null); } }));
}
function CookButton({ meal, week }) {
    const key = meal.cookKey || 'jl_cook_' + week + '_' + meal.id;
    const { open, load } = useContext(KitchenContext);
    return React.createElement("button", { type: "button", className: "cook-open", onClick: () => open(key, meal) }, validCookSave(load(key), meal) || Object.keys(load(key)?.timers || {}).length ? 'Resume cooking' : 'Cook');
}
function TimerAccess({ settings = false }) {
    const { info, command } = useContext(KitchenContext);
    const [now, setNow] = useState(Date.now);
    const testUntil = info?.testUntil || 0;
    useEffect(() => {
        if (!settings || !testUntil)
            return;
        setNow(Date.now());
        const tick = setInterval(() => {
            const t = Date.now();
            setNow(t);
            if (t >= testUntil) {
                clearInterval(tick);
                command('status');
            }
        }, 250);
        return () => clearInterval(tick);
    }, [settings, testUntil, command]);
    const ready = info?.access === 'ready';
    const action = { notifications: 'Allow notifications', alarms: 'Allow alarms & reminders', channel: 'Turn on timer alerts',
        ready: 'Sound & vibration', error: 'Retry' }[info?.access];
    const message = { notifications: 'Allow notifications for alerts when your screen is locked.',
        alarms: 'Allow Alarms & reminders so Android can alert you on time.',
        channel: 'Cooking timer notifications are turned off.', error: 'Couldn’t confirm background alerts.',
        ready: info?.silent ? 'Timer notifications are set to silent.' : 'Android will alert you even with the screen locked.' }[info?.access];
    const seconds = Math.max(0, Math.ceil((testUntil - now) / 1000));
    return React.createElement("div", { className: "timer-access" },
        React.createElement("small", null,
            message || 'Checking timer access…',
            !settings && !ready ? ' Keep Cook open for now.' : ''),
        React.createElement("div", { className: "button-row" },
            settings && ready && (seconds ?
                React.createElement("button", { className: "shire-button", onClick: () => command('cancel', { token: 'test' }) },
                    "Cancel test \u00B7 ",
                    seconds,
                    "s") :
                React.createElement("button", { className: "shire-button selected", onClick: () => command('test') }, "Test in 10 seconds")),
            action && React.createElement("button", { className: ready ? 'quiet-button' : 'shire-button', onClick: () => command(info.access === 'error' ? 'status' : 'enable') }, action)),
        settings && ready && React.createElement("small", null, info.floating === 'on' ?
            seconds ? 'Switch apps now to see the floating timer.' : 'Start a test, then switch apps to try the floating timer.' :
            seconds ? 'Lock your screen now to try the alert.' : 'Start a test, then lock your phone. Sound follows your Android settings.'));
}
function FloatingTimerControl({ settings = false }) {
    const { info, command } = useContext(KitchenContext);
    const status = info?.floating;
    if (!status || (!settings && status === 'on'))
        return null;
    const label = { off: 'Float over other apps', hidden: 'Show floating timer', permission: 'Allow display over apps',
        error: 'Retry floating timer' }[status];
    const note = { off: 'See the countdown when you switch apps. Android will ask for permission to appear on top.',
        permission: 'In Android settings, select The Shire Table and allow it to appear on top.',
        on: 'Tap the time to return to the app. Drag to move. Tap the timer count to switch timers or × to hide them. Timers keep running.',
        hidden: 'Hidden for now. Your timers are still running. The display returns when you start a new timer.',
        error: 'Couldn’t open the floating timer. Check “Appear on top” for The Shire Table in Android settings.' }[status];
    if (!settings)
        return React.createElement("button", { type: "button", className: "quiet-button float-shortcut", onClick: () => command('floatEnable') }, label);
    return React.createElement("div", { className: "timer-access float-settings" },
        React.createElement("b", null,
            "Floating timer",
            status === 'on' ? ' · On' : ''),
        React.createElement("small", null, note),
        React.createElement("div", { className: "button-row" },
            label && React.createElement("button", { type: "button", className: "shire-button", onClick: () => command('floatEnable') }, label),
            status !== 'off' && React.createElement("button", { type: "button", className: "quiet-button", onClick: () => command('floatDisable') }, "Turn off floating timer")));
}
function TimerSettings() {
    const { info } = useContext(KitchenContext);
    return React.createElement("details", { className: "choice-card timer-settings", name: "table-option" },
        React.createElement("summary", null,
            "Cooking timers ",
            React.createElement("span", null, !info ? 'Checking…' : info.access === 'ready' ?
                info.silent ? 'Background alerts · silent' : 'Background alerts on' : 'Set up background alerts')),
        React.createElement(TimerAccess, { settings: true }),
        React.createElement(FloatingTimerControl, { settings: true }));
}
function CookingView({ meal, state, save, quit, finish, volatile }) {
    const { native, info, command, arm } = useContext(KitchenContext);
    const modal = useRef(null), lit = useKitchenScreen();
    const [now, setNow] = useState(Date.now);
    const { page, checked, timers } = state;
    const end = meal.steps.length + 1, step = meal.steps[page - 1], running = Object.keys(timers).length > 0;
    const pending = Object.values(timers).filter(t => t.until > now);
    const needsSetup = native && info?.access !== 'ready' && (pending.length > 0 || step && recipeTimers(step).length > 0);
    const scheduled = native && pending.length > 0 && pending.every(t => info?.armed?.includes(t.token));
    const change = patch => save({ ...state, ...patch });
    useEffect(() => {
        const el = modal.current, overflow = document.body.style.overflow;
        el.showModal();
        document.body.style.overflow = 'hidden';
        return () => { el.close(); document.body.style.overflow = overflow; };
    }, []);
    useEffect(() => { modal.current.scrollTop = 0; }, [page]);
    useEffect(() => { if (running) {
        const tick = setInterval(() => setNow(Date.now()), 400);
        return () => clearInterval(tick);
    } }, [running]);
    function timer(id, t) {
        const next = { ...timers };
        if (t) {
            if (native) {
                t.token = timerToken();
                arm(t, meal);
            }
            next[id] = t;
        }
        else {
            if (next[id]?.token)
                command('cancel', { token: next[id].token });
            delete next[id];
        }
        setNow(Date.now());
        change({ timers: next });
    }
    return React.createElement("dialog", { ref: modal, className: "cooking-room", "aria-label": 'Cooking ' + meal.name, onCancel: e => { e.preventDefault(); quit(); } },
        React.createElement("div", { className: "cook-main" },
            React.createElement("div", { className: "cook-top" },
                React.createElement("span", { className: "shire-eyebrow" },
                    "At the hearth \u00B7 ",
                    meal.yieldCount,
                    " portions"),
                React.createElement("button", { className: "quiet-button", onClick: quit }, "Save & close")),
            React.createElement("h2", null, meal.name),
            page === 0 && meal.methods ? React.createElement(CookingMethodPicker, { meal: meal, inCook: true }) :
                meal.methodName && React.createElement("span", { className: "cook-device" },
                    meal.methodName,
                    meal.parallel ? ' · Two zones' : ''),
            React.createElement("div", { className: "cook-progress" }, Array.from({ length: end + 1 }, (_, i) => React.createElement("span", { key: i, className: i <= page ? 'filled' : '' }))),
            Object.entries(timers).map(([id, t]) => {
                const seconds = Math.max(0, Math.ceil((t.until - now) / 1000));
                return React.createElement("div", { key: id, className: 'cook-clock' + (seconds ? '' : ' finished') },
                    React.createElement("span", null,
                        "Step ",
                        t.step,
                        " \u00B7 ",
                        t.label),
                    React.createElement("b", { role: seconds ? 'timer' : 'alert' }, seconds ? clockText(seconds) : 'Check now'),
                    React.createElement("button", { className: "quiet-button", onClick: () => timer(id, null) }, seconds ? 'Cancel' : 'Dismiss'));
            }),
            page === 0 ? React.createElement(React.Fragment, null,
                React.createElement("h3", null, "Gather your ingredients"),
                !meal.methods && meal.timing?.advancePrep && React.createElement("p", { className: "table-outlook" }, meal.timing.advancePrep),
                meal.ingredients.map((i, n) => React.createElement("label", { className: "cook-check", key: n },
                    React.createElement("input", { type: "checkbox", checked: !!checked[n], onChange: () => change({ checked: { ...checked, [n]: !checked[n] } }) }),
                    React.createElement("span", null, i.item)))) : page === end ? React.createElement(React.Fragment, null,
                React.createElement("h3", null, "Time to serve"),
                React.createElement("p", { className: "cook-instruction" }, meal.serving?.comparison || meal.serving?.shares || 'Divide into ' + meal.yieldCount + ' equal portions.'),
                React.createElement("p", null, meal.serving?.instructions)) : React.createElement(React.Fragment, null,
                React.createElement("h3", null,
                    "Step ",
                    page,
                    " of ",
                    end - 1),
                React.createElement("p", { className: "cook-instruction" }, step),
                React.createElement("div", { className: "table-actions" }, recipeTimers(step).map((t, n) => {
                    const id = page + '_' + n;
                    return React.createElement("button", { className: "shire-button", key: id, disabled: !!timers[id], onClick: () => timer(id, { until: Date.now() + t.seconds * 1000, step: page, label: t.label }) },
                        timers[id] ? 'Running' : 'Start timer',
                        " \u00B7 ",
                        t.label);
                })),
                ingredientsAtStep(meal, step).length > 0 && React.createElement("div", { className: "table-outlook" },
                    React.createElement("b", null, "In this step \u00B7 recipe totals"),
                    ingredientsAtStep(meal, step).map(i => React.createElement("p", { key: i.foodKey }, i.item))),
                React.createElement("details", null,
                    React.createElement("summary", null, "All ingredients"),
                    meal.ingredients.map((i, n) => React.createElement("p", { key: n }, i.item)))),
            React.createElement("div", { className: "cook-footer" },
                React.createElement("div", { className: "table-actions" },
                    page > 0 && React.createElement("button", { className: "shire-button", onClick: () => change({ page: page - 1 }) }, "Back"),
                    React.createElement("button", { className: "shire-button selected", disabled: page === end && running, onClick: () => page === end ? finish() : change({ page: page + 1 }) }, page === end ? 'Finish cooking' : page === 0 ? 'Start cooking' : page === end - 1 ? 'Serve' : 'Next step')),
                needsSetup ? React.createElement(TimerAccess, null) : React.createElement("small", null,
                    lit ? 'Screen stays awake' : 'Screen follows your device settings',
                    " \u00B7 ",
                    pending.length ?
                        scheduled ? (info.silent ? 'Silent background alerts on.' : 'Background alerts on.') +
                            (info.floating === 'on' ? ' Switch apps to see the timer.' : ' You can close Cook.') :
                            'Keep this view open for timer alerts.' : isReview ? 'Progress lasts until refresh.' : 'Progress saved on this device.'),
                native && pending.length > 0 && React.createElement(FloatingTimerControl, null),
                page === end && running && React.createElement("small", null, "Dismiss or cancel timers to finish."),
                volatile && React.createElement("small", null, "Storage unavailable. Keep this tab open."))));
}
;
const kitchenResults = { made: 'Made as written', changed: 'Made with changes', missed: 'Didn’t make' };
const cookingKey = (week, meal, person) => 'cooked/' + week + '/' + person + '_' + meal.id;
function cookingRecord(week, meal, person, form) {
    const missed = form.result === 'missed' || !form.result;
    return { kind: 'cooked', id: cookingKey(week, meal, person), person, recipe: meal.id,
        name: meal.name, source: meal.swap?.original || meal.name, option: meal.swap?.selected || '',
        day: meal.day || 'Batch prep', guests: meal.guests || 0, portions: meal.yieldCount || 1, result: form.result, notes: form.result ? form.notes.trim() : '',
        repeat: missed ? '' : form.repeat, reheat: missed ? '' : form.reheat,
        minutes: missed || form.minutes === '' ? null : Number(form.minutes) };
}
function KitchenLog({ meal, home, close }) {
    const w = home.current.id, p = home.person, key = cookingKey(w, meal, p);
    const record = home.rows[key];
    const [data, edit] = useState(() => ({ result: record?.result || '', repeat: record?.repeat || '',
        reheat: record?.reheat || '', minutes: record?.minutes ?? '', notes: record?.notes || '' }));
    const field = (key, value) => edit({ ...data, [key]: value });
    const save = f => { home.save(cookingRecord(w, meal, p, f)); close(); };
    if (!p)
        return React.createElement("div", { className: "table-form" }, "Choose Jake or Laine in Settings \u2192 Meal feedback first.");
    return React.createElement("form", { className: "table-form", onSubmit: e => { e.preventDefault(); save(data); } },
        React.createElement("strong", null,
            p,
            " \u00B7 What we made"),
        meal.swap?.selected && React.createElement("p", null,
            "The substitution is included automatically. Original dish \u00B7 ",
            meal.swap.original),
        record?.result && record.name !== meal.name && React.createElement("p", null,
            "Saving will replace your earlier entry for ",
            record.name,
            "."),
        React.createElement("div", { className: "table-actions" }, Object.entries(kitchenResults).map(([key, label]) => React.createElement("button", { type: "button", key: key, className: 'shire-button' + (data.result === key ? ' selected' : ''), "aria-pressed": data.result === key, onClick: () => field('result', key) }, label))),
        data.result && React.createElement(React.Fragment, null,
            React.createElement("label", null,
                data.result === 'changed' ? 'What did you change?' : 'Planning notes',
                " ",
                React.createElement("small", null, "Optional"),
                React.createElement("textarea", { maxLength: 800, rows: 3, value: data.notes, placeholder: data.result === 'changed' ? 'Left out cheese and added extra-hot green chile.' : 'Anything to remember next time?', onChange: e => field('notes', e.target.value) })),
            data.result !== 'missed' && React.createElement("div", { className: "table-grid" },
                React.createElement("label", null,
                    "Make again?",
                    React.createElement("select", { value: data.repeat, onChange: e => field('repeat', e.target.value) },
                        React.createElement("option", { value: "" }, "Undecided"),
                        React.createElement("option", { value: "yes" }, "Yes"),
                        React.createElement("option", { value: "no" }, "No"))),
                React.createElement("label", null,
                    "Reheated well?",
                    React.createElement("select", { value: data.reheat, onChange: e => field('reheat', e.target.value) },
                        React.createElement("option", { value: "" }, "Unknown"),
                        React.createElement("option", { value: "yes" }, "Yes"),
                        React.createElement("option", { value: "no" }, "No"))),
                React.createElement("label", null,
                    "Actual minutes",
                    React.createElement("input", { type: "number", min: "1", max: "1440", value: data.minutes, placeholder: "Optional", onChange: e => field('minutes', e.target.value) })))),
        React.createElement("small", null,
            isReview ? 'Preview notes stay in this tab.' : 'Shared with your household for future menus.',
            " Notes leave the shopping list and estimated nutrition unchanged."),
        React.createElement("div", { className: "table-actions" },
            React.createElement("button", { className: "shire-button selected", disabled: !data.result }, "Save notes"),
            React.createElement("button", { className: "quiet-button", type: "button", onClick: close }, "Cancel"),
            record?.result && React.createElement("button", { className: "quiet-button", type: "button", onClick: () => save({ result: '' }) }, "Remove entry")));
}
function kitchenHistory(rows) {
    return Object.values(rows).filter(r => r.kind === 'cooked' && r.result).sort((a, b) => fbTime(b) - fbTime(a));
}
function savedDish(row, weeks, db) {
    if (row.result === 'missed')
        return null;
    const w = weeks?.find(w => w.id === row.id.split('/')[1]);
    if (!w?.guestServingVersion)
        return null;
    const m = [...calendarMeals(w), w.jakeLunch, ...(w.jakePlannedExtras || []), ...w.laineChoices.flatMap(s => s.options)]
        .find(m => m?.id === row.recipe && m.name === row.source);
    if (!m?.guestPlan)
        return null;
    let selected = m;
    if (row.option) {
        const option = swapChoices(m).find(o => o.id === row.option);
        if (!option || !option.changes.every(([, to]) => db?.[alternateFoods[to][0]]))
            return null;
        selected = substituteMeal(m, option, db);
    }
    if (m.batchDays && row.portions !== m.batchDays + row.guests) {
        const count = row.portions - row.guests;
        if (count < 1)
            return null;
        const factor = count / m.batchDays;
        selected = { ...m, batchDays: count, guestPlan: { ...m.guestPlan, baseCount: count, perGuest: 1 / count },
            ingredients: m.ingredients.map(i => ({ ...i, quantity: i.quantity * factor, displayQuantity: i.displayQuantity * factor })) };
    }
    return scaleForTable(selected, row.guests);
}
function KitchenHistory({ week }) {
    const home = useContext(HouseholdContext);
    const logs = kitchenHistory(home.rows).filter(r => !week || r.id.split('/')[1] === week);
    if (!logs.length)
        return null;
    return React.createElement("details", { className: "choice-card" },
        React.createElement("summary", null,
            "What we made \u00B7 ",
            logs.length),
        logs.map(r => {
            const dish = savedDish(r, home.sourceWeeks, home.db);
            return React.createElement("div", { className: "table-outlook", key: r.id },
                React.createElement("small", null,
                    r.id.split('/')[1],
                    " \u00B7 ",
                    r.day,
                    " \u00B7 ",
                    r.person),
                React.createElement("h4", null, r.name),
                r.option && React.createElement("p", null,
                    "Instead of ",
                    r.source),
                React.createElement("p", null,
                    kitchenResults[r.result],
                    r.minutes ? ' · ' + r.minutes + ' min' : '',
                    r.repeat ? ' · Make again? ' + r.repeat : '',
                    r.reheat ? ' · Reheated well? ' + r.reheat : ''),
                r.notes && React.createElement("p", null, r.notes),
                dish && React.createElement("details", null,
                    React.createElement("summary", null,
                        "See the recipe \u00B7 ",
                        dish.yieldCount,
                        " portions"),
                    React.createElement("small", null, "Includes selected swaps. Use the notes above for any other changes."),
                    React.createElement(ShireRecipeDetails, { meal: dish })));
        }));
}
// Transparent scoring on exact dish names. Only credit named ratings to a cook.
// Recency fades over six menu weeks and a skipped dish isn't a negative review.
function tasteFeatures(r) {
    // Broth and bouillon do not identify the main protein of a soup.
    const ingredients = (r.obj.ingredients || []).map(i => i.itemName || i.item || '').filter(t => !/(broth|stock|bouillon)/i.test(t));
    const text = fbNorm([r.name, ...ingredients].join(' '));
    const tags = ['lemon', 'caper', 'dijon', 'ginger', 'sesame', 'chile', 'chipotle', 'mushroom', 'cabbage', 'parmesan',
        'roasted', 'skillet', 'chowder', 'soup', 'grilled', 'shrimp', 'salmon', 'cod', 'pork', 'chicken', 'turkey', 'steak', 'beef', 'lamb'];
    return tags.filter(t => new RegExp('\\b' + t + 's?\\b').test(text));
}
function rankDishes(recipes, rows, ratings, person) {
    // The W48 rating was explicitly for the no-cheese, green chile version.
    const modified = ratings.find(f => f.week === '2026-W48' && f.rater === 'Jake' && f.meal === 'Week 48 work lunch (modified)');
    const people = ['Jake', 'Laine'], history = kitchenHistory(rows);
    const profiles = { Jake: {}, Laine: {} };
    const scored = recipes.map(r => {
        var _a;
        const key = fbNorm(r.name), latest = {}, logs = history.filter(h => fbNorm(h.name) === key);
        for (const f of ratings)
            if (fbNorm(f.meal) === key && people.includes(f.rater) && Number.isFinite(f.rating)) {
                if (!latest[f.rater] || fbTime(f) > fbTime(latest[f.rater]))
                    latest[f.rater] = f;
            }
        const variant = modified && r.lastId === '2026-W48' && r.name === 'Creamy Chipotle-Style Chicken Thighs, Bell Peppers, Cheddar & Broccoli';
        if (variant)
            latest.Jake = modified;
        const signals = {}, features = tasteFeatures(r);
        for (const p of people) {
            const log = logs.find(h => h.person === p && h.result !== 'missed');
            const star = !!rows[favoriteId(p, r.name)]?.starred;
            const rating = latest[p]?.rating;
            const likes = log?.repeat === 'yes' || star || rating >= 8;
            const veto = log?.repeat === 'no' || (rating != null && rating <= 4 && !star);
            const weight = (star ? 4 : 0) + (rating == null ? 0 : rating - 6) + (log?.repeat === 'yes' ? 4 : log?.repeat === 'no' ? -7 : 0);
            signals[p] = { likes: likes && !veto, veto, weight, rating, star, log };
            for (const tag of features) {
                if (!weight)
                    continue;
                const a = (_a = profiles[p])[tag] ?? (_a[tag] = { n: 0, total: 0 });
                a.n++;
                a.total += weight;
            }
        }
        return { ...r, signals, logs, features, variant: variant ? 'Jake rated the version without cheese, with extra-hot Bueno green chile.' : '' };
    });
    return scored.map(r => {
        const who = people.includes(person) ? [person] : people;
        const both = people.every(p => r.signals[p].likes);
        const avoid = who.some(p => r.signals[p].veto);
        const batch = r.category === 'Lunch' && (r.obj.batchDays > 1 || /work lunch|meal prep|pack .*container/i.test(r.obj.note || ''));
        const reheats = who.some(p => r.signals[p].log?.reheat === 'yes') && !who.some(p => r.signals[p].log?.reheat === 'no');
        const loved = who.some(p => r.signals[p].likes);
        const gap = r.weeksAgo;
        const reasons = [];
        let score = both ? 4 : loved ? 2 : 0;
        for (const p of who) {
            const s = r.signals[p];
            score += s.weight;
            if (s.rating != null)
                reasons.push(p + ' ' + s.rating + '/10');
            if (s.star)
                reasons.push(p + '’s favorite');
            if (s.log?.repeat === 'yes')
                reasons.push(p + ' would repeat');
            if (s.log?.repeat === 'no')
                reasons.push(p + ' would skip');
            const matches = r.features.filter(t => profiles[p][t]?.n >= 2 && profiles[p][t].total / profiles[p][t].n >= 1).slice(0, 2);
            if (matches.length && !s.likes && !s.veto && s.rating == null) {
                score += 0.6 * matches.length;
                reasons.push(p + ' rated similar dishes highly (' + matches.join(', ') + ')');
            }
        }
        if (reheats) {
            score += 1;
            reasons.push('Reheats well');
        }
        else if (batch)
            reasons.push('Batch lunch');
        const durations = who.map(p => r.signals[p].log?.minutes).filter(Boolean);
        if (durations.length)
            reasons.push('Last cook · ' + durations[0] + ' min');
        score -= Math.max(0, 6 - gap) * 1.2;
        if (gap === 0)
            reasons.push('On this menu');
        else if (gap >= 1)
            reasons.push(gap + (gap === 1 ? ' week' : ' weeks') + ' since last planned');
        return { ...r, both, reheats: !avoid && (reheats || batch && !who.some(p => r.signals[p].log?.reheat === 'no')), reasons, score, worth: loved && !avoid && gap >= 3,
            suggest: gap > 0 && !avoid && score > 0, rested: gap >= 6 };
    });
}
function TasteSelector({ filter, setFilter, person, setPerson }) {
    return React.createElement("details", { className: "choice-card taste-box" },
        React.createElement("summary", null,
            "Recipe suggestions",
            filter ? ' · ' + filter : ''),
        React.createElement("div", { className: "table-form" },
            React.createElement("div", { className: "table-actions" }, ['Together', 'Jake', 'Laine'].map(p => React.createElement("button", { type: "button", key: p, className: 'shire-button' + (person === p ? ' selected' : ''), onClick: () => setPerson(p) }, p))),
            React.createElement("div", { className: "table-actions" },
                ['Recommended', 'Loved by both', 'Worth revisiting', 'Good for meal prep', '6+ weeks since planned'].map(f => React.createElement("button", { type: "button", key: f, className: 'shire-button' + (filter === f ? ' selected' : ''), "aria-pressed": filter === f, onClick: () => setFilter(f === filter ? '' : f) }, f)),
                filter && React.createElement("button", { className: "quiet-button", onClick: () => setFilter('') }, "Clear")),
            React.createElement("small", null, "Ratings, favorites and repeat votes guide suggestions. Recently planned meals rank lower. Meal prep includes batch lunches and dishes that reheated well. Recommendations show up to eight picks from the keto weeks. Loved by both always checks both cooks.")));
}
;
// Search whole baskets, including pairs of variations
// that save nothing on their own. Render the chosen basket with projectMenu.
function budgetBaseline(home) {
    const week = home.current;
    const items = [...week.shoppingItems, ...releasedPurchases(home.raw, week, home.rows).map(i => priceForPlan(i, week.id, home.rows))];
    const { checks } = shoppingSnapshot({ ...week, shoppingItems: items }, home.rows);
    let committed = 0;
    for (const i of items) {
        const m = provisionState(i, checks[i.id]);
        if (!m.covered || i.packSpec.pantry)
            continue;
        const spec = i.packSpec;
        const packs = Math.max(0, Math.ceil((m.covered - spec.stock) / spec.packQty - 1e-6));
        committed += Math.round(packs * spec.price * 100);
    }
    const remaining = provisionSummary(week, checks).estimate.remaining;
    return { checks, committed: committed / 100, remaining, total: roundMoney(committed / 100 + remaining) };
}
function budgetTrial(home, changes) {
    const rows = { ...home.rows };
    for (const r of changes)
        rows[r.id] = r;
    return projectMenu(home.raw, home.portions, rows, home.db);
}
function searchBaskets(home, target) {
    const baseline = budgetBaseline(home), w = home.current;
    const items = new Map(w.shoppingItems.map(i => [i.id, i]));
    const plans = [];
    for (const meal of calendarMeals(w)) {
        if (!meal.swap)
            continue;
        const choices = [];
        for (const option of [{ id: '', label: 'Original' }, ...meal.swap.options]) {
            if (option.id === meal.swap.selected)
                continue;
            const change = cardChoice(meal, option.id);
            const trial = budgetTrial(home, [change]), other = findPlate(trial, meal.id);
            const diff = {};
            for (const i of meal.ingredients)
                diff[i.foodKey] = (diff[i.foodKey] || 0) - i.displayQuantity;
            for (const i of other.ingredients)
                diff[i.foodKey] = (diff[i.foodKey] || 0) + i.displayQuantity;
            for (const [key, n] of Object.entries(diff))
                if (Math.abs(n) < 1e-7)
                    delete diff[key];
            for (const i of trial.shoppingItems)
                if (!items.has(i.id))
                    items.set(i.id, { ...i, recipeQuantity: 0 });
            choices.push({ change, diff, meal, other });
        }
        if (choices.length)
            plans.push(choices);
    }
    const entries = [...items.values()].filter(i => !i.packSpec.pantry);
    const qty = Object.fromEntries(entries.map(i => [i.id, i.recipeQuantity]));
    const cost = () => {
        let cents = Math.round(baseline.committed * 100);
        for (const i of entries) {
            const m = baseline.checks[i.id], s = i.packSpec;
            const have = typeof m === 'number' ? m : m?.unit === i.unit ? m.covered : s.stock;
            const packs = Math.max(0, Math.ceil((qty[i.id] - have) / s.packQty - 1e-9));
            cents += Math.round(packs * s.price * 100);
        }
        return cents / 100;
    };
    let count = 0, cut = false, lowest = baseline.total, chosen = [], best = baseline.total;
    const stack = [], byCount = new Map();
    function visit(n) {
        if (count >= 50000) {
            cut = true;
            return;
        }
        if (n === plans.length) {
            count++;
            const total = cost();
            lowest = Math.min(lowest, total);
            if (total < (byCount.get(stack.length)?.total ?? baseline.total))
                byCount.set(stack.length, { total, options: [...stack] });
            const better = best > target ? total < best || (total === best && stack.length < chosen.length) :
                total <= target && (stack.length < chosen.length || stack.length === chosen.length && total < best);
            if (better) {
                best = total;
                chosen = [...stack];
            }
            return;
        }
        visit(n + 1);
        for (const option of plans[n]) {
            if (cut)
                break;
            stack.push(option);
            for (const [k, d] of Object.entries(option.diff))
                qty[k] = (qty[k] || 0) + d;
            visit(n + 1);
            for (const [k, d] of Object.entries(option.diff))
                qty[k] -= d;
            stack.pop();
        }
    }
    visit(0);
    const alternatives = [...byCount.values()].filter(a => a.options.length < chosen.length &&
        ![...byCount.values()].some(b => b.options.length < a.options.length && b.total <= a.total));
    return { chosen, best, lowest, count, cut, alternatives: alternatives.sort((a, b) => a.options.length - b.options.length) };
}
function budgetImpact(week) {
    const meals = calendarMeals(week).filter(m => !m.unplanned);
    const proteins = new Set(meals.flatMap(m => m.ingredients.filter(i => ['chicken', 'groundchicken', 'loin', 'turkey', 'cod', 'shrimp', 'salmon', 'ribeye', 'steak', 'lamb', 'sausage'].includes(i.foodKey)).map(i => i.foodKey)));
    let spare = 0;
    for (const i of week.shoppingItems) {
        const s = i.packSpec;
        if (s.pantry || !s.gramsPerUnit)
            continue;
        const need = Math.max(0, i.recipeQuantity - s.stock);
        spare += (Math.ceil(need / s.packQty - 1e-9) * s.packQty - need) * s.gramsPerUnit;
    }
    const counts = {};
    for (const m of meals)
        for (const i of m.ingredients)
            if (proteins.has(i.foodKey)) {
                counts[i.foodKey] = (counts[i.foodKey] || 0) + 1;
            }
    const repeat = Object.entries(counts).filter(([, n]) => n >= 3).map(([key, n]) => (alternateFoods[key]?.[1] || week.shoppingItems.find(i => i.id === key)?.itemName || key) + ' · ' + n + ' shared meals');
    return { repeat, working: meals.reduce((s, m) => s + (m.timing?.workingMinutes || 0), 0), spare: Math.round(spare), variety: proteins.size };
}
function BudgetPanel() {
    const home = useContext(HouseholdContext);
    const [open, show] = useState(false), [undo, setUndo] = useState(null);
    return React.createElement("details", { className: "choice-card budget-panel", onToggle: e => show(e.currentTarget.open) },
        React.createElement("summary", null,
            "Try a grocery budget",
            isReview && React.createElement("span", null, " \u00B7 Preview")),
        open && React.createElement(BudgetForm, { home: home, undo: undo, setUndo: setUndo }));
}
function BudgetForm({ home, undo, setUndo }) {
    const week = home.current;
    const [input, set] = useState(String(week.budget.targetHigh)), [run, search] = useState(null), [off, exclude] = useState([]);
    const baseline = budgetBaseline(home);
    const result = useMemo(() => run === null ? null : searchBaskets(home, run), [run, week, home.rows]);
    const [limit, pick] = useState(0);
    const chosen = result?.alternatives.find(a => a.options.length === limit)?.options || result?.chosen || [];
    const selected = chosen.filter(x => !off.includes(x.change.id));
    const trial = selected.length ? budgetTrial(home, selected.map(x => x.change)) : week;
    const left = provisionSummary(trial, shoppingSnapshot(trial, home.rows).checks).estimate.remaining;
    const estimate = roundMoney(left + baseline.committed);
    const savings = roundMoney(baseline.total - estimate);
    const now = budgetImpact(week), after = budgetImpact(trial);
    const safe = undo?.every(({ change }) => home.rows[change.id]?.option === change.option);
    function apply() {
        setUndo(selected.map(({ change, meal }) => ({ change, previous: cardChoice(meal, meal.swap.selected) })));
        home.saveMany(selected.map(o => o.change));
        search(null);
        exclude([]);
    }
    return React.createElement("div", { className: "table-form" },
        React.createElement("form", { className: "table-actions", onSubmit: e => { e.preventDefault(); exclude([]); pick(0); search(+input); } },
            React.createElement("label", null,
                "Weekly budget ($)",
                React.createElement("input", { required: true, min: "0", max: "100000", type: "number", step: "0.01", value: input, onChange: e => { set(e.target.value); search(null); } })),
            React.createElement("button", { className: "shire-button selected" }, "Compare menus")),
        React.createElement("p", null,
            "Current estimate ",
            React.createElement("b", null, cash(baseline.total)),
            baseline.committed > 0 ? ' · ' + cash(baseline.committed) + ' in checked packs included' : ''),
        React.createElement("small", null, "Find the fewest changes to meet your budget, or the lowest estimate if it\u2019s out of reach. Uses whole packs and supported swaps. Excludes the buffer, optional restocks and extras."),
        undo && React.createElement("div", { className: "table-outlook", role: "status" }, safe ? React.createElement(React.Fragment, null,
            "Changes applied. ",
            React.createElement("button", { className: "quiet-button", onClick: () => { home.saveMany(undo.map(o => o.previous)); setUndo(null); search(null); } }, "Undo budget changes")) : 'A substitution changed again. Review it on its meal card.'),
        result && React.createElement(React.Fragment, null,
            React.createElement("div", { className: "table-outlook", role: "status" },
                React.createElement("small", null,
                    "Compared ",
                    result.count.toLocaleString(),
                    " menus",
                    result.cut ? ' · search limit reached' : ''),
                React.createElement("h3", null,
                    cash(estimate),
                    " \u00B7 ",
                    savings >= 0 ? 'save ' : 'add ',
                    cash(Math.abs(savings))),
                React.createElement("p", null,
                    estimate > run ? cash(estimate - run) + ' over budget' : cash(run - estimate) + ' under budget',
                    " \u00B7 ",
                    cash(left),
                    " left to buy"),
                result.lowest > run && React.createElement("p", null,
                    "Lowest estimate found \u00B7 ",
                    cash(result.lowest),
                    ". The remaining gap needs changes beyond these swaps.")),
            result.alternatives.length > 0 && React.createElement("div", { className: "table-actions", "aria-label": "Compare fewer changes" }, [...result.alternatives, { total: result.best, options: result.chosen }].map(a => React.createElement("button", { type: "button", key: a.options.length, className: 'shire-button' + (chosen === a.options ? ' selected' : ''), onClick: () => { pick(a.options === result.chosen ? 0 : a.options.length); exclude([]); } },
                a.options.length,
                " ",
                a.options.length === 1 ? 'swap' : 'swaps',
                " \u00B7 ",
                cash(a.total)))),
            !chosen.length && React.createElement("p", null, baseline.total <= run ? 'Your current menu already fits.' : 'No tested combination lowers this cart.'),
            chosen.map(({ meal, other, change }) => React.createElement("label", { key: change.id, className: "budget-option" },
                React.createElement("input", { type: "checkbox", checked: !off.includes(change.id), onChange: e => exclude(e.target.checked ? off.filter(id => id !== change.id) : [...off, change.id]) }),
                React.createElement("span", null,
                    React.createElement("b", null, meal.day),
                    React.createElement("small", null, meal.name),
                    other.name))),
            selected.length > 0 && React.createElement(React.Fragment, null,
                React.createElement("div", { className: "table-grid" },
                    React.createElement("p", null,
                        "Hands-on time",
                        React.createElement("b", null, signedQty(after.working - now.working, 'min'))),
                    React.createElement("p", null,
                        "Meat & fish types",
                        React.createElement("b", null,
                            now.variety,
                            " \u2192 ",
                            after.variety)),
                    React.createElement("p", null,
                        "Spare pack weight",
                        React.createElement("b", null, signedQty(after.spare - now.spare, 'g')))),
                after.repeat.length > 0 && React.createElement("p", null,
                    React.createElement("strong", null, "On repeat"),
                    " \u00B7 ",
                    after.repeat.join(' · ')),
                React.createElement("small", null, "Spare weight estimates unused ingredients from whole packs. Leftovers may be useful."),
                [...new Set(selected.map(o => o.meal.date))].map(date => {
                    const m = selected.find(o => o.meal.date === date).meal;
                    return React.createElement("div", { key: date, className: "budget-day" },
                        React.createElement("strong", null, week.plannedDays[week.dayDates.indexOf(date)]),
                        ['jake', 'laine'].map(p => {
                            const before = dayProtein(week, m, p), a = dayProtein(trial, m, p), gap = proteinTarget(home.rows) - a.protein;
                            return React.createElement("p", { key: p },
                                p === 'jake' ? 'Jake' : 'Laine',
                                " \u00B7 ",
                                signedQty(a.cal - before.cal, 'kcal'),
                                " \u00B7 ",
                                signedQty(a.protein - before.protein, 'g protein'),
                                " \u00B7 ",
                                signedQty(a.carbs - before.carbs, 'g net'),
                                !a.complete ? ' · partial day' : p === 'jake' ? ' · ' + Math.abs(gap).toFixed(1) + ' g ' + (gap > 0 ? 'under' : 'over') + ' your ' + proteinTarget(home.rows) + ' g target before shakes' : '');
                        }));
                }),
                React.createElement("div", { className: "table-actions" },
                    React.createElement("button", { className: "shire-button selected", disabled: savings <= 0, onClick: apply },
                        "Apply ",
                        selected.length === 1 ? 'this swap' : selected.length + ' swaps'),
                    React.createElement("button", { className: "quiet-button", onClick: () => search(null) }, "Keep current menu")))));
}
;
// Never put image content in a feedback record, persistent browser storage or a URL.
function readReceiptPhoto(file) {
    if (!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(file.type) || file.size > 25000000)
        throw Error('Choose a photo under 25 MB. JPEG or PNG works best.');
    return new Promise((resolve, reject) => {
        const src = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            URL.revokeObjectURL(src);
            if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 60000000) {
                reject(Error('Take a smaller photo, or split a long receipt into sections.'));
                return;
            }
            resolve(image);
        };
        image.onerror = () => { URL.revokeObjectURL(src); reject(Error('This photo could not be read. Try a JPEG or PNG.')); };
        image.src = src;
    });
}
async function prepareReceipt(image, top, bottom) {
    const w = image.naturalWidth, h = image.naturalHeight;
    const y = Math.round(h * top / 100), height = h - y - Math.round(h * bottom / 100);
    if (height <= 0)
        throw Error('Check the crop.');
    const canvas = document.createElement('canvas');
    const size = Math.min(1, 3000 / Math.max(w, height));
    for (const [ratio, quality] of [[1, .9], [1, .75], [.82, .75], [.64, .7]]) {
        canvas.width = Math.max(1, Math.round(w * size * ratio));
        canvas.height = Math.max(1, Math.round(height * size * ratio));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, y, w, height, 0, 0, canvas.width, canvas.height);
        const photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (photo && photo.type === 'image/jpeg' && photo.size > 0 && photo.size <= 1200000)
            return photo;
    }
    throw Error('Take a closer photo of each section separately.');
}
function ReceiptImage({ blob }) {
    const [url, setUrl] = useState('');
    useEffect(() => {
        const src = URL.createObjectURL(blob);
        setUrl(src);
        return () => URL.revokeObjectURL(src);
    }, [blob]);
    return url ? React.createElement("div", { className: "receipt-image" },
        React.createElement("img", { src: url, alt: "Receipt for review" })) : null;
}
async function receiptRequest(config, week, method = 'GET', id = '', body) {
    if (isReview || !config.url?.startsWith('https://') || !config.code || !config.person)
        throw Error('Connect in Settings → Meal feedback first.');
    const route = config.url.replace(/\/+$/, '') + '/receipts/' + week + (id ? '/' + id : '');
    const headers = { Authorization: 'Bearer ' + config.code, 'X-Shire-Cook': config.person };
    if (body)
        headers['Content-Type'] = 'image/jpeg';
    const result = await fetch(route, { method, body, headers, credentials: 'omit', redirect: 'error',
        cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000) });
    if (!result.ok)
        throw Error('Receipt request failed');
    if (id && method === 'GET') {
        if (result.headers.get('Content-Type') !== 'image/jpeg')
            throw Error();
        return result.blob();
    }
    const data = await result.json();
    if (data.person !== config.person)
        throw Error();
    return data;
}
function ReceiptPanel({ week }) {
    const { config } = useContext(FeedbackContext);
    const [open, setOpen] = useState(false);
    return React.createElement("details", { className: "choice-card receipt-panel", onToggle: e => setOpen(e.currentTarget.open) },
        React.createElement("summary", null, "Grocery receipts"),
        open && React.createElement(ReceiptInbox, { key: week + '-' + (config.person || 'local'), week: week, config: config }));
}
function ReceiptInbox({ week, config }) {
    const [list, setList] = useState([]), [ready, setReady] = useState(false);
    const [image, setImage] = useState(null), [shot, setShot] = useState(null);
    const [top, setTop] = useState(0), [bottom, setBottom] = useState(0);
    const [busy, setBusy] = useState(false), [note, setNote] = useState('');
    const [view, setView] = useState(null), [remove, setRemove] = useState('');
    const connected = !isReview && !!(config.person && config.code && config.url);
    const camera = useRef(null), file = useRef(null), active = useRef(config);
    active.current = config;
    async function refresh() {
        if (!connected)
            return;
        setBusy(true);
        try {
            const data = await receiptRequest(config, week);
            if (active.current !== config)
                return;
            setReady(data.ready === true);
            setList(data.receipts);
            setNote(data.ready ? '' : 'Private receipt review hasn’t been set up yet.');
        }
        catch {
            setReady(false);
            setNote('Couldn’t reach the private inbox. Check Settings → Meal feedback or retry.');
        }
        finally {
            setBusy(false);
        }
    }
    useEffect(() => { setReady(false); setList([]); setView(null); refresh(); }, [config, week]);
    async function choose(e) {
        const picked = e.target.files?.[0];
        if (!picked)
            return;
        e.target.value = '';
        setBusy(true);
        setNote('');
        setView(null);
        try {
            const next = await readReceiptPhoto(picked);
            setTop(0);
            setBottom(0);
            setShot(null);
            setImage(next);
        }
        catch (err) {
            setNote(err.message);
        }
        finally {
            setBusy(false);
            globalThis.ShireMobile?.discardPhoto();
        }
    }
    useEffect(() => {
        if (!image)
            return;
        let cancelled = false;
        setShot(null);
        const timer = setTimeout(async () => {
            try {
                const blob = await prepareReceipt(image, top, bottom);
                if (!cancelled)
                    setShot({ blob, id: isReview ? 'preview' : crypto.randomUUID().replaceAll('-', '') });
            }
            catch {
                if (!cancelled)
                    setNote('Couldn’t prepare this photo. Try a smaller section.');
            }
        }, 130);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [image, top, bottom]);
    function clear() { setShot(null); setImage(null); setNote(''); }
    async function send() {
        if (!shot || !connected || !ready || busy)
            return;
        setBusy(true);
        setNote('Sending photo…');
        try {
            const { receipt } = await receiptRequest(config, week, 'POST', shot.id, shot.blob);
            if (receipt?.id !== shot.id || active.current !== config)
                throw Error();
            setList(prev => [receipt, ...prev.filter(r => r.id !== receipt.id)]);
            clear();
            setNote('Sent for review. Add another photo if needed.');
        }
        catch {
            setNote('No confirmation received. Retry this photo or refresh the inbox to check.');
        }
        finally {
            setBusy(false);
        }
    }
    async function manage(id, action) {
        setBusy(true);
        setNote('');
        try {
            const data = await receiptRequest(config, week, action, id);
            if (active.current !== config)
                return;
            if (action === 'GET')
                setView({ id, blob: data });
            else if (data.removed === id) {
                setView(null);
                setRemove('');
                setList(old => old.filter(r => r.id !== id));
                setNote('Removed from the inbox.');
            }
        }
        catch {
            setNote('Couldn’t complete that request. Refresh the inbox and try again.');
        }
        finally {
            setBusy(false);
        }
    }
    return React.createElement("div", null,
        React.createElement("p", { className: "muted" }, isReview ? 'Preview only. Photos stay on this device and disappear when you close this panel.' :
            'Jake, Laine and the meal planner can review sent photos for 14 days. Sending a photo won’t change your pantry or prices.'),
        React.createElement("p", { className: "muted" }, "Cover payment details, loyalty IDs and barcodes. For long receipts, take overlapping photos and include the final total."),
        !connected && !isReview && React.createElement("p", { className: "muted" }, "Connect your name and access code in Settings \u2192 Meal feedback to send photos."),
        React.createElement("input", { hidden: true, type: "file", ref: camera, capture: "environment", accept: "image/*", onChange: choose }),
        React.createElement("input", { hidden: true, type: "file", ref: file, accept: "image/*", onChange: choose }),
        React.createElement("div", { className: "button-row" },
            React.createElement("button", { className: "shire-button", disabled: busy, onClick: () => camera.current.click() }, image ? 'Retake' : 'Take photo'),
            React.createElement("button", { className: "shire-button", disabled: busy, onClick: () => file.current.click() }, "Choose photo"),
            connected && React.createElement("button", { className: "quiet-button", disabled: busy, onClick: refresh }, "Refresh inbox")),
        image && React.createElement("div", { className: "receipt-review" },
            React.createElement("strong", null, "Check that the items and prices are readable"),
            shot && React.createElement(ReceiptImage, { blob: shot.blob }),
            React.createElement("details", null,
                React.createElement("summary", null, "Trim top or bottom"),
                React.createElement("label", null,
                    "Top ",
                    React.createElement("input", { type: "range", min: "0", max: 90 - bottom, value: top, disabled: busy, onChange: e => { setShot(null); setTop(+e.target.value); } }),
                    " ",
                    top,
                    "%"),
                React.createElement("label", null,
                    "Bottom ",
                    React.createElement("input", { type: "range", min: "0", max: 90 - top, value: bottom, disabled: busy, onChange: e => { setShot(null); setBottom(+e.target.value); } }),
                    " ",
                    bottom,
                    "%")),
            React.createElement("div", { className: "button-row" },
                !isReview && React.createElement("button", { className: "shire-button selected", disabled: !shot || !ready || busy, onClick: send }, "Send for review"),
                React.createElement("button", { className: "shire-button", disabled: busy, onClick: clear }, isReview ? 'Discard preview' : 'Cancel'))),
        React.createElement("div", { className: "muted", role: "status" }, note),
        list.map(r => React.createElement("div", { key: r.id, className: "sent-receipt" },
            React.createElement("div", { className: "stock-row" },
                React.createElement("span", null,
                    r.owner,
                    " \u00B7 ",
                    new Date(r.created).toLocaleString()),
                React.createElement("button", { className: "quiet-button", disabled: busy, onClick: () => view?.id === r.id ? setView(null) : manage(r.id, 'GET') }, view?.id === r.id ? 'Close' : 'View'),
                r.owner === config.person && (remove === r.id ? React.createElement("span", null,
                    "Remove photo?",
                    React.createElement("button", { className: "quiet-button", disabled: busy, onClick: () => manage(r.id, 'DELETE') }, "Yes"),
                    React.createElement("button", { className: "quiet-button", disabled: busy, onClick: () => setRemove('') }, "Keep")) : React.createElement("button", { className: "quiet-button", disabled: busy, onClick: () => setRemove(r.id) }, "Remove"))),
            view?.id === r.id && React.createElement(ReceiptImage, { blob: view.blob }))));
}
;
// ── Rating Slider ─────────────────────────────────────────────────────
function MealRating({ mealKey, mealName }) {
    const T = getT(useDark());
    const fb = useContext(FeedbackContext), week = useContext(FeedbackWeekContext);
    const person = fb.config.person;
    const identity = fbId(week, mealKey, person);
    const existing = fb.rows.find(r => r.id === identity);
    const historical = fb.rows.filter(r => r.week === week && (r.meal_key === mealKey || (!r.meal_key && fbNorm(r.meal) === fbNorm(mealName))) && r.id !== identity);
    const legacyRatings = fbRead('jl_ratings');
    const legacy = legacyRatings[mealKey] ?? legacyRatings[week + '_' + mealKey];
    const [pending, setPending] = useState(null), [note, setNote] = useState(null);
    const [dragging, setDragging] = useState(false), [showSaved, setShowSaved] = useState(false), [error, setError] = useState('');
    const [btn] = useState(() => SUBMIT_BTNS[Math.floor(Math.random() * SUBMIT_BTNS.length)]);
    const trackRef = useRef(null), timerRef = useRef(null);
    useEffect(() => { setPending(null); setNote(null); setShowSaved(false); setError(''); }, [identity]);
    useEffect(() => () => clearTimeout(timerRef.current), []);
    const saved = existing?.rating ?? null, draft = pending ?? saved, notes = note ?? existing?.notes ?? '';
    const isChanged = (pending !== null && pending !== saved) || (note !== null && note !== (existing?.notes || ''));
    const enabled = !!week && ['Jake', 'Laine'].includes(person);
    if (!week)
        return null; // Recipe book is not a dated meal occurrence.
    const valFromE = e => {
        if (!trackRef.current)
            return 0;
        const r = trackRef.current.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        return Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * 10);
    };
    const onStart = e => { if (!enabled)
        return; setDragging(true); setPending(valFromE(e)); };
    const onMove = e => { if (!dragging)
        return; e.preventDefault(); setPending(valFromE(e)); };
    const onEnd = () => setDragging(false);
    const commit = () => {
        if (!enabled) {
            setError('Choose your name in Settings → Meal feedback first.');
            return;
        }
        if (draft === null && !notes.trim()) {
            setError('Enter a rating or note first.');
            return;
        }
        try {
            fb.save({ id: identity, week, meal_key: mealKey, meal: mealName || mealKey, rater: person, rating: draft, notes: notes.trim(), tags: [], source: 'App feedback', updated_at: new Date().toISOString() });
            setPending(null);
            setNote(null);
            setError('');
            clearTimeout(timerRef.current);
            setShowSaved(true);
            timerRef.current = setTimeout(() => setShowSaved(false), 2200);
        }
        catch (e) {
            setError('Not saved: ' + e.message);
        }
    };
    const ratingClr = v => v == null ? T.textLight : v <= 3 ? "#c05050" : v <= 6 ? T.gold : T.green;
    return (React.createElement("div", { style: { marginTop: 14, paddingTop: 12, borderTop: `1px solid ${T.divider}` } },
        React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 } },
            React.createElement("span", { style: { fontSize: 11, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase" } },
                "Rate this meal ",
                person ? " · " + person : ""),
            React.createElement("span", { style: { fontSize: 11, fontWeight: 500, color: showSaved ? T.green : ratingClr(draft ?? null), transition: "color 0.2s", fontStyle: draft == null ? "italic" : "normal" } }, showSaved ? "✓ saved on device" : draft != null ? `${draft}/10 — ${RATING_LABELS[draft]}` : "drag to score")),
        React.createElement("div", { ref: trackRef, style: { position: "relative", height: 36, cursor: "ew-resize", userSelect: "none", touchAction: "none" }, role: "slider", tabIndex: enabled ? 0 : -1, "aria-label": "Meal rating", "aria-valuemin": 0, "aria-valuemax": 10, "aria-valuenow": draft ?? 5, "aria-disabled": !enabled, onKeyDown: e => { if (!enabled)
                return; const v = draft ?? 5; const next = { ArrowLeft: v - 1, ArrowDown: v - 1, ArrowRight: v + 1, ArrowUp: v + 1, Home: 0, End: 10 }[e.key]; if (next !== undefined) {
                e.preventDefault();
                setPending(Math.max(0, Math.min(10, next)));
            } }, onMouseDown: onStart, onMouseMove: onMove, onMouseUp: onEnd, onMouseLeave: onEnd, onTouchStart: onStart, onTouchMove: onMove, onTouchEnd: onEnd },
            React.createElement("div", { style: { position: "absolute", top: "50%", left: 0, right: 0, height: 6, transform: "translateY(-50%)", background: T.divider, borderRadius: 3 } }, draft != null && React.createElement("div", { style: { height: "100%", width: `${(draft / 10) * 100}%`, background: `linear-gradient(to right,#c05050,${T.gold},${T.green})`, borderRadius: 3, opacity: isChanged ? 0.6 : 1, transition: dragging ? "none" : "width 0.1s" } })),
            Array.from({ length: 11 }, (_, i) => (React.createElement("div", { key: i, style: { position: "absolute", top: "50%", left: `${(i / 10) * 100}%`, transform: "translate(-50%,-50%)", width: i === 0 || i === 10 ? 3 : 2, height: i === 0 || i === 10 ? 12 : 7, background: T.divider, borderRadius: 1 } }))),
            draft != null
                ? React.createElement("div", { style: { position: "absolute", top: "50%", left: `${(draft / 10) * 100}%`, transform: "translate(-50%,-50%)", width: 22, height: 22, borderRadius: "50%", background: isChanged ? "#e8c87a" : ratingClr(draft), border: "2px solid white", boxShadow: "0 2px 8px rgba(0,0,0,0.2)", transition: dragging ? "none" : "left 0.1s,background 0.2s", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center" } },
                    React.createElement("span", { style: { fontSize: 9, fontWeight: 700, color: "white", fontFamily: "monospace" } }, draft))
                : React.createElement("div", { style: { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 22, height: 22, borderRadius: "50%", background: T.divider, border: `2px dashed ${T.textLight}`, zIndex: 2 } })),
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 2, marginBottom: 10 } },
            React.createElement("span", { style: { fontSize: 9, color: T.textLight, fontFamily: "monospace" } }, "0"),
            React.createElement("span", { style: { fontSize: 9, color: T.textLight, fontFamily: "monospace" } }, "10")),
        !enabled && React.createElement("p", { className: "muted" }, "Choose your name in Settings \u2192 Meal feedback to rate."),
        historical.map(r => React.createElement("div", { key: r.id, style: { fontSize: 11, color: T.textMid, marginBottom: 4 } },
            r.rater || 'Historical (rater unknown)',
            ": ",
            r.rating == null ? 'note only' : r.rating + '/10',
            r.notes ? ' · ' + r.notes : '')),
        !existing && Number.isInteger(legacy) && legacy >= 0 && legacy <= 10 && React.createElement("div", { style: { fontSize: 11, color: T.textMid } },
            "Previous device rating: ",
            legacy,
            "/10 (week/rater unverified). ",
            enabled && React.createElement("button", { className: "quiet-button", onClick: () => setPending(legacy) }, "Use as my rating")),
        enabled && React.createElement("details", { style: { marginTop: 8, color: T.textMid } },
            React.createElement("summary", { style: { cursor: 'pointer', fontSize: 12 } }, notes ? 'Notes (saved or edited)' : 'Add notes (optional)'),
            React.createElement("textarea", { "aria-label": "Meal feedback notes", rows: 3, maxLength: 4000, value: notes, onChange: e => setNote(e.target.value), placeholder: "Flavor, portion, reheating, texture, or what to change\u2026", style: { width: '100%', boxSizing: 'border-box', padding: 8, marginTop: 8, background: T.card, color: T.text, border: `1px solid ${T.border}`, borderRadius: 8, font: 'inherit' } })),
        isChanged && enabled && React.createElement("div", { style: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 } },
            React.createElement("button", { className: "quiet-button", onClick: () => { setPending(null); setNote(null); setError(''); } }, "Cancel"),
            React.createElement("button", { className: "shire-button", onClick: commit },
                btn,
                " \u00B7 Save feedback")),
        existing && React.createElement("div", { style: { fontSize: 11, color: T.textLight, marginTop: 5 } }, fb.acks[existing.id] === existing.updated_at ? 'Synced' : fb.local[existing.id] ? 'Saved locally · pending sync' : 'In repository'),
        error && React.createElement("p", { role: "alert", className: "muted" }, error)));
}
// ── Water Tracker ─────────────────────────────────────────────────────
function WaterGlass({ full, onClick, index }) {
    const T = getT(useDark());
    const W = 32, H = 44;
    return (React.createElement("button", { type: "button", onClick: onClick, "aria-pressed": !full, "aria-label": `Glass ${index + 1}, ${WATER_OZ_EACH} oz`, title: full ? `Tap when you drink glass ${index + 1}` : "Tap to undo", style: { background: "none", border: "none", padding: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 } },
        React.createElement("svg", { "aria-hidden": "true", width: W, height: H, viewBox: `0 0 ${W} ${H}`, fill: "none" },
            React.createElement("clipPath", { id: `gc${index}` },
                React.createElement("path", { d: `M5 3 L${W - 5} 3 L${W - 6.5} ${H - 3} L6.5 ${H - 3} Z` })),
            React.createElement("rect", { x: "0", y: full ? 6 : H + 2, width: W, height: H, fill: "#7ab8d8", fillOpacity: "0.85", clipPath: `url(#gc${index})`, style: { transition: "y 0.35s cubic-bezier(.4,0,.2,1)" } }),
            full && React.createElement("line", { x1: "7", y1: "10", x2: W - 7, y2: "10", stroke: "#a8d4ea", strokeWidth: "1", strokeOpacity: "0.6" }),
            React.createElement("path", { d: `M4 3 L${W - 4} 3 L${W - 6} ${H - 3} L6 ${H - 3} Z`, fill: "none", stroke: full ? "#5a9ec0" : T.text, strokeWidth: full ? 1.5 : 2, strokeLinejoin: "round" }),
            !full && React.createElement("text", { x: W / 2, y: H / 2 + 5, textAnchor: "middle", fontSize: "12", fill: T.text, fontWeight: "bold" }, "\u2713")),
        React.createElement("span", { style: { fontSize: 10, color: full ? T.blue : T.textMid, fontFamily: "monospace" } },
            (index + 1) * WATER_OZ_EACH,
            " oz")));
}
// Keep the previous eight-glass record. Remount the log on the local date change,
// including when the phone resumes after midnight with the app still open.
function WaterTracker() {
    const today = useSupperDate();
    return React.createElement(WaterLog, { key: today });
}
function WaterLog() {
    const T = getT(useDark());
    const [expanded, setExpanded] = useState(() => {
        try {
            return localStorage.getItem('jl_water_expanded') === 'true';
        }
        catch {
            return false;
        }
    });
    const [glasses, setGlasses] = useState(loadWater);
    const [previous, setPrevious] = useState(null);
    const next = glasses.indexOf(true);
    const drunk = glasses.filter(g => !g).length;
    const oz = drunk * WATER_OZ_EACH;
    function change(updated, undo = false) {
        setPrevious(undo ? null : glasses);
        setGlasses(updated);
        saveWater(updated);
    }
    function toggle(index) {
        change(glasses.map((full, i) => index === i ? !full : full));
    }
    function expand() {
        setExpanded(!expanded);
        try {
            localStorage.setItem('jl_water_expanded', String(!expanded));
        }
        catch { }
    }
    return React.createElement("section", { "aria-label": "Water tracker", className: "water-log", style: { '--water': T.blue, '--water-soft': T.blueSoft } },
        React.createElement("div", { className: "water-row" },
            React.createElement("button", { type: "button", className: "water-toggle", "aria-controls": "water-glasses", "aria-expanded": expanded, onClick: expand },
                React.createElement("span", { className: "water-title" },
                    "The Shire\u2019s waters",
                    React.createElement("svg", { "aria-hidden": "true", width: "14", height: "14", viewBox: "0 0 16 16" },
                        React.createElement("path", { d: "M3 6l5 5 5-5", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }))),
                React.createElement("span", { className: "water-amount", "aria-live": "polite" },
                    oz,
                    " of ",
                    WATER_TOTAL_OZ,
                    " oz",
                    next < 0 ? ' · Goal met' : '')),
            previous && React.createElement("button", { className: "water-undo", type: "button", onClick: () => change(previous, true), "aria-label": "Undo last water change", title: "Undo last water change" },
                React.createElement("svg", { width: "21", height: "21", viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" },
                    React.createElement("path", { d: "M9 5L4 10l5 5M5 10h9a6 6 0 0 1 0 12h-2", transform: "translate(0 -1.5)" }))),
            React.createElement("button", { className: "water-add", type: "button", onClick: () => toggle(next), disabled: next < 0, "aria-label": 'Add ' + WATER_OZ_EACH + ' oz of water' },
                "+",
                WATER_OZ_EACH,
                " oz")),
        React.createElement("div", { className: "water-progress", "aria-hidden": "true" }, glasses.map((_, i) => React.createElement("span", { key: i, className: i < drunk ? 'logged' : '' }))),
        React.createElement("div", { id: "water-glasses", hidden: !expanded },
            React.createElement("div", { className: "water-grid" }, glasses.map((full, i) => React.createElement(WaterGlass, { key: i, index: i, full: full, onClick: () => toggle(i) }))),
            React.createElement("div", { className: "water-help" },
                React.createElement("span", null,
                    next < 0 ? 'All eight glasses logged.' : (WATER_TOTAL_OZ - oz) + ' oz to go.',
                    " Tap a glass to adjust."),
                drunk > 0 && React.createElement("button", { className: "quiet-button", type: "button", onClick: () => change(Array(WATER_GLASSES).fill(true)) }, "Reset"))));
}
// ── Macro Water-Level Cells ───────────────────────────────────────────
function WaterCell({ label, value, unit, pct, color, bg, dark }) {
    const clamp = Math.min(Math.max(pct, 0), 100);
    const wc = color + "55", wc2 = color + "33";
    const [anim, setAnim] = useState(false);
    useEffect(() => { const t = setTimeout(() => setAnim(true), 80); return () => clearTimeout(t); }, [pct]);
    return (React.createElement("div", { style: { position: "relative", overflow: "hidden", background: bg, borderRadius: 10, height: 88 } },
        React.createElement("div", { style: { position: "absolute", bottom: 0, left: 0, right: 0, height: anim ? `${clamp}%` : "0%", transition: "height 1.1s cubic-bezier(.4,0,.2,1)" } },
            React.createElement("div", { style: { position: "absolute", top: -8, left: 0, width: "200%", height: 14 } },
                React.createElement("svg", { viewBox: "0 0 200 14", width: "100%", height: "14", preserveAspectRatio: "none", style: { display: "block", animation: "wave1 2.8s linear infinite" } },
                    React.createElement("path", { d: "M0 7 C25 1,50 13,75 7 S125 1,150 7 S175 13,200 7 L200 14 L0 14 Z", fill: wc })),
                React.createElement("svg", { viewBox: "0 0 200 14", width: "100%", height: "14", preserveAspectRatio: "none", style: { display: "block", position: "absolute", top: 0, left: 0, animation: "wave2 3.6s linear infinite", opacity: 0.5 } },
                    React.createElement("path", { d: "M0 7 C30 13,60 1,90 7 S140 13,170 7 S185 1,200 7 L200 14 L0 14 Z", fill: wc2 }))),
            React.createElement("div", { style: { position: "absolute", inset: 0, top: 14, background: color + "18" } })),
        React.createElement("div", { style: { position: "relative", zIndex: 2, padding: "12px 14px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" } },
            React.createElement("div", { style: { fontSize: 9, fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.12em", color: color, opacity: 0.85 } }, label),
            React.createElement("div", { style: { display: "flex", alignItems: "baseline", gap: 3 } },
                React.createElement("span", { style: { fontSize: 24, fontFamily: "'Lora',serif", color, fontWeight: 500, lineHeight: 1 } }, value),
                React.createElement("span", { style: { fontSize: 10, color: color, opacity: 0.6, fontFamily: "'DM Mono',monospace" } }, unit)),
            React.createElement("div", { style: { height: 2, background: "rgba(0,0,0,0.08)", borderRadius: 2, overflow: "hidden" } },
                React.createElement("div", { style: { height: "100%", width: `${clamp}%`, background: color, borderRadius: 2, transition: "width 1.1s cubic-bezier(.4,0,.2,1)" } })))));
}
// ── Sub Dropdown ──────────────────────────────────────────────────────
function SubDropdown({ ing }) {
    const T = getT(useDark());
    const { subs, setSub } = useSubs();
    const { openKey, setOpenKey } = useDrop();
    const ref = useRef(null);
    const isOpen = openKey === ing.subKey;
    const cur = subs[ing.subKey] || "default";
    const [ms, setMs] = useState({});
    const toggle = () => {
        if (!isOpen && ref.current) {
            const r = ref.current.getBoundingClientRect();
            const below = window.innerHeight - r.bottom;
            const mh = Math.min(280, 44 + ing.substitutions.length * 52);
            setMs({ top: Math.max(8, below > mh ? r.bottom + 6 : r.top - mh - 6), left: Math.min(r.left, window.innerWidth - 230) });
        }
        setOpenKey(isOpen ? null : ing.subKey);
    };
    return (React.createElement("div", { style: { display: "inline-block" } },
        React.createElement("button", { ref: ref, onClick: toggle, style: { background: "none", border: `1px solid ${T.border}`, borderRadius: 5, color: T.textLight, padding: "1px 7px", fontSize: 10, marginLeft: 6 } },
            isOpen ? "▲" : "▼",
            " swap"),
        isOpen && (React.createElement("div", { style: { position: "fixed", ...ms, zIndex: 1000, background: T.card, border: `1px solid ${T.gold}`, borderRadius: 12, padding: 6, width: 220, boxShadow: "0 8px 32px rgba(0,0,0,0.18)" } },
            React.createElement("div", { onClick: () => { setSub(ing.subKey, null); setOpenKey(null); }, style: { padding: "9px 12px", fontSize: 12, cursor: "pointer", borderRadius: 8, color: cur === "default" ? T.green : T.textMid, background: cur === "default" ? T.greenSoft : "none" } },
                ing.item,
                " ",
                React.createElement("span", { style: { color: T.textLight, fontSize: 10 } }, "(original)")),
            ing.substitutions.map(s => (React.createElement("div", { key: s.id, onClick: () => { setSub(ing.subKey, s.id); setOpenKey(null); }, style: { padding: "9px 12px", fontSize: 12, cursor: "pointer", borderRadius: 8, color: cur === s.id ? T.green : T.textMid, background: cur === s.id ? T.greenSoft : "none" } },
                s.item,
                s.note && React.createElement("div", { style: { fontSize: 10, color: T.textLight, marginTop: 2 } }, s.note))))))));
}
// ── UI Atoms ──────────────────────────────────────────────────────────
function MacroPill({ label, value, unit, colorKey }) {
    const T = getT(useDark());
    return (React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, background: T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "3px 10px", fontSize: 11 } },
        React.createElement("span", { style: { width: 6, height: 6, borderRadius: "50%", background: CLR[colorKey], flexShrink: 0 } }),
        React.createElement("span", { style: { color: T.textLight, fontSize: 10, fontFamily: "'DM Mono',monospace", letterSpacing: "0.06em", textTransform: "uppercase" } }, label),
        React.createElement("span", { style: { color: T.text, fontWeight: 500 } },
            typeof value === "number" ? Math.round(value * 10) / 10 : value,
            unit)));
}
function MacroRow({ macros }) {
    const items = [["cal", macros.cal, "kcal"], ["protein", macros.protein, "g"], ["carbs", macros.carbs, "g"], ["fat", macros.fat, "g"]];
    if (macros.fiber != null)
        items.push(["fiber", macros.fiber, "g"]);
    return React.createElement("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", margin: "8px 0 12px" } }, items.map(([k, v, u]) => React.createElement(MacroPill, { key: k, label: k === "carbs" && macros.netCarbs ? "net carbs" : k, value: v, unit: u, colorKey: k })));
}
function SectionLabel({ children }) {
    const T = getT(useDark());
    return React.createElement("div", { style: { fontFamily: "'Lora',serif", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: T.textLight, marginBottom: 12 } }, children);
}
function Steps({ items }) {
    const T = getT(useDark());
    return React.createElement("ol", { style: { paddingLeft: 18, margin: 0, display: "flex", flexDirection: "column", gap: 8 } }, items.map((s, i) => React.createElement("li", { key: i, style: { fontSize: 13, lineHeight: 1.65, color: T.textMid } }, s)));
}
function GroupedSteps({ sections }) {
    const T = getT(useDark());
    return React.createElement("div", { style: { display: "grid", gap: 8 } }, sections.map(({ title, steps }) => (React.createElement("details", { key: title, style: { border: `1px solid ${T.divider}`, borderRadius: 10, padding: "10px 12px", background: T.tag } },
        React.createElement("summary", { style: { cursor: "pointer", fontSize: 13, fontWeight: 600, color: T.text, lineHeight: 1.5 } }, title),
        React.createElement("div", { style: { paddingTop: 10 } },
            React.createElement(Steps, { items: steps }))))));
}
function IngList({ ingredients, combined = false }) {
    const T = getT(useDark());
    const { subs } = useSubs();
    const resolved = (ingredients || []).map(ing => {
        if (!ing.subKey || !subs[ing.subKey])
            return ing;
        const s = ing.substitutions && ing.substitutions.find(s => s.id === subs[ing.subKey]);
        return s ? { ...ing, item: s.item } : ing;
    });
    return (React.createElement("ul", { style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 } }, resolved.map((ing, i) => (React.createElement("li", { key: i, style: { fontSize: 13, color: T.textMid, display: "flex", alignItems: "flex-start" } },
        React.createElement("span", { style: { color: T.gold, marginRight: 8, fontSize: 10, marginTop: 3, flexShrink: 0 } }, "\u25C6"),
        React.createElement("span", null,
            combined ? ing.item : recipeIngredientText(ing),
            ing.subKey && ing.substitutions && React.createElement(SubDropdown, { ing: ing })))))));
}
function RecipeTiming({ recipe }) {
    const T = getT(useDark());
    const { workingMinutes, totalMinutes, advancePrep } = recipe.timing || {};
    if (!Number.isInteger(workingMinutes) || !Number.isInteger(totalMinutes) ||
        workingMinutes < 0 || totalMinutes < workingMinutes)
        return null;
    const duration = minutes => {
        if (minutes < 60)
            return minutes + " min";
        const remainder = minutes % 60;
        return Math.floor(minutes / 60) + " hr" + (remainder ? " " + remainder + " min" : "");
    };
    const iconStyle = { width: 18, height: 18, flexShrink: 0, color: T.gold };
    const timeItemStyle = { display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" };
    const hasAdvancePrep = typeof advancePrep === "string" && advancePrep.trim().length > 0;
    return (React.createElement("div", { className: "recipe-timing", style: {
            margin: "8px 0 12px", padding: "9px 11px", fontSize: 14, color: T.text,
            lineHeight: 1.5, background: T.goldSoft, borderRadius: 6,
            borderLeft: hasAdvancePrep ? "3px solid " + T.gold : "3px solid transparent"
        } },
        React.createElement("div", { className: "recipe-timing-durations", style: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px 18px" } },
            React.createElement("span", { style: timeItemStyle },
                React.createElement("svg", { "data-timing-icon": "chef-hat", "aria-hidden": "true", focusable: "false", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", style: iconStyle },
                    React.createElement("path", { d: "M6 14.5a4.5 4.5 0 0 1 .5-9A5.5 5.5 0 0 1 12 2a5.5 5.5 0 0 1 5.5 3.5 4.5 4.5 0 0 1 .5 9V21H6z" }),
                    React.createElement("path", { d: "M6 17h12M9 11v3m6-3v3" })),
                React.createElement("span", null,
                    "Working ",
                    React.createElement("strong", null, duration(workingMinutes)))),
            React.createElement("span", { style: timeItemStyle },
                React.createElement("svg", { "data-timing-icon": "clock", "aria-hidden": "true", focusable: "false", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", style: iconStyle },
                    React.createElement("circle", { cx: "12", cy: "12", r: "9" }),
                    React.createElement("path", { d: "M12 7v5l3 2" })),
                React.createElement("span", null,
                    "Total ",
                    React.createElement("strong", null, duration(totalMinutes)))),
            recipe.batchDays && React.createElement("span", { style: { color: T.textMid } },
                "For ",
                recipe.batchDays,
                " portions")),
        hasAdvancePrep && React.createElement("div", { className: "recipe-timing-advance", style: { marginTop: 7, paddingTop: 7, borderTop: "1px solid " + T.divider, overflowWrap: "anywhere" } },
            React.createElement("strong", { style: { color: T.gold } }, "Plan ahead"),
            " \u00B7 ",
            advancePrep)));
}
function MealHeading({ photo, children }) {
    if (!photo)
        return React.createElement(React.Fragment, null, children);
    const tile = photo.tile;
    const tiled = Number.isInteger(tile);
    return (React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 10 } },
        React.createElement("div", { style: { position: "relative", flexShrink: 0, width: "clamp(76px, 20vw, 118px)", aspectRatio: "1", overflow: "hidden", borderRadius: 10 } },
            React.createElement("img", { src: globalThis.MEAL_PLAN_DATA?.photos?.[photo.src] || photo.src, alt: photo.alt, loading: "lazy", decoding: "async", style: {
                    display: "block", position: "absolute", width: tiled ? "200%" : "100%", height: tiled ? "200%" : "100%",
                    left: tiled && tile % 2 ? "-100%" : 0, top: tiled && tile >= 2 ? "-100%" : 0, objectFit: "cover", maxWidth: "none"
                } })),
        React.createElement("div", { style: { minWidth: 0 } }, children)));
}
function extraRecipeEntries(week) {
    const choices = (week.laineChoices || []).flatMap(slot => slot.options.map(option => [option.recipeCategory || "Snack", option]));
    const weekend = (week.weekendMeals || []).map(meal => [meal.recipeCategory || "Lunch", meal]);
    const mini = (week.weekendMiniMeals || []).map(meal => ["Snack", meal]);
    const desserts = (week.dinners || []).flatMap(dinner => dinner.desserts || []);
    const dessertNames = new Set(desserts.map(dessert => dessert.name));
    return [
        ...choices, ...weekend, ...mini,
        ...desserts.map(dessert => ["Dessert", dessert]),
        ...(week.extras || [])
            .filter(extra => !dessertNames.has(extra.name))
            .map(extra => [extra.recipeCategory || "Sides", extra])
    ];
}
// ── Meal Card ─────────────────────────────────────────────────────────
function MealCard({ meal, personLabel, personColor, forceOpen }) {
    const T = getT(useDark());
    const [showIng, setShowIng] = useState(!!forceOpen);
    const [showSteps, setShowSteps] = useState(!!forceOpen);
    const mealKey = (meal.day || meal.days || "") + "_" + (personLabel || "") + "_" + (meal.name || "");
    const accentColor = personColor || T.accent;
    return (React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", marginBottom: 12 } },
        React.createElement(MealHeading, { photo: meal.photo },
            (meal.day || meal.days) && React.createElement("div", { style: { fontSize: 10, color: accentColor, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 } },
                meal.day || meal.days,
                personLabel ? ` · ${personLabel}` : ""),
            React.createElement("div", { style: { fontSize: 16, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } },
                React.createElement(Favorite, { name: meal.name }),
                meal.name)),
        React.createElement(RecipeTiming, { recipe: meal }),
        meal.guestPlan && React.createElement(ServingControl, { meal: meal }),
        meal.macros && React.createElement(MacroRow, { macros: meal.macros }),
        meal.macrosNote && React.createElement("div", { style: { fontSize: 11, color: T.textLight, marginBottom: 6, fontFamily: "'DM Mono',monospace" } }, meal.macrosNote),
        meal.note && React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 10, fontStyle: "italic" } }, meal.note),
        React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            meal.ingredients && React.createElement("button", { onClick: () => setShowIng(!showIng), style: { background: showIng ? T.goldSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showIng ? "▲" : "▼",
                " Ingredients"),
            meal.steps && React.createElement("button", { onClick: () => setShowSteps(!showSteps), style: { background: showSteps ? T.accentSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showSteps ? "▲" : "▼",
                " Steps")),
        showIng && React.createElement("div", { style: { marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.divider}` } },
            React.createElement(SectionLabel, null, "Ingredients"),
            React.createElement(IngList, { ingredients: meal.ingredients })),
        showSteps && React.createElement("div", { style: { marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.divider}` } },
            React.createElement(SectionLabel, null, "Method"),
            React.createElement(Steps, { items: meal.steps })),
        meal.guestPlan && React.createElement(TableTools, { meal: meal }),
        React.createElement(MealRating, { mealKey: mealKey, mealName: meal.name })));
}
// ── Dinner Card ───────────────────────────────────────────────────────
function legacyShare(percent) {
    if (!Number.isInteger(percent)) {
        for (let d = 2; d <= 8; d++) {
            const n = Math.round(percent * d / 100);
            if (n > 0 && n < d && Math.abs(percent - 100 * n / d) < 0.051)
                return n + '/' + d;
        }
    }
    return servingNumber(percent) + '%';
}
function ServingSection({ serving }) {
    const T = getT(useDark());
    const { instructions, jakePercent } = serving;
    return (React.createElement("section", { style: { marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.divider}`, color: T.textMid, fontSize: 14, lineHeight: 1.6 } },
        React.createElement(SectionLabel, null, "Serving"),
        React.createElement("strong", { "aria-live": "polite" }, serving.comparison || (serving.shares ? "Approximate shares · " + serving.shares : jakePercent == null ? "Approximate portions" :
            `Approximate share of the finished batch · Jake ${legacyShare(jakePercent)} · Laine ${legacyShare(100 - jakePercent)}`)),
        React.createElement("div", null, instructions)));
}
function DinnerCard(props) {
    const source = props.dinner;
    // Archived Recipe Book entries predate the active week's serving projection.
    const archived = !props.week?.id && source.guestPlan && !source.yieldCount && !source.unplanned;
    const dinner = archived ? scaleForTable(source, 0) : source;
    const methods = dinner.guestPlan && dinner.yieldCount ? recipeMethods(dinner) : [];
    return methods.length > 1 ? React.createElement(MethodDinnerCard, { ...props, dinner: dinner, readOnlyPlan: archived || props.readOnlyPlan, methods: methods }) : React.createElement(DinnerView, { ...props });
}
function DinnerView({ dinner, week, readOnlyPlan = false }) {
    const dark = useDark();
    const T = getT(dark);
    const [showIng, setShowIng] = useState(false);
    const [showSteps, setShowSteps] = useState(false);
    const hasGroupedSteps = Boolean(dinner.stepSections?.length);
    const mealKey = "dinner_" + (dinner.day || "") + "_" + (dinner.name || "");
    if (dinner.unplanned)
        return React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", marginBottom: 12 } },
            React.createElement("div", { style: { fontSize: 10, color: T.textLight } }, dinner.day),
            React.createElement("h3", null, dinner.name),
            React.createElement("p", null, dinner.note),
            !readOnlyPlan && dinner.slotId && React.createElement(React.Fragment, null,
                React.createElement("p", { className: "muted" },
                    "In place of ",
                    dinner.heldName),
                React.createElement(TableTools, { meal: dinner, calendar: true })));
    return (React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", marginBottom: 12 } },
        React.createElement(MealHeading, { photo: dinner.photo },
            React.createElement("div", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 } }, dinner.day),
            React.createElement("div", { style: { fontSize: 16, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 6 } },
                React.createElement(Favorite, { name: dinner.name }),
                dinner.name)),
        dinner.movedFrom && React.createElement("p", { className: "muted" },
            "Moved from ",
            dinner.movedFrom),
        dinner.methods && React.createElement(CookingMethodPicker, { meal: dinner }),
        React.createElement(RecipeTiming, { recipe: dinner }),
        !readOnlyPlan && dinner.guestPlan && React.createElement(ServingControl, { meal: dinner }),
        !readOnlyPlan && dinner.swap && React.createElement(SwapPanel, { meal: dinner }),
        dinner.tzatzikiRef && React.createElement("div", { style: { fontSize: 11, background: T.greenSoft, border: `1px solid ${T.green}22`, borderRadius: 8, padding: "6px 10px", marginBottom: 8, color: T.green, fontFamily: "'DM Mono',monospace" } },
            "\uD83E\uDD63 ",
            (dinner.sauceLabel || "Tzatziki"),
            " night \u2014 see recipe card in the Recipes tab"),
        dinner.note && React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 10, fontStyle: "italic" } }, dinner.note),
        React.createElement("div", { className: "dinner-portions", style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 } }, [["Jake", dinner.jake, T.blue, T.blueSoft], ["Laine", dinner.laine, T.accent, T.accentSoft]].map(([name, m, clr, bg]) => m && (React.createElement("div", { key: name, style: { background: bg, borderRadius: 10, padding: "10px 12px" } },
            React.createElement("div", { style: { fontSize: 10, color: clr, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 } }, name),
            React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 } }, [["cal", m.cal, "kcal"], ["pro", m.protein, "g"], ["carbs", m.carbs, "g"], ["fat", m.fat, "g"]].map(([k, v, u]) => (React.createElement("span", { key: k, style: { fontSize: 10, fontFamily: "'DM Mono',monospace", color: clr, background: dark ? "rgba(0,0,0,0.16)" : "rgba(255,255,255,0.6)", borderRadius: 4, padding: "1px 6px" } },
                k === "carbs" && m.netCarbs ? "net" : k,
                " ",
                typeof v === "number" ? Math.round(v * 10) / 10 : v,
                u)))))))),
        React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            dinner.ingredients && React.createElement("button", { onClick: () => setShowIng(!showIng), style: { background: showIng ? T.goldSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showIng ? "▲" : "▼",
                " Ingredients"),
            (hasGroupedSteps || Boolean(dinner.steps?.length)) && React.createElement("button", { onClick: () => setShowSteps(!showSteps), "aria-expanded": showSteps, style: { background: showSteps ? T.accentSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showSteps ? "▲" : "▼",
                " Steps")),
        !readOnlyPlan && dinner.guestPlan && React.createElement(TableTools, { meal: dinner, calendar: true }),
        !week?.id && dinner.methods && React.createElement("div", { className: "table-actions" },
            React.createElement(CookButton, { meal: dinner, week: dinner.guestPlan.key.split('/')[0] })),
        showIng && React.createElement("div", { style: { marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.divider}` } },
            React.createElement(SectionLabel, null, dinner.yieldCount ? "Ingredients for " + dinner.yieldCount : dinner.serving ? "Ingredients for two" : "Ingredients"),
            React.createElement(IngList, { ingredients: dinner.ingredients, combined: Boolean(dinner.serving) })),
        showSteps && React.createElement("div", { style: { marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.divider}` } },
            React.createElement(SectionLabel, null, "Method"),
            hasGroupedSteps ? React.createElement(GroupedSteps, { sections: dinner.stepSections }) : React.createElement(Steps, { items: dinner.steps })),
        dinner.serving && React.createElement(ServingSection, { serving: dinner.serving }),
        React.createElement(MealRating, { mealKey: mealKey, mealName: dinner.name })));
}
// ── Tab Bar ───────────────────────────────────────────────────────────
const ICONS = {
    Supper: () => React.createElement("span", { "aria-hidden": "true", style: { fontSize: 17 } }, "\uD83C\uDF7D\uFE0F"),
    "The Journey Ahead": () => React.createElement("svg", { width: "20", height: "18", viewBox: "0 0 26 23", "aria-hidden": "true", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" },
        React.createElement("path", { d: "M2 5 9 2l8 3 7-3v16l-7 3-8-3-7 3Z", fill: "#f7e9be", stroke: "#806238", strokeWidth: "1.4" }),
        React.createElement("path", { d: "M9 2v16l8 3V5Z", fill: "#dfc998" }),
        React.createElement("path", { d: "M9 2v16m8-13v16", stroke: "#927545", strokeWidth: ".85" }),
        React.createElement("path", { d: "M5 16c0-8 5-8 8-4s5 2 7-2", stroke: "#356040", strokeWidth: "1.8", strokeDasharray: "1.9 2.6" }),
        React.createElement("circle", { cx: "5", cy: "16", r: "1.6", fill: "#356040" }),
        React.createElement("path", { d: "m19 6 3 3m0-3-3 3", stroke: "#a7402a", strokeWidth: "1.85" })),
    Prep: () => React.createElement("span", { "aria-hidden": "true", style: { fontSize: 17 } }, "\uD83C\uDF3F"),
    "At home": () => React.createElement("svg", { width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
        React.createElement("path", { d: "M2 13 12 5l10 8M5 11v10h14V11M9 21v-5a3 3 0 0 1 6 0v5M16 8V6h3v4.5" }),
        React.createElement("path", { d: "M17.5 3.8c2-2-3-1.5-1-3", strokeWidth: "1.4" })),
    Weekend: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
        React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }),
        React.createElement("path", { d: "M16 3v4M8 3v4M3 11h18" }),
        React.createElement("path", { d: "M8 15h2M14 15h2M8 18h2M14 18h2" })),
    Dinners: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" },
        React.createElement("path", { d: "M3 20h18M5 20V10a7 7 0 0114 0v10" }),
        React.createElement("path", { d: "M12 3v3" })),
    Jake: () => React.createElement("span", { "aria-hidden": "true", style: { fontSize: 17, lineHeight: 1 } }, "\uD83C\uDF46"),
    Laine: () => React.createElement("span", { "aria-hidden": "true", style: { fontSize: 17, lineHeight: 1 } }, "\uD83C\uDF51"),
    Breakfasts: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" },
        React.createElement("circle", { cx: "12", cy: "12", r: "4" }),
        React.createElement("path", { d: "M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2" })),
    Snacks: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" },
        React.createElement("path", { d: "M12 2a4 4 0 014 4v1H8V6a4 4 0 014-4z" }),
        React.createElement("path", { d: "M8 7v13h8V7" })),
    Shopping: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" },
        React.createElement("path", { d: "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" }),
        React.createElement("line", { x1: "3", y1: "6", x2: "21", y2: "6" }),
        React.createElement("path", { d: "M16 10a4 4 0 01-8 0" })),
    Nutrition: () => React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "6" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "2" })),
};
function TabBar({ tabs, active, setActive, weekly = false }) {
    const T = getT(useDark());
    const iconColors = { Dinners: T.accent, "At home": T.green, Weekend: T.blue, Breakfasts: T.gold, Snacks: T.green };
    return (React.createElement("div", { className: weekly ? 'supper-tabs' : undefined, style: { display: weekly ? "grid" : "flex", gap: 3, flexWrap: "wrap", background: T.tag, border: `1px solid ${T.border}`, borderRadius: 14, padding: 4, marginBottom: 24 } }, tabs.map((t, i) => {
        const Icon = ICONS[t];
        const isA = active === i;
        return (React.createElement("button", { key: t, "aria-pressed": isA, onClick: () => setActive(i), style: { flex: 1, minWidth: weekly ? 0 : 72, padding: "8px 6px", background: isA ? T.card : "none", border: `1px solid ${isA ? T.border : "transparent"}`, borderRadius: 10, color: isA ? T.text : T.textLight, fontSize: 10, letterSpacing: "0.04em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace", transition: "all 0.15s", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 } },
            Icon && React.createElement("span", { style: { display: "flex", color: iconColors[t] } },
                React.createElement(Icon, null)),
            t));
    })));
}
// ── Batch Lunch ───────────────────────────────────────────────────────
function scaleN(n, r) { const v = Math.round(parseFloat(n) * r * 8) / 8; if (v === Math.floor(v))
    return String(v); const w = Math.floor(v), f = v - w; for (const [a, b, s] of [[1, 8, "⅛"], [1, 4, "¼"], [3, 8, "⅜"], [1, 2, "½"], [5, 8, "⅝"], [3, 4, "¾"], [7, 8, "⅞"]])
    if (Math.abs(f - a / b) < 0.07)
        return w > 0 ? w + s : s; return parseFloat((parseFloat(n) * r).toFixed(1)).toString(); }
// Scales amounts from a batch of `base` containers to `d`. Parentheticals like "(260 g per container)" are per-container amounts and never scale.
function scaleText(t, d, base = 5) {
    if (d === base)
        return t;
    const FR = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875 };
    const num = x => { const l = x.slice(-1); return FR[l] !== undefined ? (parseFloat(x.slice(0, -1) || "0") + FR[l]) : parseFloat(x); };
    return t.replace(/(\([^)]*\bper\b[^)]*\))|((?:\d+\.?\d*)?[¼½¾⅛⅜⅝⅞]|\d+\.?\d*)\s*(lbs?|oz|kg|g|cups?|tbsp|tsp|cans?|pints?|ml|eggs?)\b/gi, (m, paren, n, u) => {
        if (paren)
            return paren;
        const qty = scaleN(num(n), d / base);
        const unit = /^eggs?$/i.test(u) ? (qty === "1" ? "egg" : "eggs") : u;
        return qty + " " + unit;
    });
}
function LunchSection({ lunch, label, labelColor, personColor }) {
    const T = getT(useDark());
    const [showIng, setShowIng] = useState(false);
    const [showSteps, setShowSteps] = useState(false);
    const base = lunch.batchDays || 5;
    const [days, setDays] = useState(base);
    const batchCountPattern = new RegExp(`\\b${base} (container|jar)s\\b`, "g");
    const sIngs = (lunch.ingredients || []).map(i => ({ ...i, item: scaleText(i.item || "", days, base) }));
    const sSteps = (lunch.steps || []).map(s => scaleText(s, days, base).replace(batchCountPattern, (_, unit) => days + " " + unit + (days !== 1 ? "s" : "")).replace(new RegExp("all " + base, "g"), "all " + days));
    return (React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", marginBottom: 12 } },
        React.createElement(MealHeading, { photo: lunch.photo },
            React.createElement("div", { style: { fontSize: 10, color: labelColor, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 } },
                label,
                " \u00B7 Batch Prep"),
            React.createElement("div", { style: { fontSize: 16, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } },
                React.createElement(Favorite, { name: lunch.name }),
                lunch.name)),
        React.createElement(RecipeTiming, { recipe: lunch }),
        lunch.note && React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 8, fontStyle: "italic" } }, lunch.note),
        React.createElement(MacroRow, { macros: lunch.macros }),
        React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            lunch.ingredients && React.createElement("button", { onClick: () => setShowIng(!showIng), "aria-expanded": showIng, style: { background: showIng ? T.goldSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showIng ? "▲" : "▼",
                " Ingredients"),
            lunch.steps && React.createElement("button", { onClick: () => setShowSteps(!showSteps), "aria-expanded": showSteps, style: { background: showSteps ? T.accentSoft : T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: T.textMid } },
                showSteps ? "▲" : "▼",
                " Steps")),
        (showIng || showSteps) && (React.createElement("div", { style: { marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.divider}` } },
            base > 1 && React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 14 } },
                React.createElement("span", { style: { fontSize: 11, color: T.textLight, fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.06em" } }, "Prepping for"),
                React.createElement("div", { style: { display: "flex", gap: 3 } }, Array.from({ length: base }, (_, i) => i + 1).map(n => React.createElement("button", { key: n, onClick: () => setDays(n), style: { width: 28, height: 28, borderRadius: 6, border: `1px solid ${days === n ? personColor : T.tagBorder}`, background: days === n ? personColor + "22" : "none", color: days === n ? personColor : T.textLight, fontSize: 12, fontFamily: "'DM Mono',monospace" } }, n))),
                React.createElement("span", { style: { fontSize: 11, color: T.textLight } },
                    "day",
                    days !== 1 ? "s" : "")),
            days < base && React.createElement("div", { style: { background: T.accentSoft, borderRadius: 8, padding: "8px 12px", marginBottom: 12, fontSize: 11, color: T.accent, lineHeight: 1.5 } },
                "Scaled to ",
                days,
                " day",
                days !== 1 ? "s" : "",
                "."),
            showIng && React.createElement("div", null,
                React.createElement(SectionLabel, null,
                    "Ingredients \u2014 ",
                    days,
                    " portion",
                    days !== 1 ? "s" : ""),
                React.createElement(IngList, { ingredients: sIngs })),
            showSteps && React.createElement("div", { style: { marginTop: showIng ? 12 : 0 } },
                React.createElement(SectionLabel, null, "Method"),
                React.createElement(Steps, { items: sSteps })))),
        React.createElement(MealRating, { mealKey: "lunch_" + label + "_" + (lunch.name || ""), mealName: lunch.name })));
}
;
function shoppingEstimate(week, checked) {
    let remaining = 0, restock = 0;
    for (const item of week.shoppingItems) {
        if (checked[item.id])
            continue;
        remaining += Math.round((item.pricing?.scenarioCost ?? item.allowance ?? 0) * 100);
        restock += Math.round((item.restockAllowance ?? 0) * 100);
    }
    const buffer = remaining ? Math.round((week.budget.buffer ?? 0) * 100) : 0;
    return { remaining: remaining / 100, withBuffer: (remaining + buffer) / 100, restock: restock / 100 };
}
// Checkmarks remember what the shopper acquired. A changed recipe does not
// invalidate an entire purchase. Old numeric checks prove only the saved amount.
function provisionState(item, mark) {
    const q = item.recipeQuantity, s = item.packSpec;
    if (!s)
        return { done: !!mark, item };
    const known = Number.isFinite(mark) ? mark : mark && mark.unit === item.unit ? mark.covered : null;
    const bought = Number.isFinite(known) && known >= 0;
    const covered = bought ? known : 0;
    const gap = Math.max(0, q - covered);
    const done = bought && gap < 1e-7;
    const packs = done ? 0 : Math.max(0, Math.ceil((q - (bought ? covered : s.stock)) / s.packQty - 1e-9));
    const nextCovered = s.pantry ? Math.max(q, s.stock) : (bought ? covered : s.stock) + packs * s.packQty;
    const revised = bought && !done;
    const cost = Math.round(packs * s.price * 100) / 100;
    return { item: revised ? { ...item, allowance: s.pantry ? 0 : cost, restockAllowance: s.pantry ? cost : 0 } : item,
        done, revised, covered, gap, packs, cost, unknown: !!mark && !bought,
        mark: { unit: item.unit, covered: Number(nextCovered.toFixed(6)) } };
}
function provisionSummary(week, checks) {
    const rows = Object.fromEntries(week.shoppingItems.map(i => [i.id, provisionState(i, checks[i.id])]));
    const checked = Object.fromEntries(week.shoppingItems.map(i => [i.id, rows[i.id].done]));
    const items = week.shoppingItems.map(i => rows[i.id].item);
    return { rows, checked, estimate: shoppingEstimate({ ...week, shoppingItems: items }, checked),
        done: items.filter(i => checked[i.id]).length, changed: items.filter(i => rows[i.id].revised).length };
}
function nextShoppingWeek(monday) {
    // Thursday determines the ISO week-year, including the Dec/Jan boundary.
    const thursday = new Date(monday + 'T00:00:00Z');
    thursday.setUTCDate(thursday.getUTCDate() + 10);
    const year = thursday.getUTCFullYear();
    return year + '-W' + String(1 + Math.floor((thursday - Date.UTC(year, 0, 1)) / 604800000)).padStart(2, '0');
}
;
// ── Shopping ──────────────────────────────────────────────────────────
// Parse a discrete countable quantity (2-8) from a shopping item string.
function parseItemCount(text) {
    // Range like "3–4 large" or "3-4 cans" → use upper bound
    const rangeM = text.match(/\b\d+\s*[–—\-]\s*([2-8])\b/);
    if (rangeM)
        return parseInt(rangeM[1]);
    // "N+" → use N (can always go back to the store)
    const plusM = text.match(/\b([2-8])\+/);
    if (plusM)
        return parseInt(plusM[1]);
    // Skip decimal weights like ~1.2 lbs — not a discrete count
    if (/~?\d+\.\d+\s*(lbs?|kg)\b/i.test(text))
        return null;
    // "~N lbs" integer weight → treat as N segments
    const wtM = text.match(/~([2-8])\s*(lbs?|kg)\b/i);
    if (wtM)
        return parseInt(wtM[1]);
    // Exact count with countable unit
    const m = text.match(/\b([2-8])\s+(cans?|pints?|fillets?|cartons?|containers?|packs?|bags?|bottles?|jars?|bunches?|loaves?|boxes?|lbs?)\b/i);
    if (m)
        return parseInt(m[1]);
    // Bare number before a noun e.g. "3 large", "4 bell peppers"
    const bareM = text.match(/\b([2-8])\s+(large|medium|small|fresh|whole|pieces?|cloves?|heads?|stalks?|slices?|bell peppers?|peppers?|lemons?|limes?|avocados?|tomatoes?|apples?|oranges?)\b/i);
    if (bareM)
        return parseInt(bareM[1]);
    return null;
}
function SegmentedCircle({ total, filled, color, borderColor, size = 22 }) {
    const cx = size / 2, cy = size / 2, r = (size - 4) / 2;
    const allFull = filled >= total;
    if (total === 1) {
        return (React.createElement("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, style: { flexShrink: 0 } },
            React.createElement("circle", { cx: cx, cy: cy, r: r, fill: allFull ? color : "none", stroke: allFull ? color : borderColor, strokeWidth: "2" }),
            allFull && React.createElement("path", { d: `M${cx - 3.5} ${cy} l2.5 2.5 l4.5-4.5`, stroke: "white", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" })));
    }
    const gap = 0.09;
    const sliceAngle = (2 * Math.PI) / total;
    const segs = Array.from({ length: total }, (_, i) => {
        const s = -Math.PI / 2 + i * sliceAngle + gap / 2;
        const e = -Math.PI / 2 + (i + 1) * sliceAngle - gap / 2;
        const x1 = cx + r * Math.cos(s), y1 = cy + r * Math.sin(s);
        const x2 = cx + r * Math.cos(e), y2 = cy + r * Math.sin(e);
        const la = (e - s) > Math.PI ? 1 : 0;
        return (React.createElement("path", { key: i, d: `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${la} 1 ${x2} ${y2}Z`, fill: i < filled ? color : "none", stroke: borderColor, strokeWidth: "1.5", strokeLinejoin: "round" }));
    });
    return (React.createElement("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, style: { flexShrink: 0 } },
        React.createElement("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: borderColor, strokeWidth: "1.5" }),
        segs,
        allFull && React.createElement("path", { d: `M${cx - 3.5} ${cy} l2.5 2.5 l4.5-4.5`, stroke: "white", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" })));
}
function LegacyShoppingTab({ week }) {
    const T = getT(useDark());
    const SK = "jl_shop_" + week.id;
    const [ck, setCk] = useState(() => { try {
        return JSON.parse(localStorage.getItem(SK) || "{}");
    }
    catch {
        return {};
    } });
    const save = next => { setCk(next); localStorage.setItem(SK, JSON.stringify(next)); };
    const AK = "jl_added_" + week.id;
    const [addedItems, setAddedItems] = useState(() => { try {
        return JSON.parse(localStorage.getItem(AK) || "[]");
    }
    catch {
        return [];
    } });
    const saveAdded = items => { setAddedItems(items); localStorage.setItem(AK, JSON.stringify(items)); };
    const [newItem, setNewItem] = useState("");
    const [newQty, setNewQty] = useState("");
    const submitItem = () => {
        const t = newItem.trim();
        if (!t)
            return;
        saveAdded([...addedItems, { id: Date.now(), text: t, qty: newQty.trim(), count: 0 }]);
        setNewItem("");
        setNewQty("");
    };
    const toggleAdded = (id, total) => saveAdded(addedItems.map(x => x.id === id ? { ...x, count: ((x.count || 0) + 1) % (total + 1) } : x));
    const removeAdded = id => saveAdded(addedItems.filter(x => x.id !== id));
    const cats = Object.entries(week.shopping || {});
    const catClr = { "Must Buy": T.accent, "Check Supply": T.blue, "Already Have": T.green, "Produce": T.green, "Meat & Seafood": T.accent, "Dairy & Eggs": T.gold, "Pantry": T.textMid };
    let totalItems = 0, doneItems = 0;
    cats.forEach(([cat, items]) => items.forEach((item, i) => {
        const raw = typeof item === "string" ? item : item.display || item;
        const total = parseItemCount(raw) || 1;
        const filled = Math.min(ck[cat + ":" + i] || 0, total);
        totalItems++;
        if (filled >= total)
            doneItems++;
    }));
    return (React.createElement("div", null,
        week.budget?.foodCheckoutIfStockedEstimate != null && (React.createElement("details", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "10px 14px", marginBottom: 16, color: T.textMid, fontSize: 13, lineHeight: 1.6 } },
            React.createElement("summary", { style: { cursor: "pointer" } },
                "Estimated food checkout \u00B7 $",
                week.budget.foodCheckoutIfStockedEstimate.toFixed(2),
                " if stocked"),
            React.createElement("div", { style: { marginTop: 6 } },
                "Full restock $",
                week.budget.foodCheckoutEstimate.toFixed(2),
                " \u00B7 Food used $",
                week.budget.foodUsedValueEstimate.toFixed(2)),
            React.createElement("div", null, week.budget.basis))),
        React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 } },
            React.createElement("div", { style: { fontSize: 13, color: T.textLight } },
                doneItems,
                "/",
                totalItems,
                " items"),
            Object.keys(ck).length > 0 && React.createElement("button", { onClick: () => save({}), style: { background: "none", border: `1px solid ${T.border}`, borderRadius: 8, color: T.textLight, padding: "4px 12px", fontSize: 11 } }, "Clear all")),
        cats.map(([cat, items]) => (React.createElement("div", { key: cat, style: { marginBottom: 28 } },
            React.createElement("div", { style: { fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: catClr[cat] || T.gold, marginBottom: 10, fontFamily: "'Lora',serif", paddingBottom: 6, borderBottom: `1px solid ${T.divider}` } }, cat),
            React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 4 } }, items.map((item, i) => {
                const k = cat + ":" + i;
                const raw = typeof item === "string" ? item : item.display || item;
                const total = parseItemCount(raw) || 1;
                const filled = Math.min(ck[k] || 0, total);
                const isDone = filled >= total;
                const clr = catClr[cat] || T.green;
                return (React.createElement("div", { key: k, onClick: () => save({ ...ck, [k]: (filled + 1) % (total + 1) }), style: { display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 10, cursor: "pointer", background: isDone ? T.greenSoft : T.card, border: `1px solid ${isDone ? clr + "30" : T.border}`, transition: "background 0.15s,border 0.15s", userSelect: "none" } },
                    React.createElement(SegmentedCircle, { total: total, filled: filled, color: clr, borderColor: isDone ? clr : T.textLight, size: 22 }),
                    React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                        React.createElement("span", { style: { fontSize: 13, color: isDone ? T.textLight : T.text, textDecoration: isDone ? "line-through" : "none", lineHeight: 1.5 } }, raw),
                        total > 1 && filled > 0 && !isDone && (React.createElement("span", { style: { marginLeft: 8, fontSize: 11, color: clr, fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" } },
                            filled,
                            "/",
                            total,
                            " \u2014 need ",
                            total - filled,
                            " more")))));
            }))))),
        addedItems.length > 0 && (React.createElement("div", { style: { marginBottom: 28 } },
            React.createElement("div", { style: { fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: T.gold, marginBottom: 10, fontFamily: "'Lora',serif", paddingBottom: 6, borderBottom: `1px solid ${T.divider}` } }, "Added Items"),
            React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 4 } }, addedItems.map(item => {
                const at = parseInt(item.qty) || 1;
                const af = item.count || 0;
                const ad = af >= at;
                return (React.createElement("div", { key: item.id, style: { display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 10, background: ad ? T.greenSoft : T.card, border: `1px solid ${ad ? T.gold + "30" : T.border}`, transition: "background 0.15s,border 0.15s" } },
                    React.createElement("div", { onClick: () => toggleAdded(item.id, at), style: { cursor: "pointer", flexShrink: 0 } },
                        React.createElement(SegmentedCircle, { total: at, filled: af, color: T.gold, borderColor: ad ? T.gold : T.textLight, size: 22 })),
                    React.createElement("div", { style: { flex: 1, minWidth: 0, cursor: "pointer" }, onClick: () => toggleAdded(item.id, at) },
                        React.createElement("span", { style: { fontSize: 13, color: ad ? T.textLight : T.text, textDecoration: ad ? "line-through" : "none", lineHeight: 1.5 } },
                            item.text,
                            item.qty && React.createElement("span", { style: { color: T.textLight } },
                                " \u2014 ",
                                item.qty)),
                        at > 1 && af > 0 && !ad && React.createElement("span", { style: { marginLeft: 8, fontSize: 11, color: T.gold, fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" } },
                            af,
                            "/",
                            at,
                            " \u2014 need ",
                            at - af,
                            " more")),
                    React.createElement("button", { onClick: () => removeAdded(item.id), style: { background: "none", border: "none", color: T.textLight, fontSize: 16, lineHeight: 1, cursor: "pointer", padding: "0 4px", flexShrink: 0 } }, "\u00D7")));
            })))),
        React.createElement("div", { style: { borderTop: `1px solid ${T.divider}`, paddingTop: 20, marginTop: 4 } },
            React.createElement("div", { style: { fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: T.textLight, marginBottom: 12, fontFamily: "'Lora',serif" } }, "Add an item"),
            React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "stretch" } },
                React.createElement("input", { value: newItem, onChange: e => setNewItem(e.target.value), onKeyDown: e => e.key === "Enter" && submitItem(), placeholder: "Item", style: { flex: 3, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", color: T.text, fontSize: 13, fontFamily: "'DM Mono',monospace", outline: "none", minWidth: 0 } }),
                React.createElement("input", { value: newQty, onChange: e => setNewQty(e.target.value), onKeyDown: e => e.key === "Enter" && submitItem(), placeholder: "Qty", style: { flex: 1, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", color: T.text, fontSize: 13, fontFamily: "'DM Mono',monospace", outline: "none", minWidth: 0 } }),
                React.createElement("button", { onClick: submitItem, style: { background: T.accent, border: "none", borderRadius: 10, color: "#fff", padding: "10px 18px", fontSize: 13, fontFamily: "'DM Mono',monospace", cursor: "pointer", flexShrink: 0 } }, "Add")))));
}
function ShoppingTab(props) { return props.week.shoppingItems ? React.createElement(ShireShopping, { ...props }) : React.createElement(LegacyShoppingTab, { ...props }); }
;
// ── Nutrition Tab — full micro aggregation ────────────────────────────
function MicroBar({ label, value, dri, unit, isUpper, color }) {
    const T = getT(useDark());
    const pct = Math.min(100, Math.round((value / dri) * 100));
    const over = value > dri && isUpper;
    return (React.createElement("div", { style: { marginBottom: 14 } },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 } },
            React.createElement("span", { style: { fontSize: 12, color: T.textMid, textTransform: "capitalize" } }, label.replace(/_/g, " ")),
            React.createElement("span", { style: { fontSize: 11, fontFamily: "monospace", color: over ? "#c05050" : T.textLight } },
                value,
                unit,
                " ",
                React.createElement("span", { style: { color: T.textLight } },
                    "/ ",
                    dri,
                    unit))),
        React.createElement("div", { style: { height: 6, background: T.divider, borderRadius: 3, overflow: "hidden" } },
            React.createElement("div", { style: { height: "100%", width: `${pct}%`, background: over ? "#e07070" : (color || T.gold), borderRadius: 3, transition: "width 0.4s" } })),
        over && React.createElement("div", { style: { fontSize: 10, color: "#c05050", marginTop: 2 } }, "\u2191 above limit")));
}
function LegacyNutritionTab({ week, nutritionDB }) {
    const T = getT(useDark());
    const dark = useDark();
    const [person, setPerson] = useState("jake");
    const targets = week.targets && week.targets[person];
    if (!targets)
        return null;
    const goal = targets.goal;
    const dri = nutritionDB._dri && nutritionDB._dri[person];
    // ── Aggregate micros across all meals (Padre's approach) ────────────
    const microKeys = dri ? Object.keys(dri) : [];
    const weekMicros = {};
    microKeys.forEach(k => weekMicros[k] = 0);
    const allMeals = [
        ...(person === "jake"
            ? [...(week.jakeSnacks || []).map(s => ({ ingredients: s.ingredients || [] })),
                { ingredients: week.jakeLunch?.ingredients || [] },
                { ingredients: week.jakeLunch2?.ingredients || [] },
                { ingredients: week.jakeBreakfast?.ingredients || [] }]
            : [...(week.laineSnacks || []).map(s => ({ ingredients: s.ingredients || [] })), { ingredients: week.laineLunch?.ingredients || [] }, { ingredients: week.laineLunch2?.ingredients || [] }, ...(week.laineBreakfasts || [])]),
        ...(week.dinners || []).flatMap(dinner => [dinner, ...(dinner.desserts || [])]),
        ...(week.weekendMeals || [])
    ];
    allMeals.forEach(meal => {
        (meal.ingredients || []).forEach(ing => {
            const dbEntry = nutritionDB[ing.nutritionKey];
            if (!dbEntry)
                return;
            if (dbEntry.micros)
                microKeys.forEach(k => { if (dbEntry.micros[k] != null)
                    weekMicros[k] += dbEntry.micros[k]; });
            if (dbEntry.fiber != null && weekMicros.fiber != null)
                weekMicros.fiber += dbEntry.fiber;
        });
    });
    const dailyMicros = {};
    microKeys.forEach(k => dailyMicros[k] = Math.round(weekMicros[k] / 7));
    // Daily supplements are taken every single day — add at full value AFTER dividing weekly meals
    const supplements = (week.dailySupplements || {})[person] || [];
    supplements.forEach(supp => {
        const dbEntry = nutritionDB[supp.nutritionKey];
        if (!dbEntry)
            return;
        if (dbEntry.micros)
            microKeys.forEach(k => { if (dbEntry.micros[k] != null)
                dailyMicros[k] = (dailyMicros[k] || 0) + dbEntry.micros[k]; });
        if (dbEntry.fiber != null && dailyMicros.fiber != null)
            dailyMicros.fiber = (dailyMicros.fiber || 0) + dbEntry.fiber;
    });
    const shownMicros = targets.avgMicros || dailyMicros;
    const carbLabel = targets.netCarbs ? "net carbs" : "carbs";
    const color = person === "jake" ? T.blue : T.accent;
    const bg = person === "jake" ? T.blueSoft : T.accentSoft;
    // Water cells estimated pct — rough weekly avg vs goal
    const waterCells = [
        { label: "Calories", value: goal[0], unit: "kcal", pct: Math.round((targets.total[0] / goal[0]) * 100), color: "#c8814a", bg: dark ? "#261a10" : "#fdf6e8" },
        { label: "Protein", value: goal[1], unit: "g", pct: Math.round((targets.total[1] / goal[1]) * 100), color: "#6b9e6b", bg: dark ? "#131e13" : "#edf5ed" },
        { label: targets.netCarbs ? "Net carbs" : "Carbs", value: goal[2], unit: "g", pct: Math.round((targets.total[2] / goal[2]) * 100), color: "#c8a96a", bg: dark ? "#231e10" : "#fdf4e3" },
        { label: "Fat", value: goal[3], unit: "g", pct: Math.round((targets.total[3] / goal[3]) * 100), color: "#7a9ec0", bg: dark ? "#101c26" : "#eef3f7" },
    ];
    return (React.createElement("div", null,
        React.createElement("div", { style: { display: "flex", gap: 2, background: T.tag, borderRadius: 7, padding: 3, marginBottom: 24, width: "fit-content" } }, ["jake", "laine"].map(p => (React.createElement("button", { key: p, onClick: () => setPerson(p), style: { padding: "5px 18px", background: person === p ? T.card : "none", border: "none", borderRadius: 5, color: person === p ? (p === "jake" ? T.blue : T.accent) : T.textLight, fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace" } }, p)))),
        targets.note && (React.createElement("p", { style: { color: T.textMid, fontSize: 12, lineHeight: 1.6, margin: "0 0 12px" } }, targets.note)),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 } }, waterCells.map(c => React.createElement(WaterCell, { key: c.label, ...c, dark: dark }))),
        React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px", marginBottom: 16 } },
            React.createElement(SectionLabel, null, "Daily Breakdown"),
            React.createElement("div", { style: { overflowX: "auto" } },
                React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 12 } },
                    React.createElement("thead", null,
                        React.createElement("tr", null,
                            React.createElement("th", { style: { textAlign: "left", padding: "6px 10px", color: T.textLight, fontWeight: 400, fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: `1px solid ${T.divider}` } }, "Meal"),
                            [["cal", "kcal"], ["pro", "g"], ["carbs", "g"], ["fat", "g"], ["fiber", "g"]].map(([k]) => (React.createElement("th", { key: k, style: { textAlign: "right", padding: "6px 8px", color: CLR[k] || T.textLight, fontWeight: 400, fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: `1px solid ${T.divider}` } }, k === "carbs" ? carbLabel : k))))),
                    React.createElement("tbody", null,
                        targets.rows.map(([label, ...vals], i) => (React.createElement("tr", { key: i, style: { borderBottom: `1px solid ${T.divider}` } },
                            React.createElement("td", { style: { padding: "9px 10px", color: T.text, fontSize: 13 } }, label),
                            vals.map((v, j) => React.createElement("td", { key: j, style: { padding: "9px 8px", textAlign: "right", color: CLR[["cal", "protein", "carbs", "fat", "fiber"][j]] || T.textLight, fontFamily: "monospace", fontWeight: 500, fontSize: 12 } },
                                v,
                                j > 0 ? "g" : ""))))),
                        targets.avgMicros && React.createElement("tr", { style: { borderBottom: `1px solid ${T.divider}` } },
                            React.createElement("td", { style: { padding: "9px 10px", color: T.text, fontSize: 13, fontWeight: 500 } }, "Planned daily average"),
                            targets.total.map((v, i) => React.createElement("td", { key: i, style: { padding: "9px 8px", textAlign: "right", color: T.text, fontFamily: "monospace", fontWeight: 500, fontSize: 12 } },
                                v,
                                i > 0 ? "g" : ""))),
                        React.createElement("tr", { style: { background: T.goldSoft } },
                            React.createElement("td", { style: { padding: "9px 10px", color: T.textMid, fontFamily: "monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em" } }, "Goal"),
                            goal.map((v, i) => React.createElement("td", { key: i, style: { padding: "9px 8px", textAlign: "right", color: T.textMid, fontFamily: "monospace", fontWeight: 500, fontSize: 12 } },
                                v,
                                i > 0 ? "g" : ""))))))),
        React.createElement("div", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 20px" } },
            React.createElement(SectionLabel, null, "Micronutrients \u2014 Est. Daily Average"),
            React.createElement("div", { style: { fontSize: 11, color: T.textLight, lineHeight: 1.6, marginBottom: 18, background: T.goldSoft, borderRadius: 8, padding: "10px 12px" } }, targets.avgMicros
                ? "Estimates use scheduled portions and listed supplements. Some ingredients have incomplete micronutrient data."
                : "Estimated from ingredient data averaged across the week. Mediterranean diet is naturally high in potassium, vitamin C, folate, and omega-3s."),
            microKeys.length === 0 || Object.values(shownMicros).every(v => v === 0)
                ? React.createElement("div", { style: { fontSize: 12, color: T.textLight } },
                    "Add ",
                    React.createElement("code", null, "nutritionKey"),
                    " fields to ingredients in data/nutrition.json to see micronutrient estimates.")
                : React.createElement("div", { style: { columns: "2 auto", columnGap: 32 } },
                    dri?.fiber && React.createElement(MicroBar, { label: "Fiber", value: targets.avgMicros?.fiber ?? goal[4] ?? 0, dri: dri.fiber.dri, unit: "g", isUpper: false, color: MICRO_CLR.fiber }),
                    microKeys.filter(k => k !== "fiber").map(k => {
                        if (!dri[k])
                            return null;
                        const val = shownMicros[k] || 0;
                        return React.createElement(MicroBar, { key: k, label: k, value: val, dri: dri[k].dri, unit: dri[k].unit === "mcg" ? "mcg" : dri[k].unit === "g" ? "g" : "mg", isUpper: !!dri[k].upper, color: MICRO_CLR[k] || T.gold });
                    })))));
}
function NutritionTab(props) { return props.week.nutritionDays ? React.createElement(ShireNutrition, { ...props }) : React.createElement(LegacyNutritionTab, { ...props }); }
;
function useWeekPicks(week) {
    const [picks, setPicks] = useState(() => readWeekPicks(week));
    const [temporary, setTemporary] = useState(false);
    useEffect(() => {
        setPicks(readWeekPicks(week));
        const update = event => {
            if (event.type === 'storage' && event.key !== weekChoiceKey(week))
                return;
            if (event.detail?.weekId && event.detail.weekId !== week.id)
                return;
            setPicks(event.detail?.picks || readWeekPicks(week));
        };
        window.addEventListener('storage', update);
        window.addEventListener('jl-meal-picks', update);
        return () => { window.removeEventListener('storage', update); window.removeEventListener('jl-meal-picks', update); };
    }, [week.id]);
    const save = next => {
        try {
            localStorage.setItem(weekChoiceKey(week), JSON.stringify(next));
            setTemporary(false);
        }
        catch {
            setTemporary(true);
        }
        setPicks(next);
        window.dispatchEvent(new CustomEvent('jl-meal-picks', { detail: { weekId: week.id, picks: next } }));
    };
    return { picks, save, temporary };
}
function ShireNote({ children }) { return React.createElement("div", { className: "shire-note" }, children); }
function ShireHeading({ eyebrow, title, children }) {
    return React.createElement("header", { className: "shire-heading" },
        React.createElement("div", { className: "shire-eyebrow" }, eyebrow),
        React.createElement("h2", null, title),
        children && React.createElement("p", null, children));
}
function ShireRecipeDetails({ meal }) {
    return React.createElement("div", { className: "recipe-details" },
        React.createElement("details", null,
            React.createElement("summary", null, "Ingredients"),
            React.createElement(IngList, { ingredients: meal.ingredients })),
        React.createElement("details", null,
            React.createElement("summary", null, "Method"),
            React.createElement(Steps, { items: meal.steps || [] })));
}
function ChoiceCard({ meal, slot, selected, onChoose }) {
    return React.createElement("article", { className: 'choice-card' + (selected ? ' selected' : ''), "data-choice": meal.id },
        React.createElement(MealHeading, { photo: meal.photo },
            React.createElement("div", { className: "choice-heading", style: { flexWrap: "wrap" } },
                React.createElement("div", null,
                    React.createElement("span", { className: "shire-eyebrow" }, meal.id),
                    React.createElement("h4", null,
                        React.createElement(Favorite, { name: meal.name }),
                        meal.name)),
                React.createElement("button", { className: selected ? 'shire-button selected' : 'shire-button', "aria-label": 'Choose ' + meal.id, "aria-pressed": selected, onClick: onChoose }, selected ? '✓ Selected' : 'Choose'))),
        React.createElement(RecipeTiming, { recipe: meal }),
        meal.guestPlan && React.createElement(ServingControl, { meal: meal }),
        React.createElement("p", { className: "meal-description" }, meal.description || meal.note),
        React.createElement(MacroRow, { macros: meal.macros }),
        React.createElement(ShireRecipeDetails, { meal: meal }),
        meal.guestPlan && React.createElement(TableTools, { meal: meal }),
        React.createElement(MealRating, { mealKey: 'choice_' + meal.id, mealName: meal.name }));
}
function HobbitMenu({ week, onWeekend, weeklyTab }) {
    const [day, setDay] = useState((week.laineChoiceDays || [0, 1, 2, 3, 4])[0]);
    const [sample, setSample] = useState(false);
    const { picks, save, temporary } = useWeekPicks(week);
    const selected = week.laineChoices.filter(s => picks[day]?.[s.id]).length;
    return React.createElement("section", null,
        React.createElement(ShireHeading, { eyebrow: "Laine\u2019s table", title: "A little of what you fancy." }, "Breakfast, Second Breakfast, Elevenses, Afternoon Tea and a smaller Supper: a little of what you fancy from the hobbit pantry."),
        React.createElement(ShireNote, null,
            "Choose once in each slot. ",
            week.plannedDays[(week.laineChoiceDays || [0])[0]] || 'The first day',
            " begins with ",
            week.laineChoices[0]?.options.length || 5,
            " options; used choices leave the later days\u2019 menus. Picks save on this browser for this week.",
            temporary && React.createElement("strong", null, " Browser storage is unavailable; these picks last for this visit only.")),
        React.createElement("div", { className: "day-tabs", role: "group", "aria-label": "Meal choice day" }, (week.laineChoiceDays || [0, 1, 2, 3, 4]).map(i => React.createElement("button", { key: i, "aria-label": week.plannedDays[i] + ' choices', "aria-pressed": day === i, className: 'shire-button' + (day === i ? ' selected' : ''), onClick: () => setDay(i) },
            week.plannedDays[i],
            React.createElement("small", null, new Date(week.dayDates[i] + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }))))),
        React.createElement("div", { className: "choice-status" },
            React.createElement("span", { role: "status" },
                week.plannedDays[day],
                " \u00B7 ",
                selected,
                "/4 choices made"),
            React.createElement("button", { className: "quiet-button", onClick: () => { const next = { ...picks }; delete next[day]; save(next); } }, "Clear this day")),
        React.createElement("div", { className: "choice-columns" }, week.laineChoices.map(slot => {
            const options = availableWeekChoices(week, picks, day, slot.id);
            return React.createElement("section", { key: slot.id, "aria-label": slot.label + ' options', className: "choice-slot" },
                React.createElement("div", { className: "slot-heading" },
                    React.createElement("h3", null, slot.label),
                    React.createElement("span", null,
                        options.length,
                        " choices")),
                React.createElement("p", { className: "muted" }, slot.description),
                options.map(o => React.createElement(ChoiceCard, { key: o.id, meal: o, slot: slot, selected: picks[day]?.[slot.id] === o.id, onChoose: () => save(assignWeekPick(week, picks, day, slot.id, o.id)) })));
        })),
        React.createElement("div", { className: "shire-note" },
            React.createElement("strong", null, "Supper:"),
            " ",
            week.dinners[day].name,
            (week.dinners[day].desserts || []).map(d => ' + ' + d.name).join(''),
            ". See ",
            weeklyTab,
            " for serving portions."),
        React.createElement("button", { className: "shire-button", onClick: () => setSample(!sample), "aria-expanded": sample }, "View sample rotation"),
        sample && React.createElement("div", { className: "table-scroll" },
            React.createElement("table", { className: "shire-table" },
                React.createElement("thead", null,
                    React.createElement("tr", null,
                        React.createElement("th", null, "Day"),
                        week.laineChoices.map(s => React.createElement("th", { key: s.id }, s.label)))),
                React.createElement("tbody", null, week.samplePicks.map((row, i) => React.createElement("tr", { key: i },
                    React.createElement("th", null, week.plannedDays[week.laineChoiceDays?.[i] ?? i]),
                    week.laineChoices.map(s => React.createElement("td", { key: s.id },
                        row[s.id],
                        " \u00B7 ",
                        choiceOption(week, row[s.id]).name)))))),
            React.createElement("p", { className: "muted" }, "Viewing this example does not select meals for you.")),
        React.createElement("p", { className: "muted" },
            "On weekends, Laine has Breakfast, Luncheon and Supper, with room left for unplanned snacks. ",
            week.sharedDayNote || (week.unplannedSupperDays?.length ? "Friday is breakfast and luncheon at home, then the gym party." : "Fridays off follow the same shared-meal pattern.")),
        React.createElement("button", { className: "shire-button", onClick: onWeekend }, "See the weekend table"));
}
function ShireLunch({ lunch }) {
    const [count, setCount] = useState(lunch.batchDays);
    const [previewOne, setPreviewOne] = useState(false);
    const meal = lunch.originalBatch && previewOne ? scaleForTable(lunch.originalBatch, 0, true) : lunch.guestPlan ? lunch : { ...lunch, ingredients: scaledLunchIngredients(lunch, count), steps: scaledLunchSteps(lunch, count) };
    return React.createElement("article", { className: "choice-card" },
        React.createElement(MealHeading, { photo: lunch.photo },
            React.createElement("h3", null,
                React.createElement(Favorite, { name: lunch.name }),
                lunch.name)),
        React.createElement(RecipeTiming, { recipe: lunch }),
        React.createElement("p", { className: "muted" }, lunch.note),
        React.createElement(MacroRow, { macros: lunch.macros }),
        lunch.guestPlan ? React.createElement(React.Fragment, null,
            React.createElement(ServingControl, { meal: lunch }),
            React.createElement("p", { className: "muted" },
                "Nutrition is per container. The list covers ",
                lunch.batchDays,
                " portions."),
            lunch.originalBatch && React.createElement("label", { className: "portion-select" },
                "Recipe view ",
                React.createElement("select", { "aria-label": "Lunch recipe display", value: previewOne ? 'one' : 'all', onChange: e => setPreviewOne(e.target.value === 'one') },
                    React.createElement("option", { value: "all" },
                        "Full batch \u00B7 ",
                        lunch.batchDays,
                        " containers"),
                    React.createElement("option", { value: "one" }, "One container only \u00B7 preview")))) : React.createElement(React.Fragment, null,
            React.createElement("label", { className: "portion-select" },
                "Display ingredients for ",
                React.createElement("select", { "aria-label": "Lunch portions", value: count, onChange: e => setCount(Number(e.target.value)) }, [1, 2, 3, 4].map(n => React.createElement("option", { key: n, value: n },
                    n,
                    " portion",
                    n === 1 ? '' : 's')))),
            React.createElement("p", { className: "muted" },
                "Nutrition is per container. The shopping list covers the ",
                lunch.batchDays,
                " planned portions.")),
        React.createElement(ShireRecipeDetails, { meal: meal }),
        lunch.guestPlan && React.createElement(TableTools, { meal: lunch, packed: true }),
        React.createElement(MealRating, { mealKey: 'lunch_Jake_' + lunch.name, mealName: lunch.name }));
}
// A dinner follows its calendar date, even after a swap. The device's date
// can differ from UTC or from the menu being shopped for next week.
function supperDate(now = new Date()) {
    const two = n => String(n).padStart(2, '0');
    return now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate());
}
function useSupperDate() {
    const [today, setToday] = useState(() => supperDate());
    useEffect(() => {
        let timer;
        function refresh() {
            clearTimeout(timer);
            const now = new Date();
            setToday(supperDate(now));
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            timer = setTimeout(refresh, midnight - now + 50);
        }
        refresh();
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', refresh);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, []);
    return today;
}
function supperForDate(week, home, today) {
    const matches = w => w.dayDates?.includes(today) || w.dinners?.some(d => d.date === today);
    const source = matches(week) ? week : home.sourceWeeks?.find(matches);
    if (!source)
        return null;
    // When a new menu arrives early, retain any household changes to tonight's
    // recipe. Never apply the upcoming menu's shopping or swap controls to it.
    const menu = source === week || !source.guestServingVersion ? source :
        projectMenu(source, home.portions, home.rows, home.db);
    const dinner = menu.dinners.find((d, i) => (d.date || menu.dayDates?.[i]) === today);
    return dinner ? { menu, dinner } : null;
}
function SupperCards({ week, dinner, readOnlyPlan = false }) {
    return React.createElement(React.Fragment, null, [dinner, ...(dinner.desserts || [])].map(meal => React.createElement(DinnerCard, { key: meal.id, dinner: meal, week: week, readOnlyPlan: readOnlyPlan })));
}
function TonightsSupper({ week, onWeek }) {
    const home = useContext(HouseholdContext);
    const today = useSupperDate();
    const current = supperForDate(week, home, today);
    const label = date => new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (!current)
        return React.createElement(ShireNote, null,
            React.createElement("p", null,
                "No supper is listed for ",
                label(today),
                "."),
            React.createElement("button", { className: "quiet-button", onClick: onWeek }, "View the full supper menu"));
    const { menu, dinner } = current;
    const otherWeek = menu.id !== week.id;
    return React.createElement(FeedbackWeekContext.Provider, { value: menu.id },
        otherWeek && React.createElement(ShireNote, null,
            "Tonight\u2019s dinner is on the previous menu. ",
            React.createElement("button", { className: "quiet-button", onClick: onWeek },
                "View the week starting ",
                label(week.dayDates[0]))),
        React.createElement(SupperCards, { key: today, week: menu, dinner: dinner, readOnlyPlan: otherWeek }));
}
function ShireWeekView({ week }) {
    const [tab, setTab] = useState(0);
    const active = week.id === ACTIVE_WEEK_ID;
    const homeTab = week.sharedDayNote ? 'At home' : 'Weekend';
    const weeklyTab = active ? 'The Journey Ahead' : 'Supper';
    const tabs = [...(active ? ['Supper'] : []), weeklyTab, homeTab, 'Jake', 'Laine', 'Prep'];
    const view = tabs[tab];
    const openHome = () => setTab(tabs.indexOf(homeTab));
    return React.createElement("div", { className: "shire-week" },
        React.createElement(TabBar, { tabs: tabs, active: tab, setActive: setTab, weekly: active }),
        active && view === 'Supper' && React.createElement(TonightsSupper, { week: week, onWeek: () => setTab(tabs.indexOf(weeklyTab)) }),
        view === weeklyTab && React.createElement(React.Fragment, null,
            React.createElement(ShireHeading, { eyebrow: week.dateRange, title: active ? 'This week’s suppers.' : 'At the Shire table.' }, week.subtitle),
            active && week.guestServingVersion && React.createElement(NextJourney, { week: week }),
            week.dinners.map(d => React.createElement(SupperCards, { key: d.id, dinner: d, week: week, readOnlyPlan: !active })),
            React.createElement("details", { className: "choice-card" },
                React.createElement("summary", null, "Flavor notes for future menus"),
                React.createElement("p", null, week.feedbackNote))),
        view === homeTab && React.createElement(React.Fragment, null,
            React.createElement(ShireHeading, { eyebrow: "Shared days at home", title: week.sharedDayNote ? "At home together." : "The weekend table." },
                !week.guestServingVersion && "Each soup is one luncheon for two, for that day only. ",
                week.sharedDayNote || ("Saturday and Sunday’s three meals total about 1,200 calories, leaving roughly 300 for snacks against the 1,500-calorie planning reference. " + (week.unplannedSupperDays?.length ? "Friday breakfast and lunch are planned; the gym party is not." : ""))),
            (week.laineSharedDays || [5, 6]).map(day => React.createElement("section", { key: day },
                React.createElement("h3", { className: "weekend-heading" },
                    week.plannedDays[day],
                    " \u00B7 ",
                    new Date(week.dayDates[day] + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })),
                week.weekendMeals.filter(m => m.date ? m.date === week.dayDates[day] : m.day.startsWith(week.plannedDays[day])).map(m => React.createElement(DinnerCard, { key: m.id, dinner: m, week: week })),
                (week.weekendMiniMeals || []).map(m => React.createElement(MealCard, { key: day + m.id, meal: { ...m, day: week.plannedDays[day] + ' · ' + (m.id.includes('second') ? 'Second Breakfast' : 'Afternoon Tea') }, personLabel: "Laine \uD83C\uDF51" })),
                React.createElement(ShireNote, null, week.dinners[day].unplanned ? React.createElement(React.Fragment, null,
                    "Supper \u00B7 ",
                    week.dinners[day].name) : React.createElement(React.Fragment, null,
                    "Supper is ",
                    week.dinners[day].name,
                    ". See ",
                    weeklyTab,
                    " for the recipe."))))),
        view === 'Jake' && React.createElement(React.Fragment, null,
            React.createElement(ShireHeading, { eyebrow: "Jake \uD83C\uDF46", title: week.guestServingVersion ? "Lunches for the road." : `${week.jakeLunch.batchDays === 3 ? "Three" : "Four"} lunches for the road.` }, week.lunchScheduleNote || `${week.jakeLunchDays.map(i => week.plannedDays[i]).join(", ")}. Thursday is team lunch; no container is assigned.`),
            week.jakeLunch ? React.createElement(ShireLunch, { lunch: week.jakeLunch }) : week.calendar && React.createElement(TableTools, { packed: true }),
            (week.jakePlannedExtras || []).map(m => React.createElement(MealCard, { key: m.id, meal: m, personLabel: "Jake \uD83C\uDF46" })),
            React.createElement(React.Fragment, null, week.jakeSnacks?.length > 0 && React.createElement(React.Fragment, null,
                React.createElement("h3", { className: "weekend-heading" }, "Optional shake"),
                week.jakeSnacks.map(m => React.createElement(MealCard, { key: m.id, meal: m, personLabel: "Jake \uD83C\uDF46" })))),
            React.createElement(ShireNote, null, week.guestServingVersion || week.unplannedDays?.length ? week.nutritionNote : React.createElement(React.Fragment, null,
                "The planned food totals 1,750\u20131,850 calories ",
                week.unplannedSupperDays?.length ? "on non-party days" : "each day",
                ". Shakes and discretionary snacks are outside that plan. Thursday includes a 750-calorie team-luncheon allowance. ",
                week.unplannedSupperDays?.length ? "Friday’s party calories and macros are unknown." : ""))),
        view === 'Laine' && (week.laineLeftoverDays?.length && !week.laineChoices.length
            ? React.createElement("section", null,
                React.createElement(ShireHeading, { eyebrow: "Laine \uD83C\uDF51", title: "Leftovers for the workdays" }, week.laineDaytimeNote),
                React.createElement(ShireNote, null,
                    "Shared breakfasts and fresh soup lunches resume on ",
                    week.plannedDays[week.laineSharedDays[0]],
                    ". Find the full supper menu in ",
                    weeklyTab,
                    "."),
                React.createElement("button", { className: "shire-button", onClick: openHome }, "See meals at home"))
            : React.createElement(HobbitMenu, { week: week, weeklyTab: weeklyTab, onWeekend: openHome })),
        view === 'Prep' && React.createElement(React.Fragment, null,
            React.createElement(ShireHeading, { eyebrow: "Before the week begins", title: "A little preparation." }, week.guestServingVersion ? (week.jakeLunch ? "Prepare the work lunches first. Make each soup on its own day." : "Make each soup on its own day.") : week.unplannedDays?.length ? "Prepare the three workdays first; make the shared holiday and weekend meals fresh." : "Sunday handles the early week; Wednesday refreshes Laine’s later meals. Packing and storage stay in this section."),
            React.createElement("article", { className: "choice-card" },
                React.createElement(Steps, { items: week.prepPlan })),
            React.createElement(ShireNote, null, "All meat amounts are raw. Ground chicken and turkey: 165\u00B0F. Ground pork and beef: 160\u00B0F. Whole pork: 145\u00B0F and 3 minutes\u2019 rest. Fish: 145\u00B0F. Reheated meals: 165\u00B0F.")));
}
function ShireNutrition({ week }) {
    const [person, setPerson] = useState('laine');
    const [sample, setSample] = useState(false);
    const { picks } = useWeekPicks(week);
    const rows = week.plannedDays.map((_, i) => nutritionForWeekDay(week, person, i, picks, sample));
    const plannedRows = rows.filter(r => !r.unplanned);
    const countedRows = plannedRows.filter(r => !r.leftoversExcluded && !r.omitted?.length);
    const hasLeftovers = countedRows.length !== plannedRows.length;
    const complete = countedRows.every(r => r.complete);
    const total = sumMealMacros(countedRows.map(r => ({ macros: r.total })));
    const average = Object.fromEntries(Object.entries(total).map(([k, v]) => [k, typeof v === 'number' ? v / Math.max(1, countedRows.length) : v]));
    return React.createElement("section", null,
        React.createElement(ShireHeading, { eyebrow: "Nourishment", title: "What\u2019s on the table." },
            "Net carbs and approximate food totals from the listed portions. ",
            week.unplannedDays?.length ? "Christmas Day is unplanned and excluded from averages." : week.unplannedSupperDays?.length ? "Friday includes breakfast and lunch only; party food is not estimated. Averages include only listed food and the Thursday allowance." : ""),
        React.createElement("div", { className: "button-row" }, ['jake', 'laine'].map(p => React.createElement("button", { key: p, className: 'shire-button' + (person === p ? ' selected' : ''), onClick: () => setPerson(p) }, p === 'jake' ? 'Jake 🍆' : 'Laine 🍑'))),
        person === 'laine' && week.laineChoices.length > 0 && React.createElement("div", { className: "button-row" },
            React.createElement("button", { className: 'shire-button' + (!sample ? ' selected' : ''), onClick: () => setSample(false) }, "Selected meals"),
            React.createElement("button", { className: 'shire-button' + (sample ? ' selected' : ''), onClick: () => setSample(true) }, "Sample rotation")),
        React.createElement(ShireNote, null, week.guestServingVersion || week.unplannedDays?.length ? week.nutritionNote : person === 'jake' ? 'Planned food: 1,750–1,850 calories on planned days, excluding shakes. Thursday includes a 750-calorie team-lunch allowance; its protein and other macros are unknown, so those values show the known minimum.' : sample ? 'The current sample rotation includes three meals on each weekend day, leaving snack room. Weekday picks can be reordered within their slots.' : complete ? 'All weekday mini-meals are selected. Weekend totals include only Breakfast, Luncheon and Supper.' : 'Some weekday mini-meals are not selected. The table shows only selected meals and the fixed supper; incomplete days are marked.'),
        React.createElement("div", { className: "table-scroll" },
            React.createElement("table", { className: "shire-table" },
                React.createElement("thead", null,
                    React.createElement("tr", null,
                        React.createElement("th", null, "Day"),
                        React.createElement("th", null, "kcal"),
                        React.createElement("th", null, "Protein"),
                        React.createElement("th", null, "Net carbs"),
                        React.createElement("th", null, "Total carbs"),
                        React.createElement("th", null, "Fat"),
                        React.createElement("th", null, "Status"))),
                React.createElement("tbody", null, rows.map((r, i) => React.createElement("tr", { key: i },
                    React.createElement("th", null, r.day),
                    ['cal', 'protein', 'carbs', 'totalCarbs', 'fat'].map(k => React.createElement("td", { key: k }, r.unplanned ? '—' : React.createElement(React.Fragment, null,
                        r.total.macrosPartial && k !== 'cal' ? '≥' : '',
                        Number(r.total[k]).toFixed(k === 'cal' ? 0 : 1)))),
                    React.createElement("td", null, r.unplanned ? 'Unplanned' : r.omitted?.length ? r.omitted.join(' · ') : r.leftoversExcluded ? 'Supper only · leftovers excluded' : r.unplannedSupper ? 'Party food not included' : r.calorieAllowance ? 'Includes lunch allowance' : r.complete ? (person === 'laine' && week.laineSharedDays.includes(i) ? `${r.meals.length} meals` : 'Planned') : `${r.missingChoices} mini-meals missing`)))),
                React.createElement("tfoot", null,
                    React.createElement("tr", null,
                        React.createElement("th", null, hasLeftovers ? 'Full days only' : complete && !week.unplannedSupperDays?.length ? 'Daily average' : 'Listed average'),
                        ['cal', 'protein', 'carbs', 'totalCarbs', 'fat'].map(k => React.createElement("td", { key: k },
                            average.macrosPartial && k !== 'cal' ? '≥' : '',
                            countedRows.length ? average[k].toFixed(k === 'cal' ? 0 : 1) : '—')),
                        React.createElement("td", null, complete ? `${countedRows.length} days` : 'Partial'))))),
        plannedRows.map(r => React.createElement("details", { className: "choice-card", key: r.day },
            React.createElement("summary", null,
                r.day,
                " \u00B7 ",
                r.omitted?.length ? 'Partial day' : r.leftoversExcluded ? "Supper only" : "Included meals"),
            r.meals.map((m, i) => React.createElement("div", { key: i, className: "nutrition-meal" },
                React.createElement("span", null, m.name),
                React.createElement("span", null,
                    m.macros.cal.toFixed(0),
                    " kcal"))))),
        person === 'jake' && week.guestServingVersion && React.createElement("details", { className: "choice-card" },
            React.createElement("summary", null, "Daily protein target"),
            React.createElement(ProteinSetting, null)),
        React.createElement("details", { className: "choice-card" },
            React.createElement("summary", null, "Daily provisions"),
            React.createElement("ul", null, (week.dailySupplements[person] || []).map(s => React.createElement("li", { key: s.name },
                s.name,
                " \u2014 ",
                s.desc))),
            React.createElement("p", { className: "muted" }, "Your existing supplement list; food totals above do not include supplements.")));
}
function PackagePlan({ item }) {
    const plan = item.pricing?.packagePlan;
    if (!plan)
        return item.display;
    const { product, packages, consumedGrams, consumedValue, remainingGrams, remainingValue } = plan;
    return React.createElement(React.Fragment, null,
        packages ? `Buy ${packages} × ${product.package_oz} oz` : 'Use pantry stock',
        " \u00B7 ",
        product.name,
        React.createElement("small", { className: "shopping-uses" },
            "Preferred \u00B7 ",
            React.createElement("a", { href: product.url, target: "_blank", rel: "noreferrer" },
                "Product #",
                product.product_id),
            " \u00B7 ",
            item.itemName,
            " ",
            item.grams,
            " g"),
        React.createElement("small", { className: "shopping-uses" },
            "Estimated use ",
            Math.round(consumedGrams),
            " g ",
            product.form,
            " ($",
            consumedValue.toFixed(2),
            ") \u00B7 Left over ",
            Math.round(remainingGrams),
            " g ($",
            remainingValue.toFixed(2),
            ")"),
        React.createElement("small", { className: "shopping-uses" }, plan.basis));
}
function ProvisionRow({ item: i, state, mark, onMark }) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState('');
    const { done, revised, covered, gap, packs, cost, unknown } = state;
    const s = i.packSpec, check = () => onMark(done ? false : (s ? state.mark : true));
    const supply = s?.pantry;
    return React.createElement("div", { className: 'provision' + (revised ? ' short' : '') },
        React.createElement("label", { className: 'shopping-row' + (done ? ' done' : '') },
            React.createElement("input", { type: "checkbox", checked: done, onChange: () => { setEditing(false); check(); } }),
            React.createElement("span", null,
                revised ? React.createElement(React.Fragment, null,
                    React.createElement("strong", null,
                        i.itemName,
                        " \u00B7 ",
                        amountLabel(gap, i.unit),
                        " more"),
                    React.createElement("small", { className: "shopping-uses" },
                        amountLabel(covered, i.unit),
                        " covered of ",
                        amountLabel(i.recipeQuantity, i.unit),
                        " needed"),
                    React.createElement("small", { className: "shopping-uses" },
                        supply ? 'Check your supply first. If needed, buy ' : 'Buy ',
                        packs,
                        " \u00D7 ",
                        s.packName,
                        " \u00B7 about $",
                        cost.toFixed(2))) : React.createElement(React.Fragment, null,
                    React.createElement(PackagePlan, { item: i }),
                    s && React.createElement("small", { className: "shopping-uses" },
                        done ? 'Covered · ' + amountLabel(covered, i.unit) : i.onHand ? 'Check supply' : 'Estimated $' + i.allowance.toFixed(2),
                        !!i.carried && ' · Includes confirmed pantry stock',
                        unknown && ' · Please recheck. Your old check had no quantity.')),
                i.pricing && React.createElement("small", { className: "shopping-uses" },
                    i.pricing.status === 'pantry_check' ? 'Pantry check' : `${i.pricing.status === 'store_linked_ad' ? 'Advertised member price' : 'Unverified estimate'} · $${i.pricing.scenarioCost.toFixed(2)}`,
                    i.pricing.selected && React.createElement(React.Fragment, null,
                        " \u00B7 ",
                        i.pricing.selected.purchase_description,
                        " \u00B7 ",
                        i.pricing.selected.conditions,
                        " \u00B7 through ",
                        i.pricing.selected.valid_through)),
                i.uses?.length > 0 && React.createElement("small", { className: "shopping-uses" },
                    "Used in: ",
                    i.uses.join(" · ")))),
        s && !!mark && (editing ? React.createElement("form", { className: "covered-edit", onSubmit: e => {
                e.preventDefault();
                onMark(Number(value) > 0 ? { covered: Number(value), unit: i.unit } : false);
                setEditing(false);
            } },
            React.createElement("label", null,
                "Total on hand ",
                React.createElement("input", { type: "number", value: value, onChange: e => setValue(e.target.value), min: "0", step: "any", max: "100000", required: true, autoFocus: true }),
                " ",
                i.unit),
            React.createElement("button", { className: "shire-button" }, "Save"),
            React.createElement("button", { type: "button", className: "quiet-button", onClick: () => setEditing(false) }, "Cancel")) : React.createElement("button", { className: "quiet-button edit-covered", "aria-label": 'Edit quantity for ' + i.itemName, onClick: () => { setValue(servingNumber(covered)); setEditing(true); } }, "Edit amount")));
}
function ShireShopping({ week }) {
    const home = useContext(HouseholdContext);
    const { checks, added, clear, undo, legacy, canClear } = shoppingSnapshot(week, home.rows);
    useEffect(() => { if (legacy.length && home.migrate)
        home.migrate(legacy); }, [week.id, legacy.length]);
    const [name, setName] = useState(''), [qty, setQty] = useState(''), [notice, tell] = useState('');
    const [hide, setHide] = useState(() => fbRead('jl_hide_bought', false) === true);
    function add(e) {
        e.preventDefault();
        if (!name.trim())
            return;
        const id = extraKey(week.id, name);
        if (added.some(r => r.id === id)) {
            tell('Already listed. Remove the old entry to change its quantity.');
            return;
        }
        home.save({ id, kind: 'extra', name: name.trim(), qty: qty.trim(), done: false, removed: false });
        tell('');
        setName('');
        setQty('');
    }
    const { rows, estimate, done, changed } = provisionSummary(week, checks);
    const [shortOnly, setShortOnly] = useState(false);
    useEffect(() => { if (!changed)
        setShortOnly(false); }, [changed]);
    const groups = Object.entries(week.shopping).map(([name, items]) => [name, shortOnly && changed ? items.filter(i => rows[i.id].revised) : items.filter(i => !hide || !rows[i.id].done)]).filter(([, items]) => items.length);
    return React.createElement("section", null,
        React.createElement(ShireHeading, { eyebrow: "The provisions list", title: "Enough for the week." }, "Recipe quantities in grams and pounds, with whole-package suggestions."),
        React.createElement(ShireNote, null,
            React.createElement("strong", null,
                "Target $",
                week.budget.targetLow,
                "\u2013$",
                week.budget.targetHigh,
                "."),
            ' ',
            week.budget.actualCheckout != null && React.createElement(React.Fragment, null,
                "Recorded checkout $",
                week.budget.actualCheckout.toFixed(2),
                ". "),
            "Checked items, pantry stock and unpriced extras are excluded from the remaining estimate.",
            week.guestServingVersion && React.createElement(React.Fragment, null, " Checks include the whole packs shown. Edit the amount if you bought a different size."),
            React.createElement("details", null,
                React.createElement("summary", null, "Budget assumptions"),
                React.createElement("p", null,
                    "Current package estimate $",
                    week.budget.packageCart.toFixed(2),
                    " plus $",
                    week.budget.buffer.toFixed(2),
                    " buffer."),
                React.createElement("p", null, week.budget.basis),
                React.createElement("p", null, week.budget.packageSavings),
                week.guestServingVersion && React.createElement("p", null, "Swaps and guest counts change the quantities. Entered prices and recent comparable prices can replace the menu estimate. See Grocery prices & spending for the basis."))),
        week.budget.storePricing && React.createElement(ShireNote, null,
            React.createElement("strong", null,
                week.budget.storePricing.store.retailer,
                " #",
                week.budget.storePricing.store.store_id,
                " \u00B7 Conditional checkout $",
                week.budget.storePricing.estimate.toFixed(2)),
            React.createElement("p", null,
                "Original allowance: $",
                week.budget.storePricing.baseline.toFixed(2),
                ". Shopping date: ",
                week.budget.storePricing.shoppingDate,
                ". Range $",
                week.budget.storePricing.low.toFixed(2),
                "\u2013$",
                week.budget.storePricing.high.toFixed(2),
                "."),
            React.createElement("p", null, week.budget.storePricing.basis),
            React.createElement("a", { href: week.budget.storePricing.adUrl, target: "_blank", rel: "noreferrer" }, "Weekly ad")),
        React.createElement("div", { className: "choice-status shopping-status" },
            React.createElement("div", { role: "status", "aria-atomic": "true" },
                React.createElement("strong", null,
                    "Estimated remaining $",
                    estimate.remaining.toFixed(2)),
                estimate.withBuffer > estimate.remaining && React.createElement(React.Fragment, null,
                    " \u00B7 $",
                    estimate.withBuffer.toFixed(2),
                    " with buffer"),
                React.createElement("div", null,
                    done,
                    "/",
                    week.shoppingItems.length,
                    " checked",
                    changed > 0 && React.createElement(React.Fragment, null,
                        " \u00B7 ",
                        React.createElement("button", { className: "quiet-button", "aria-pressed": shortOnly, onClick: () => setShortOnly(!shortOnly) }, shortOnly ? 'Show all' : 'Show ' + changed + ' to top up')),
                    estimate.restock > 0 && React.createElement(React.Fragment, null,
                        " \u00B7 Optional pantry restock +$",
                        estimate.restock.toFixed(2)))),
            React.createElement("div", { className: "shop-actions" },
                React.createElement("label", null,
                    React.createElement("input", { type: "checkbox", checked: hide, onChange: e => { setHide(e.target.checked); try {
                            fbWrite('jl_hide_bought', e.target.checked);
                        }
                        catch { } } }),
                    " Hide checked"),
                canClear && React.createElement("button", { className: "quiet-button", onClick: () => home.save(clear) }, "Clear checks"),
                undo && React.createElement("button", { className: "quiet-button", onClick: () => home.save(undo) }, "Undo clear")),
            React.createElement(SharedListStatus, { home: home })),
        week.guestServingVersion && React.createElement(BudgetPanel, null),
        !groups.length && hide && React.createElement("p", { className: "muted" }, "All recipe items are covered."),
        groups.map(([cat, items]) => React.createElement("section", { key: cat },
            React.createElement("h3", { className: "weekend-heading" }, cat),
            items.map(i => React.createElement(ProvisionRow, { key: i.id, item: i, state: rows[i.id], mark: checks[i.id], onMark: v => home.save(purchase(week.id, i, v)) })))),
        React.createElement(ShireNote, null,
            React.createElement("strong", null, "Pantry seasonings:"),
            " ",
            week.shoppingSeasonings),
        React.createElement("h3", null, "Extra provisions"),
        added.filter(i => !hide || !i.done).map(i => React.createElement("div", { className: 'shopping-row' + (i.done ? ' done' : ''), key: i.id },
            React.createElement("input", { "aria-label": 'Bought ' + i.name, type: "checkbox", checked: i.done, onChange: () => home.save({ ...i, done: !i.done }) }),
            React.createElement("span", null,
                i.name,
                i.qty ? ' — ' + i.qty : ''),
            React.createElement("button", { className: "quiet-button", "aria-label": 'Remove ' + i.name, onClick: () => home.save({ ...i, removed: true }) }, "Remove"))),
        React.createElement("form", { className: "extra-provisions", onSubmit: add },
            React.createElement("input", { "aria-label": "Extra provision", placeholder: "Add an item", maxLength: 100, value: name, onChange: e => { setName(e.target.value); tell(''); } }),
            React.createElement("input", { "aria-label": "Extra provision quantity", placeholder: "Quantity", maxLength: 80, value: qty, onChange: e => setQty(e.target.value) }),
            React.createElement("button", { className: "shire-button", type: "submit" }, "Add")),
        notice && React.createElement("p", { className: "muted", role: "status" }, notice),
        React.createElement(ReceiptPanel, { week: week.id }));
}
;
// ── Week View ─────────────────────────────────────────────────────────
function LegacyWeekView({ week, nutritionDB }) {
    const T = getT(useDark());
    const hasWeekend = !!(week.weekendMeals && week.weekendMeals.length);
    const TABS = hasWeekend
        ? ["Dinners", "Weekend", "Jake", "Laine", "Breakfasts", "Snacks"]
        : ["Dinners", "Jake", "Laine", "Breakfasts", "Snacks"];
    const jakeTabIdx = hasWeekend ? 2 : 1, laineTabIdx = hasWeekend ? 3 : 2, bfTabIdx = hasWeekend ? 4 : 3, snackTabIdx = hasWeekend ? 5 : 4;
    const [tab, setTab] = useState(0);
    return (React.createElement("div", null,
        React.createElement(TabBar, { tabs: TABS, active: tab, setActive: setTab }),
        tab === 0 && (React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 16, background: T.goldSoft, border: `1px solid ${T.tagBorder}`, borderRadius: 10, padding: "10px 14px" } }, "Every dinner cooked together \u2014 same recipe, different portions. Jake's is always bigger."),
            week.prepPlan?.length > 0 && (React.createElement("details", { style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "10px 14px", marginBottom: 16, color: T.textMid, fontSize: 13 } },
                React.createElement("summary", { style: { cursor: "pointer", marginBottom: 4 } }, "Prep schedule"),
                React.createElement(Steps, { items: week.prepPlan }))),
            week.dinners.map((d, i) => (React.createElement(React.Fragment, { key: i },
                React.createElement(DinnerCard, { dinner: d, week: week }),
                (d.desserts || []).map((dessert, j) => React.createElement(DinnerCard, { key: j, dinner: dessert, week: week }))))))),
        hasWeekend && tab === 1 && (React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 16, background: T.goldSoft, border: `1px solid ${T.tagBorder}`, borderRadius: 10, padding: "10px 14px" } }, week.weekendNote || "Weekend breakfast & lunch, planned this week — nothing batched, made fresh each day."),
            week.weekendMeals.map((d, i) => React.createElement(DinnerCard, { key: i, dinner: d, week: week })))),
        tab === jakeTabIdx && (React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 16, background: T.blueSoft, border: `1px solid ${T.blue}22`, borderRadius: 10, padding: "10px 14px" } }, week.jakeTabNote || (week.jakeBreakfast ? "Breakfast + two smaller lunches this week — all batch cooked Sunday, 5 containers each, same recipe all week." : "Batch cook Sunday — 5 containers, keeps all week.")),
            week.jakeBreakfast && React.createElement(MealCard, { meal: week.jakeBreakfast, personLabel: "Jake \u00B7 Breakfast", personColor: T.blue }),
            React.createElement(LunchSection, { lunch: week.jakeLunch, label: "Jake \u00B7 Lunch 1", labelColor: T.blue, personColor: T.blue }),
            week.jakeLunch2 && React.createElement(LunchSection, { lunch: week.jakeLunch2, label: "Jake \u00B7 Lunch 2", labelColor: T.blue, personColor: T.blue }),
            (week.jakeSnacks || []).length > 0 && (React.createElement("div", { style: { marginTop: 20 } },
                React.createElement("div", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 } }, week.jakeSnacksOptional ? "Jake's Optional Snacks & Shakes" : week.laineSnackPrep ? "Jake's Snacks by Day" : "Jake's Snacks — pick 1–2 per day"),
                week.jakeSnacks.map((s, i) => (React.createElement("div", { key: i, style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 18px", marginBottom: 10 } },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } }, s.name),
                    React.createElement(MacroRow, { macros: s.macros }),
                    React.createElement("div", { style: { fontSize: 12, color: T.textMid, lineHeight: 1.6 } }, s.desc),
                    React.createElement(MealRating, { mealKey: "jsnack_" + (s.name || ""), mealName: s.name })))))))),
        tab === laineTabIdx && (React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 16, background: T.accentSoft, border: `1px solid ${T.accent}22`, borderRadius: 10, padding: "10px 14px" } }, week.laineTabNote || "Mason jars batch-made Sunday. Dressing separate. Two sittings per jar."),
            week.laineLunch && React.createElement(LunchSection, { lunch: week.laineLunch, label: "Laine", labelColor: T.accent, personColor: T.accent }),
            week.laineLunch2 && React.createElement(LunchSection, { lunch: week.laineLunch2, label: "Laine \u00B7 Jar 2", labelColor: T.accent, personColor: T.accent }),
            React.createElement("div", { style: { marginTop: 20 } },
                React.createElement("div", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 } }, "Laine's Snacks"),
                week.laineSnackPrep && React.createElement(MealCard, { meal: week.laineSnackPrep, personLabel: "Laine", personColor: T.accent }),
                (week.laineSnacks || []).map((s, i) => (React.createElement("div", { key: i, style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 18px", marginBottom: 10 } },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } }, s.name),
                    React.createElement(MacroRow, { macros: s.macros }),
                    React.createElement("div", { style: { fontSize: 12, color: T.textMid, lineHeight: 1.6 } }, s.desc),
                    React.createElement(MealRating, { mealKey: "lsnack_" + (s.name || ""), mealName: s.name }))))))),
        tab === bfTabIdx && (React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12, color: T.textLight, lineHeight: 1.65, marginBottom: 16, background: T.goldSoft, border: `1px solid ${T.tagBorder}`, borderRadius: 10, padding: "10px 14px" } }, week.laineBreakfasts?.length
                ? (week.jakeBreakfast ? "Laine's weekday rotation below. Jake's breakfast this week is on his tab — see Jake." : "Laine only — Jake has coffee.")
                : "No weekday breakfasts planned for Laine."),
            (week.laineBreakfasts || []).map((b, i) => React.createElement(MealCard, { key: i, meal: b, personLabel: "Laine", personColor: T.accent })))),
        tab === snackTabIdx && (React.createElement("div", null,
            week.tzatziki && React.createElement(MealCard, { meal: week.tzatziki, personLabel: "Recipe", personColor: T.green }),
            (week.jakeSnacks || []).length > 0 && (React.createElement(React.Fragment, null,
                React.createElement("div", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 8, marginBottom: 12 } }, "Jake's Snacks"),
                week.jakeSnacks.map((s, i) => (React.createElement("div", { key: i, style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 18px", marginBottom: 10 } },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } }, s.name),
                    React.createElement(MacroRow, { macros: s.macros }),
                    React.createElement("div", { style: { fontSize: 12, color: T.textMid, lineHeight: 1.6 } }, s.desc),
                    React.createElement(MealRating, { mealKey: "jsnack_" + (s.name || ""), mealName: s.name })))))),
            React.createElement("div", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 20, marginBottom: 12 } }, "Laine's Snacks"),
            week.laineSnackPrep && React.createElement(MealCard, { meal: week.laineSnackPrep, personLabel: "Laine", personColor: T.accent }),
            (week.laineSnacks || []).map((s, i) => (React.createElement("div", { key: i, style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 18px", marginBottom: 10 } },
                React.createElement("div", { style: { fontSize: 15, fontWeight: 500, color: T.text, fontFamily: "'Lora',serif", marginBottom: 4 } }, s.name),
                React.createElement(MacroRow, { macros: s.macros }),
                React.createElement("div", { style: { fontSize: 12, color: T.textMid, lineHeight: 1.6 } }, s.desc),
                React.createElement(MealRating, { mealKey: "lsnack_" + (s.name || ""), mealName: s.name }))))))));
}
function WeekView(props) { return React.createElement(FeedbackWeekContext.Provider, { value: props.week.id }, props.week.laineChoices ? React.createElement(ShireWeekView, { ...props }) : React.createElement(LegacyWeekView, { ...props })); }
;
// ── Recipes ───────────────────────────────────────────────────────────
const THEME_ORDER = ["Chicken", "Turkey", "Beef", "Lamb", "Pork", "Fish", "Shrimp", "Eggs", "Paneer", "Beans", "Pasta", "Vegetarian"];
const THEME_COLOR = (T) => ({ Chicken: T.gold, Turkey: T.gold, Beef: T.accent, Lamb: T.gold, Pork: T.accent, Fish: T.blue, Shrimp: T.blue, Eggs: T.gold, Paneer: T.green, Beans: T.green, Pasta: T.gold, Vegetarian: T.green });
function detectThemes(r) {
    const hay = (r.name + " " + (r.obj.ingredients || []).map(i => (i.item || "") + " " + (i.nutritionKey || "")).join(" ")).toLowerCase();
    const meatRe = /chicken|beef|lamb|steak|flank|sirloin|pork|tenderloin|turkey|cod|salmon|tuna|sardine|\bfish\b|shrimp|prawn/;
    const t = [];
    if (/chicken/.test(hay))
        t.push("Chicken");
    if (/turkey/.test(hay))
        t.push("Turkey");
    if (/beef|steak|flank|sirloin/.test(hay))
        t.push("Beef");
    if (/\blamb\b/.test(hay))
        t.push("Lamb");
    if (/pork|tenderloin/.test(hay))
        t.push("Pork");
    if (/cod|salmon|tuna|sardine|\bfish\b/.test(hay))
        t.push("Fish");
    if (/shrimp|prawn/.test(hay))
        t.push("Shrimp");
    if (/\beggs?\b|bhurji|scramble|omelet|frittata/.test(hay))
        t.push("Eggs");
    if (/paneer/.test(hay))
        t.push("Paneer");
    if (/bean|chickpea|garbanzo|lentil|chana|edamame|hummus/.test(hay))
        t.push("Beans");
    if (/pasta|penne|rotini|orzo|spaghetti|macaroni|gnocchi/.test(hay))
        t.push("Pasta");
    if (!meatRe.test(hay))
        t.push("Vegetarian");
    return t;
}
function RecipesTab({ allWeeks }) {
    const T = getT(useDark());
    const home = useContext(HouseholdContext);
    const [filter, setFilter] = useState(''), [person, setPerson] = useState('Together');
    const feedback = useContext(FeedbackContext);
    const [favorites, setFavorites] = useState("");
    const [query, setQuery] = useState("");
    const [mealType, setMealType] = useState("All");
    const [themes, setThemes] = useState([]); // selected theme pills (OR-match)
    const MEAL_TYPES = ["All", "Breakfast", "Lunch", "Dinner", "Dessert", "Snack", "Sauce", "Sides"];
    const recipes = useMemo(() => {
        const ordered = [...allWeeks].reverse(); // newest first
        const byKey = {};
        const times = new Map(ordered.map(w => {
            const [year, week] = w.id.split('-W').map(Number);
            const jan4 = new Date(Date.UTC(year, 0, 4));
            return [w.label, jan4.getTime() + (7 * (week - 1) - (jan4.getUTCDay() + 6) % 7) * 86400000];
        }));
        const weeksByLabel = new Map(ordered.map(w => [w.label, w.id]));
        const today = times.get(ordered[0].label);
        const add = (cat, o) => {
            if (!o || !o.name || o.unplanned)
                return;
            const obj = cat === "Snack" ? { ...o, note: o.note || o.desc } : o;
            const key = cat + "::" + o.name.trim().toLowerCase();
            if (!byKey[key])
                byKey[key] = { category: cat, name: o.name, obj, weeks: [] };
        };
        ordered.forEach(w => {
            (w.dinners || []).forEach(d => add("Dinner", d));
            add("Lunch", w.jakeLunch);
            add("Lunch", w.laineLunch);
            add("Lunch", w.laineLunch2);
            (w.laineBreakfasts || []).forEach(b => add("Breakfast", b));
            (w.jakeSnacks || []).forEach(s => add("Snack", s));
            (w.laineSnacks || []).forEach(s => add("Snack", s));
            add("Sauce", w.tzatziki);
            extraRecipeEntries(w).forEach(([category, recipe]) => add(category, recipe));
        });
        ordered.forEach(w => {
            const note = (cat, o) => { if (!o || !o.name || o.unplanned)
                return; const k = cat + "::" + o.name.trim().toLowerCase(); if (byKey[k] && !byKey[k].weeks.includes(w.label))
                byKey[k].weeks.push(w.label); };
            (w.dinners || []).forEach(d => note("Dinner", d));
            note("Lunch", w.jakeLunch);
            note("Lunch", w.laineLunch);
            note("Lunch", w.laineLunch2);
            (w.laineBreakfasts || []).forEach(b => note("Breakfast", b));
            (w.jakeSnacks || []).forEach(s => note("Snack", s));
            (w.laineSnacks || []).forEach(s => note("Snack", s));
            note("Sauce", w.tzatziki);
            extraRecipeEntries(w).forEach(([category, recipe]) => note(category, recipe));
        });
        // A saved snack can be cooked without being assigned to a week. If it
        // later appears in a menu, retain the dated version and its history.
        for (const recipe of BOOK_RECIPES)
            add(recipe.recipeCategory, recipe);
        return Object.values(byKey).map(r => {
            if (!r.weeks.length)
                return { ...r, themes: detectThemes(r) };
            const gap = Math.round((today - times.get(r.weeks[0])) / 604800000);
            return { ...r, lastId: weeksByLabel.get(r.weeks[0]), weeksAgo: Number.isFinite(gap) ? gap : ordered.findIndex(w => w.label === r.weeks[0]), themes: detectThemes(r) };
        });
    }, [allWeeks]);
    // meal-type subset (before theme/text), used to derive which theme pills to show
    const ranked = useMemo(() => filter ? rankDishes(recipes.filter(r => r.lastId >= '2026-W44'), home.rows, feedback.rows, person) : recipes, [filter, recipes, home.rows, feedback.rows, person]);
    const typeSubset = ranked.filter(r => mealType === "All" || r.category === mealType);
    const availableThemes = THEME_ORDER.filter(th => typeSubset.some(r => r.themes.includes(th)));
    // drop any selected themes no longer available
    const activeThemes = themes.filter(t => availableThemes.includes(t));
    const q = query.trim().toLowerCase();
    const filtered = typeSubset.filter(r => {
        if (filter && !({ 'Recommended': r.suggest, 'Loved by both': r.both, 'Worth revisiting': r.worth, 'Good for meal prep': r.reheats, '6+ weeks since planned': r.rested })[filter])
            return false;
        if (favorites && !home.rows[favoriteId(favorites, r.name)]?.starred)
            return false;
        if (activeThemes.length && !activeThemes.some(t => r.themes.includes(t)))
            return false;
        if (!q)
            return true;
        if (r.name.toLowerCase().includes(q))
            return true;
        if ((r.obj.note || "").toLowerCase().includes(q))
            return true;
        return (r.obj.ingredients || []).some(i => (i.item || "").toLowerCase().includes(q));
    });
    const order = { Breakfast: 0, Lunch: 1, Dinner: 2, Dessert: 3, Snack: 4, Sauce: 5, Sides: 6 };
    filtered.sort((a, b) => (filter ? b.score - a.score : 0) || (order[a.category] - order[b.category]) || a.name.localeCompare(b.name));
    if (filter === 'Recommended')
        filtered.splice(8);
    const tc = THEME_COLOR(T);
    const toggleTheme = (th) => setThemes(p => p.includes(th) ? p.filter(x => x !== th) : [...p, th]);
    const selectType = (mt) => { setMealType(mt); setThemes([]); };
    return (React.createElement("div", null,
        React.createElement("div", { style: { position: "relative", marginBottom: 14 } },
            React.createElement("span", { style: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: T.textLight, pointerEvents: "none", fontSize: 14 } }, "\u2315"),
            React.createElement("input", { value: query, onChange: e => setQuery(e.target.value), placeholder: "Search recipes or ingredients\u2026", style: { width: "100%", boxSizing: "border-box", background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 12, padding: "11px 38px 11px 36px", color: T.text, fontSize: 13, fontFamily: "'DM Mono',monospace", outline: "none" } }),
            query && React.createElement("button", { onClick: () => setQuery(""), style: { position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: T.tag, border: `1px solid ${T.tagBorder}`, borderRadius: 14, width: 22, height: 22, color: T.textMid, fontSize: 12, lineHeight: 1 } }, "\u00D7")),
        React.createElement("div", { className: "button-row favorite-filters", role: "group", "aria-label": "Filter favorites" },
            ['Jake', 'Laine'].map(p => React.createElement("button", { type: "button", key: p, "aria-pressed": favorites === p, onClick: () => setFavorites(favorites === p ? '' : p), className: 'shire-button' + (favorites === p ? ' selected' : '') },
                "\u2605 ",
                p,
                "\u2019s favorites")),
            home.status && React.createElement("small", { role: "status" }, home.status)),
        React.createElement(TasteSelector, { filter, setFilter, person, setPerson }),
        React.createElement("div", { style: { fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: T.textLight, fontFamily: "'DM Mono',monospace", marginBottom: 8 } }, "Meal"),
        React.createElement("div", { style: { display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 18 } }, MEAL_TYPES.map(mt => {
            const isA = mealType === mt;
            return (React.createElement("button", { key: mt, onClick: () => selectType(mt), style: { padding: "7px 15px", borderRadius: 20, fontSize: 12, fontFamily: "'DM Mono',monospace", letterSpacing: "0.03em", cursor: "pointer", transition: "all 0.15s", background: isA ? T.accent : T.tag, border: `1px solid ${isA ? T.accent : T.tagBorder}`, color: isA ? "#fff" : T.textMid, fontWeight: isA ? 500 : 400 } }, mt));
        })),
        availableThemes.length > 0 && (React.createElement("div", { style: { marginBottom: 22 } },
            React.createElement("div", { style: { fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: T.textLight, fontFamily: "'DM Mono',monospace", marginBottom: 8 } },
                "What are you feeling?",
                activeThemes.length > 0 && React.createElement("button", { onClick: () => setThemes([]), style: { marginLeft: 10, background: "none", border: "none", color: T.accent, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace", cursor: "pointer" } }, "clear")),
            React.createElement("div", { style: { display: "flex", gap: 7, flexWrap: "wrap" } }, availableThemes.map(th => {
                const isA = activeThemes.includes(th);
                const c = tc[th] || T.gold;
                return (React.createElement("button", { key: th, onClick: () => toggleTheme(th), style: { padding: "5px 13px", borderRadius: 20, fontSize: 11, fontFamily: "'DM Mono',monospace", letterSpacing: "0.03em", cursor: "pointer", transition: "all 0.15s", background: isA ? c + "22" : T.tag, border: `1px solid ${isA ? c : T.tagBorder}`, color: isA ? c : T.textMid, fontWeight: isA ? 500 : 400 } }, th));
            })))),
        React.createElement("div", { style: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: T.textLight, fontFamily: "'DM Mono',monospace", marginBottom: 16 } },
            filtered.length,
            " recipe",
            filtered.length !== 1 ? "s" : "",
            q ? ` matching "${query}"` : ""),
        filtered.length === 0 && React.createElement("div", { style: { textAlign: "center", padding: "50px 0", color: T.textLight, fontSize: 14 } }, filter ? 'No matches yet. Try another filter or add stars and cooking notes.' : 'Nothing found. Try another filter.'),
        filtered.map((r, idx) => (React.createElement("div", { key: r.category + r.name + idx, style: { marginBottom: 4 } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", margin: "0 2px 6px" } },
                React.createElement("span", { style: { fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace", color: T.accent, border: `1px solid ${T.accent}44`, borderRadius: 20, padding: "2px 8px" } }, r.category),
                r.themes.filter(t => t !== "Vegetarian" || r.themes.length === 1).slice(0, 3).map(th => (React.createElement("span", { key: th, style: { fontSize: 9, letterSpacing: "0.06em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace", color: (tc[th] || T.textLight), opacity: 0.85 } }, th))),
                React.createElement("span", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace", marginLeft: "auto" } }, r.weeks.length > 1 ? `${r.weeks.length} weeks` : r.weeks[0] || "Saved recipe")),
            filter && React.createElement("p", { className: "taste-reason" }, r.reasons.join(' · ')),
            filter && r.variant && React.createElement("p", { className: "muted" }, r.variant),
            filter && r.logs?.filter(l => l.notes).map(l => React.createElement("p", { className: "muted", key: l.id },
                l.person,
                " \u00B7 ",
                l.notes)),
            (r.category === "Dinner" || r.category === "Dessert" || r.obj.jake || r.obj.laine)
                ? React.createElement(DinnerCard, { dinner: r.obj, week: {} })
                : React.createElement(MealCard, { meal: r.obj, personLabel: r.category === "Sauce" ? "Sauce" : r.category === "Sides" ? "Side" : undefined, personColor: r.category === "Sauce" ? T.green : r.category === "Sides" ? T.gold : T.accent, forceOpen: false }))))));
}
;
// ── Pantry — What Can I Make? ─────────────────────────────────────────
const STAPLE_KEYS = new Set([
    "Olive oil", "Lemon juice",
    "Spices (garam masala/turmeric/cumin/coriander)",
    "Spices (oregano/thyme/cumin/paprika/salt)",
    "Sugar (white)",
]);
const STAPLE_RE = /\b(olive oil|\boil\b|salt|black pepper|spice|garam masala|turmeric|cumin|coriander|paprika|cayenne|chili|chilli|water|baking powder|baking soda|sugar|lemon juice|vinegar|cilantro|dried mint|fresh cilantro)\b/i;
function parseName(itemStr) {
    return (itemStr || '').split(/\s*[—–\-]\s*/)[0].trim();
}
function PantryMatchCard({ r, T }) {
    const [open, setOpen] = useState(false);
    const canMake = r.missing.length === 0;
    const statusColor = canMake ? T.green : r.missing.length === 1 ? T.gold : T.accent;
    return (React.createElement("div", { style: { marginBottom: 6 } },
        React.createElement("div", { onClick: () => setOpen(o => !o), style: {
                display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
                background: T.card, border: `1px solid ${canMake ? T.green + "50" : T.border}`,
                borderRadius: open ? "12px 12px 0 0" : 12,
                cursor: "pointer", transition: "border-color 0.15s", userSelect: "none"
            } },
            React.createElement("span", { style: { fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase",
                    fontFamily: "'DM Mono',monospace", color: T.accent,
                    border: `1px solid ${T.accent}44`, borderRadius: 20, padding: "2px 8px", flexShrink: 0 } }, r.category),
            React.createElement("span", { style: { flex: 1, fontSize: 13, color: T.text, minWidth: 0,
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, r.name),
            React.createElement("span", { style: { fontSize: 11, fontFamily: "'DM Mono',monospace",
                    color: statusColor, flexShrink: 0 } }, canMake ? `✓ all ${r.total}` : `need ${r.missing.length}`),
            React.createElement("span", { style: { color: T.textLight, fontSize: 11, flexShrink: 0 } }, open ? "▲" : "▼")),
        !canMake && !open && (React.createElement("div", { style: {
                display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6,
                padding: "8px 14px", background: T.tag,
                border: `1px solid ${T.border}`, borderTop: "none",
                borderRadius: "0 0 12px 12px"
            } },
            React.createElement("span", { style: { fontSize: 10, color: T.textLight, fontFamily: "'DM Mono',monospace" } }, "missing:"),
            r.missing.map((ing, i) => (React.createElement("span", { key: i, style: { fontSize: 11, color: T.accent, fontFamily: "'DM Mono',monospace",
                    background: T.accent + "18", border: `1px solid ${T.accent}30`,
                    borderRadius: 12, padding: "2px 9px" } }, parseName(ing.item)))))),
        open && (React.createElement("div", { style: { border: `1px solid ${T.border}`, borderTop: "none",
                borderRadius: "0 0 12px 12px", overflow: "hidden" } },
            React.createElement("div", { style: { padding: "10px 14px", background: T.tag,
                    borderBottom: `1px solid ${T.divider}` } },
                React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, (r.obj.ingredients || [])
                    .filter(i => i.item && !i.item.trim().startsWith("↳"))
                    .map((ing, i) => {
                    const isMissing = r.missing.some(m => m.item === ing.item);
                    const c = isMissing ? T.accent : T.green;
                    return (React.createElement("span", { key: i, style: { fontSize: 11, fontFamily: "'DM Mono',monospace",
                            color: c, background: c + "15", border: `1px solid ${c}30`,
                            borderRadius: 12, padding: "2px 9px" } },
                        isMissing ? "✗" : "✓",
                        " ",
                        parseName(ing.item)));
                }))),
            React.createElement("div", { style: { padding: "2px" } }, (r.category === "Dinner" || r.category === "Dessert" || r.obj.jake || r.obj.laine)
                ? React.createElement(DinnerCard, { dinner: r.obj, week: {} })
                : React.createElement(MealCard, { meal: r.obj, personColor: T.accent, forceOpen: true }))))));
}
function PantryTab({ allWeeks }) {
    const T = getT(useDark());
    const [pantry, setPantry] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('jl_pantry') || '[]');
        }
        catch {
            return [];
        }
    });
    const [input, setInput] = useState('');
    const [useStaples, setUseStaples] = useState(() => {
        try {
            const v = localStorage.getItem('jl_pantry_staples');
            return v === null ? true : JSON.parse(v);
        }
        catch {
            return true;
        }
    });
    const savePantry = items => {
        setPantry(items);
        localStorage.setItem('jl_pantry', JSON.stringify(items));
    };
    const toggleStaples = v => {
        setUseStaples(v);
        localStorage.setItem('jl_pantry_staples', JSON.stringify(v));
    };
    const addItem = () => {
        const t = input.trim().toLowerCase();
        if (!t || pantry.includes(t))
            return;
        savePantry([...pantry, t]);
        setInput('');
    };
    const removeItem = t => savePantry(pantry.filter(p => p !== t));
    // Aggregate recipes from all weeks (same pattern as RecipesTab)
    const recipes = useMemo(() => {
        const ordered = [...allWeeks].reverse();
        const byKey = {};
        const add = (cat, o) => {
            if (!o || !o.name || o.unplanned)
                return;
            const k = cat + "::" + o.name.trim().toLowerCase();
            if (!byKey[k])
                byKey[k] = { category: cat, name: o.name, obj: o };
        };
        ordered.forEach(w => {
            (w.dinners || []).forEach(d => add("Dinner", d));
            add("Lunch", w.jakeLunch);
            add("Lunch", w.laineLunch);
            add("Lunch", w.laineLunch2);
            (w.laineBreakfasts || []).forEach(b => add("Breakfast", b));
            extraRecipeEntries(w).forEach(([category, recipe]) => add(category, recipe));
            add("Sauce", w.tzatziki);
        });
        return Object.values(byKey);
    }, [allWeeks]);
    // Score each recipe against the current pantry
    const scored = useMemo(() => {
        if (pantry.length === 0)
            return [];
        const isCovered = ing => {
            const item = (ing.item || '').toLowerCase();
            const key = (ing.nutritionKey || '').toLowerCase();
            // staple shortcut
            if (useStaples && (STAPLE_RE.test((ing.item || "").split(/\s+[—–-]\s+/, 1)[0]) || STAPLE_KEYS.has(ing.nutritionKey)))
                return true;
            // match any pantry token against item text or nutritionKey
            return pantry.some(p => {
                if (item.includes(p) || key.includes(p))
                    return true;
                // also try individual words (so "salmon fillet" matches "salmon")
                return p.split(/\s+/).filter(w => w.length > 3).some(w => item.includes(w) || key.includes(w));
            });
        };
        return recipes
            .map(r => {
            const ings = (r.obj.ingredients || [])
                .filter(i => i.item && !i.item.trim().startsWith("↳"));
            if (!ings.length)
                return null;
            const missing = ings.filter(i => !isCovered(i));
            return { ...r, missing, total: ings.length };
        })
            .filter(Boolean)
            .filter(r => r.missing.length <= 2)
            .sort((a, b) => a.missing.length - b.missing.length ||
            (b.total - b.missing.length) - (a.total - a.missing.length));
    }, [recipes, pantry, useStaples]);
    const groups = [
        { label: "Can make now", color: T.green, items: scored.filter(r => r.missing.length === 0) },
        { label: "Missing 1", color: T.gold, items: scored.filter(r => r.missing.length === 1) },
        { label: "Missing 2", color: T.accent, items: scored.filter(r => r.missing.length === 2) },
    ].filter(g => g.items.length > 0);
    return (React.createElement("div", null,
        React.createElement(Carryover, { week: allWeeks.find(w => w.id === ACTIVE_WEEK_ID) }),
        React.createElement("div", { style: { marginBottom: 22 } },
            React.createElement("div", { style: { fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
                    color: T.textLight, fontFamily: "'DM Mono',monospace", marginBottom: 10 } }, "What's in your fridge / pantry?"),
            React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 12 } },
                React.createElement("input", { value: input, onChange: e => setInput(e.target.value), onKeyDown: e => e.key === "Enter" && addItem(), placeholder: "Type an ingredient and hit Enter\u2026", style: { flex: 1, background: T.inputBg, border: `1px solid ${T.border}`,
                        borderRadius: 10, padding: "10px 14px", color: T.text, fontSize: 13,
                        fontFamily: "'DM Mono',monospace", outline: "none" } }),
                React.createElement("button", { onClick: addItem, style: { background: T.accent, border: "none", borderRadius: 10, color: "#fff",
                        padding: "10px 18px", fontSize: 13, fontFamily: "'DM Mono',monospace",
                        cursor: "pointer", flexShrink: 0 } }, "Add")),
            pantry.length > 0 && (React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 } },
                pantry.map(p => (React.createElement("div", { key: p, style: { display: "flex", alignItems: "center", gap: 5,
                        padding: "5px 8px 5px 12px", background: T.card,
                        border: `1px solid ${T.border}`, borderRadius: 20,
                        fontSize: 12, color: T.text, fontFamily: "'DM Mono',monospace" } },
                    p,
                    React.createElement("button", { onClick: () => removeItem(p), style: { background: "none", border: "none", color: T.textLight,
                            fontSize: 15, lineHeight: 1, cursor: "pointer", padding: "0 2px" } }, "\u00D7")))),
                React.createElement("button", { onClick: () => savePantry([]), style: { padding: "5px 12px", background: "none",
                        border: `1px solid ${T.border}`, borderRadius: 20,
                        color: T.textLight, fontSize: 11,
                        fontFamily: "'DM Mono',monospace", cursor: "pointer" } }, "clear all"))),
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                React.createElement("div", { onClick: () => toggleStaples(!useStaples), style: {
                        width: 36, height: 20, borderRadius: 10, cursor: "pointer",
                        transition: "background 0.2s", flexShrink: 0, position: "relative",
                        background: useStaples ? T.green : T.tag,
                        border: `1px solid ${useStaples ? T.green : T.border}`
                    } },
                    React.createElement("div", { style: {
                            position: "absolute", top: 2,
                            left: useStaples ? 18 : 2,
                            width: 16, height: 16, borderRadius: "50%",
                            background: "#fff", transition: "left 0.2s",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.25)"
                        } })),
                React.createElement("span", { style: { fontSize: 12, color: T.textMid, fontFamily: "'DM Mono',monospace" } }, "Assume I have common staples (oil, salt, spices, lemon)"))),
        pantry.length === 0 && (React.createElement("div", { style: { textAlign: "center", padding: "60px 0", color: T.textLight } },
            React.createElement("div", { style: { fontSize: 32, marginBottom: 12 } }, "\uD83E\uDD58"),
            React.createElement("div", { style: { fontSize: 14 } }, "Add what you have and we'll find what you can make."))),
        pantry.length > 0 && scored.length === 0 && (React.createElement("div", { style: { textAlign: "center", padding: "40px 0", color: T.textLight, fontSize: 14 } }, "No close matches yet \u2014 try adding a few more ingredients.")),
        groups.map(g => (React.createElement("div", { key: g.label, style: { marginBottom: 28 } },
            React.createElement("div", { style: {
                    fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase",
                    color: g.color, marginBottom: 10, fontFamily: "'Lora',serif",
                    paddingBottom: 6, borderBottom: `1px solid ${T.divider}`
                } },
                g.label,
                React.createElement("span", { style: { color: T.textLight, fontSize: 10, fontFamily: "'DM Mono',monospace",
                        textTransform: "none", letterSpacing: 0, marginLeft: 8 } },
                    "\u2014 ",
                    g.items.length,
                    " recipe",
                    g.items.length !== 1 ? "s" : "")),
            g.items.map(r => (React.createElement(PantryMatchCard, { key: r.category + r.name, r: r, T: T }))))))));
}
;
// ── History ───────────────────────────────────────────────────────────
function HistoryTab({ allWeeks, nutritionDB }) {
    const T = getT(useDark());
    const [viewing, setViewing] = useState(null);
    const past = allWeeks.filter(w => w.id !== ACTIVE_WEEK_ID).reverse();
    if (viewing)
        return (React.createElement("div", null,
            React.createElement("button", { onClick: () => setViewing(null), style: { display: "flex", alignItems: "center", gap: 8, background: "none", border: `1px solid ${T.border}`, borderRadius: 8, color: T.textMid, padding: "7px 14px", fontSize: 12, marginBottom: 24 } }, "\u2190 Back"),
            React.createElement("div", { style: { fontSize: 13, color: T.accent, fontFamily: "'Lora',serif", marginBottom: 20 } }, viewing.label),
            React.createElement(KitchenHistory, { week: viewing.id }),
            React.createElement(WeekView, { week: viewing, nutritionDB: nutritionDB })));
    if (!past.length)
        return React.createElement("div", { style: { textAlign: "center", padding: "60px 0", color: T.textLight, fontSize: 14 } }, "No past weeks yet.");
    return (React.createElement("div", null,
        React.createElement("div", { style: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: T.textLight, fontFamily: "'DM Mono',monospace", marginBottom: 16 } },
            past.length,
            " past week",
            past.length !== 1 ? "s" : ""),
        React.createElement(KitchenHistory, null),
        past.map(week => (React.createElement("div", { key: week.id, style: { background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 } },
            React.createElement("div", null,
                React.createElement("div", { style: { fontSize: 15, fontFamily: "'Lora',serif", color: T.text, marginBottom: 4 } }, week.label),
                React.createElement("div", { style: { fontSize: 11, color: T.textLight, fontFamily: "monospace" } },
                    (week.dinners || []).filter(d => !d.unplanned).length,
                    " dinners")),
            React.createElement("button", { onClick: () => setViewing(week), style: { background: T.accentSoft, border: `1px solid ${T.tagBorder}`, borderRadius: 8, color: T.accent, padding: "7px 14px", fontSize: 12 } }, "View"))))));
}
// ── Dark Mode Toggle ──────────────────────────────────────────────────
function DarkToggle({ dark, setDark }) {
    const T = getT(dark);
    return (React.createElement("button", { onClick: () => { setDark(!dark); try {
            localStorage.setItem(DARK_KEY, String(!dark));
        }
        catch { } document.body.className = !dark ? "dark" : "light"; }, style: { background: T.tag, border: `1px solid ${T.border}`, borderRadius: 20, padding: "5px 14px", fontSize: 11, color: T.textMid, display: "flex", alignItems: "center", gap: 7, transition: "all 0.2s" } },
        React.createElement("span", { style: { fontSize: 14 } }, dark ? "☀️" : "🌙"),
        React.createElement("span", { style: { fontFamily: "'DM Mono',monospace", letterSpacing: "0.06em", textTransform: "uppercase" } }, dark ? "Light" : "Dark")));
}
// ── App ───────────────────────────────────────────────────────────────
;
// This panel is mounted only in the installed phone app.
function PhoneMenus({ config, state }) {
    const phone = globalThis.ShireMobile;
    const file = useRef(null);
    useEffect(() => {
        const check = () => {
            if (document.hidden)
                return;
            phone.checkApp(config);
            if (config.code && config.person)
                phone.check(config);
        };
        check();
        window.addEventListener('online', check);
        document.addEventListener('visibilitychange', check);
        return () => {
            document.removeEventListener('visibilitychange', check);
            window.removeEventListener('online', check);
        };
    }, [config, phone]);
    async function importFile(e) {
        const selection = e.target.files?.[0];
        e.target.value = '';
        if (selection)
            await phone.importMenu(selection);
    }
    return React.createElement("details", { className: "choice-card phone-menus", name: "table-option" },
        React.createElement("summary", null,
            "Menus on this phone ",
            React.createElement("span", null,
                state.pending ? 'A new menu is ready · ' : '',
                state.week)),
        React.createElement("p", { role: "status", className: "muted" }, state.message),
        !config.code && React.createElement("p", { className: "muted" }, "Choose your name and enter your personal code in Meal feedback to share groceries and check for menus."),
        React.createElement("div", { className: "button-row" }, state.pending
            ? React.createElement("button", { className: "shire-button selected", onClick: () => location.reload() }, "Open updated menu")
            : React.createElement(React.Fragment, null,
                React.createElement("button", { disabled: state.busy || !config.code, className: "shire-button", onClick: () => phone.check(config, true) }, "Check for updates"),
                React.createElement("button", { disabled: state.busy, className: "shire-button", onClick: () => file.current.click() }, "Import menu file"))),
        React.createElement("input", { ref: file, hidden: true, type: "file", accept: "application/json", onChange: importFile }),
        React.createElement("p", { className: "muted" }, "The menu works offline. Only open menu files you trust. Importing a menu keeps your shopping checks and ratings."));
}
function AppUpdates({ config, app = {} }) {
    const { release, phase, versionName, busy, network } = app;
    const current = versionName ? 'Installed ' + versionName : 'The Shire Table';
    const size = release ? (release.bytes / 1000000).toFixed(1) + ' MB' : '';
    const next = release && release.versionName + ' · ' + size;
    const once = phase === 'waiting' && ['mobile', 'metered', 'other'].includes(network);
    const act = action => globalThis.ShireMobile.checkApp(config, action);
    return React.createElement("details", { className: "choice-card app-updates", name: "table-option" },
        React.createElement("summary", null,
            "App updates ",
            React.createElement("span", null, release ? (phase === 'ready' ? 'Ready to install · ' : 'Available · ') + next : current)),
        release && React.createElement("p", { className: "muted" }, current),
        React.createElement("p", { className: "muted", role: "status" }, app.message || 'Checking for app updates…'),
        phase === 'downloading' && release && React.createElement("progress", { "aria-label": "Update download", value: app.progress, max: release.bytes }),
        React.createElement("div", { className: "button-row" },
            once && React.createElement("button", { className: "shire-button selected", disabled: busy, onClick: () => act('once') }, network === 'mobile' ? 'Use mobile data this time' : network === 'metered' ? 'Use metered Wi-Fi this time' : 'Download once · may use mobile data'),
            phase === 'ready' && React.createElement("button", { className: "shire-button selected", disabled: busy, onClick: () => act('install') }, "Install update"),
            once && React.createElement("button", { className: "shire-button", disabled: busy, onClick: e => e.currentTarget.closest('dialog').close() }, "Wait for Wi-Fi"),
            !once && phase !== 'downloading' && config.code && config.person &&
                React.createElement("button", { className: "shire-button", disabled: busy, onClick: () => act('check') }, "Check for app updates")),
        React.createElement("p", { className: "muted" }, once ? 'This choice applies to one download. Android will ask before installing.' :
            'App updates download automatically on unmetered Wi-Fi. You choose when to install.'));
}
;
// Two windows onto the same artwork. The inverted ink masks out the white paper.
function FooterArt({ viewBox }) {
    const maskId = React.useId();
    return (React.createElement("svg", { viewBox: viewBox, "aria-hidden": "true", focusable: "false" },
        React.createElement("mask", { id: maskId },
            React.createElement("image", { href: SHIRE_FOOTER_ART, width: "725", height: "271", style: { filter: "invert(1)" } })),
        React.createElement("rect", { width: "725", height: "271", fill: "currentColor", mask: `url(#${maskId})` })));
}
// Keep the dialog mounted so menu checks run while the settings are closed.
function TableSettings({ config, week }) {
    const dialog = useRef(null);
    const phone = globalThis.ShireMobile;
    const [menu, setMenu] = useState(() => phone?.state);
    useEffect(() => phone?.subscribe(setMenu), [phone]);
    const appPending = !!menu?.app?.release;
    const pending = appPending || menu?.pending;
    const notice = appPending ? (menu.pending ? 'App and menu updates available' : 'App update available') : 'A new menu is ready';
    function closePanels(e) {
        const sheet = e.currentTarget;
        for (const panel of sheet.querySelectorAll('details[open]'))
            panel.open = false;
    }
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "settings-trigger", "aria-label": "Settings", "aria-haspopup": "dialog", "aria-controls": "table-settings", title: pending ? 'Settings · ' + notice : 'Settings', "aria-describedby": pending ? 'menu-ready' : undefined, onClick: () => {
                const sheet = dialog.current;
                if (pending)
                    sheet.querySelector(appPending ? '.app-updates' : '.phone-menus').open = true;
                sheet.showModal();
                sheet.scrollTop = 0;
            } },
            React.createElement("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round", "aria-hidden": "true" },
                React.createElement("path", { d: "M19.55 10.26 21.90 10.61 21.90 13.39 19.55 13.74 18.57 16.11 19.99 18.02 18.02 19.99 16.11 18.57 13.74 19.55 13.39 21.90 10.61 21.90 10.26 19.55 7.89 18.57 5.98 19.99 4.01 18.02 5.43 16.11 4.45 13.74 2.10 13.39 2.10 10.61 4.45 10.26 5.43 7.89 4.01 5.98 5.98 4.01 7.89 5.43 10.26 4.45 10.61 2.10 13.39 2.10 13.74 4.45 16.11 5.43 18.02 4.01 19.99 5.98 18.57 7.89Z" }),
                React.createElement("circle", { cx: "12", cy: "12", r: "3.4" })),
            pending && React.createElement("span", { id: "menu-ready", role: "status" }, notice)),
        React.createElement("dialog", { id: "table-settings", className: "table-settings", ref: dialog, "aria-labelledby": "settings-title", onClose: closePanels, onClick: e => { if (e.target === e.currentTarget)
                dialog.current.close(); } },
            React.createElement("div", { className: "settings-body" },
                React.createElement("div", { className: "settings-top" },
                    React.createElement("h2", { id: "settings-title" }, "Settings"),
                    React.createElement("button", { type: "button", className: "settings-close", "aria-label": "Close settings", onClick: () => dialog.current.close() },
                        React.createElement("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", "aria-hidden": "true" },
                            React.createElement("path", { d: "M6 6l12 12M18 6 6 18" })))),
                phone && React.createElement(AppUpdates, { config: config, app: menu?.app }),
                phone?.cookTimer && React.createElement(TimerSettings, null),
                React.createElement(FeedbackSettings, null),
                phone && React.createElement(PhoneMenus, { config: config, state: menu }),
                week?.guestServingVersion && React.createElement(VisitingGuests, { key: week.id, week: week }))));
}
function App() {
    const [dark, setDark] = useState(() => { try {
        const s = localStorage.getItem(DARK_KEY);
        if (s != null)
            return s === "true";
    }
    catch { } return window.matchMedia("(prefers-color-scheme: dark)").matches; });
    const T = getT(dark);
    const [mainTab, setMainTab] = useState(0);
    const [sourceWeeks, setAllWeeks] = useState([]);
    const feedback = useContext(FeedbackContext);
    const portions = useSharedServings(feedback.config);
    const household = useHousehold(feedback.config, mainTab === 1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [nutritionDB, setNutritionDB] = useState({});
    const allWeeks = useMemo(() => sourceWeeks.map(w => w.id === ACTIVE_WEEK_ID ?
        projectMenu(w, portions.rows, household.rows, nutritionDB) : w), [sourceWeeks, portions.rows, household.rows, nutritionDB]);
    const [subs, setSubs] = useState(() => { try {
        return JSON.parse(localStorage.getItem("jl_subs") || "{}");
    }
    catch {
        return {};
    } });
    const setSub = useCallback((k, v) => setSubs(p => { const n = { ...p }; if (v == null)
        delete n[k];
    else
        n[k] = v; localStorage.setItem("jl_subs", JSON.stringify(n)); return n; }), []);
    const [openKey, setOpenKey] = useState(null);
    useEffect(() => {
        document.body.className = dark ? "dark" : "light";
        document.body.style.setProperty("--scroll-track", dark ? "#1a1710" : "#f5f0e8");
    }, [dark]);
    useEffect(() => {
        if (window.MEAL_PLAN_DATA) {
            setNutritionDB(window.MEAL_PLAN_DATA.nutrition);
            setAllWeeks(reuseRecipePhotos(window.MEAL_PLAN_DATA.weeks));
            setLoading(false);
            return;
        }
        fetch("data/nutrition.json").then(r => r.json()).then(setNutritionDB).catch(() => { });
        (async () => {
            try {
                const results = await Promise.all(WEEK_REGISTRY.map(async ({ id, label, optional }) => {
                    const path = `weeks/${id}/week.json`;
                    const res = await fetch(path, { cache: "no-cache" });
                    if (!res.ok) {
                        if (optional && res.status === 404)
                            return null;
                        throw new Error("Could not load " + path);
                    }
                    return { ...await res.json(), id, label };
                }));
                setAllWeeks(reuseRecipePhotos(results.filter(Boolean)));
            }
            catch (e) {
                setError(e.message);
            }
            finally {
                setLoading(false);
            }
        })();
    }, []);
    const currentWeek = allWeeks.find(w => w.id === ACTIVE_WEEK_ID);
    const MAIN_TABS = ["The Shire", "Provisions", "Nourishment", "Recipe Book", "Pantry", "Past Journeys"];
    if (loading)
        return React.createElement("div", { style: { minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", color: T.textLight, fontSize: 13, fontFamily: "'DM Mono',monospace", letterSpacing: "0.08em" } }, "Loading\u2026");
    if (error)
        return React.createElement("div", { style: { minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center" } },
            React.createElement("div", { style: { textAlign: "center" } },
                React.createElement("div", { style: { color: T.accent, fontFamily: "'Lora',serif", fontSize: 18, marginBottom: 8 } }, "Something's off"),
                React.createElement("div", { style: { color: T.textLight, fontSize: 11 } }, error)));
    return (React.createElement(DarkCtx.Provider, { value: dark },
        React.createElement(DropCtx.Provider, { value: { openKey, setOpenKey } },
            React.createElement(SubsCtx.Provider, { value: { subs, setSub } },
                React.createElement(NutCtx.Provider, { value: nutritionDB },
                    React.createElement(ServingContext.Provider, { value: portions },
                        React.createElement(HouseholdContext.Provider, { value: { ...household, sourceWeeks, raw: sourceWeeks.find(w => w.id === ACTIVE_WEEK_ID), current: currentWeek, portions: portions.rows, db: nutritionDB } },
                            React.createElement(KitchenProvider, null,
                                React.createElement("div", { className: "shire-app", style: { minHeight: "100vh", background: "transparent", color: T.text, padding: "40px 20px 80px", transition: "background 0.3s,color 0.3s" } },
                                    React.createElement("div", { style: { maxWidth: 860, margin: "0 auto" } },
                                        React.createElement("div", { style: { marginBottom: 24, borderBottom: `1px solid ${T.divider}`, paddingBottom: 24 } },
                                            React.createElement("div", { className: "table-header" },
                                                React.createElement("div", null,
                                                    React.createElement("div", { style: { fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: T.textLight, marginBottom: 8, fontFamily: "'DM Mono',monospace" } }, "A week at the Shire table"),
                                                    React.createElement("h1", { style: { fontFamily: "'Lora',serif", fontSize: "clamp(2rem,6vw,3.2rem)", fontWeight: 400, lineHeight: 1.1, color: T.text } },
                                                        "Jake ",
                                                        React.createElement("span", { style: { color: T.gold } }, "&"),
                                                        " ",
                                                        React.createElement("span", { style: { color: T.accent, fontStyle: "italic" } }, "Laine.")),
                                                    currentWeek && React.createElement("div", { style: { fontSize: 11, color: T.textLight, fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 10 } }, currentWeek.guestServingVersion ? 'Week of ' + new Date(currentWeek.dayDates[0] + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : currentWeek.label)),
                                                React.createElement("div", { className: "header-tools" },
                                                    React.createElement(DarkToggle, { dark: dark, setDark: setDark }),
                                                    React.createElement(TableSettings, { config: feedback.config, week: currentWeek })))),
                                        React.createElement(WaterTracker, null),
                                        React.createElement("div", { className: "main-tabs", style: { display: "flex", gap: 3, background: T.tag, border: `1px solid ${T.border}`, borderRadius: 14, padding: 4, marginBottom: 28, overflowX: "auto" } }, MAIN_TABS.map((t, i) => (React.createElement("button", { key: t, onClick: () => setMainTab(i), style: { flexShrink: 0, padding: "9px 14px", background: mainTab === i ? T.card : "none", border: `1px solid ${mainTab === i ? T.border : "transparent"}`, borderRadius: 10, color: mainTab === i ? T.text : T.textLight, fontSize: 12, fontWeight: mainTab === i ? 500 : 400, transition: "all 0.15s", whiteSpace: "nowrap" } }, t)))),
                                        mainTab === 0 && currentWeek && React.createElement(WeekView, { week: currentWeek, nutritionDB: nutritionDB }),
                                        mainTab === 1 && currentWeek && React.createElement(ShoppingTab, { week: currentWeek }),
                                        mainTab === 2 && currentWeek && React.createElement(NutritionTab, { week: currentWeek, nutritionDB: nutritionDB }),
                                        mainTab === 3 && React.createElement(RecipesTab, { allWeeks: allWeeks }),
                                        mainTab === 4 && React.createElement(PantryTab, { allWeeks: allWeeks }),
                                        mainTab === 5 && React.createElement(HistoryTab, { allWeeks: allWeeks, nutritionDB: nutritionDB }),
                                        React.createElement("footer", { className: "shire-footer", style: { borderColor: T.divider } },
                                            React.createElement(FooterArt, { viewBox: "460 33 240 204" }),
                                            React.createElement("span", { style: { color: T.textLight } }, "May every road lead back to the Shire in time for supper."),
                                            React.createElement(FooterArt, { viewBox: "36 20 240 204" }))))))))))));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(FeedbackProvider, null,
    React.createElement(App, null)));

})();
