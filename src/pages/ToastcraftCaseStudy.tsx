import { useState, type ReactNode } from 'react'
import type { DesignName, ToastApi } from 'toastcraft'
import { CaseStudyLayout, Section, Code, CodeBlock } from '../components/case-study/CaseStudyLayout'
import { Diagram, Box, Arrow } from '../components/case-study/diagram'
import { button, textLink } from '../components/case-study/styles'

const repo = 'https://github.com/AnantDuhan/toastcraft'

const designs: DesignName[] = [
  'minimal', 'pastel', 'glass', 'neon', 'brutalist', 'material', 'island', 'terminal',
  'classic', 'gradient', 'outline', 'paper', 'neumorphic', 'stripe', 'editorial',
]

let toaster: ToastApi | undefined

/** toastcraft loads on the first press, so readers who don't press anything don't download it. */
async function getToaster() {
  if (!toaster) {
    const [{ createToaster }, { allDesigns }] = await Promise.all([import('toastcraft'), import('toastcraft/designs')])
    toaster ??= createToaster({ designs: allDesigns, position: 'bottom-right', theme: 'light', duration: 8000 })
  }
  return toaster
}

function TryIt() {
  const [design, setDesign] = useState<DesignName>('brutalist')

  async function deleteMessage() {
    const toast = await getToaster()
    toast('Message deleted', {
      design,
      actions: [{ label: 'Undo', onClick: () => toast.success('Message restored', { design }) }],
    })
  }

  async function failUpload() {
    const toast = await getToaster()
    toast.error('Upload failed', { design, description: 'The file is larger than 10 MB.' })
  }

  async function saveReport() {
    const toast = await getToaster()
    const saving = new Promise(done => setTimeout(done, 1800))
    toast.promise(saving, { loading: 'Saving report…', success: 'Report saved', error: "Couldn't save" }, { design })
  }

  return (
    <div className="flex max-w-3xl flex-wrap items-end gap-3 rounded-[14px] bg-deep p-4 sm:p-6">
      <label className="text-[16px] text-soft">
        <span className="mb-1 block">Design</span>
        <select value={design} onChange={event => setDesign(event.target.value)}
          className="min-h-[48px] rounded-[10px] border-2 border-cream bg-ground px-3 text-[17px] font-bold text-cream">
          {designs.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <button type="button" className={button} onClick={deleteMessage}>Delete a message</button>
      <button type="button" className={button} onClick={failUpload}>Fail an upload</button>
      <button type="button" className={button} onClick={saveReport}>Save a report</button>
    </div>
  )
}

function ArchitectureDiagram() {
  return (
    <Diagram
      title="toastcraft architecture"
      desc="Angular apps use ngx-toastcraft, which adds a provider, a service and an HTTP error handler on top of the toastcraft core. React, Vue and plain JavaScript use the core directly. Designs live in a separate file, and only the ones you import are loaded into the core. On the page, the core creates the toasts, a hidden live region for screen readers and one style tag."
      viewBox="0 0 900 448" minWidth={760} start={0.5}
      caption="Highlighted parts come from the two packages on npm. There's also a script-tag build with every design.">
      <Box x={20} y={16} w={250} h={60} title="Angular app" />
      <Box x={325} y={16} w={250} h={60} title="React, Vue or plain JavaScript" />

      <Box x={20} y={126} w={250} title="ngx-toastcraft" sub="service, provider, HTTP errors" accent />
      <Box x={630} y={126} w={250} title="toastcraft/designs" sub="14 more looks" accent />
      <Box x={325} y={232} w={250} h={76} title="toastcraft" sub="queue, clock, focus, announcements" accent />

      <Box x={20} y={368} w={250} title="Toasts" sub="what you see" />
      <Box x={325} y={368} w={250} title="Hidden live region" sub="what a screen reader reads" />
      <Box x={630} y={368} w={250} title="One style tag" sub="only the looks you loaded" />

      <Arrow d="M145 76 L145 122" />
      <Arrow d="M450 76 L450 228" />
      <Arrow d="M145 190 L145 270 L321 270" />
      <Arrow d="M755 190 L755 270 L579 270" label="the ones you import" lx={667} ly={290} />

      <path d="M450 308 L450 334 M145 334 L755 334" fill="none" strokeWidth={1.5} className="stroke-soft/70" />
      {[145, 450, 755].map(x => <Arrow key={x} d={`M${x} 334 L${x} 364`} />)}
    </Diagram>
  )
}

const sizes = [
  { name: 'ngx-toastcraft', version: '0.4.1', kb: 11.0 },
  { name: 'ngx-toastr', version: '20.0.5', kb: 18.4 },
  { name: 'ngx-sonner', version: '3.1.0', kb: 25.2 },
  { name: '@ngxpert/hot-toast', version: '7.0.0', kb: 31.2 },
]

function SizeChart() {
  const widest = Math.max(...sizes.map(({ kb }) => kb))
  return (
    <figure>
      <ul className="space-y-4 rounded-[14px] bg-deep p-4 sm:p-6">
        {sizes.map(({ name, version, kb }) => (
          <li key={name}>
            <strong>{name}</strong> <span className="text-soft">{version}</span>
            <div className="mt-1 flex items-center gap-3">
              <div className={`h-6 rounded-r-[4px] ${name === 'ngx-toastcraft' ? 'bg-accent' : 'bg-soft/45'}`}
                style={{ width: `${(kb / widest) * 75}%` }} />
              <span className="font-bold">{kb.toFixed(1)} KB</span>
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-[16px] text-soft">
        Added to an Angular 22.3 production build: JavaScript and CSS, gzipped. Measured on 23 December 2026 with the
        packages on npm.
      </figcaption>
    </figure>
  )
}

const audit: { check: string; how: string; before: string; after: string }[] = [
  {
    check: 'axe-core, WCAG 2.2 AA',
    how: '15 designs, light and dark, 6 types of toast',
    before: '27 violations',
    after: '0 violations',
  },
  {
    check: 'Text contrast',
    how: 'measured against the pixels behind the text',
    before: '65 of 720 fail',
    after: '0 of 720 fail',
  },
  {
    check: 'Keyboard, focus and announcements',
    how: 'with real key presses in a browser',
    before: '5 of 17 pass',
    after: '17 of 17 pass',
  },
]

function AuditTable() {
  return (
    <figure>
      <table className="w-full max-w-3xl border-collapse text-left [&_td]:border-t-[1.5px] [&_td]:border-cream/15 [&_td]:py-3
        [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4">
        <thead>
          <tr><th>Check</th><th>0.2.1</th><th>0.3.0</th></tr>
        </thead>
        <tbody>
          {audit.map(({ check, how, before, after }) => (
            <tr key={check}>
              <td><strong className="block">{check}</strong><span className="text-[16px] text-soft">{how}</span></td>
              <td>{before}</td>
              <td className="font-bold">{after}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-3 text-[16px] text-soft">
        Run again on 23 December 2026, in Chrome, on both versions from npm.
      </figcaption>
    </figure>
  )
}

function AnnouncementDiagram() {
  return (
    <Diagram
      title="How the first toast is announced"
      desc="In version 0.2.1, showing a toast adds the live region and its text together, and a screen reader often skips them. In version 0.3.0 an empty live region goes in first, the text follows 100 milliseconds later, and it's read out."
      viewBox="0 0 900 258" minWidth={760}
      caption="Same toast, same words. Only the order changed.">
      <text x={20} y={28} className="fill-soft text-[15px] font-bold">Version 0.2.1</text>
      <Box x={20} y={42} w={185} title="You show a toast" />
      <Box x={245} y={42} w={410} title="Live region and text arrive together" />
      <Box x={695} y={42} w={185} title="Often skipped" />
      <Arrow d="M205 74 L241 74" />
      <Arrow d="M655 74 L691 74" />

      <text x={20} y={160} className="fill-soft text-[15px] font-bold">Version 0.3.0</text>
      <Box x={20} y={174} w={185} title="You show a toast" />
      <Box x={245} y={174} w={185} title="Empty live region" sub="nothing to read yet" accent />
      <Box x={470} y={174} w={185} title="Text goes in" sub="100 ms later" accent />
      <Box x={695} y={174} w={185} title="Read out" />
      <Arrow d="M205 206 L241 206" />
      <Arrow d="M430 206 L466 206" />
      <Arrow d="M655 206 L691 206" />
    </Diagram>
  )
}

function KeyboardDiagram() {
  return (
    <Diagram
      title="To a toast and back with the keyboard"
      desc="From a button on the page, Alt and T moves focus to the newest toast, and its clock stops. Enter on a button in it, or Escape, closes the toast, and focus goes back to the button on the page."
      viewBox="0 0 900 152" minWidth={740}
      caption="Enter presses the toast's first button. Escape just closes it.">
      <Box x={20} y={20} w={220} title="A button on your page" />
      <Box x={340} y={20} w={220} title="The newest toast" sub="its clock stops" accent />
      <Box x={690} y={20} w={190} title="Toast closes" />
      <Arrow d="M240 52 L336 52" label="Alt+T" lx={288} ly={42} />
      <Arrow d="M560 52 L686 52" label="Enter or Escape" lx={624} ly={42} />
      <Arrow d="M785 84 L785 132 L130 132 L130 88" label="focus goes back to where it was" lx={457} ly={123} />
    </Diagram>
  )
}

function ClockDiagram() {
  return (
    <Diagram
      title="The life of a toast"
      desc="A toast can wait in a queue, then it's on screen with its clock running. Any reason to pause stops the clock. When no reasons are left, the clock carries on with the time it had left. The toast leaves when its time is up, or when it's closed by hand."
      viewBox="0 0 900 230" minWidth={740} start={0.5}
      caption="Queueing is optional. By default a sixth toast pushes out the oldest one instead.">
      <Box x={20} y={20} w={200} title="Queued" sub="too many on screen" />
      <Box x={340} y={20} w={220} title="On screen" sub="its clock is running" accent />
      <Box x={690} y={20} w={190} title="Gone" />
      <Box x={340} y={146} w={220} title="Paused" sub="for one reason or more" />
      <Arrow d="M220 52 L336 52" label="room for it" lx={278} ly={42} />
      <Arrow d="M560 52 L686 52" label="time's up" lx={623} ly={42} />
      <Arrow d="M410 84 L410 142" label="a reason to pause" lx={400} ly={118} anchor="end" />
      <Arrow d="M490 146 L490 88" label="no reasons left" lx={500} ly={118} anchor="start" />
      <Arrow d="M560 178 L785 178 L785 88" label="closed by hand" lx={672} ly={169} />
    </Diagram>
  )
}

function MigrationDiagram() {
  return (
    <Diagram
      title="What the migration does with each call"
      desc="The command reads your code as a syntax tree and looks at each use of ngx-toastr. What's safe to change is rewritten, with the arguments flipped and the options renamed. The rest is left alone, marked with a TODO comment and listed for you with its file and line."
      viewBox="0 0 900 214" minWidth={760}
      caption="Run it on a clean git tree, so you can read the whole diff.">
      <Box x={20} y={75} w={190} title="Your code" sub="read as a syntax tree" />
      <Box x={262} y={75} w={170} title="Safe to change?" accent />
      <Box x={500} y={16} w={210} title="Rewritten" sub="arguments and options" />
      <Box x={500} y={134} w={210} title="Left alone" sub="marked with a TODO" />
      <Box x={752} y={134} w={128} title="Your list" sub="file and line" />
      <Arrow d="M210 107 L258 107" />
      <Arrow d="M432 95 L464 95 L464 48 L496 48" label="yes" lx={455} ly={66} anchor="end" />
      <Arrow d="M432 119 L464 119 L464 166 L496 166" label="no" lx={455} ly={157} anchor="end" />
      <Arrow d="M710 166 L748 166" />
    </Diagram>
  )
}

function Key({ children }: { children: ReactNode }) {
  return <kbd className="whitespace-nowrap rounded border border-cream/40 px-1.5 font-sans text-[0.9em]">{children}</kbd>
}

export default function ToastcraftCaseStudy() {
  return (
    <CaseStudyLayout
      about="Case study of my notification library on npm"
      title="toastcraft: measured, not claimed"
      intro={
        <>
          <p>
            toastcraft shows notifications on a web page. It has fifteen designs, no dependencies and an adapter for
            Angular. Any library can say it's small and accessible. This is how I measured both, what failed the first
            time, and what still isn't proven.
          </p>
          <p className="mt-7 flex flex-wrap gap-3">
            <a href="https://toastcraft.netlify.app" className={button}>Open the playground</a>
            <a href="https://www.npmjs.com/package/toastcraft" className={button}>See it on npm</a>
            <a href={repo} className={button}>Read the code</a>
          </p>
        </>
      }
      stack={['TypeScript', 'Angular', 'RxJS', 'Angular schematics', 'tsdown', 'Vitest', 'Playwright', 'axe-core',
        'GitHub Actions']}
      next={{ label: 'Unified Desk: one front door for five platforms', href: '/case-studies/unified-desk' }}>

      <Section title="Try one here">
        <p>
          These are real toasts from the package on npm. Delete a message, then press <Key>Alt+T</Key>, or{' '}
          <Key>Option+T</Key> on a Mac. The keyboard moves to the toast and its clock stops. <Key>Escape</Key> closes it
          and puts you back where you were. On a phone, swipe it away instead.
        </p>
        <TryIt />
      </Section>

      <Section title="How it fits together">
        <p>
          The core is plain TypeScript and the DOM, so it works with any framework. Everything around it is optional.
        </p>
        <ArchitectureDiagram />
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>A design is only CSS.</strong> A toast behaves the same way whichever look it wears, so a fix in the
            core reaches all fifteen.
          </li>
          <li>
            <strong>The Angular adapter adds what Angular apps expect:</strong> a provider, a service to inject and your
            own components inside a toast. Its HTTP handler shows one toast when ten requests fail offline, not ten.
          </li>
          <li>
            <strong>A countdown never makes Angular re-render.</strong> The adapter runs toast timers outside its change
            detection.
          </li>
        </ul>
      </Section>

      <Section title="Small: what it adds to an app">
        <p>
          The benchmark builds the same small Angular app without a toast library, then with each one, set up the way
          its own README says. The difference is what the library costs. It then opens every build in a browser, to
          check that the toast really appears.
        </p>
        <SizeChart />
        <p>
          ngx-toastr's newest version only supports Angular 21, so Angular 22 might not be fair to it. Measured on 21,
          ngx-toastcraft is still 37% smaller, against 40% on 22.
        </p>
        <p>
          Every app used to ship all fifteen designs. Now each one is a plain object in a separate file, and bundlers
          drop the ones you don't import. A design costs 0.1 to 0.5 KB, and the Angular total fell from 12.7 KB to 11.0.
        </p>
        <CodeBlock>{`import { createToaster } from 'toastcraft'
import { glass } from 'toastcraft/designs'

const toast = createToaster({ designs: [glass], design: 'glass' })`}</CodeBlock>
        <p><a href={`${repo}/tree/main/bench/size`} className={textLink}>Run the size benchmark yourself</a></p>
      </Section>

      <Section title="Accessible: the audit it failed">
        <p>Version 0.2.1 already said "Accessible" in its README. Then I audited it.</p>
        <AuditTable />
        <p>
          axe can't judge text over gradients, blur or textures. So a second script hides the text, takes a picture of
          what's behind it, and compares the text's colour with the pixels there.
        </p>
        <p><a href={`${repo}/blob/main/ACCESSIBILITY.md`} className={textLink}>Read the full audit, with every fix</a></p>
      </Section>

      <Section title="Why the first toast could go unheard">
        <p>
          Screen readers watch parts of a page called live regions, and read out what changes in them. In 0.2.1 the
          region arrived with the text already in it. Many screen readers skip that, so the first toast after a page
          load could be missed. Now an empty region goes in first, and the text follows.
        </p>
        <AnnouncementDiagram />
      </Section>

      <Section title="There and back with the keyboard">
        <p>
          In 0.2.1 the only way to reach a toast was to tab through the whole page, which often took longer than the
          toast stayed up. Closing one dropped you back at the top. Now a shortcut goes straight there, and closing the
          toast returns you to where you were.
        </p>
        <KeyboardDiagram />
        <p>
          The shortcut looks at which key was pressed, not which character came out, because <Key>Option+T</Key> types a
          † on a Mac.
        </p>
      </Section>

      <Section title="One clock, five ways to stop it">
        <p>
          A toast waits while the mouse is on it, while the keyboard is in it, while you drag it, while you hover over
          its stack, and while you're in another window. These overlap. If you move the mouse off a toast that the
          keyboard is still in, it mustn't start counting again.
        </p>
        <ClockDiagram />
        <p>
          So each toast keeps a set of reasons to wait, and its clock only starts again when the set is empty. This is
          the heart of it, shortened:
        </p>
        <CodeBlock>{`private resume(toast: ToastRecord, reason: string) {
  if (!toast.pauses.delete(reason) || toast.pauses.size > 0) return
  this.runTimer(toast) // with the time it had left
}`}</CodeBlock>
      </Section>

      <Section title="Moving from ngx-toastr in one command">
        <p>
          ngx-toastr takes the message first and the title second. toastcraft takes the title first. Nobody wants to
          flip every call in an app by hand, so there's a command for it:
        </p>
        <CodeBlock>ng generate ngx-toastcraft:migrate</CodeBlock>
        <p>It turns the first line into the second:</p>
        <CodeBlock>{`this.toastr.success('Profile updated.', 'Saved', { timeOut: 3000 })

this.toastr.success('Saved', { description: 'Profile updated.', duration: 3000 })`}</CodeBlock>
        <p>
          It reads the code as a syntax tree instead of searching for text, so it knows which calls belong to ngx-toastr.
          When it isn't sure, it leaves the code alone and tells you. Running it a second time changes nothing.
        </p>
        <MigrationDiagram />
      </Section>

      <Section title="The release that shipped old code">
        <p>
          ngx-toastcraft 0.4.0 was meant to bring all of this to Angular. What went to npm had been built before the
          changes went in. It installed, it showed toasts, and nothing failed. It also added 12.7 KB instead of 11.0, and
          had none of the accessibility fixes. Version 0.4.1 replaced it five and a half hours later.
        </p>
        <p>That's why the numbers on this page come from the packages on npm, and not from the code in the repo.</p>
      </Section>

      <Section title="What isn't proven yet">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Nobody has listened to it.</strong> The checks show that the right text is there to be read. They can't
            show what VoiceOver or NVDA says out loud. That takes a person, and it hasn't been done.
          </li>
          <li>
            <strong>The audit has a blind spot.</strong> Three designs draw a word with CSS, and neither axe nor the
            contrast script looks at those. In the light <Code>editorial</Code> design, "Success" and "Warning" only
            reach 3.2:1 and 3.1:1, where the minimum is 4.5:1. Both need a darker colour.
          </li>
          <li>
            <strong>The audit doesn't run by itself.</strong> The tests run on every push to main, but the size and
            accessibility checks are run by hand. A change could undo them and nothing would turn red.
          </li>
          <li>
            <strong>Contrast was measured on plain pages.</strong> <Code>glass</Code> is see-through, so a busy photo
            behind it can make the text harder to read.
          </li>
        </ul>
      </Section>
    </CaseStudyLayout>
  )
}
