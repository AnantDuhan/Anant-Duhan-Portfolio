import type { ReactNode } from 'react'

const NAV = [
  { label: 'Work', href: '/#work' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Contact', href: '/#contact' },
]

const gutter = 'px-[clamp(18px,5vw,88px)]'
const textLink = 'underline decoration-[1.5px] underline-offset-[0.2em] hover:text-amber'

export function CaseStudyLayout({ about, title, intro, stack, next, children }: {
  about: string
  title: string
  intro: ReactNode
  stack: string[]
  next?: { label: string; href: string }
  children: ReactNode
}) {
  return (
    <>
      <header className={`flex items-center gap-x-7 py-4 ${gutter}`}>
        <a href="/" className="mr-auto text-[20px] font-bold hover:text-amber">Anant Duhan</a>
        <nav aria-label="Main" className="hidden gap-[26px] md:flex">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} className="inline-flex min-h-[44px] items-center hover:text-amber hover:underline">
              {label}
            </a>
          ))}
        </nav>
        <a href="/resume.pdf"
          className="inline-flex min-h-[48px] items-center rounded-[10px] border-2 border-cream px-5 text-[17px] font-bold
            hover:bg-cream hover:text-ground">
          Resume (PDF)
        </a>
      </header>

      <main className={`pb-20 pt-10 lg:pt-20 ${gutter}`}>
        <article className="mx-auto max-w-5xl">
          <p className="mb-4 text-soft">{about}</p>
          <h1 className="max-w-4xl text-balance font-display text-[clamp(38px,5.4vw,72px)] leading-[1.04]">{title}</h1>
          <div className="mt-8 max-w-2xl text-pretty text-[20px] leading-[1.55]">{intro}</div>

          <div className="mt-12 space-y-14">
            {children}
            <Section title="Stack">
              <p>{stack.join(', ')}</p>
            </Section>
          </div>

          <p className="mt-16 max-w-2xl border-t-[1.5px] border-cream/25 pt-7">
            {next && <>Read next: <a href={next.href} className={textLink}>{next.label}</a>, or </>}
            <a href="/#more" className={textLink}>{next ? 'go back to the house' : 'Back to the house'}</a>.
          </p>
        </article>
      </main>
    </>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 max-w-2xl text-balance font-display text-[34px] leading-[1.1]">{title}</h2>
      <div className="space-y-5 text-pretty [&>p]:max-w-2xl [&>ul]:max-w-2xl">{children}</div>
    </section>
  )
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-deep px-1.5 py-0.5 font-mono text-[0.86em]">{children}</code>
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="max-w-3xl overflow-x-auto rounded-[14px] bg-deep p-4 font-mono text-[15px] leading-[1.65] sm:p-6">
      <code>{children}</code>
    </pre>
  )
}
