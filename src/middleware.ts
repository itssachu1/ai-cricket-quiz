import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Middleware — runs on every request.
 * Currently: just pass through. 
 * Ready to add: auth guards, room validation redirects.
 */
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/room/:path*"],
};
