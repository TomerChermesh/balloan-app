import { useEffect } from 'react'

export const useDocumentTitle = (title: string): void => {
  useEffect(() => {
    document.title = title ? `${title} · Balloan` : 'Balloan — השוואת הצעות הלוואה'
  }, [title])
}
