import { CaseStudyLayout, Section, CodeBlock } from '../components/case-study/CaseStudyLayout'
import { Diagram, Box, Arrow, Lifeline, Message } from '../components/case-study/diagram'
import storePicture from './maison-store.webp'

const repo = 'https://github.com/AnantDuhan/MAISON-Order-Planning'
// One fixed version of the code, so each link keeps opening the test it names.
const code = `${repo}/blob/7d7a775dbe6282686da9addae18429cbfd0d094c/backend`

const textLink = 'underline decoration-[1.5px] underline-offset-[0.2em] hover:text-amber'
const button = `inline-flex min-h-[48px] items-center rounded-[10px] border-2 border-cream px-5 text-[17px] font-bold
  hover:bg-cream hover:text-ground`

function ArchitectureDiagram() {
  return (
    <Diagram
      title="MAISON architecture"
      desc="The shopper's browser loads a React app from Netlify, which passes API calls to a Node.js and Express server on Render. Live updates go straight between the browser and the API. The shopper pays Cashfree directly. The API starts and checks each payment with Cashfree, and Cashfree calls the API back when one is paid. cron-job.org starts the scheduled jobs. The API keeps stock, holds and orders in MongoDB, uses Redis for caching and rate limits, stores photos in Amazon S3, sends email through Resend and writes review summaries with Gemini."
      viewBox="0 0 900 464" minWidth={760} start={0.5}
      caption="Highlighted parts take part in selling the last lamp. Sign-in is left out.">
      <Box x={325} y={16} w={250} h={60} title="Shopper's browser" sub="React app" />
      <Box x={650} y={16} w={230} h={60} title="Cashfree" sub="takes the payment" accent />
      <Box x={325} y={126} w={250} h={60} title="Netlify" sub="serves the app" />
      <Box x={20} y={254} w={230} h={60} title="cron-job.org" sub="starts the scheduled jobs" accent />
      <Box x={325} y={236} w={250} h={72} title="API on Render" sub="Node.js and Express" accent />

      <Box x={20} y={384} w={160} title="MongoDB" sub="stock, holds, orders" accent />
      <Box x={195} y={384} w={160} title="Redis" sub="cache, rate limits" />
      <Box x={370} y={384} w={160} title="Amazon S3" sub="product photos" />
      <Box x={545} y={384} w={160} title="Resend" sub="emails, invoices" />
      <Box x={720} y={384} w={160} title="Gemini" sub="review summaries" />

      <Arrow d="M450 76 L450 122" />
      <Arrow d="M575 46 L646 46" label="pays" lx={611} ly={37} />
      <Arrow d="M450 186 L450 232" label="/api" lx={461} ly={213} anchor="start" />
      <Arrow d="M325 46 L286 46 L286 256 L321 256" label="live updates" lx={277} ly={151} anchor="end" dashed />
      <Arrow d="M250 286 L321 286" />
      <Arrow d="M720 76 L720 258 L579 258" label="webhook: it's paid" lx={710} ly={161} anchor="end" />
      <Arrow d="M575 288 L810 288 L810 80" label="starts and checks the payment" lx={692} ly={307} />

      <path d="M450 308 L450 346 M100 346 L800 346" fill="none" strokeWidth={1.5} className="stroke-soft/70" />
      {[100, 275, 450, 625, 800].map(x => <Arrow key={x} d={`M${x} 346 L${x} 380`} />)}
    </Diagram>
  )
}

function RaceDiagram() {
  const A = 110, B = 300, S = 540, M = 780
  return (
    <Diagram
      title="Two shoppers, one lamp"
      desc="Shoppers A and B press Pay at the same moment. The API sends MongoDB one update for each: take one lamp, if one is left. The first update takes it. The second finds nothing to take. The API tells A the lamp is held and to pay, and tells B it's sold out."
      viewBox="0 0 880 414" minWidth={740}
      caption="Both requests reach MongoDB, but only one can find a lamp left.">
      <Lifeline x={A} label="Shopper A" bottom={376} />
      <Lifeline x={B} label="Shopper B" bottom={376} />
      <Lifeline x={S} label="API" bottom={376} accent />
      <Lifeline x={M} label="MongoDB" sub="1 lamp left" bottom={376} accent />

      <Arrow d={`M${A + 4} 102 L${S - 6} 102`} label="Pay" lx={(A + B) / 2} ly={95} />
      <Arrow d={`M${B + 4} 134 L${S - 6} 134`} label="Pay" lx={(B + S) / 2} ly={127} />
      <Message from={S} to={M} y={170} label="A: take 1, if 1 is left" />
      <Message from={S} to={M} y={202} label="B: take 1, if 1 is left" />
      <Message from={M} to={S} y={242} label="A: taken, 0 left" dashed />
      <Message from={M} to={S} y={274} label="B: nothing to take" dashed />
      <Arrow d={`M${S - 4} 312 L${A + 6} 312`} label="it's held for you, go and pay" lx={(B + S) / 2} ly={305} dashed />
      <Arrow d={`M${S - 4} 344 L${B + 6} 344`} label="sold out" lx={(B + S) / 2} ly={337} dashed />

      <text x={A} y={402} textAnchor="middle" className="fill-cream text-[16px] font-bold">Gets the lamp</text>
      <text x={B} y={402} textAnchor="middle" className="fill-cream text-[16px] font-bold">Pays nothing</text>
    </Diagram>
  )
}

function HoldDiagram() {
  return (
    <Diagram
      title="The life of one lamp"
      desc="A lamp on sale becomes held when a shopper presses Pay. If the payment goes through, it's sold. If it isn't paid in time, or the shopper starts again, it goes back on sale. If the money arrives after the hold has ended and a lamp is still on sale, that one is sold to them."
      viewBox="0 0 900 228" minWidth={740}
      caption="In the code, a hold is active, consumed or released.">
      <Box x={20} y={92} w={220} title="On sale" sub="anyone can buy it" />
      <Box x={340} y={92} w={220} title="Held" sub="for one shopper, 30 minutes" accent />
      <Box x={660} y={92} w={220} title="Sold" sub="one order for one payment" />

      <Arrow d="M240 124 L336 124" label="press Pay" lx={288} ly={114} />
      <Arrow d="M560 124 L656 124" label="paid" lx={608} ly={114} />
      <Arrow d="M450 156 L450 212 L130 212 L130 160" label="not paid in time, or started again" lx={290} ly={203} />
      <Arrow d="M130 92 L130 34 L770 34 L770 88" label="paid after the hold ended, and one is still on sale" lx={450} ly={25} dashed />
    </Diagram>
  )
}

function ReportsDiagram() {
  return (
    <Diagram
      title="Four reports, one order"
      desc="The shopper's browser, the return link, Cashfree's webhook and the expiry job can each report a payment. All four lead to the same three steps: ask Cashfree whether it's paid in full, take the held lamp, and create the order. The order then sends one email with the invoice."
      viewBox="0 0 900 340" minWidth={760}
      caption="If two reports arrive together, one creates the order and the other gets the same order back.">
      <Box x={20} y={16} w={220} h={62} title="Browser" sub="the shopper comes back" />
      <Box x={20} y={98} w={220} h={62} title="Return link" sub="they left the page to pay" />
      <Box x={20} y={180} w={220} h={62} title="Webhook" sub="Cashfree calls the API" />
      <Box x={20} y={262} w={220} h={62} title="Expiry job" sub="checks holds that ran out" />

      <Box x={320} y={134} w={160} h={72} title="Ask Cashfree" sub="is it paid in full?" accent />
      <Box x={520} y={134} w={160} h={72} title="Take the lamp" sub="once for each hold" accent />
      <Box x={720} y={134} w={160} h={72} title="Create the order" sub="one for each payment" accent />
      <Box x={720} y={262} w={160} h={62} title="One email" sub="with the invoice" />

      <path d="M240 47 L276 47 L276 293 L240 293 M240 129 L276 129 M240 211 L276 211" fill="none" strokeWidth={1.5}
        className="stroke-soft/70" />
      <Arrow d="M276 170 L316 170" />
      <Arrow d="M480 170 L516 170" />
      <Arrow d="M680 170 L716 170" />
      <Arrow d="M800 206 L800 258" />
    </Diagram>
  )
}

/** A MongoDB document with the fields that matter here, and the rule that `keyField` keeps. */
function DocumentCard({ x, name, fields, keyField, rule, how }: {
  x: number; name: string; fields: string[]; keyField: string; rule: string; how: string
}) {
  return (
    <g>
      <rect x={x} y={16} width={230} height={146} rx={12} strokeWidth={1.5} className="fill-ground stroke-soft/40" />
      <text x={x + 20} y={45} className="fill-cream text-[16px] font-bold">{name}</text>
      {fields.map((field, i) => (
        <text key={field} x={x + 20} y={72 + i * 24}
          className={`font-mono text-[13px] ${field === keyField ? 'fill-amber font-bold' : 'fill-soft'}`}>
          {field}
        </text>
      ))}
      <text x={x + 115} y={196} textAnchor="middle" className="fill-cream text-[16px] font-bold">{rule}</text>
      <text x={x + 115} y={218} textAnchor="middle" className="fill-soft text-[13px]">{how}</text>
    </g>
  )
}

function RulesDiagram() {
  return (
    <Diagram
      title="Which document keeps which rule"
      desc="A stock hold points to the products it holds and to the order it became. The product's Stock only changes if there's enough of it, so it never sells more than it has. The hold's status only changes while it's active, so stock goes back once. The order's payment ID has a unique index, so one payment makes one order."
      viewBox="0 0 900 234" minWidth={760}
      caption="The highlighted field is the one that keeps the rule. Other fields are left out.">
      <DocumentCard x={20} name="Product" fields={['name', 'price', 'Stock', 'variants[].Stock']} keyField="Stock"
        rule="Never sells more than it has" how="changes only if Stock ≥ quantity" />
      <DocumentCard x={335} name="StockHold" fields={['cashfreeOrderId (unique)', 'status', 'checkout', 'expiresAt']}
        keyField="status" rule="Gives stock back once" how="changes only while status is active" />
      <DocumentCard x={650} name="Order" fields={['paymentInfo.id (unique)', 'orderItems', 'totalPrice', 'stockShortfall']}
        keyField="paymentInfo.id (unique)" rule="One order for one payment" how="unique index on the payment ID" />
      <Arrow d="M335 90 L254 90" label="items" lx={294} ly={80} />
      <Arrow d="M565 90 L646 90" label="order" lx={606} ly={80} />
    </Diagram>
  )
}

const problems: {
  problem: string
  answer: string
  tests: { name: string; at: string; realDatabase?: boolean }[]
}[] = [
  {
    problem: 'Two shoppers press Pay for the last lamp at the same moment.',
    answer: 'One gets it. The other is told before paying.',
    tests: [{
      name: 'two shoppers racing for the last unit: exactly one gets it',
      at: 'tests-db/inventory.db.test.js#L43',
      realDatabase: true,
    }],
  },
  {
    problem: 'One item in a basket has run out.',
    answer: 'The items already taken go back on sale, and nothing is charged.',
    tests: [{
      name: 'takeStock is all-or-nothing: a short item rolls back the others',
      at: 'tests/inventory.test.js#L68',
    }],
  },
  {
    problem: 'Someone starts paying and walks away.',
    answer: 'The hold runs out and the lamp goes back on sale, once.',
    tests: [{
      name: 'a hold is released exactly once even if two releases race',
      at: 'tests/inventory.test.js#L103',
    }],
  },
  {
    problem: "Cashfree can't start the payment.",
    answer: 'The lamp goes straight back on sale.',
    tests: [{
      name: 'checkout releases the hold if Cashfree cannot create the payment session',
      at: 'tests/inventory.test.js#L163',
    }],
  },
  {
    problem: 'Someone pays, then closes the tab.',
    answer: 'The webhook places the order. If it never arrives, the expiry job does.',
    tests: [{
      name: 'an expired hold that was paid becomes an order; an unpaid one gives its stock back',
      at: 'tests-db/checkout.db.test.js#L74',
      realDatabase: true,
    }],
  },
  {
    problem: 'The browser and the webhook report one payment together.',
    answer: 'There is one order and one email.',
    tests: [{
      name: 'browser and webhook reporting the same payment at once make one order',
      at: 'tests-db/checkout.db.test.js#L53',
      realDatabase: true,
    }],
  },
  {
    problem: 'The price goes up, or the coupon ends, while someone is paying.',
    answer: 'The order goes through at the price they paid.',
    tests: [{
      name: 'a paid order keeps the price and coupon it was paid at',
      at: 'tests-db/checkout.db.test.js#L63',
      realDatabase: true,
    }],
  },
  {
    problem: 'The same webhook arrives twice, or someone sends a fake one.',
    answer: 'The repeat is recognised, and the fake is refused because its signature is wrong.',
    tests: [
      { name: 'ignores the same delivery the second time (replay)', at: 'tests/webhook.test.js#L39' },
      { name: 'rejects a bad signature', at: 'tests/webhook.test.js#L49' },
    ],
  },
  {
    problem: 'The money arrives after the hold has ended and the lamp has gone.',
    answer: 'The order is still created, and the admin sees it in a list of paid orders without stock.',
    tests: [{
      name: 'a paid order is still created, flagged, when stock ran out meanwhile',
      at: 'tests/order.test.js#L154',
    }],
  },
]

export default function MaisonCaseStudy() {
  return (
    <CaseStudyLayout
      about="Case study of an online store I built and run"
      title="MAISON: selling the last lamp once"
      intro={
        <>
          <p>
            MAISON is an online store with checkout, returns, refunds and invoices. Say one lamp is left and two people
            press Pay. Or someone pays, and their phone dies before the order goes through. This is how checkout handles
            both, and what it can't handle yet.
          </p>
          <p className="mt-7 flex flex-wrap gap-3">
            <a href="https://maisonorderplanning.in" className={button}>Visit the store</a>
            <a href={repo} className={button}>Read the code</a>
          </p>
        </>
      }
      stack={['React', 'Redux', 'Node.js', 'Express', 'MongoDB', 'Redis', 'Cashfree', 'Socket.IO', 'AWS S3', 'Gemini',
        'Docker', 'GitHub Actions', 'Netlify', 'Render']}
      next={{ label: 'Unified Desk: one front door for five platforms', href: '/case-studies/unified-desk' }}>

      <figure>
        <img src={storePicture} width={1550} height={775} className="h-auto w-full rounded-[14px]"
          alt="The store's front page: a black arched door with a brass M, beside the words Everyday objects, chosen well." />
        <figcaption className="mt-3 text-[16px] text-soft">The front page in December 2026.</figcaption>
      </figure>

      <Section title="How it fits together">
        <p>
          The shop is a React app. Behind it, one Node.js API does the work and talks to everything else.
        </p>
        <ArchitectureDiagram />
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>MongoDB has the final say.</strong> It stores the stock, holds and orders, and enforces the three
            rules further down.
          </li>
          <li>
            <strong>Redis only has things the store can lose:</strong> cached data, rate-limit counts and a note of
            which webhooks have already arrived.
          </li>
          <li>
            <strong>Scheduled jobs start from outside.</strong> <span className="whitespace-nowrap">cron-job.org</span> calls
            the API, which also wakes the server if it has gone to sleep.
          </li>
        </ul>
      </Section>

      <Section title="One lamp left, two shoppers">
        <p>
          An earlier version only reduced the stock when an order shipped, so two people could both pay for the last
          lamp. Now it's taken as soon as someone presses Pay, before any money moves.
        </p>
        <RaceDiagram />
        <CodeBlock>{`const result = await Product.updateOne(
  { _id: lamp, Stock: { $gte: quantity } },
  { $inc: { Stock: -quantity } },
)
// modifiedCount is 0 if someone else got there first`}</CodeBlock>
        <p>
          The check and the change are a single MongoDB operation, so there's no moment in between for a second shopper.
          This is shortened: the real one also handles sizes and colours.
        </p>
        <p>
          You can try the race yourself <a href="/#projects" className={textLink}>in the house</a>, by pressing both
          buyers at once.
        </p>
      </Section>

      <Section title="The lamp is held while you pay">
        <p>Pressing Pay sets the lamp aside for one shopper. It ends up either sold or back on sale.</p>
        <HoldDiagram />
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Cashfree has the same deadline.</strong> A hold lasts 30 minutes by default, and Cashfree is told to
            stop taking the payment when it ends.
          </li>
          <li>
            <strong>The lamp goes back once.</strong> Old holds are cleared on a schedule, and also whenever someone
            starts a checkout, so two clean-ups can overlap. The hold's status is the lock: only the one that changes it
            from active to released puts the lamp back on sale.
          </li>
          <li>
            <strong>The hold remembers the deal.</strong> The price, coupon and address are saved with it, so a price
            change can't refuse an order that has already been paid.
          </li>
        </ul>
      </Section>

      <Section title="One payment, four ways to hear about it">
        <p>
          People pay and close the tab, lose signal, or never come back from the payment page. So an order doesn't
          depend on the browser. Four things can report a payment, and all of them run the same code.
        </p>
        <ReportsDiagram />
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Nobody is taken at their word.</strong> Whoever reports a payment, the API asks Cashfree whether it
            was paid, and compares the amount with the price it worked out itself.
          </li>
          <li>
            <strong>One payment makes one order.</strong> MongoDB refuses a second order with the same payment ID, so
            even two reports at the same moment can't create two.
          </li>
        </ul>
      </Section>

      <Section title="Three rules, kept by the database">
        <p>
          MongoDB makes each check itself, so the rules hold whichever copy of the API sends the change.
        </p>
        <RulesDiagram />
      </Section>

      <Section title="What can go wrong, and the test for it">
        <dl className="divide-y-[1.5px] divide-cream/15 border-y-[1.5px] border-cream/15">
          {problems.map(({ problem, answer, tests }) => (
            <div key={problem} className="grid gap-x-12 gap-y-1 py-5 md:grid-cols-[2fr_3fr]">
              <dt className="font-bold">{problem}</dt>
              <dd>
                {answer}
                {tests.map(({ name, at, realDatabase }) => (
                  <span key={at} className="mt-1 block text-[16px] text-soft">
                    Test: <a href={`${code}/${at}`} className={textLink}>{name}</a>{realDatabase && ' (real database)'}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          More than 300 tests run on every push to main. The ones marked "real database" run against MongoDB itself, because a
          stand-in can't show what two updates do at the same moment. This is the first one, shortened:
        </p>
        <CodeBlock>{`const lamp = await Product.create(productDoc({ Stock: 1 }))
const results = await Promise.allSettled([
  inventory.takeStock([{ product: lamp._id, quantity: 1 }]),
  inventory.takeStock([{ product: lamp._id, quantity: 1 }]),
])
assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
assert.equal((await Product.findById(lamp._id)).Stock, 0)`}</CodeBlock>
        <p><a href={`${repo}/actions/workflows/ci.yml`} className={textLink}>See the latest test runs on GitHub</a></p>
      </Section>

      <Section title="What it can't handle yet">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>An outage at Cashfree can lose an order.</strong> When a hold runs out, the expiry job asks Cashfree
            whether it was paid. If Cashfree can't be reached, the job takes that as a no: the lamp goes back on sale,
            and the job never asks again. A late webhook still creates the order. Without one, the shopper has paid for
            nothing. The fix is to keep the hold until Cashfree gives a clear answer.
          </li>
          <li>
            <strong>A crash can lose a lamp.</strong> Taking the stock and saving the hold are two separate writes. If
            the server dies between them, the lamp is neither on sale nor sold until someone corrects the count. Doing
            both in one MongoDB transaction would fix it.
          </li>
          <li>
            <strong>It runs on one small server.</strong> Live order updates only reach shoppers connected to that
            server, so a second one would need Redis to pass them on. The stock rules wouldn't change.
          </li>
        </ul>
      </Section>
    </CaseStudyLayout>
  )
}
