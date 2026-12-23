import { CaseStudyLayout, Section, Code } from '../components/case-study/CaseStudyLayout'
import { Diagram, Box, Arrow } from '../components/case-study/diagram'

function ArchitectureDiagram() {
  return (
    <Diagram
      title="Unified Desk architecture"
      desc="Users work in the Unified Desk Angular app. Its Node.js backend consolidates ticket workflows from five platforms through the CitiBot API."
      viewBox="0 0 900 190" minWidth={700}
      caption="Simplified. Internal hostnames and platform names are omitted.">
      {/* stacked cards suggest several platforms behind one box */}
      <rect x={728} y={52} width={150} height={64} rx={12} strokeWidth={1.5}
        className="fill-ground stroke-soft/40" />
      <rect x={722} y={58} width={150} height={64} rx={12} strokeWidth={1.5}
        className="fill-ground stroke-soft/40" />
      <Box x={20}  y={64} w={160} title="Users" sub="one place to work" />
      <Box x={230} y={64} w={170} title="Unified Desk" sub="Angular frontend" accent />
      <Box x={450} y={64} w={170} title="UD backend" sub="Node.js API" />
      <Box x={716} y={64} w={150} title="5 platforms" sub="ticket workflows" />
      <Arrow d="M180 96 L226 96" />
      <Arrow d="M400 96 L446 96" label="REST" lx={423} ly={86} />
      <Arrow d="M620 96 L712 96" label="CitiBot API" lx={666} ly={86} />
    </Diagram>
  )
}

function OutageBannerDiagram() {
  return (
    <Diagram
      title="Outage banner flow"
      desc="A team files an outage request through a GitHub issue form. Designated approvers approve it. The Unified Desk backend polls GitHub for approved, open outage issues, and the frontend shows a banner for each one until the issue is closed."
      viewBox="0 0 960 240" minWidth={780}
      caption="GitHub holds the request, the approval and the history; Unified Desk only reads it.">
      <Box x={20}  y={40} w={170} title="Outage request" sub="GitHub issue form" />
      <Box x={240} y={40} w={170} title="Approval" sub="designated approvers" />
      <Box x={460} y={40} w={200} title="Approved + open issue" sub="GitHub" />
      <Box x={460} y={156} w={200} title="UD backend" sub="polls GitHub" accent />
      <Box x={740} y={156} w={200} title="Outage banner" sub="shown until the issue closes" />

      <Arrow d="M190 72 L236 72" />
      <Arrow d="M410 72 L456 72" />
      <Arrow d="M560 152 L560 108" label="poll" lx={572} ly={134} anchor="start" />
      <Arrow d="M660 188 L736 188" />
    </Diagram>
  )
}

function ScalingDiagram() {
  return (
    <Diagram
      title="The plan to scale Unified Desk"
      desc="The API puts tickets on Kafka and a ticket worker passes them to the CitiBot API and the five platforms. A sync worker copies ticket status back into MongoDB, which the API reads. An outage listener shares banners through Redis, and AI answers run as a separate service. Tracing covers every part."
      viewBox="0 0 900 604" minWidth={720}
      caption="The plan, not the system that runs today. Highlighted parts are new.">
      <Box x={325} y={16} w={250} h={48} title="Angular app" />

      <Box x={20} y={112} w={250} title="Outage listener" sub="one link to GitHub" accent />
      <Box x={325} y={112} w={250} title="API" sub="two or more copies" />
      <Box x={630} y={112} w={250} title="AI answers" sub="slow, so kept apart" accent />

      <Box x={20} y={224} w={250} title="Redis" sub="cache, sessions and outage banners" />
      <Box x={325} y={224} w={250} title="MongoDB" sub="tickets and tool list" />
      <Box x={630} y={224} w={250} title="Kafka" sub="ticket events" />

      <Box x={325} y={336} w={250} title="Sync worker" sub="copies status back" accent />
      <Box x={630} y={336} w={250} title="Ticket worker" sub="retries and limits" accent />

      <Box x={325} y={448} w={555} h={48} title="CitiBot API and the five platforms" />
      <Box x={20} y={540} w={860} h={48} title="Tracing and metrics across all of it" accent />

      <Arrow d="M450 64 L450 108" />
      <Arrow d="M575 144 L626 144" />
      <Arrow d="M110 176 L110 220" />
      <Arrow d="M400 176 L400 200 L200 200 L200 220" />
      <Arrow d="M450 176 L450 220" />
      <Arrow d="M500 176 L500 200 L755 200 L755 220" />
      <Arrow d="M755 288 L755 332" />
      <Arrow d="M755 400 L755 444" />
      <Arrow d="M450 448 L450 404" />
      <Arrow d="M450 336 L450 292" />
    </Diagram>
  )
}

export default function UnifiedDeskCaseStudy() {
  return (
    <CaseStudyLayout
      about="Case study of an internal tool at Bosch"
      title="Unified Desk: one front door for five platforms"
      intro={
        <p>
          Ticket workflows were spread across five separate platforms. Unified Desk brings them together behind a
          single Angular app and a Node.js backend that talks to those platforms through the CitiBot API, so
          users work in one place instead of five.
        </p>
      }
      stack={['Angular', 'TypeScript', 'Node.js', 'MongoDB', 'Kafka', 'Redis', 'REST APIs', 'CitiBot API', 'GitHub Issues', 'GitHub issue forms']}
      next={{ label: 'FossLens: getting new vulnerabilities to the people who own the code', href: '/case-studies/fosslens' }}>

      <ArchitectureDiagram />

      <Section title="Outage banners without an admin screen">
        <p>
          Outage banners tell Unified Desk users when one of the PMT tools is down. There's no admin screen for
          them: outages are requested through a GitHub issue form and approved by a small set of designated
          approvers. The backend polls GitHub for approved, open outage
          issues and the frontend shows a banner for each one.
        </p>
        <OutageBannerDiagram />
        <p>
          The request, the approval and the full history all live on the GitHub issue, and ending an outage is
          just closing it.
        </p>
      </Section>

      <Section title="How I'd scale it next">
        <p>
          Unified Desk runs on MongoDB, and I've already added Kafka and Redis to it. More servers wouldn't be enough
          on their own. Every ticket goes through the CitiBot API, so extra copies of the backend would only send it
          more calls at once. This is the design I'd build next, around that limit.
        </p>
        <ScalingDiagram />
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Nobody waits for CitiBot.</strong> The API puts a ticket on Kafka and answers straight away. A
            worker passes it on, with retries, a dead-letter queue and a call limit for each platform, so one slow
            platform can't hold up the other four.
          </li>
          <li>
            <strong>A retry can't create a second ticket.</strong> Each ticket gets its own ID before it's sent, so a
            retry after a timeout can be matched to the first attempt.
          </li>
          <li>
            <strong>Pages read from MongoDB.</strong> A sync worker copies ticket status back, so opening a page
            doesn't depend on five platforms answering.
          </li>
          <li>
            <strong>One process asks GitHub about outages.</strong> With several copies of the backend, each would poll
            and they could show different banners. One listener asks, and shares the answer through Redis.
          </li>
          <li>
            <strong>AI answers run on their own.</strong> They take seconds and have their own limits, and the ticket
            form has to work when they fail.
          </li>
        </ul>
        <p>
          I'd leave out Kubernetes, an API gateway and a search engine for now. There's one API, a handful of
          processes, and a list of tools small enough for the browser to filter.
        </p>
        <p>
          Tracing comes first, because a gain needs a before number. I'd record how long the slowest 5% of ticket
          submissions take, how far behind the queue runs and how many tickets are created twice, then change one part
          at a time.
        </p>
      </Section>

      <Section title="Debugging a field that went missing">
        <p>
          Automated issue-report emails were arriving without a <Code>reportedFrom</Code> value, the field
          that records where in the app a problem was reported. It wasn't one bug. The dialog is opened from several
          places in the UI, and the causes were spread across them: enum values that didn't match between call
          sites, dialogs being opened with the wrong arguments, and stale build bundles that made fixes look like
          they hadn't worked.
        </p>
        <p>
          Tracing every entry point into the dialog, instead of patching the first one that failed, is what made it
          possible to fix all of them.
        </p>
      </Section>

      <Section title="Keeping the build healthy">
        <p>
          I also resolved Angular build failures in the frontend caused by <Code>prosemirror-model</Code> resolving
          to conflicting versions, which had to be reconciled with npm <Code>overrides</Code>.
        </p>
      </Section>
    </CaseStudyLayout>
  )
}
