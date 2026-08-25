import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// Small helper hook to load and refresh a Supabase table for admin modules.
export function useCollection(table, { orderBy = 'created_at', ascending = true, select = '*' } = {}) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const refresh = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: queryError } = await supabase
        .from(table)
        .select(select)
        .order(orderBy, { ascending })
      if (!active) return
      if (queryError) {
        setError(queryError.message)
        setRows([])
      } else {
        setError('')
        setRows(data || [])
      }
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [table, orderBy, ascending, select, reloadKey])

  return { rows, loading, error, refresh, setRows }
}
