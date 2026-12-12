"use client"

// The account menu in an app header. The trigger is the user's avatar in a button named "Account"; the
// menu opens with who is signed in, links to their pages, a Theme submenu whose radio items keep the
// choice, and Sign out at the end. The theme choice here only changes the label beside the avatar.
import * as React from "react"
import { CreditCard, LogOut, Monitor, Moon, Palette, Settings, Sun, UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DropdownMenuAccountExample() {
  const [theme, setTheme] = React.useState("system")
  const [signedOut, setSignedOut] = React.useState(false)

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-card-foreground">
      <p className="font-medium">Acme Inc.</p>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">{signedOut ? "Signed out" : `Theme: ${theme}`}</span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" aria-label="Account" />}>
            <Avatar>
              <AvatarImage src="https://dresscodeui.com/realestate/agent-priya.webp" alt="" className="object-top" />
              <AvatarFallback>PS</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="grid gap-0.5 font-normal">
                <span className="text-sm font-medium text-foreground">Priya Shah</span>
                <span>priya@acme.example</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <UserRound />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCard />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Palette />
                  Theme
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-36">
                  <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as string)}>
                    <DropdownMenuRadioItem value="light">
                      <Sun />
                      Light
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark">
                      <Moon />
                      Dark
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="system">
                      <Monitor />
                      System
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSignedOut((s) => !s)}>
              <LogOut />
              {signedOut ? "Sign back in" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
