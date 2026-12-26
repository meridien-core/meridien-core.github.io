import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Loader2,
  MapPin,
  Minus,
  MousePointer2,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Star,
  Truck,
  User,
  UserPlus,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../lib/theme'

// Stage 0 = blank Orders page with "طلب جديد" button
// Stages 1..7 = New Order form simulation steps
type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

const STEPS = [
  { label: 'اختيار العميل', hint: 'ليلى حسن' },
  { label: 'العنوان والتوصيل', hint: 'المعادي + 45 ج.م' },
  { label: 'إضافة المنتج', hint: 'تحديد الكمية' },
  { label: 'إنشاء الطلب', hint: 'حفظ وتحديث المخزون' },
]

function money(cents: number) {
  return `${(cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ج.م`
}

function SimCursor({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 inline-flex ${className}`}
    >
      <span className="relative inline-flex">
        <span className="absolute -inset-1 rounded-full border border-primary/50 bg-primary/15" />
        <MousePointer2
          className="demo-cursor relative h-5 w-5 fill-[#121316] text-[#fffaf6] drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
          strokeWidth={2.4}
        />
      </span>
    </span>
  )
}

function StepLabel({ step }: { step: number }) {
  return (
    <span className="font-cairo text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--primary)]">
      الخطوة {step}
    </span>
  )
}

function SummaryRow({
  label,
  value,
  strong = false,
  changed = false,
}: {
  label: string
  value: string
  strong?: boolean
  changed?: boolean
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 text-xs sm:text-sm ${
        strong ? 'border-t border-[var(--border)] pt-2.5' : ''
      }`}
    >
      <span className={strong ? 'font-semibold' : 'text-[var(--muted-foreground)]'}>{label}</span>
      <span
        className={`${strong ? 'text-lg font-bold tracking-[-0.02em]' : ''} ${
          changed ? 'demo-highlight font-semibold text-[var(--foreground)]' : ''
        }`}
      >
        {value}
      </span>
    </div>
  )
}

export function OrderFlowDemo() {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [stage, setStage] = useState<Stage>(0)
  const [manualMode, setManualMode] = useState(false)
  const [isAutoRunning, setIsAutoRunning] = useState(false)

  // Interactive form state (synced during auto-play, editable directly by user)
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false)
  const [customerSelected, setCustomerSelected] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState<'home' | 'work'>('home')
  const [feeEnabled, setFeeEnabled] = useState(false)
  const [productDropdownOpen, setProductDropdownOpen] = useState(false)
  const [productSelected, setProductSelected] = useState(false)
  const [quantity, setQuantity] = useState(2)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const timers = useRef<number[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const autoStartedRef = useRef(false)

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }, [])

  const applyStage = useCallback((next: Stage) => {
    setStage(next)
    setCustomerDropdownOpen(next === 1)
    setCustomerSelected(next >= 2)
    setFeeEnabled(next >= 3)
    setProductDropdownOpen(next === 4)
    setProductSelected(next >= 5)
    if (next >= 5) setQuantity(2)
    setSubmitting(next === 6)
    setDone(next === 7)
  }, [])

  const runCycle = useCallback(() => {
    clearTimers()

    if (prefersReducedMotion) {
      applyStage(7)
      setIsAutoRunning(false)
      return
    }

    setIsAutoRunning(true)
    applyStage(0)

    const schedule: Array<[number, Stage]> = [
      [850, 1],
      [1550, 2],
      [2150, 3],
      [2800, 4],
      [3450, 5],
      [4200, 6],
      [4900, 7],
    ]

    timers.current = [
      ...schedule.map(([delay, next]) => window.setTimeout(() => applyStage(next), delay)),
      // Loop continuously after showing the completed order
      window.setTimeout(() => {
        runCycle()
      }, 6800),
    ]
  }, [applyStage, clearTimers, prefersReducedMotion])

  const startSimulation = useCallback(
    (scrollToPanel = false) => {
      setManualMode(false)
      setSelectedAddress('home')
      setNote('')

      if (scrollToPanel && window.matchMedia('(max-width: 1023px)').matches) {
        window.requestAnimationFrame(() => {
          panelRef.current?.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          })
        })
      }

      runCycle()
    },
    [prefersReducedMotion, runCycle],
  )

  const resetToBlank = useCallback(() => {
    clearTimers()
    setIsAutoRunning(false)
    setManualMode(true)
    applyStage(0)
    setSelectedAddress('home')
    setNote('')
  }, [applyStage, clearTimers])

  // Auto-start once when the demo enters the viewport
  useEffect(() => {
    const el = containerRef.current
    if (!el || autoStartedRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !autoStartedRef.current) {
          autoStartedRef.current = true
          startSimulation(false)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [startSimulation])

  useEffect(() => () => clearTimers(), [clearTimers])

  function enterManualMode() {
    if (!manualMode || isAutoRunning) {
      clearTimers()
      setIsAutoRunning(false)
      setManualMode(true)
      setSubmitting(false)
    }
  }

  function openNewOrderFormManually() {
    enterManualMode()
    applyStage(1)
    setCustomerDropdownOpen(false)
  }

  function jumpToStep(stepIndex: number) {
    clearTimers()
    setIsAutoRunning(false)
    setManualMode(true)
    const targetStages: Stage[] = [1, 3, 4, 6]
    const target = targetStages[stepIndex] ?? 1
    if (target === 6) {
      applyStage(5)
      setSubmitting(true)
      const id = window.setTimeout(() => {
        setSubmitting(false)
        setDone(true)
        setStage(7)
      }, prefersReducedMotion ? 0 : 650)
      timers.current = [id]
      return
    }
    applyStage(target)
  }

  function handleSubmitOrder() {
    clearTimers()
    setIsAutoRunning(false)
    setManualMode(true)
    if (!productSelected) {
      setProductSelected(true)
      setProductDropdownOpen(false)
    }
    if (prefersReducedMotion) {
      setSubmitting(false)
      setDone(true)
      setStage(7)
      return
    }
    setDone(false)
    setSubmitting(true)
    const id = window.setTimeout(() => {
      setSubmitting(false)
      setDone(true)
      setStage(7)
    }, 650)
    timers.current = [id]
  }

  const showBlankLanding = stage === 0
  const hasAddress = customerSelected
  const subtotalCents = productSelected ? 85000 * quantity : 0
  const deliveryFeeCents = hasAddress && feeEnabled ? 4500 : 0
  const totalCents = subtotalCents + deliveryFeeCents
  const stockCount = done ? Math.max(0, 24 - (productSelected ? quantity : 0)) : 24

  const activeStep = done
    ? 4
    : showBlankLanding
      ? -1
      : !manualMode
        ? stage <= 2
          ? 0
          : stage === 3
            ? 1
            : stage <= 5
              ? 2
              : 3
        : submitting
          ? 3
          : productSelected
            ? 2
            : customerSelected
              ? 1
              : 0

  return (
    <div id="order-demo-demo" ref={containerRef} className="scroll-mt-24">
      {/* Compact progress + controls */}
      <div className="mb-3">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="خطوات محاكاة إنشاء الطلب">
          {STEPS.map((step, index) => {
            const complete = done || (activeStep > index && activeStep !== -1)
            const active = !done && activeStep === index
            return (
              <li key={step.label} className="min-w-0">
                <button
                  type="button"
                  onClick={() => jumpToStep(index)}
                  aria-label={`${step.label} — دوس للانتقال للخطوة`}
                  aria-current={active ? 'step' : undefined}
                  className={`flex h-full w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors hover:border-primary/45 hover:bg-primary/5 ${
                    active
                      ? 'border-primary/45 bg-primary/10'
                      : complete
                        ? 'border-success/30 bg-success/10'
                        : 'border-border bg-card/50'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-cairo text-[10px] font-bold ${
                      complete
                        ? 'bg-success text-success-foreground'
                        : active
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {complete ? <Check className="h-3 w-3" /> : index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-foreground">
                      {step.label}
                    </span>
                    <span className="hidden truncate text-[10px] text-muted-foreground sm:block">
                      {step.hint}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p role="status" aria-live="polite" className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              done ? 'bg-success' : isAutoRunning ? 'bg-primary animate-pulse' : 'bg-primary/70'
            }`}
          />
          {done
            ? `تم إنشاء الأوردر #A7F2 (${money(totalCents)})`
            : isAutoRunning
              ? showBlankLanding
                ? 'بتبدأ من صفحة فاضية بزرار إنشاء طلب…'
                : 'المحاكاة شغالة تلقائياً ومستمرة… دوس على أي عنصر عشان تجرب بإيدك.'
              : 'وضع التفاعل الحر — دوس على أي خطوة أو عدل في الفورم براحتك.'}
        </p>
        <div className="flex items-center gap-2">
          {isAutoRunning ? (
            <button
              type="button"
              onClick={resetToBlank}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
            >
              <RotateCcw className="h-3 w-3" />
              إيقاف وتصفير
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startSimulation(true)}
              className="app-button app-button-sm"
            >
              <Play className="h-3 w-3 fill-current" />
              تشغيل المحاكاة
            </button>
          )}
        </div>
      </div>

      {/* Compact light-theme recreation */}
      <div
        ref={panelRef}
        className="app-light soft-ring relative scroll-mt-20 rounded-[22px] border border-black/10 bg-[var(--background)] p-3 shadow-[0_32px_80px_-40px_rgba(0,0,0,0.6)] sm:p-4 lg:p-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-65"
          style={{
            backgroundImage: 'radial-gradient(var(--grid-dot) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 55%)',
          }}
        />

        {done && !showBlankLanding && (
          <div
            role="status"
            className="demo-toast absolute end-3 top-3 z-40 flex w-[min(320px,calc(100%-1.5rem))] items-start gap-2.5 rounded-2xl border border-[color-mix(in_srgb,var(--success)_30%,transparent)] bg-[var(--popover)] p-3 text-[var(--popover-foreground)] shadow-[var(--shadow)] sm:end-5 sm:top-4"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold leading-tight">تم إنشاء الطلب #A7F2</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                {productSelected ? `${quantity} قطعة` : 'بدون منتجات'} · {money(totalCents)}
              </p>
            </div>
          </div>
        )}

        {showBlankLanding ? (
          /* Blank initial page with a single Create Order button */
          <div className="relative flex min-h-[290px] flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--border)] bg-[var(--card)]/70 px-4 py-10 text-center">
            <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
              <ClipboardList className="h-5 w-5" />
            </span>
            <span className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--primary)]">
              ميريديان كور · الطلبات
            </span>
            <h3 className="mt-1.5 font-display text-xl font-bold tracking-[-0.03em] text-[var(--foreground)] sm:text-2xl">
              جاهز تسجل أوردر جديد؟
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--muted-foreground)]">
              دوس على الزرار ده عشان تفتح صفحة «طلب جديد» وتبدأ تسجل الأوردر في ثواني.
            </p>
            <div className="relative mt-5">
              <button
                type="button"
                onClick={openNewOrderFormManually}
                className="app-button demo-cta-pulse h-11 px-6 text-sm"
              >
                <Plus className="h-4 w-4" />
                إنشاء طلب جديد
              </button>
              {isAutoRunning && <SimCursor className="-bottom-4 end-5" />}
            </div>
          </div>
        ) : (
          <div className="relative demo-panel-enter">
            {/* Compact App page header */}
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <div className="flex items-center gap-3">
                <h3 className="font-display text-xl font-bold tracking-[-0.03em] text-[var(--foreground)] sm:text-2xl">
                  طلب جديد
                </h3>
                <span className="hidden font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--primary)] sm:inline-flex sm:items-center sm:gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  ميريديان كور
                </span>
              </div>
              <button
                type="button"
                onClick={resetToBlank}
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-transparent px-3 text-[11px] font-semibold text-[var(--foreground)] opacity-80 transition hover:opacity-100"
              >
                <ArrowLeft className="h-3 w-3" />
                العودة إلى الطلبات
              </button>
            </div>

            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_268px] lg:items-start">
              <div className="min-w-0 space-y-3">
                {/* Steps 1 & 2 side by side on md+ to save vertical space */}
                <div className="grid gap-3 md:grid-cols-2">
                  {/* Step 1 — Customer */}
                  <section className="app-card p-3 sm:p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div>
                        <StepLabel step={1} />
                        <h4 className="text-sm font-bold tracking-[-0.02em]">العميل</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          enterManualMode()
                          setCustomerSelected(true)
                          setCustomerDropdownOpen(false)
                          setDone(false)
                        }}
                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[var(--border)] px-2.5 text-[11px] font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)]"
                      >
                        <UserPlus className="h-3 w-3" />
                        عميل جديد
                      </button>
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          enterManualMode()
                          setCustomerDropdownOpen((open) => !open)
                          setDone(false)
                        }}
                        className={`app-input flex w-full items-center justify-between gap-2 ps-8 text-start ${
                          stage === 1 || customerDropdownOpen ? 'demo-focus' : ''
                        }`}
                      >
                        <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                        <span
                          className={`truncate text-xs ${
                            customerSelected
                              ? 'font-medium text-[var(--foreground)]'
                              : 'text-[var(--muted-foreground)]/70'
                          }`}
                        >
                          {customerSelected ? 'ليلى حسن' : 'ابحث بالاسم أو الهاتف…'}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                      </button>

                      {customerDropdownOpen && (
                        <div className="demo-panel-enter mt-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-[var(--shadow-soft)]">
                          <button
                            type="button"
                            onClick={() => {
                              enterManualMode()
                              setCustomerSelected(false)
                              setCustomerDropdownOpen(false)
                              setDone(false)
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs text-[var(--muted-foreground)] transition hover:bg-black/5"
                          >
                            <span className="font-medium text-[var(--foreground)]">عميل زائر</span>
                            <span>بيع مجهول</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              enterManualMode()
                              setCustomerSelected(true)
                              setCustomerDropdownOpen(false)
                              setDone(false)
                            }}
                            className="demo-highlight relative flex w-full items-start gap-2 rounded-lg bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] px-2.5 py-1.5 text-start transition hover:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]"
                          >
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold text-[var(--foreground)]">
                                ليلى حسن
                              </span>
                              <span className="block truncate text-[10px] text-[var(--muted-foreground)]">
                                0102 345 6789 · عنوانان
                              </span>
                            </span>
                            {stage === 1 && <SimCursor className="-bottom-2 end-4" />}
                          </button>
                        </div>
                      )}
                    </div>

                    {customerSelected ? (
                      <div className="demo-highlight mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[color-mix(in_srgb,var(--primary)_25%,transparent)] bg-[color-mix(in_srgb,var(--primary)_5%,transparent)] px-2.5 py-1.5 text-[11px]">
                        <User className="h-3.5 w-3.5 text-[var(--primary)]" />
                        <span className="font-bold text-[var(--foreground)]">ليلى حسن</span>
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          0102 345 6789
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            enterManualMode()
                            setCustomerSelected(false)
                            setDone(false)
                          }}
                          className="ms-auto font-semibold text-[var(--primary)] hover:underline"
                        >
                          تغيير
                        </button>
                      </div>
                    ) : (
                      <p className="mt-2.5 rounded-xl border border-dashed border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_20%,transparent)] px-2.5 py-1.5 text-[11px] text-[var(--muted-foreground)]">
                        عميل زائر — دوس فوق لاختيار عميل.
                      </p>
                    )}
                  </section>

                  {/* Step 2 — Delivery address & fee */}
                  <section className="app-card p-3 sm:p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div>
                        <StepLabel step={2} />
                        <h4 className="text-sm font-bold tracking-[-0.02em]">عنوان التوصيل</h4>
                      </div>
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                    </div>

                    {!hasAddress ? (
                      <div className="space-y-2">
                        <div className="inline-flex flex-wrap gap-1 rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_55%,transparent)] p-0.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--card)] px-2.5 py-1 text-[10px] font-semibold text-[var(--foreground)] shadow-sm">
                            <Building2 className="h-3 w-3" />
                            لا يوجد عنوان
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              enterManualMode()
                              setCustomerSelected(true)
                              setDone(false)
                            }}
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                          >
                            <Plus className="h-3 w-3" />
                            اختيار عنوان
                          </button>
                        </div>
                        <p className="rounded-xl border border-dashed border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_20%,transparent)] px-2.5 py-2 text-[11px] text-[var(--muted-foreground)]">
                          طلب زائر / استلام — بدون عنوان توصيل.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="demo-highlight grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              enterManualMode()
                              setSelectedAddress('home')
                              setDone(false)
                            }}
                            className={`rounded-xl border p-2 text-start transition ${
                              selectedAddress === 'home'
                                ? 'border-[color-mix(in_srgb,var(--primary)_50%,transparent)] bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]'
                                : 'border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_70%,transparent)] hover:border-[var(--primary)]/40'
                            }`}
                          >
                            <div className="mb-1 flex items-center gap-1">
                              <span className="app-badge">المنزل</span>
                              <Star className="h-2.5 w-2.5 fill-current text-[var(--primary)]" />
                            </div>
                            <p className="truncate text-[11px] font-semibold text-[var(--foreground)]">
                              14 شارع 231، دجلة
                            </p>
                            <p className="truncate text-[10px] text-[var(--muted-foreground)]">
                              القاهرة، المعادي
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              enterManualMode()
                              setSelectedAddress('work')
                              setDone(false)
                            }}
                            className={`rounded-xl border p-2 text-start transition ${
                              selectedAddress === 'work'
                                ? 'border-[color-mix(in_srgb,var(--primary)_50%,transparent)] bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]'
                                : 'border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_70%,transparent)] hover:border-[var(--primary)]/40'
                            }`}
                          >
                            <div className="mb-1 flex items-center gap-1">
                              <span className="app-badge app-badge-muted">العمل</span>
                            </div>
                            <p className="truncate text-[11px] font-semibold text-[var(--foreground)]">
                              8 شارع السلطان حسن
                            </p>
                            <p className="truncate text-[10px] text-[var(--muted-foreground)]">
                              الإسكندرية، الرمل
                            </p>
                          </button>
                        </div>

                        <div className="demo-panel-enter flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_70%,transparent)] px-2.5 py-2">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                            <Truck className="h-3.5 w-3.5 text-[var(--primary)]" />
                            رسوم التوصيل {feeEnabled ? '(45.00 ج.م)' : ''}
                          </span>
                          <div className="relative inline-flex gap-1 rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_50%,transparent)] p-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                enterManualMode()
                                setFeeEnabled(false)
                                setDone(false)
                              }}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                                !feeEnabled
                                  ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm'
                                  : 'text-[var(--muted-foreground)]'
                              }`}
                            >
                              مجاني
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                enterManualMode()
                                setFeeEnabled(true)
                                setDone(false)
                              }}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                                feeEnabled
                                  ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm'
                                  : 'text-[var(--muted-foreground)]'
                              }`}
                            >
                              إضافة رسوم
                            </button>
                            {stage === 3 && <SimCursor className="-bottom-4 end-6" />}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                {/* Step 3 — Items */}
                <section className="app-card p-3 sm:p-3.5">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StepLabel step={3} />
                      <h4 className="text-sm font-bold tracking-[-0.02em]">العناصر</h4>
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      الأسعار والمخزون من الكتالوج
                    </span>
                  </div>

                  <div className="rounded-[12px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--card)_60%,transparent)] p-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative min-w-[180px] flex-1">
                        <button
                          type="button"
                          onClick={() => {
                            enterManualMode()
                            setProductDropdownOpen((open) => !open)
                            setDone(false)
                          }}
                          className={`app-input flex w-full items-center justify-between gap-2 ps-8 text-start ${
                            stage === 4 || productDropdownOpen ? 'demo-focus' : ''
                          }`}
                        >
                          <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                          <span
                            className={`truncate text-xs ${
                              productSelected
                                ? 'font-medium text-[var(--foreground)]'
                                : 'text-[var(--muted-foreground)]/70'
                            }`}
                          >
                            {productSelected
                              ? 'Handwoven Cotton Throw (Sand)'
                              : productDropdownOpen
                                ? 'Handwoven'
                                : 'ابحث عن منتج بالاسم أو SKU…'}
                          </span>
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                        </button>

                        {productDropdownOpen && (
                          <div className="demo-panel-enter mt-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-[var(--shadow-soft)]">
                            <button
                              type="button"
                              onClick={() => {
                                enterManualMode()
                                setProductSelected(true)
                                setProductDropdownOpen(false)
                                setDone(false)
                              }}
                              className="demo-highlight relative flex w-full items-start justify-between gap-3 rounded-lg bg-[color-mix(in_srgb,var(--primary)_5%,transparent)] px-2.5 py-1.5 text-start transition hover:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-[var(--foreground)]">
                                  Handwoven Cotton Throw — Sand
                                </span>
                                <span className="mt-0.5 block truncate font-cairo text-[10px] text-[var(--muted-foreground)]">
                                  THROW-SAND · {money(85000)} · 24 في المخزون
                                </span>
                              </span>
                              {stage === 4 && <SimCursor className="-bottom-2 end-4" />}
                            </button>
                          </div>
                        )}
                      </div>

                      {productSelected && (
                        <>
                          <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-1.5">
                            <button
                              type="button"
                              aria-label="تقليل الكمية"
                              onClick={() => {
                                enterManualMode()
                                setQuantity((q) => Math.max(1, q - 1))
                                setDone(false)
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-black/5 hover:text-[var(--foreground)]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                            <button
                              type="button"
                              aria-label="زيادة الكمية"
                              onClick={() => {
                                enterManualMode()
                                setQuantity((q) => Math.min(10, q + 1))
                                setDone(false)
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-black/5 hover:text-[var(--foreground)]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="flex min-w-[95px] flex-col items-end justify-center">
                            <span className="text-xs font-bold text-[var(--foreground)]">
                              {money(subtotalCents)}
                            </span>
                            <span className="font-cairo text-[9px] text-[var(--muted-foreground)]">
                              {stockCount} متاح في المخزون
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </section>

                {/* Step 4 — Compact Notes */}
                <section className="app-card p-3 sm:p-3.5">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StepLabel step={4} />
                      <h4 className="text-sm font-bold tracking-[-0.02em]">ملاحظات الطلب</h4>
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)]">اختياري</span>
                  </div>
                  <input
                    type="text"
                    value={note}
                    onChange={(event) => {
                      enterManualMode()
                      setNote(event.target.value)
                      setDone(false)
                    }}
                    placeholder="مثال: التوصيل بعد الساعة 5 مساءً"
                    className="app-input h-9 text-xs"
                  />
                </section>
              </div>

              {/* Summary */}
              <aside className="space-y-2.5 lg:sticky lg:top-24">
                <section className="app-card p-3.5 sm:p-4">
                  <h4 className="mb-2.5 text-sm font-bold tracking-[-0.02em]">ملخص الطلب</h4>
                  <div className="space-y-2">
                    <SummaryRow
                      label="مجموع العناصر"
                      value={money(subtotalCents)}
                      changed={stage === 5 || (stage > 5 && !done)}
                    />
                    <SummaryRow
                      label="رسوم التوصيل"
                      value={
                        !hasAddress ? 'الاستلام' : feeEnabled ? money(deliveryFeeCents) : 'مجاني'
                      }
                      changed={stage === 3 || (stage > 3 && !done)}
                    />
                    <SummaryRow
                      label="الإجمالي التقديري"
                      value={money(totalCents)}
                      strong
                      changed={stage === 5 || done}
                    />
                  </div>

                  <div className="relative mt-3.5">
                    <button
                      type="button"
                      onClick={handleSubmitOrder}
                      disabled={submitting}
                      aria-label={
                        done ? 'تم إنشاء الطلب في المحاكاة — دوس للتجربة تاني' : 'إنشاء الطلب'
                      }
                      className={`app-button relative h-10 w-full text-xs disabled:cursor-default ${
                        done
                          ? '!bg-[var(--success)] !text-[var(--success-foreground)] !shadow-none'
                          : ''
                      }`}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="demo-spinner h-4 w-4" />
                          جارٍ إنشاء الطلب…
                        </>
                      ) : done ? (
                        <>
                          <Check className="h-4 w-4" />
                          تم إنشاء الطلب #A7F2
                        </>
                      ) : (
                        'إنشاء الطلب'
                      )}
                    </button>
                    {stage === 6 && <SimCursor className="-bottom-3 end-8" />}
                  </div>

                  {done && (
                    <div className="demo-panel-enter mt-2.5 rounded-xl border border-[color-mix(in_srgb,var(--success)_28%,transparent)] bg-[color-mix(in_srgb,var(--success)_8%,transparent)] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--foreground)]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                          الطلب #A7F2
                        </span>
                        <span className="app-badge app-badge-warning">قيد الانتظار</span>
                      </div>
                      <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
                        {customerSelected ? 'ليلى حسن' : 'عميل زائر'} ·{' '}
                        {productSelected ? `${quantity} قطعة` : '0'} · {money(totalCents)}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={resetToBlank}
                    className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)]/40"
                  >
                    إلغاء / تصفير
                  </button>
                </section>

                <div className="flex items-start gap-2 rounded-xl border border-dashed border-[var(--border)] px-3 py-2 text-[10px] leading-relaxed text-[var(--muted-foreground)]">
                  <ShoppingBag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                  <p>دي محاكاة تفاعلية لواجهة البرنامج — مش بتبعت أي بيانات لأي سيرفر.</p>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
