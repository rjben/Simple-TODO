import { auth } from "@/lib/auth/auth-signIn"
import {NextResponse} from "next/server";


export default auth((req) => {

    const isLoggedIn = !!req.auth;

    // If the user is not logged in, redirect to the login page
    if (!isLoggedIn
        && req.nextUrl.pathname !== '/authentification/login'
        && req.nextUrl.pathname !== '/authentification/register'
        && req.nextUrl.pathname !== '/authentification/login/forgot-password'
        && req.nextUrl.pathname !== '/authentification/login/forgot-password/new-password'
        && req.nextUrl.pathname !== '/authentification/login/forgot-password/new-password?token'
    ) {
        return NextResponse.redirect(new URL('/authentification/login', req.url));
    }

    // Redirect to the requested page if the user is logged in
    return NextResponse.next();
})

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
}