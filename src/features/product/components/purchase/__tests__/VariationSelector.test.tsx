import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Variation } from '@/features/product/model/types'
import { VariationSelector } from '../VariationSelector'

const size: Variation = {
  id: 'size',
  name: 'size',
  label: 'Size',
  kind: 'button',
  options: ['38', '40', '42'].map((name) => ({ id: name, name, label: name })),
}

function setup(props: Partial<React.ComponentProps<typeof VariationSelector>> = {}) {
  const onSelect = vi.fn<(variation: string, option: string) => void>()
  const isAvailable = vi.fn<(variation: string, option: string) => boolean>(
    (_variation, option) => option !== '42',
  )
  render(
    <VariationSelector
      variation={size}
      value={undefined}
      onSelect={onSelect}
      isAvailable={isAvailable}
      {...props}
    />,
  )
  return { onSelect, user: userEvent.setup() }
}

describe('VariationSelector', () => {
  it('renders an accessible radio group with the selected value in the label', () => {
    setup({ value: '40' })
    expect(screen.getByRole('radiogroup', { name: /size: 40/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '40' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '38' })).toHaveAttribute('aria-checked', 'false')
  })

  it('selects an available option on click', async () => {
    const { onSelect, user } = setup()
    await user.click(screen.getByRole('radio', { name: '38' }))
    expect(onSelect).toHaveBeenCalledWith('size', '38')
  })

  it('marks unavailable options and ignores clicks on them', async () => {
    const { onSelect, user } = setup()
    const unavailable = screen.getByRole('radio', { name: '42' })
    expect(unavailable).toHaveAttribute('aria-disabled', 'true')
    await user.click(unavailable)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('supports arrow-key navigation with a single tab stop', async () => {
    const { onSelect, user } = setup({ value: '38' })
    const radios = screen.getAllByRole('radio')
    expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1, -1])
    radios[0]?.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: '40' })).toHaveFocus()
    expect(onSelect).toHaveBeenCalledWith('size', '40')
  })

  it('shows a validation error tied to the group', () => {
    setup({ showError: true })
    expect(screen.getByRole('alert')).toHaveTextContent('Please select a size.')
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
  })
})
