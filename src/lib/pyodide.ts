import { useCallback, useRef, useState } from 'react'

export function usePyodideLazy() {
  const [pyodide, setPyodide] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const loaded = useRef(false)
  
  const load = useCallback(async () => {
    if (loaded.current || pyodide) return pyodide
    setLoading(true)
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('No se pudo cargar Pyodide'))
      document.body.appendChild(script)
    })
    // @ts-ignore
    const py = await (window as any).loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/' })
    setPyodide(py)
    setLoading(false)
    loaded.current = true
    return py
  }, [pyodide])

  return { pyodide, loading, load } as const
}

