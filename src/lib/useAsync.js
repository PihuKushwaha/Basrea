import { useCallback, useEffect, useState } from 'react'

// Small helper: const { data, loading, error, reload } = useAsync(() => api.x(), [deps])
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps)
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }))
    return run()
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => { console.error(error); setState({ data: null, loading: false, error }) })
  }, [run])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
