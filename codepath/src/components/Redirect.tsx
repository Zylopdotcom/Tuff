import { useEffect } from 'react'
import { navigate } from '../lib/router'

// Sends the person to another page, without leaving this address in the Back history.
export default function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to, true), [to])
  return null
}
