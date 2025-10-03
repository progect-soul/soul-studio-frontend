"use client"

import * as React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import { Loader2 } from 'lucide-react'

export type SignUpCardProps = React.HTMLAttributes<HTMLDivElement>

export function SignUpCard({ className, ...props }: SignUpCardProps): React.ReactElement {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isSigningUp, setIsSigningUp] = useState(false)
  const [signUpError, setSignUpError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const { signUpWithEmail } = useAuth()

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setSignUpError(null)
    setSuccessMessage(null)
    
    if (password !== confirmPassword) {
      setSignUpError("Passwords don't match")
      return
    }

    if (password.length < 6) {
      setSignUpError("Password must be at least 6 characters long")
      return
    }
    
    setIsSigningUp(true)
    try {
      const { error } = await signUpWithEmail(email, password)
      
      if (error) {
        console.error("Sign up error:", error)
        if (error.message.includes('User already registered')) {
          setSignUpError('An account with this email already exists. Please sign in instead.')
        } else if (error.message.includes('Invalid email')) {
          setSignUpError('Please enter a valid email address.')
        } else {
          setSignUpError('Failed to create account. Please try again.')
        }
      } else {
        setSuccessMessage('Account created successfully! Please check your email to verify your account.')
        setEmail("")
        setPassword("")
        setConfirmPassword("")
      }
    } catch (error) {
      console.error("Unexpected sign up error:", error)
      setSignUpError('An unexpected error occurred. Please try again.')
    } finally {
      setIsSigningUp(false)
    }
  }

  return (
    <div className={cn("mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]", className)} {...props}>
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">Create an account</CardTitle>
          <CardDescription className="text-center">
            Enter your email and password to create your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {signUpError && (
              <Alert variant="destructive">
                <AlertTitle>Sign Up Failed</AlertTitle>
                <AlertDescription>{signUpError}</AlertDescription>
              </Alert>
            )}
            
            {successMessage && (
              <Alert className="border-green-200 bg-green-50">
                <AlertTitle className="text-green-800">Success!</AlertTitle>
                <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSigningUp}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSigningUp}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSigningUp}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSigningUp}>
              {isSigningUp ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}