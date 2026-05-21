// ⚠️ AUTH DISABLED FOR TESTING — re-enable before production
import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();  // no route protection — all routes public

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
