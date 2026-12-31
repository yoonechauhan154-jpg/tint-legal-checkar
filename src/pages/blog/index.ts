// Placeholder — blog ships later. Route reserved per spec.
// Endpoint modules must export an uppercase HTTP-method handler; a lowercase `get` is
// not registered and Astro warns "No API Route handler exists for the method GET".
export async function GET() {
  return new Response('Blog coming soon.', { status: 200, headers: { 'content-type': 'text/plain' } });
}
