'use client'

import { useState } from 'react'
import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import { useServerInsertedHTML } from 'next/navigation'

export default function EmotionCacheProvider({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => {
    const cache = createCache({ key: 'mui' })
    cache.compat = true
    const prevInsert = cache.insert
    let inserted: { name: string; isGlobal: boolean }[] = []
    cache.insert = (...args) => {
      const [selector, serialized] = args
      if (cache.inserted[serialized.name] === undefined) {
        inserted.push({ name: serialized.name, isGlobal: !selector })
      }
      return prevInsert(...args)
    }
    return { cache, flush: () => { const prev = inserted; inserted = []; return prev } }
  })

  useServerInsertedHTML(() => {
    const inserted = registry.flush()
    if (inserted.length === 0) return null
    let styles = ''
    let globalStyles = ''
    for (const { name, isGlobal } of inserted) {
      const style = registry.cache.inserted[name]
      if (typeof style === 'string') {
        if (isGlobal) {
          globalStyles += style
        } else {
          styles += style
        }
      }
    }
    return (
      <>
        {globalStyles && <style data-emotion={`${registry.cache.key}-global`} dangerouslySetInnerHTML={{ __html: globalStyles }} />}
        {styles && <style data-emotion={`${registry.cache.key} ${inserted.filter(i => !i.isGlobal).map(i => i.name).join(' ')}`} dangerouslySetInnerHTML={{ __html: styles }} />}
      </>
    )
  })

  return <CacheProvider value={registry.cache}>{children}</CacheProvider>
}
