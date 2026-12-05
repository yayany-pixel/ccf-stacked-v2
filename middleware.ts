import { NextResponse } from "next/server";

/** The approved Cobalt & Clay design replaces the retired theme experiment. */
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|images/|videos/|cursors/).*)',
  ],
};