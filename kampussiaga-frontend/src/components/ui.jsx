import { cn } from '../utils/format'

export function Card({ as: Tag = 'div', className, children, ...rest }) {
  return <Tag className={cn('rounded-2xl bg-white shadow-card', className)} {...rest}>{children}</Tag>
}

const iconTones = {
  blue: 'bg-mist2 text-brand',
  red: 'bg-siaga-soft text-siaga',
  green: 'bg-ok-soft text-ok',
  slate: 'bg-mist text-slate-600',
}

export function IconBox({ icon: Icon, tone = 'blue', className, iconClass = 'h-5 w-5' }) {
  return (
    <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', iconTones[tone], className)} aria-hidden="true">
      <Icon className={iconClass} />
    </span>
  )
}

const chipTones = {
  blue: 'bg-brand-soft text-brand',
  red: 'bg-siaga-soft text-siaga',
  green: 'bg-ok-soft text-ok',
  amber: 'bg-amber-100 text-amber-800',
  slate: 'bg-mist text-mute',
}

export function Chip({ tone = 'blue', className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', chipTones[tone], className)}>
      {children}
    </span>
  )
}

const buttonVariants = {
  primary: 'bg-siaga text-white shadow-cta hover:bg-siaga-dark',
  danger: 'bg-siaga-bright text-white hover:bg-siaga',
  soft: 'bg-mist text-ink hover:bg-mist2',
  blue: 'bg-brand-soft text-brand hover:bg-mist2',
  ghost: 'text-siaga hover:bg-siaga-soft',
}

export function Button({ as: Tag = 'button', variant = 'primary', className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-center text-[15px] font-bold transition-colors disabled:opacity-60',
        buttonVariants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function SectionTitle({ icon: Icon, children, aside, className }) {
  return (
    <div className={cn('mb-3 flex items-center justify-between gap-3', className)}>
      <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
        {Icon && <Icon className="h-[18px] w-[18px] text-siaga" aria-hidden="true" />}
        {children}
      </h2>
      {aside}
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-ok' : 'bg-slate-300')}
    >
      <span className={cn('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="grid place-items-center gap-3 rounded-2xl bg-white px-6 py-10 text-center shadow-card">
      <IconBox icon={Icon} tone="slate" className="h-14 w-14" iconClass="h-6 w-6" />
      <div>
        <p className="font-bold text-ink">{title}</p>
        <p className="mt-1 text-sm text-mute">{text}</p>
      </div>
      {action}
    </div>
  )
}
