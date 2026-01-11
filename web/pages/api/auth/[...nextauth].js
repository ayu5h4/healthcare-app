import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// --- CRITICAL FIX: Handle ESM/CommonJS Interop ---
// If NextAuth comes wrapped in a 'default' object, unwrap it.
const NextAuthFn = NextAuth.default || NextAuth;
const GoogleProviderFn = GoogleProvider.default || GoogleProvider;

export default NextAuthFn({
  providers: [
    GoogleProviderFn({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    // 1. When Google logs in, exchange the token with Django
    async jwt({ token, account }) {
      if (account) {
        try {
          console.log("Contacting Django at http://localhost:8000/auth/google/...");
          
          const res = await fetch("http://localhost:8000/auth/google/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ access_token: account.access_token }),
          });

          const data = await res.json();
          console.log("Django Response:", data);

          // Handle both 'key' (Standard Token) and 'access' (JWT)
          token.accessToken = data.key || data.access || data.access_token; 
          
          if (!token.accessToken) {
             console.error("Django Login Failed: No token returned", data);
          }
        } catch (e) {
          console.error("Django Connection Error:", e);
        }
      }
      return token;
    },
    // 2. Expose the token to the frontend
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
});