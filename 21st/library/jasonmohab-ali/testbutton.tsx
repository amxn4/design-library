import * as React from 'react'

interface TestButtonProps {
  children: React.ReactNode
}

export default function TestButton({ children }: TestButtonProps) {
  return (
    <button style={{ background: '#dc2626', color: 'white', padding: '8px 16px', borderRadius: 6 }}>
      {children}
    </button>
  )
}
