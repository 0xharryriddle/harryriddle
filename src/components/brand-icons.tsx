import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function GitHubIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

export function XIcon({ className = 'h-3.5 w-3.5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

export function HuggingFaceIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="11.5" r="8.25" />
      <circle cx="9.2" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M8.7 13.4c.85 1.45 2.05 2.1 3.3 2.1s2.45-.65 3.3-2.1" />
      <path d="M3.6 14.5c.8-.9 2.2-.8 2.9.2l1.1 1.5c.5.7.2 1.7-.6 2.1-.9.4-2 .1-2.6-.7l-.8-1.1a1.5 1.5 0 0 1 0-2Z" />
      <path d="M20.4 14.5c-.8-.9-2.2-.8-2.9.2l-1.1 1.5c-.5.7-.2 1.7.6 2.1.9.4 2 .1 2.6-.7l.8-1.1a1.5 1.5 0 0 0 0-2Z" />
    </svg>
  )
}

export function PyPIIcon({ className = 'h-3.5 w-3.5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" />
      <path d="M12 11.5 20 7M12 11.5 4 7M12 11.5v10" />
    </svg>
  )
}

export function DocsIcon({ className = 'h-3.5 w-3.5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5v-13Z" />
    </svg>
  )
}

export function LinkBrandIcon({ href, className }: { href: string; className?: string }) {
  const lower = href.toLowerCase()
  if (lower.includes('github.com')) return <GitHubIcon className={className ?? 'h-3.5 w-3.5'} />
  if (lower.includes('huggingface.co') || lower.includes('.hf.space')) {
    return <HuggingFaceIcon className={className ?? 'h-3.5 w-3.5'} />
  }
  if (lower.includes('x.com') || lower.includes('twitter.com')) {
    return <XIcon className={className ?? 'h-3 w-3'} />
  }
  if (lower.includes('pypi.org')) return <PyPIIcon className={className ?? 'h-3.5 w-3.5'} />
  return <DocsIcon className={className ?? 'h-3.5 w-3.5'} />
}
