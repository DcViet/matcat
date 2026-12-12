import { chiMucTimKiem } from '../../lib/chi-muc-tim-kiem';

export async function GET() {
  return new Response(JSON.stringify(await chiMucTimKiem('en')), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
