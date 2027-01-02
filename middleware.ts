import { NextResponse, type NextRequest } from "next/server";

/**
 * The homepage is one shared, cached page for Chicago. Netlify's cache does not
 * look at ?city=, so a Eugene visitor must leave before the cache answers. The
 * rest of the address, ad parameters included, travels along.
 */
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/" && (searchParams.get("city") || searchParams.get("location")) === "eugene") {
    const destination = request.nextUrl.clone();
    destination.pathname = "/eugene";
    destination.searchParams.delete("city");
    destination.searchParams.delete("location");
    return NextResponse.redirect(destination, 307);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|images/|videos/|cursors/).*)',
  ],
};
