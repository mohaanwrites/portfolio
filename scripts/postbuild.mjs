import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const domain = process.env.VITE_CNAME?.trim()

if (!domain) {
  console.log('postbuild: VITE_CNAME not set, skipping CNAME generation')
  process.exit(0)
}

const distDir = path.resolve('dist')
const cnamePath = path.join(distDir, 'CNAME')

await mkdir(distDir, { recursive: true })
await writeFile(cnamePath, `${domain}\n`, 'utf8')

console.log(`postbuild: wrote dist/CNAME for ${domain}`)
