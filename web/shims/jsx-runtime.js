const runtime = require('react/jsx-runtime')
const { withCssStyle } = require('./style')

exports.Fragment = runtime.Fragment
exports.jsx = (type, props, key) => runtime.jsx(type, withCssStyle(type, props), key)
exports.jsxs = (type, props, key) => runtime.jsxs(type, withCssStyle(type, props), key)
