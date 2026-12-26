import {
  ArrowUpLeft,
  Boxes,
  Check,
  ChevronDown,
  ClipboardList,
  Copy,
  DatabaseBackup,
  Download,
  Github,
  Languages,
  Laptop,
  MapPin,
  Monitor,
  Moon,
  Package,
  PackageCheck,
  Palette,
  PlayCircle,
  ShieldCheck,
  Sun,
  Terminal,
  Truck,
  Users,
  WifiOff,
  X,
  ZoomIn,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import appIcon from './assets/appicon.png'
import customersShot from './assets/screenshots/customers.png'
import dashboardShot from './assets/screenshots/dashboard.png'
import inventoryShot from './assets/screenshots/inventory.png'
import ordersShot from './assets/screenshots/orders.png'
import productsShot from './assets/screenshots/products.png'
import settingsShot from './assets/screenshots/settings.png'
import shippingShot from './assets/screenshots/shipping.png'
import { BrandWordmark, LogoMark } from './components/Brand'
import { OrderFlowDemo } from './components/OrderFlowDemo'
import { usePrefersReducedMotion, useTheme } from './lib/theme'
import { useScrollReveal } from './lib/use-reveal'

const GITHUB_REPO = 'https://github.com/meridien-core/meridien'
const LATEST_RELEASE_URL = `${GITHUB_REPO}/releases/latest`
const RELEASES_URL = `${GITHUB_REPO}/releases`
const LATEST_DOWNLOAD_URL = `${LATEST_RELEASE_URL}/download`
const DOWNLOADS = {
  windowsSetup: `${LATEST_DOWNLOAD_URL}/Meridien-Core-windows-amd64-setup.exe`,
  windowsPortable: `${LATEST_DOWNLOAD_URL}/Meridien-Core-windows-amd64-portable.exe`,
  linuxDeb: `${LATEST_DOWNLOAD_URL}/Meridien-Core-linux-amd64.deb`,
  checksums: `${LATEST_DOWNLOAD_URL}/SHA256SUMS.txt`,
}
const DOCS_URL = `${GITHUB_REPO}/tree/main/docs`
const LICENSE_URL = `${GITHUB_REPO}/blob/main/LICENSE`

const NAV_LINKS = [
  { href: '#order-demo', label: 'تجربة الطلب' },
  { href: '#features', label: 'المميزات' },
  { href: '#screenshots', label: 'لقطات' },
  { href: '#download', label: 'التحميل' },
  { href: '#faq', label: 'الأسئلة' },
]

const FEATURES = [
  {
    icon: ClipboardList,
    title: 'الأوردرات من الأول للآخر',
    description:
      'اعمل الأوردر كله في صفحة واحدة، وتابعه من أول الانتظار للتجهيز للشحن والتوصيل لحد ما يكتمل. لو اتلغى أو رجع، المخزون بيترد مرة واحدة لوحده.',
    accent: 'wide' as const,
  },
  {
    icon: Package,
    title: 'المنتجات والمتغيرات',
    description:
      'ضيف منتجاتك بكل اختياراتها والـ SKU والأسعار والرصيد، ولو وقفت منتج تقدر تأرشفه والأوردرات القديمة تفضل زي ما هي.',
  },
  {
    icon: Truck,
    title: 'متوافق مع شركات الشحن',
    description:
      'قائمة تجهيز تجمع الأوردرات اللي محتاجة تتشحن، ومتوافق مع شركات الشحن في مصر. بيطابق العنوان مع مناطق الشركة، ويفصل تكلفة الشحن عليك عن مصاريف العميل، ويصدّر الشيتات بـ CSV وExcel جاهزة للرفع.',
  },
  {
    icon: Boxes,
    title: 'المخزون وسجل الحركة',
    description:
      'رصيد كل قطعة بيتحدث لحظة بلحظة، مع تنبيهات لما المخزون يقرب يخلص، وتعديلات يدوية وسجل يوضح كل حركة جت منين.',
  },
  {
    icon: Users,
    title: 'العملاء وعناوينهم',
    description:
      'بيانات التواصل والملاحظات وأكتر من عنوان لكل عميل، مع سجل بكل أوردراته في مكان واحد.',
  },
  {
    icon: MapPin,
    title: 'محافظات ومدن مصر أوفلاين',
    description:
      'بيانات المحافظات والمراكز والمدن لمصر مدمجة جوه البرنامج وشغالة من غير نت، وتقدر تضيف حزم دول تانية لو احتجت.',
  },
  {
    icon: DatabaseBackup,
    title: 'نسخ احتياطي وتصدير',
    description:
      'خد نسخة احتياطية من قاعدة البيانات بضغطة واحدة، وصدّر كل الأوردرات لملف CSV تفتحه في Excel أو Google Sheets.',
  },
  {
    icon: Languages,
    title: 'عربي وإنجليزي مع RTL',
    description:
      'واجهة كاملة بالعربي من اليمين للشمال أو بالإنجليزي، بخطوط عربية مدمجة وثيم فاتح وغامق.',
  },
]

const SHOTS = [
  {
    src: dashboardShot,
    title: 'لوحة التحكم',
    caption: 'المبيعات والأوردرات والعملاء وتنبيهات المخزون في شاشة واحدة.',
  },
  {
    src: productsShot,
    title: 'المنتجات',
    caption: 'الكتالوج والمتغيرات والأسعار وحالة المخزون.',
  },
  {
    src: inventoryShot,
    title: 'المخزون',
    caption: 'رصيد كل متغير وسجل الحركة والتعديلات.',
  },
  {
    src: ordersShot,
    title: 'الطلبات',
    caption: 'قائمة الأوردرات بحالاتها وإجمالياتها.',
  },
  {
    src: shippingShot,
    title: 'الشحن',
    caption: 'شاشة الشحن في الثيم الفاتح مع قائمة التجهيز.',
  },
  {
    src: customersShot,
    title: 'العملاء',
    caption: 'بيانات العملاء والعناوين المحفوظة وسجل الأوردرات.',
  },
  {
    src: settingsShot,
    title: 'الإعدادات',
    caption: 'بيانات الشغل والعملة والشحن وأدوات الداتا.',
  },
]

const FAQ_ITEMS = [
  {
    question: 'هل ميريديان كور محتاج إنترنت؟',
    answer:
      'لأ. البرنامج بيشتغل على جهازك من غير نت؛ إدارة المنتجات والمخزون والعملاء والأوردرات والشحن والنسخ الاحتياطي كلها محلية ومش معتمدة على أي سيرفر أو كلاود. النت بتحتاجه بس وقت التحميل أو التحديث.',
  },
  {
    question: 'بياناتي بتتحفظ فين؟',
    answer:
      'في قاعدة بيانات محلية على جهازك. تقدر تاخد نسخة احتياطية في أي وقت وتصدّر الأوردرات لملف CSV وتنقل الداتا أو تراجعها براحتك.',
  },
  {
    question: 'ينفع يشتغل على أكتر من جهاز أو كذا مستخدم؟',
    answer:
      'ميريديان كور مصمم لبيزنس واحد على جهاز واحد، من غير حسابات ولا سيرفرات ولا مزامنة على الكلاود. ده مقصود عشان البرنامج يفضل بسيط وسريع وبياناتك تفضل تحت إيدك.',
  },
  {
    question: 'إيه اللغات والثيمات المتاحة؟',
    answer:
      'عربي وإنجليزي بواجهة كاملة، مع اتجاه من اليمين للشمال للعربي، وخطوط عربية مدمجة، وثيم فاتح وغامق. وكمان تقدر تختار الخط العربي اللي يريحك من الإعدادات.',
  },
  {
    question: 'الشحن بيشتغل إزاي؟',
    answer:
      'الأوردرات اللي محتاجة تجهيز شحن بتظهر في شاشة الشحن. بتختار شركة الشحن وتطابق عنوان العميل مع مناطقها، وبيتحفظ سعر الشحن الفعلي منفصل عن رسوم التوصيل اللي العميل دفعها. وبعدها تقدر تعلّم الأوردر إنه اتشحن أو تصدّر الأوردرات الجاهزة لـ CSV أو Excel.',
  },
  {
    question: 'هل البرنامج مجاني ومفتوح المصدر؟',
    answer:
      'آه، ميريديان كور مجاني تماماً ومفتوح المصدر برخصة MIT. تقدر تستخدمه وتعدل عليه وتشاركه، والكود كله موجود على GitHub.',
  },
]

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'التبديل إلى السمة الفاتحة' : 'التبديل إلى السمة الداكنة'}
      title={theme === 'dark' ? 'السمة الفاتحة' : 'السمة الداكنة'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="site-shell flex h-16 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5" aria-label="ميريديان كور — الرئيسية">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-foreground text-background">
            <LogoMark className="h-5 w-5" />
          </span>
          <BrandWordmark className="text-base" />
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noreferrer"
            className="app-button app-button-outline app-button-sm"
            aria-label="ميريديان كور على GitHub"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">GitHub</span>
            <ArrowUpLeft className="hidden h-3 w-3 opacity-60 sm:inline" />
          </a>
          <a href="#download" className="app-button app-button-sm hidden sm:inline-flex">
            <Download className="h-3.5 w-3.5" />
            تحميل
          </a>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
      <div className="site-shell">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <span className="kicker">برنامج مكتبي محلي بالكامل</span>
            <h1 className="mt-5 text-[clamp(2.4rem,5.1vw,4.05rem)] font-bold leading-[1.38] tracking-[-0.03em] text-foreground">
              دير الشغل بتاعك وأوردراتك،
              <br />
              <span className="text-primary">من على جهازك.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              ميريديان كور بيجمعلك المنتجات والمخزون والعملاء والأوردرات والشحن في برنامج واحد،
              ومتوافق مع شركات الشحن في مصر. شغال من غير نت، من غير حسابات ولا اشتراكات، وبياناتك
              كلها على جهازك.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#download" className="app-button">
                <Download className="h-4 w-4" />
                حمّل البرنامج
              </a>
              <a href="#order-demo-demo" className="app-button app-button-outline">
                <PlayCircle className="h-4 w-4 text-primary" />
                جرّب عمل أوردر
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-xs font-medium text-muted-foreground sm:text-sm">
              {[
                { icon: WifiOff, label: 'شغال من غير نت' },
                { icon: ShieldCheck, label: 'بياناتك على جهازك' },
                { icon: Languages, label: 'عربي وإنجليزي RTL' },
                { icon: Github, label: 'مجاني ومفتوح المصدر MIT' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.label} className="inline-flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-primary" />
                    {item.label}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="relative min-w-0">
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rounded-[36px] bg-primary/10 blur-2xl"
            />
            <div className="surface-card relative overflow-hidden rounded-[22px] border border-border bg-card p-1.5 sm:rounded-[26px] sm:p-2">
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
                </div>
                <span className="font-cairo text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Meridien Core
                </span>
              </div>
              <img
                src={dashboardShot}
                alt="لوحة التحكم في ميريديان كور تعرض الإيرادات والطلبات والعملاء وتنبيهات المخزون"
                className="block w-full rounded-[16px] border border-border object-cover sm:rounded-[18px]"
                width={1600}
                height={906}
              />
            </div>

            <div className="demo-panel-enter absolute -bottom-5 end-3 hidden items-center gap-2.5 rounded-2xl border border-border bg-popover/95 px-3.5 py-2.5 shadow-[var(--shadow)] backdrop-blur sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success/12 text-success">
                <PackageCheck className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-xs font-bold text-foreground">تم إنشاء الطلب #A7F2</span>
                <span className="block text-[11px] text-muted-foreground">
                  جاهز للتجهيز · 1,745.00 ج.م
                </span>
              </span>
            </div>
            <div className="absolute -top-4 start-4 hidden items-center gap-2 rounded-full border border-primary/25 bg-card px-3 py-1.5 font-cairo text-[10px] font-semibold text-primary shadow-[var(--shadow-soft)] sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              محلي 100% · من غير نت
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeatureSection() {
  return (
    <section id="features" className="border-t border-border/60 py-20 sm:py-28">
      <div className="site-shell">
        <div className="reveal max-w-2xl">
          <span className="kicker">مخصوص للبيزنس الصغير والبيع أونلاين</span>
          <h2 className="mt-4 text-[clamp(1.9rem,4vw,3rem)] font-bold leading-[1.3] tracking-[-0.03em]">
            البيع والمخزون والشحن — من غير تعقيد الـ ERP ولا لخبطة الإكسل.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            لو عندك بيزنس صغير أو بتبيع أونلاين، أنت مش محتاج التعقيد بتاع أنظمة الـ ERP ولا
            شيتات الإكسل وجوجل شيت اللي بتضيع وقتك. ميريديان كور بيغطيلك الشغل من أول تسجيل
            المنتج ومتابعة رصيده، لحد عمل الأوردر وتجهيز شحنته في مكان واحد.
          </p>
        </div>

        <div className="reveal mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <article
                key={feature.title}
                className={`group rounded-[22px] border border-border bg-card/70 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card sm:p-6 ${
                  feature.accent === 'wide' ? 'sm:col-span-2' : ''
                }`}
              >
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[13px] border border-primary/20 bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-bold tracking-[-0.025em] text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
                {feature.accent === 'wide' && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-hidden="true">
                    {['قيد الانتظار', 'قيد التجهيز', 'تم شحنها', 'تم التوصيل', 'مكتمل'].map(
                      (status, index) => (
                        <span key={status} className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-cairo text-[10px] font-semibold ${
                              index === 0
                                ? 'border-warning/25 bg-warning/10 text-warning'
                                : index === 1
                                  ? 'border-primary/20 bg-primary/10 text-primary'
                                  : 'border-success/25 bg-success/10 text-success'
                            }`}
                          >
                            {status}
                          </span>
                          {index < 4 && <span className="h-px w-4 bg-border sm:w-7" />}
                        </span>
                      ),
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>

        <div className="reveal mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Laptop, title: 'برنامج مكتبي أصلي', text: 'بيشتغل مباشرة على جهازك — من غير متصفح ولا سيرفر تشغله بنفسك.' },
            { icon: Palette, title: 'ثيم فاتح وغامق', text: 'نفس الشكل المريح للعين في أي وقت في اليوم.' },
            { icon: Monitor, title: 'Windows وUbuntu', text: 'نسخة تثبيت ونسخة محمولة لـ Windows، وملف .deb لـ Ubuntu.' },
            { icon: Check, title: 'من غير اشتراكات', text: 'مفيش حسابات، مفيش خطط شهرية، ومفيش أي تتبع لاستخدامك.' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-border/70 px-4 py-4"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function OrderDemoSection() {
  return (
    <section id="order-demo" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-28">
      <div className="site-shell">
        <div className="reveal mx-auto max-w-3xl text-center">
          <span className="kicker">شوف البرنامج وهو شغال</span>
          <h2 className="mt-4 text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-[-0.04em]">
            من فورم فاضي لأوردر جاهز — في ثواني.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            دي محاكاة حقيقية لشاشة «طلب جديد» من جوه البرنامج. دوس على زر{' '}
            <span className="font-semibold text-foreground">«ابدأ المحاكاة»</span> أو زر{' '}
            <span className="font-semibold text-foreground">«إنشاء الطلب»</span> جوه الفورم،
            وشوف المحاكاة وهي بتختار العميلة، وتحدد العنوان ومصاريف التوصيل، وتضيف المنتج، وتسجل الأوردر.
          </p>
        </div>

        <div className="reveal mt-9">
          <OrderFlowDemo />
        </div>

        <div className="reveal mt-6 grid gap-3 text-xs text-muted-foreground sm:grid-cols-3">
          <p className="rounded-2xl border border-border/70 bg-card/50 px-4 py-3 leading-relaxed">
            <span className="font-semibold text-foreground">نفس الشكل:</span> الكروت والحقول
            والشرايح والأزرار والإشعارات — بنفس الألوان والخطوط والمسافات اللي في البرنامج.
          </p>
          <p className="rounded-2xl border border-border/70 bg-card/50 px-4 py-3 leading-relaxed">
            <span className="font-semibold text-foreground">نفس الكلام:</span> كل التسميات
            والرسائل متاخدة من الواجهة العربية الفعلية للبرنامج.
          </p>
          <p className="rounded-2xl border border-border/70 bg-card/50 px-4 py-3 leading-relaxed">
            <span className="font-semibold text-foreground">آمن 100%:</span> المحاكاة شغالة في
            المتصفح بس ومش بتبعت أي بيانات بره، وبتحترم إعداد تقليل الحركة.
          </p>
        </div>
      </div>
    </section>
  )
}

function ScreenshotGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const close = useCallback(() => setActiveIndex(null), [])
  const next = useCallback(() => {
    setActiveIndex((current) => (current === null ? null : (current + 1) % SHOTS.length))
  }, [])
  const previous = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + SHOTS.length) % SHOTS.length,
    )
  }, [])

  useEffect(() => {
    if (activeIndex === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowRight') next()
      if (event.key === 'ArrowLeft') previous()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, close, next, previous])

  const activeShot = activeIndex === null ? null : SHOTS[activeIndex]

  return (
    <section id="screenshots" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-28">
      <div className="site-shell">
        <div className="reveal flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="kicker">صور من جوه البرنامج</span>
            <h2 className="mt-4 text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-[-0.04em]">
              نفس الشاشات اللي هتشتغل عليها كل يوم.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              لقطات حقيقية من ميريديان كور بالعربي والثيم الغامق — ومعاها شاشة الشحن في الثيم
              الفاتح. دوس على أي صورة عشان تكبرها.
            </p>
          </div>
          <a href={GITHUB_REPO} target="_blank" rel="noreferrer" className="app-button app-button-outline self-start shrink-0">
            <Github className="h-4 w-4" />
            شوف الكود
            <ArrowUpLeft className="h-3.5 w-3.5 opacity-60" />
          </a>
        </div>

        <div className="reveal mt-9 grid gap-4 lg:grid-cols-12">
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="group relative overflow-hidden rounded-[22px] border border-border bg-card text-start shadow-[var(--shadow-soft)] lg:col-span-8"
            aria-label={`عرض لقطة ${SHOTS[0].title} بحجم كامل`}
          >
            <img
              src={SHOTS[0].src}
              alt={`${SHOTS[0].title} — ${SHOTS[0].caption}`}
              className="block w-full object-cover transition duration-500 group-hover:scale-[1.015]"
              loading="lazy"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4 text-white sm:p-5">
              <span>
                <span className="block text-base font-bold">{SHOTS[0].title}</span>
                <span className="mt-0.5 hidden text-xs text-white/75 sm:block">{SHOTS[0].caption}</span>
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                <ZoomIn className="h-4 w-4" />
              </span>
            </span>
          </button>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {SHOTS.slice(1, 3).map((shot, offset) => (
              <button
                key={shot.title}
                type="button"
                onClick={() => setActiveIndex(offset + 1)}
                className="group relative overflow-hidden rounded-[20px] border border-border bg-card text-start shadow-[var(--shadow-soft)]"
                aria-label={`عرض لقطة ${shot.title} بحجم كامل`}
              >
                <img
                  src={shot.src}
                  alt={`${shot.title} — ${shot.caption}`}
                  className="block h-full w-full object-cover transition duration-500 group-hover:scale-[1.02] sm:aspect-[16/9] lg:aspect-auto"
                  loading="lazy"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent p-3.5 text-white">
                  <span className="text-sm font-bold">{shot.title}</span>
                  <ZoomIn className="h-4 w-4 opacity-80" />
                </span>
              </button>
            ))}
          </div>

          {SHOTS.slice(3).map((shot, offset) => (
            <button
              key={shot.title}
              type="button"
              onClick={() => setActiveIndex(offset + 3)}
              className="group relative overflow-hidden rounded-[20px] border border-border bg-card text-start shadow-[var(--shadow-soft)] sm:col-span-1 lg:col-span-3"
              aria-label={`عرض لقطة ${shot.title} بحجم كامل`}
            >
              <img
                src={shot.src}
                alt={`${shot.title} — ${shot.caption}`}
                className="block aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.025]"
                loading="lazy"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/75 to-transparent p-3.5 text-white">
                <span>
                  <span className="block text-sm font-bold">{shot.title}</span>
                  <span className="mt-0.5 hidden text-[10px] text-white/70 lg:block">{shot.caption}</span>
                </span>
                <ZoomIn className="h-4 w-4 shrink-0 opacity-80" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {activeShot && activeIndex !== null && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeShot.title} — صورة مكبّرة`}
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <div className="w-full max-w-5xl">
            <div className="mb-3 flex items-center justify-between gap-3 text-white">
              <div>
                <p className="text-sm font-bold sm:text-base">{activeShot.title}</p>
                <p className="text-xs text-white/65 sm:text-sm">{activeShot.caption}</p>
              </div>
              <button
                type="button"
                onClick={close}
                autoFocus
                aria-label="إغلاق الصورة"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={activeShot.src}
              alt={`${activeShot.title} — ${activeShot.caption}`}
              className="max-h-[74vh] w-full rounded-[18px] border border-white/15 object-contain shadow-2xl"
            />
            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-white/75">
              <button
                type="button"
                onClick={previous}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 font-semibold text-white transition hover:bg-white/20"
              >
                السابق
              </button>
              <span className="font-cairo">
                {activeIndex + 1} / {SHOTS.length}
              </span>
              <button
                type="button"
                onClick={next}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 font-semibold text-white transition hover:bg-white/20"
              >
                التالي
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function DownloadSection() {
  const [copied, setCopied] = useState(false)
  const linuxCommand = `curl -LO ${DOWNLOADS.linuxDeb}\nsudo apt install ./Meridien-Core-linux-amd64.deb`

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(linuxCommand)
    } catch {
      // Fall back when the async clipboard API is unavailable or denied.
      const textarea = document.createElement('textarea')
      textarea.value = linuxCommand
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand('copy')
      } catch {
        // The command remains visible and selectable if copying is blocked.
      }
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section id="download" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-28">
      <div className="site-shell">
        <div className="reveal mx-auto max-w-2xl text-center">
          <span className="kicker">التحميل</span>
          <h2 className="mt-4 text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-[-0.04em]">
            جاهز على جهازك.
          </h2>
          <p className="mx-auto mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            كل النسخ مجانية ومفتوحة المصدر برخصة MIT. الأزرار تحت بتنزّل أحدث إصدار مباشرة من
            GitHub، وهتلاقي بصمات التحقق (SHA-256) في{' '}
            <a
              href={DOWNLOADS.checksums}
              className="font-semibold text-primary hover:underline"
            >
              ملف SHA256SUMS.txt
            </a>
            .
          </p>
        </div>

        <div className="reveal mt-10 grid gap-4 lg:grid-cols-3">
          <article className="flex flex-col rounded-[22px] border border-border bg-card/70 p-5 sm:p-6">
            <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[13px] border border-primary/20 bg-primary/10 text-primary">
              <Monitor className="h-5 w-5" />
            </span>
            <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Windows 10 / 11 · x64
            </p>
            <h3 className="mt-1 text-lg font-bold">مثبّت Windows</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              تثبيت للمستخدم الحالي من غير صلاحيات أدمن، ومعاه أداة تنزيل WebView2 لو الجهاز احتاجها.
            </p>
            <code className="mt-4 block overflow-x-auto rounded-xl border border-border bg-background/60 px-3 py-2 font-cairo text-[10px] text-muted-foreground" dir="ltr">
              Meridien-Core-windows-amd64-setup.exe
            </code>
            <a href={DOWNLOADS.windowsSetup} className="app-button mt-4 w-full">
              <Download className="h-4 w-4" />
              تحميل المثبّت
            </a>
          </article>

          <article className="flex flex-col rounded-[22px] border border-border bg-card/70 p-5 sm:p-6">
            <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[13px] border border-primary/20 bg-primary/10 text-primary">
              <Laptop className="h-5 w-5" />
            </span>
            <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Windows · من غير تثبيت
            </p>
            <h3 className="mt-1 text-lg font-bold">نسخة محمولة</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              ملف واحد يشتغل معاك مباشرة من أي فولدر، مناسب للتجربة أو تنقله على فلاشة.
            </p>
            <code className="mt-4 block overflow-x-auto rounded-xl border border-border bg-background/60 px-3 py-2 font-cairo text-[10px] text-muted-foreground" dir="ltr">
              Meridien-Core-windows-amd64-portable.exe
            </code>
            <a href={DOWNLOADS.windowsPortable} className="app-button app-button-outline mt-4 w-full">
              <Download className="h-4 w-4" />
              تحميل النسخة المحمولة
            </a>
          </article>

          <article className="flex flex-col rounded-[22px] border border-primary/30 bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[13px] border border-primary/20 bg-primary/10 text-primary">
                <Terminal className="h-5 w-5" />
              </span>
              <span className="app-badge app-badge-success">جديد</span>
            </div>
            <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Ubuntu 24.04+ · amd64
            </p>
            <h3 className="mt-1 text-lg font-bold">حزمة Ubuntu (.deb)</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              باكدج رسمية للنظام بتضيف اختصار وأيقونة في قائمة البرامج. بتحتاج GTK 3 وWebKitGTK 4.1.
            </p>
            <code className="mt-4 block overflow-x-auto rounded-xl border border-border bg-background/60 px-3 py-2 font-cairo text-[10px] text-muted-foreground" dir="ltr">
              Meridien-Core-linux-amd64.deb
            </code>
            <a href={DOWNLOADS.linuxDeb} className="app-button mt-4 w-full">
              <Download className="h-4 w-4" />
              تحميل حزمة Ubuntu
            </a>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-background/60 p-1.5 ps-3" dir="ltr">
              <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-cairo text-[10px] leading-relaxed text-muted-foreground">
                {linuxCommand}
              </code>
              <button
                type="button"
                onClick={copyCommand}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[10px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                aria-label="نسخ أمر التثبيت"
              >
                {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                {copied ? 'تم النسخ' : 'نسخ'}
              </button>
            </div>
          </article>
        </div>

        <div className="reveal mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-border px-5 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-start">
          <p>
            macOS وتوزيعات Linux التانية: تقدر تشغل ميريديان كور من السورس كود.{' '}
            <a
              href={`${GITHUB_REPO}/blob/main/docs/DEVELOPMENT.md`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              اقرأ دليل التطوير
            </a>
          </p>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary"
          >
            كل الإصدارات على GitHub
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-28">
      <div className="site-shell">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="reveal">
            <span className="kicker">الأسئلة الشائعة</span>
            <h2 className="mt-4 text-[clamp(1.9rem,4vw,2.8rem)] font-bold tracking-[-0.04em]">
              أسئلة قبل ما تبدأ.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              ميريديان كور أداة عملية ومباشرة. دي أوضح إجابات عن طريقة شغله وحدوده.
            </p>
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              وثائق المشروع الكاملة
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="reveal space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="faq-item group rounded-[18px] border border-border bg-card/70 px-5 py-4 transition-colors open:border-primary/30 open:bg-card"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm font-bold text-foreground sm:text-base">
                  {item.question}
                  <ChevronDown className="faq-chevron h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border/60 py-10">
      <div className="site-shell">
        <div className="flex flex-col justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <a href="#top" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-foreground text-background">
                <LogoMark className="h-5 w-5" />
              </span>
              <BrandWordmark className="text-lg" />
            </a>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              برنامج مكتبي بيساعدك تدير متجرك الصغير من جهازك، من غير نت ولا حسابات.
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3" aria-label="روابط التذييل">
            <div className="space-y-2">
              <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                الموقع
              </p>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block text-muted-foreground transition hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="space-y-2">
              <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                المشروع
              </p>
              <a href={GITHUB_REPO} target="_blank" rel="noreferrer" className="block text-muted-foreground transition hover:text-foreground">
                GitHub
              </a>
              <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="block text-muted-foreground transition hover:text-foreground">
                الإصدارات
              </a>
              <a href={DOCS_URL} target="_blank" rel="noreferrer" className="block text-muted-foreground transition hover:text-foreground">
                الوثائق
              </a>
              <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="block text-muted-foreground transition hover:text-foreground">
                رخصة MIT
              </a>
            </div>
            <div className="space-y-2">
              <p className="font-cairo text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                عن التطبيق
              </p>
              <p className="text-muted-foreground">الإصدار 0.1.0</p>
              <p className="text-muted-foreground">Windows · Ubuntu</p>
              <p className="text-muted-foreground">عربي · English</p>
            </div>
          </nav>
        </div>

        <div className="mt-9 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2.5">
            <img src={appIcon} alt="" className="h-6 w-6 rounded-[7px]" />
            <span>ميريديان كور — بياناتك بتفضل على جهازك.</span>
          </div>
          <p className="font-cairo text-[10px] tracking-[0.04em]">
            مبني بعناية · <span dir="ltr">Meridien Core</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  useScrollReveal()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <div className="min-h-screen overflow-x-clip">
      <a href="#main" className="skip-link">
        روح للمحتوى على طول
      </a>
      <Header />
      <main id="main">
        <Hero />
        <FeatureSection />
        <OrderDemoSection />
        <ScreenshotGallery />
        <DownloadSection />
        <FaqSection />
      </main>
      <Footer />
      {reducedMotion && (
        <span className="sr-only" aria-live="polite">
          تقليل الحركة مفعّل؛ نتيجة محاكاة الأوردر هتظهر علطول لما تدوس على زرار إنشاء الطلب.
        </span>
      )}
    </div>
  )
}
