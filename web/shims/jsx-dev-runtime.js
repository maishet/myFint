const runtime = require('react/jsx-dev-runtime')
const { withCssStyle } = require('./style')

exports.Fragment = runtime.Fragment
exports.jsxDEV = (type, props, ...rest) => runtime.jsxDEV(type, withCssStyle(type, props), ...rest)
