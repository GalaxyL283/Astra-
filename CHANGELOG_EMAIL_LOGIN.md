# V5 change log

- Added an explicit callback handler for PKCE, implicit-flow, and token-hash recovery links.
- The recovery page now tests the newly selected password with a fresh `signInWithPassword` call before redirecting.
- More useful messages are shown for incorrect credentials and unconfirmed Auth email accounts.
- Password setup CTA remains **Email Sent** after a successful request until full refresh.
- Rebuilt the password page composition: account quote higher, smaller clock directly below, better use of the available space.
- Increased the login clock size on mobile and tablet layouts.
