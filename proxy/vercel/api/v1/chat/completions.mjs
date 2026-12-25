// Stateless Vercel Function (Fluid Compute Node.js runtime) CORS relay for GuanLuo public BYOK.
import { handleProxyRequest } from '../../../../core.mjs'

export async function OPTIONS(request) {
  return handleProxyRequest(request, process.env)
}

export async function POST(request) {
  return handleProxyRequest(request, process.env)
}
