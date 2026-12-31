import { beforeAll, describe, expect, test } from 'bun:test'
import i18next, { type TFunction } from 'i18next'
import type { Budget } from '../../src/api/types'
import { budgetA11y, budgetCurrencies, budgetsOfCategory, budgetTotals, reachedAlert, splitTemplate, topBudgets } from '../../src/budgets/logic'
import { budgetsTranslations } from '../../src/i18n/budgets'

const budget = (category: string, spentAmount: number, limitAmount: number, currency = 'PEN'): Budget => {
  const percent = Math.floor((spentAmount * 100) / limitAmount)
  return {
    id: `${category}-${currency}`,
    categoryId: category,
    category,
    icon: null,
    currency,
    limitAmount,
    spentAmount,
    remainingAmount: Math.round((limitAmount - spentAmount) * 100) / 100,
    percent,
    status: percent >= 100 ? 'reached' : percent >= 80 ? 'near' : 'ok',
  }
}

const items = [
  budget('Restaurantes', 340, 300),
  budget('Transporte', 168, 200),
  budget('Supermercado', 512.4, 800),
  budget('Entretenimiento', 45, 150),
  budget('Viajes', 10, 100, 'USD'),
]

describe('presupuestos', () => {
  test('suma solo la moneda elegida, sin perder centavos', () => {
    expect(budgetTotals(items, 'PEN')).toEqual({ limit: 1450, spent: 1065.4, remaining: 384.6, percent: 73 })
    expect(budgetTotals([budget('a', 0.1, 0.3), budget('b', 0.2, 0.3)], 'PEN')).toEqual({ limit: 0.6, spent: 0.3, remaining: 0.3, percent: 50 })
    expect(budgetTotals([budget('a', 340, 300)], 'PEN').remaining).toBe(-40)
    expect(budgetTotals([], 'PEN')).toEqual({ limit: 0, spent: 0, remaining: 0, percent: 0 })
  })

  test('el Inicio muestra los tres más cerca de su límite, de cualquier moneda', () => {
    expect(topBudgets(items).map((b) => b.category)).toEqual(['Restaurantes', 'Transporte', 'Supermercado'])
    expect(topBudgets([budget('Ocio', 1, 100), budget('Viajes', 90, 100, 'USD')]).map((b) => b.category)).toEqual(['Viajes', 'Ocio'])
  })

  test('la moneda principal va primero si tiene presupuestos', () => {
    expect(budgetCurrencies(items, 'USD')).toEqual(['USD', 'PEN'])
    expect(budgetCurrencies(items, 'EUR')).toEqual(['PEN', 'USD'])
    expect(budgetCurrencies([])).toEqual([])
  })

  test('encuentra los presupuestos de una categoría, en una moneda o en todas', () => {
    const both = [...items, budget('Transporte', 5, 50, 'USD')]
    expect(budgetsOfCategory(both, 'Transporte', 'PEN').map((b) => b.id)).toEqual(['Transporte-PEN'])
    expect(budgetsOfCategory(items, 'Transporte', 'USD')).toEqual([])
    expect(budgetsOfCategory(both, 'Transporte')).toHaveLength(2)
    expect(budgetsOfCategory(both, 'Salud')).toEqual([])
    expect(budgetsOfCategory(both, undefined, 'PEN')).toEqual([])
  })

  test('avisa en cada idioma que la categoría ya tiene presupuesto y que se elimina con ella', async () => {
    const i18n = i18next.createInstance()
    await i18n.init({ resources: Object.fromEntries(Object.entries(budgetsTranslations).map(([lng, translation]) => [lng, { translation }])) })
    for (const lng of ['es', 'en', 'pt']) {
      const taken = i18n.t('budgets.categoryTaken', { lng, category: 'Transporte', currency: 'PEN' })
      expect(taken).toContain('Transporte')
      expect(taken).toContain('PEN')
      const one = i18n.t('budgets.deletedWithCategory', { lng, count: 1 })
      expect(one).not.toContain('deletedWithCategory')
      expect(i18n.t('budgets.deletedWithCategory', { lng, count: 2 })).not.toBe(one)
    }
  })

  test('separa el texto de los montos, en el orden de cada idioma', () => {
    expect(splitTemplate('Llevas {spent} de {limit}')).toEqual([{ text: 'Llevas ' }, { key: 'spent' }, { text: ' de ' }, { key: 'limit' }])
    expect(splitTemplate('{amount} left')).toEqual([{ key: 'amount' }, { text: ' left' }])
  })
})

describe('lo que dice el lector de pantalla', () => {
  let t: TFunction
  const money = (amount: number, currency: string) => `${currency === 'PEN' ? 'S/' : '$'} ${amount.toFixed(2)}`
  beforeAll(async () => {
    const i18n = i18next.createInstance()
    await i18n.init({ lng: 'es', resources: { es: { translation: budgetsTranslations.es } }, interpolation: { escapeValue: false } })
    t = i18n.t
  })

  test('categoría, porcentaje, lo que queda y el límite', () => {
    const label = budgetA11y(items[1]!, t, money)
    for (const part of ['Transporte', '84', 'Quedan', '32.00', '200.00']) expect(label).toContain(part)
  })

  test('al pasarse dice por cuánto, y justo en el límite lo dice', () => {
    const over = budgetA11y(items[0]!, t, money)
    expect(over).toContain('Te pasaste por')
    expect(over).toContain('40.00')
    expect(over).not.toContain('-')
    expect(budgetA11y(budget('Ocio', 100, 100), t, money)).toContain('Llegaste al límite')
  })

  test('con los montos ocultos no dice ninguno', () => {
    for (const item of items) {
      const label = budgetA11y(item, t, null)
      expect(label).toContain(item.category)
      expect(label).not.toMatch(/\d\.\d|S\//)
    }
  })
})

describe('reachedAlert', () => {
  test('por debajo del 80 % no hay nada que aclarar', () => {
    expect(reachedAlert(79.99, 100)).toBeNull()
    expect(reachedAlert(0, 50)).toBeNull()
  })

  test('desde el 80 % y desde el 100 %, con el porcentaje redondeado hacia abajo', () => {
    expect(reachedAlert(40, 50)).toEqual({ level: 80, percent: 80 })
    expect(reachedAlert(829.9, 1000)).toEqual({ level: 80, percent: 82 })
    expect(reachedAlert(50, 50)).toEqual({ level: 100, percent: 100 })
    expect(reachedAlert(75, 50)).toEqual({ level: 100, percent: 150 })
  })

  test('sin un límite válido no dice nada', () => {
    expect(reachedAlert(10, 0)).toBeNull()
    expect(reachedAlert(10, Number.NaN)).toBeNull()
  })
})
