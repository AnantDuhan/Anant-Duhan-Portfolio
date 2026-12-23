import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'

/**
 * Serves /resume.pdf from Google Drive, so a new resume needs no commit.
 * To update it, upload a new version of the same file in Drive. The site follows within five minutes.
 *
 * If Drive fails, visitors get the last copy that worked. The PDF next to this file is used only
 * until Drive has answered once, for example before link sharing is switched on.
 */
const DRIVE_FILE_ID = '1pAJgq30Pkr1Jqc8ew89aw22x081pLEF_'
const FIRST_COPY = 'netlify/functions/resume/first-copy.pdf'
const LAST_GOOD = 'last-good.pdf'

async function fetchFromDrive(): Promise<ArrayBuffer> {
  const response = await fetch(`https://drive.google.com/uc?export=download&id=${DRIVE_FILE_ID}`)
  const body = await response.arrayBuffer()

  // For a private or deleted file Drive sends a web page, sometimes with status 200.
  // Checking the first bytes catches both.
  if (new TextDecoder().decode(body.slice(0, 5)) !== '%PDF-') {
    throw new Error(`Drive sent ${response.headers.get('content-type')} with status ${response.status}, not a PDF`)
  }
  return body
}

// A plain timer, not AbortSignal.timeout(). Netlify wraps fetch in a second Request, and once that
// is garbage collected the signal no longer reaches a download that stalls halfway.
async function giveUpAfter(ms: number): Promise<never> {
  await wait(ms, undefined, { ref: false })
  throw new Error(`Drive took longer than ${ms / 1000} seconds`)
}

async function saveLastGood(pdf: ArrayBuffer): Promise<void> {
  try {
    await getStore('resume').set(LAST_GOOD, pdf)
  } catch (error) {
    console.error('Could not save the backup resume:', error)
  }
}

async function loadLastGood(): Promise<ArrayBuffer | null> {
  try {
    return await getStore('resume').get(LAST_GOOD, { type: 'arrayBuffer' })
  } catch (error) {
    console.error('Could not read the backup resume:', error)
    return null
  }
}

function send(pdf: ArrayBuffer | Uint8Array<ArrayBuffer>, source: string, seconds: number): Response {
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="Anant-Duhan-Resume.pdf"',
      // No stale-while-revalidate: on a quiet site it would show the next visitor the previous version.
      'Netlify-CDN-Cache-Control': `public, durable, max-age=${seconds}`,
      'X-Resume-Source': source,
    },
  })
}

export default async (_request: Request, context: Context): Promise<Response> => {
  try {
    const pdf = await Promise.race([fetchFromDrive(), giveUpAfter(8_000)])
    context.waitUntil(saveLastGood(pdf))
    return send(pdf, 'google-drive', 300)
  } catch (error) {
    console.error('Resume not available from Google Drive:', error)
    const lastGood = await loadLastGood()
    return lastGood ? send(lastGood, 'last-good-copy', 60) : send(await readFile(FIRST_COPY), 'first-copy', 60)
  }
}

export const config: Config = {
  path: '/resume.pdf',
}
