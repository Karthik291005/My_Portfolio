import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'

interface Props {
  as?: ElementType
  delay?: number
  className?: string
  children: ReactNode
}

let observer: IntersectionObserver | undefined
const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        ;(entry.target as HTMLElement).dataset.reveal = 'in'
        observer?.unobserve(entry.target)
      }),
    { rootMargin: '0px 0px -8% 0px' },
  ))

/** Fades content in once as it enters. Without JavaScript the content is simply visible. */
export function Reveal({ as: Tag = 'div', delay = 0, className, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    getObserver().observe(element)
    return () => getObserver().unobserve(element)
  }, [])
  return (
    <Tag ref={ref} data-reveal="" className={className} style={{ '--delay': `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  )
}
