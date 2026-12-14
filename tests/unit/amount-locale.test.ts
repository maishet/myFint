import { afterEach, describe, expect, test } from 'bun:test'
import { amountParts, formatAmount, localizeDecimal, MINUS, THIN_SPACE } from '../../src/finance/formatAmount'
import { displayAmountInput } from '../../src/forms/amountInput'
import { parseDecimalInput } from '../../src/forms/validation'
import { setStoredCurrentLanguage } from '../../src/i18n/current-language'
import { amountText } from '../../src/payments/form'

afterEach(() => setStoredCurrentLanguage('es'))

describe('montos en portugués', () => {
  test('miles con punto y decimales con coma', () => {
    setStoredCurrentLanguage('pt')
    expect(formatAmount(-1234567.8, 'BRL')).toBe(`${MINUS}R$${THIN_SPACE}1.234.567,80`)
    expect(formatAmount(40, 'BRL')).toBe(`R$${THIN_SPACE}40,00`)
    expect(amountParts(7225.8, 'BRL')).toEqual({ sign: '', symbol: 'R$', integer: '7.225', decimal: ',', fraction: '80' })
  })

  test('lo que se escribe se guarda con punto y se muestra con coma', () => {
    setStoredCurrentLanguage('pt')
    expect(displayAmountInput('1450.')).toBe('1.450,')
    expect(displayAmountInput('1234567.85')).toBe('1.234.567,85')
  })

  test('un monto precargado se lee igual que se muestra', () => {
    setStoredCurrentLanguage('pt')
    expect(amountText(1258)).toBe('1258,00')
    expect(parseDecimalInput(amountText(1258.5))).toBe(1258.5)
    expect(parseDecimalInput(amountText(0.1234))).toBe(0.1234)
    expect(localizeDecimal('59.6')).toBe('59,6')
  })

  test('español e inglés conservan el formato del sistema', () => {
    for (const language of ['es', 'en']) {
      setStoredCurrentLanguage(language)
      expect(formatAmount(18420.65, 'USD')).toBe(`$${THIN_SPACE}18${THIN_SPACE}420.65`)
      expect(displayAmountInput('1450.5')).toBe(`1${THIN_SPACE}450.5`)
      expect(amountText(258)).toBe('258.00')
    }
  })
})
