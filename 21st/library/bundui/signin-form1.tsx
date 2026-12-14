import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

export default function LoginPage() {
  return (
    <section className="flex min-h-screen w-full items-center justify-center py-4 lg:py-20">
      <div className="w-full max-w-sm space-y-6">
        <h2 className="mt-6 font-bold text-3xl">Sign in to your account</h2>
        <form action="#" className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox id="rememberMe" />
              <label
                htmlFor="rememberMe"
                className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember me
              </label>
            </div>

            <Link href="#" className="text-sm hover:underline">
              Forgot your password?
            </Link>
          </div>

          <div>
            <Button type="submit" className="w-full">
              Signin
            </Button>
          </div>
        </form>

        <div className="space-y-6 lg:mt-10">
          <div className="w-full max-w-sm">
            <div className="relative flex items-center gap-2">
              <Separator className="flex-1" />
              <span className="text-muted-foreground shrink-0 text-sm">
                or continue with
              </span>
              <Separator className="flex-1" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Button variant="outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                width="24"
                height="24"
              >
                <path d="M12 2a10 10 0 0 0 -3.16 19.49c.5 .09 .68 -.22 .68 -.48c0 -.24 -.01 -.87 -.01 -1.7c-2.78 .6 -3.37 -1.34 -3.37 -1.34c-.45 -1.16 -1.11 -1.47 -1.11 -1.47c-.91 -.62 .07 -.61 .07 -.61c1 .07 1.53 1.03 1.53 1.03c.89 1.53 2.34 1.09 2.91 .83c.09 -.65 .35 -1.09 .63 -1.34c-2.22 -.25 -4.55 -1.11 -4.55 -4.94c0 -1.09 .39 -1.98 1.03 -2.68c-.1 -.25 -.45 -1.27 .1 -2.65c0 0 .84 -.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91 -1.29 2.75 -1.02 2.75 -1.02c.55 1.38 .2 2.4 .1 2.65c.64 .7 1.03 1.59 1.03 2.68c0 3.84 -2.34 4.68 -4.57 4.93c.36 .31 .68 .92 .68 1.85c0 1.34 -.01 2.42 -.01 2.75c0 .27 .18 .58 .69 .48a10 10 0 0 0 -3.19 -19.49z" />
              </svg>
              <span className="sr-only">GitHub</span>
            </Button>
            <Button variant="outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                width="24"
                height="24"
              >
                <path d="M12 2a9.96 9.96 0 0 1 6.29 2.226a1 1 0 0 1 .04 1.52l-1.51 1.362a1 1 0 0 1 -1.265 .06a6 6 0 1 0 2.103 6.836l.001 -.004h-3.66a1 1 0 0 1 -.992 -.883l-.007 -.117v-2a1 1 0 0 1 1 -1h6.945a1 1 0 0 1 .994 .89c.04 .367 .061 .737 .061 1.11c0 5.523 -4.477 10 -10 10s-10 -4.477 -10 -10s4.477 -10 10 -10z"></path>
              </svg>
              <span className="sr-only">Google</span>
            </Button>
            <Button variant="outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                width="24"
                height="24"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26l8.502 11.24h-6.657l-5.214 -6.817l-5.966 6.817h-3.31l7.73 -8.835l-8.156 -10.665h6.826l4.712 6.231l5.451 -6.231zm-1.161 17.52h1.833l-11.85 -15.66h-1.966l11.983 15.66z"></path>
              </svg>
              <span className="sr-only">Twitter</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
