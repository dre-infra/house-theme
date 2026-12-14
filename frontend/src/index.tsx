import { Menu, X } from 'lucide-react'
import { useId, type ReactNode, type ComponentProps } from 'react'
import { cva } from 'class-variance-authority'
import { Slot, Dialog as Modal, Tabs as Panels } from 'radix-ui'
import './style.css'

// Adapted from shadcn/ui Button (see THIRD_PARTY.txt).
const button = cva('house-button', {
  variants: { variant: { default: '', outline: 'house-outline' } },
  defaultVariants: { variant: 'default' },
})

export function Button({
  asChild,
  variant,
  className,
  type,
  ...props
}: ComponentProps<'button'> & {
  asChild?: boolean
  variant?: 'default' | 'outline'
}) {
  const Component = asChild ? Slot.Root : 'button'
  return (
    <Component
      type={asChild ? type : (type ?? 'button')}
      className={button({ variant, className })}
      {...props}
    />
  )
}

export function Field({
  label,
  hint,
  error,
  id,
  'aria-describedby': describedBy,
  ...props
}: ComponentProps<'input'> & { label: string; hint?: string; error?: string }) {
  const generated = useId()
  const input = id ?? generated
  const message = error || hint
  const description = [describedBy, message && input + '-help'].filter(Boolean).join(' ')
  return (
    <div className="house-field">
      <label htmlFor={input}>{label}</label>
      <input
        {...props}
        id={input}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description || undefined}
      />
      {message && (
        <span id={input + '-help'} role={error ? 'alert' : undefined}>
          {message}
        </span>
      )}
    </div>
  )
}

function Overlay({
  trigger,
  title,
  description,
  children,
  sidebar,
}: {
  trigger: string
  title: string
  description?: string
  children: ReactNode
  sidebar?: boolean
}) {
  return (
    <Modal.Root>
      <Modal.Trigger asChild>
        <Button>
          {sidebar && <Menu aria-hidden size={18} />}
          {trigger}
        </Button>
      </Modal.Trigger>
      <Modal.Portal>
        <Modal.Overlay className="house-overlay" />
        <Modal.Content
          className={sidebar ? 'house-dialog house-sidebar' : 'house-dialog'}
          onOpenAutoFocus={(event) => {
            if (!sidebar) return
            const first = (event.target as HTMLElement).querySelector('a')
            if (first) {
              event.preventDefault()
              first.focus()
            }
          }}
          {...(!description && { 'aria-describedby': undefined })}
        >
          <Modal.Title>{title}</Modal.Title>
          {description && <Modal.Description>{description}</Modal.Description>}
          {children}
          <Modal.Close asChild>
            <Button variant="outline" aria-label="Close">
              <X aria-hidden size={18} />
            </Button>
          </Modal.Close>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}

export function Dialog(props: {
  trigger: string
  title: string
  description: string
  children: ReactNode
}) {
  return <Overlay {...props} />
}

export function Tabs({
  label,
  items,
}: {
  label: string
  items: readonly { value: string; label: string; content: ReactNode }[]
}) {
  if (!items.length) return null
  return (
    <Panels.Root defaultValue={items[0].value} className="house-tabs">
      <Panels.List aria-label={label}>
        {items.map(({ value, label }) => (
          <Panels.Trigger key={value} value={value} className="house-button house-outline">
            {label}
          </Panels.Trigger>
        ))}
      </Panels.List>
      {items.map(({ value, content }) => (
        <Panels.Content key={value} value={value}>
          {content}
        </Panels.Content>
      ))}
    </Panels.Root>
  )
}

export function Navigation({
  label,
  links,
  sidebar,
}: {
  label: string
  links: readonly { label: string; href: string; current?: boolean }[]
  sidebar?: boolean
}) {
  const nav = (
    <nav aria-label={label} className="house-nav">
      {links.map((link) => {
        const anchor = (
          <a key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined}>
            {link.label}
          </a>
        )
        return sidebar ? (
          <Modal.Close key={link.href} asChild>
            {anchor}
          </Modal.Close>
        ) : (
          anchor
        )
      })}
    </nav>
  )
  return sidebar ? (
    <Overlay trigger={label} title={label} sidebar>
      {nav}
    </Overlay>
  ) : (
    nav
  )
}
