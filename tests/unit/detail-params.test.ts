import { describe, expect, test } from 'bun:test'
import type { Transaction } from '../../src/api/types'
import { detailParams } from '../../src/movements/detailParams'

const tx: Transaction = { id: 't1', date: '2026-12-29', type: 'expense', amount: 70, currency: 'PEN', category: 'Internet', account: 'BCP' }

describe('lo que recibe el detalle de un movimiento', () => {
  test('un pago aplicado lleva su id, para ofrecer Revertir y no Eliminar', () => {
    expect(detailParams({ ...tx, paymentOccurrenceId: 'o1', paymentOccurrencePaymentId: 'p1' })).toMatchObject({ id: 't1', paymentId: 'p1' })
  })

  test('un movimiento normal no lo lleva', () => {
    expect(detailParams(tx)).not.toHaveProperty('paymentId')
  })
})
