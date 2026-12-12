"use client";

import { GithubIcon, KeyRoundIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function CardLoginForm() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in to Lumen</CardTitle>
        <CardDescription>
          Welcome back, pick up where you left off
        </CardDescription>
        <CardAction>
          <Button variant="link" size="sm" className="px-0">
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form onSubmit={(event) => event.preventDefault()}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="card-login-email">Email</FieldLabel>
              <Input
                id="card-login-email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                required
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="card-login-password">Password</FieldLabel>
                <Button
                  variant="link"
                  size="xs"
                  className="text-muted-foreground h-auto px-0"
                  asChild
                >
                  <a href="#">Forgot password?</a>
                </Button>
              </div>
              <Input
                id="card-login-password"
                type="password"
                autoComplete="current-password"
                required
              />
            </Field>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
              or continue with
            </FieldSeparator>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" type="button">
                <GithubIcon data-icon="inline-start" />
                GitHub
              </Button>
              <Button variant="outline" type="button">
                <KeyRoundIcon data-icon="inline-start" />
                SSO
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
