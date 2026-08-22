import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ReportCard } from './ReportCard'

describe('ReportCard result pairing', () => {
  it('only offers distances that belong to the selected surface', () => {
    render(<ReportCard onComplete={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: '매끄러운 플라스틱' }))
    expect(screen.getByRole('button', { name: '80' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '55' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '나무판' }))
    expect(screen.getByRole('button', { name: '55' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '80' })).not.toBeInTheDocument()
  })
})
