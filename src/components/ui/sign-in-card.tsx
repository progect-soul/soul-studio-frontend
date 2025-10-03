"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // Import Alert components
import { Loader2 } from 'lucide-react'; // Import Loader icon

export function SignInCard() {
  // Destructure signInWithEmail from useAuth
  const { user, signInWithEmail, logOut, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signInError, setSignInError] = useState<string | null>(null); // Add state for sign-in errors
  const [isSigningIn, setIsSigningIn] = useState(false); // Add state for loading indicator
  const [showManualSignIn, setShowManualSignIn] = useState(false); // Add state to bypass loading

  // Implement email/password sign in
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null); // Clear previous errors
    setIsSigningIn(true); // Set loading state
    const { error } = await signInWithEmail(email, password);

    if (error) {
      console.error('Email sign in failed:', error);
      // Handle Supabase-specific errors
      if (error.message.includes('Invalid login credentials')) {
        setSignInError('Invalid email or password.');
      } else {
        setSignInError('Sign in failed. Please check your credentials.');
      }
    }
    // If there's no error, the onAuthStateChange listener in AuthContext will handle the redirect.
    setIsSigningIn(false); // Reset loading state
  };

  if (loading && !showManualSignIn) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Authentication</CardTitle>
          <CardDescription>Loading authentication state...</CardDescription>
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}
        </CardHeader>
        <CardFooter>
          <Button
            onClick={() => setShowManualSignIn(true)}
            variant="outline"
            className="w-full"
          >
            Continue to Sign In
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (user) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Welcome</CardTitle>
          <CardDescription>
            You&apos;re signed in as {user.email}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button onClick={logOut} variant="outline" className="w-full" aria-label="Sign out of your account">
            Sign Out
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Sign In</CardTitle>
        <CardDescription>
          Sign in to access YouTube Script Crew
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <form onSubmit={handleEmailSignIn}>
          {signInError && (
            <Alert variant="destructive" className="mb-4">
              <AlertTitle>Sign In Failed</AlertTitle>
              <AlertDescription>{signInError}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="m@example.com"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSigningIn} // Disable input when signing in
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a
                  href="#"
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSigningIn} // Disable input when signing in
              />
            </div>
            <Button type="submit" className="w-full" aria-label="Sign in with email and password" disabled={isSigningIn}>
              {isSigningIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In with Email'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col items-center justify-center space-y-2">
        <div className="text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <a href="/sign-up" className="text-primary underline-offset-4 hover:underline">
            Sign up
          </a>
        </div>
      </CardFooter>
    </Card>
  );
}
