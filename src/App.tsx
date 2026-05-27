import { useState, useEffect } from 'react'
import DigitalInvitation from './undangan'
import Admin from './undangan/Admin'

export default function App() {
  const [page, setPage] = useState<string>('invitation')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('page') === 'admin') {
      setPage('admin')
    }
  }, [])

  if (page === 'admin') {
    return <Admin />
  }

  return <DigitalInvitation />
}
