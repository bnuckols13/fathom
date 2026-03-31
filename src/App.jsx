import React, { useState, useEffect } from 'react'
import CollectionFlow from './participant/CollectionFlow.jsx'
import FacilitatorApp from './facilitator/FacilitatorApp.jsx'

export default function App() {
  const [route, setRoute] = useState(null)

  useEffect(() => {
    const path = window.location.pathname
    const match = path.match(/^\/p\/([a-z0-9]+)$/i)
    if (match) {
      setRoute({ type: 'participant', pulseId: match[1] })
    } else {
      setRoute({ type: 'facilitator' })
    }
  }, [])

  if (!route) return null

  if (route.type === 'participant') {
    return <CollectionFlow pulseId={route.pulseId} />
  }

  return <FacilitatorApp />
}
