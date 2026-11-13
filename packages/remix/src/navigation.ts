/** Remix frame navigation options. Defaults are owned by the application runtime. */
export interface NavigationProps {
  /** Named frame to update; omitted targets the top frame. */
  frameTarget?: string
  /** Same-origin content URL for a named frame, independent of the visible URL. */
  frameSrc?: string
  history?: 'push' | 'replace'
  resetScroll?: 'after-transition' | 'manual'
  resetFocus?: 'after-transition' | 'manual'
  /** Bypass frame interception and let the browser navigate the document. */
  documentNavigation?: boolean
}

export interface LinkNavigationProps extends NavigationProps {
  /** Opt-in automatic frame prefetching; requires the application's Remix run(). */
  prefetch?: 'intent' | 'viewport'
}

export function navigationAttributes(props: NavigationProps) {
  return {
    'data-rmx-target': props.frameTarget,
    'data-rmx-src': props.frameSrc,
    'data-rmx-history': props.history,
    'data-rmx-reset-scroll': props.resetScroll,
    'data-rmx-reset-focus': props.resetFocus,
    'data-rmx-document': props.documentNavigation || undefined,
  }
}
