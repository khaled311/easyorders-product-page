import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { QuantityStepper } from '../QuantityStepper'

function Harness({ initial = 1, max = 3 }: { initial?: number; max?: number }) {
  const [value, setValue] = useState(initial)
  return <QuantityStepper label="quantity" value={value} max={max} onChange={setValue} />
}

describe('QuantityStepper', () => {
  it('increments and decrements within [1, max]', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const input = screen.getByLabelText('quantity')
    const dec = screen.getByRole('button', { name: 'Decrease quantity' })
    const inc = screen.getByRole('button', { name: 'Increase quantity' })

    expect(dec).toBeDisabled()
    await user.click(inc)
    await user.click(inc)
    expect(input).toHaveValue(3)
    expect(inc).toBeDisabled()
    await user.click(dec)
    expect(input).toHaveValue(2)
  })

  it('clamps typed values', async () => {
    const user = userEvent.setup()
    render(<Harness max={5} />)
    const input = screen.getByLabelText('quantity')
    await user.clear(input)
    await user.type(input, '9')
    expect(input).toHaveValue(5)
  })

  it('can be cleared and retyped, and settles back to the value when left empty', async () => {
    const user = userEvent.setup()
    render(<Harness max={10} />)
    const input = screen.getByLabelText('quantity')
    await user.click(input)
    await user.keyboard('{Backspace}')
    expect(input).toHaveDisplayValue('')
    await user.keyboard('4')
    expect(input).toHaveValue(4) // not "14"
    await user.keyboard('{Backspace}')
    await user.tab()
    expect(input).toHaveValue(4) // left empty: back to the last valid value
  })
})
