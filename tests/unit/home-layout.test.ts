import { describe, expect, test } from 'bun:test'
import { DEFAULT_HOME_LAYOUT, moveSection, normalizeHomeLayout, setSectionVisible, type HomeLayout } from '../../src/home/layout'

describe('Personalizar inicio', () => {
  test('sin nada guardado, el orden de siempre y todo visible', () => {
    expect(normalizeHomeLayout(undefined)).toEqual(DEFAULT_HOME_LAYOUT)
    expect(DEFAULT_HOME_LAYOUT.sections.map((s) => s.id)).toEqual(['attention', 'transactions', 'spending', 'budgets'])
  })

  test('completa lo que falta al final y descarta lo desconocido o repetido', () => {
    const layout = normalizeHomeLayout({ sections: [{ id: 'spending', visible: false }, { id: 'hero', visible: true }, { id: 'spending', visible: true }] })
    expect(layout.sections).toEqual([
      { id: 'spending', visible: false },
      { id: 'budgets', visible: false },
      { id: 'attention', visible: true },
      { id: 'transactions', visible: true },
    ])
  })

  test('quien ya ordenó su Inicio ve los presupuestos debajo del gasto, visibles solo si el gasto lo está', () => {
    const saved: HomeLayout['sections'] = [{ id: 'spending', visible: true }, { id: 'attention', visible: true }, { id: 'transactions', visible: false }]
    expect(normalizeHomeLayout({ sections: saved }).sections).toEqual([saved[0], { id: 'budgets', visible: true }, saved[1], saved[2]])
    const hidden = normalizeHomeLayout({ sections: [saved[1], { id: 'spending', visible: false }] }).sections
    expect(hidden.slice(1, 3)).toEqual([{ id: 'spending', visible: false }, { id: 'budgets', visible: false }])
  })

  test('respeta el lugar elegido para los presupuestos y, sin nada guardado en el servidor, da el orden de siempre', () => {
    const chosen: HomeLayout['sections'] = [{ id: 'budgets', visible: false }, { id: 'attention', visible: true }, { id: 'transactions', visible: true }, { id: 'spending', visible: true }]
    expect(normalizeHomeLayout({ sections: chosen }).sections).toEqual(chosen)
    expect(normalizeHomeLayout({ sections: [] })).toEqual(DEFAULT_HOME_LAYOUT)
  })

  test('arrastrar mueve la sección y corre a las demás', () => {
    expect(moveSection(DEFAULT_HOME_LAYOUT, 'spending', 0).sections.map((s) => s.id)).toEqual(['spending', 'attention', 'transactions', 'budgets'])
    expect(moveSection(DEFAULT_HOME_LAYOUT, 'attention', 5).sections.map((s) => s.id)).toEqual(['transactions', 'spending', 'budgets', 'attention'])
    expect(moveSection(DEFAULT_HOME_LAYOUT, 'transactions', 1)).toBe(DEFAULT_HOME_LAYOUT)
  })

  test('ocultar una sección no la cambia de lugar', () => {
    const hidden = setSectionVisible(DEFAULT_HOME_LAYOUT, 'transactions', false)
    expect(hidden.sections[1]).toEqual({ id: 'transactions', visible: false })
  })
})
