import { createServer, preview } from 'vite'
import fs from 'fs'
import path from 'path'

const port = process.env.PORT || 5173
const distPath = path.join(process.cwd(), 'dist')

const run = async () => {
  try {
    if (fs.existsSync(distPath)) {
      const server = await preview({ preview: { port } })
      server.printUrls()
    } else {
      const server = await createServer({ server: { port } })
      await server.listen()
      server.printUrls()
    }
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

run()

