// Los componentes de Tamagui pasan `style` directo al elemento del navegador, que no entiende listas de estilos ni
// los atajos de React Native. Aquí se convierte a CSS; los componentes de React Native ya lo hacen por su cuenta.
const PAIRS = {
  paddingHorizontal: ['paddingLeft', 'paddingRight'],
  paddingVertical: ['paddingTop', 'paddingBottom'],
  marginHorizontal: ['marginLeft', 'marginRight'],
  marginVertical: ['marginTop', 'marginBottom'],
}

const flatten = (style) => (Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : style || {})

function transformToCss(transform) {
  return transform
    .map((entry) => {
      const [name, value] = Object.entries(entry)[0]
      return `${name}(${typeof value === 'number' && name.startsWith('translate') ? `${value}px` : value})`
    })
    .join(' ')
}

function toCss(style) {
  const css = { ...flatten(style) }
  if (typeof css.lineHeight === 'number') css.lineHeight = `${css.lineHeight}px`
  if (Array.isArray(css.fontVariant)) css.fontVariant = css.fontVariant.join(' ')
  if (Array.isArray(css.transform)) css.transform = transformToCss(css.transform)
  for (const [short, sides] of Object.entries(PAIRS)) {
    if (!(short in css)) continue
    for (const side of sides) css[side] ??= css[short]
    delete css[short]
  }
  delete css.includeFontPadding
  return css
}

exports.withCssStyle = (type, props) => {
  const style = props?.style
  if (!style || typeof style !== 'object') return props
  const isElement = typeof type === 'string'
  if (isElement ? !Array.isArray(style) : !type?.staticConfig) return props
  return { ...props, style: toCss(style) }
}
