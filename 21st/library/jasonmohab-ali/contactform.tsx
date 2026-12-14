import { useState, type FormEvent } from 'react'
import { Send, CheckCircle, type LucideIcon, Phone, Mail, MapPin, Clock } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const inputClass =
  'flex h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:border-[#dc2626] disabled:cursor-not-allowed disabled:opacity-50'

const labelClass = 'text-sm font-medium leading-none text-slate-700'

export interface ContactField {
  name: string
  label: string
  type?: 'text' | 'email' | 'tel' | 'textarea'
  required?: boolean
  placeholder?: string
}

export interface ContactInfo {
  icon: keyof typeof infoIconMap
  label: string
  value: string
  href?: string
}

const infoIconMap: Record<string, LucideIcon> = {
  phone: Phone,
  mail: Mail,
  pin: MapPin,
  clock: Clock,
}

export interface ContactFormProps {
  title?: string
  subtitle?: string
  fields?: ContactField[]
  contactInfo?: ContactInfo[]
  submitLabel?: string
  onSubmit?: (data: Record<string, string>) => Promise<void> | void
}

export default function ContactForm({
  title = 'Laten we samenwerken',
  subtitle,
  fields,
  contactInfo,
  submitLabel = 'Verstuur bericht',
  onSubmit,
}: ContactFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const formFields: ContactField[] =
    fields ?? [
      { name: 'name', label: 'Naam', required: true, placeholder: 'Uw volledige naam' },
      { name: 'email', label: 'E-mail', type: 'email', required: true, placeholder: 'uw@email.nl' },
      { name: 'phone', label: 'Telefoon', type: 'tel', placeholder: '06 12345678' },
      {
        name: 'message',
        label: 'Bericht',
        type: 'textarea',
        required: true,
        placeholder: 'Vertel ons over uw project — gewenste werkzaamheden, oppervlakte, timing.',
      },
    ]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!event.currentTarget) return
    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(formData.entries()) as Record<string, string>
    setSubmitting(true)
    try {
      await onSubmit?.(data)
    } finally {
      setSubmitting(false)
      setDone(true)
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-emerald-900">Bedankt!</h3>
        <p className="text-sm text-emerald-700 mt-1">Wij nemen binnen 24 uur contact met u op.</p>
      </div>
    )
  }

  return (
    <section className="py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2">
            {title && (
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                {title.includes('samen') ? (
                  <>
                    {title.split('samen')[0]}
                    <span className="text-[#dc2626]">samen</span>
                    {title.split('samen')[1]}
                  </>
                ) : (
                  title
                )}
              </h2>
            )}
            {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {formFields.map((field) => (
                <div key={field.name} className="flex flex-col gap-1.5">
                  <label htmlFor={field.name} className={cn(labelClass)}>
                    {field.label}
                    {field.required && <span className="text-[#dc2626] ml-0.5">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={field.name}
                      name={field.name}
                      required={field.required}
                      placeholder={field.placeholder}
                      rows={5}
                      className={cn(inputClass, 'min-h-[120px]')}
                    />
                  ) : (
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type ?? 'text'}
                      required={field.required}
                      placeholder={field.placeholder}
                      className={cn(inputClass)}
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#dc2626] text-white font-medium shadow-md hover:bg-[#b91c1c] disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Een moment...' : submitLabel}
              </button>
            </form>
          </div>
          {contactInfo && contactInfo.length > 0 && (
            <aside className="lg:col-span-1">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
                {contactInfo.map((item, index) => {
                  const Icon = infoIconMap[item.icon]
                  return (
                    <a
                      key={index}
                      href={item.href ?? '#'}
                      className="flex items-start gap-3 hover:text-[#dc2626] transition-colors"
                    >
                      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center flex-shrink-0 border border-slate-200">
                        <Icon className="w-4 h-4 text-[#dc2626]" />
                      </div>
                      <div>
                        <div className="text-xs uppercase text-slate-500 tracking-wide">
                          {item.label}
                        </div>
                        <div className="text-sm font-medium text-slate-900">{item.value}</div>
                      </div>
                    </a>
                  )
                })}
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  )
}
