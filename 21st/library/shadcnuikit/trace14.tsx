import { FilePenIcon, FilePlusIcon, GitCommitHorizontalIcon } from "lucide-react";

import { CodeBlock } from "@/components/ui/code-block";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const changes = [
  {
    path: "app/(auth)/sign-in/page.tsx",
    verb: "Edited",
    icon: FilePenIcon,
    added: 2,
    removed: 2,
    diff: `@@ -12,7 +12,7 @@ export default function SignInPage() {
   const params = useSearchParams();
-  const next = params.get("next") ?? "/";
+  const next = safeRedirect(params.get("next"));
 
   return (
-    <SignInForm redirectTo={next} />
+    <SignInForm redirectTo={next} rememberDevice />
   );`,
  },
  {
    path: "lib/auth/safe-redirect.ts",
    verb: "Added",
    icon: FilePlusIcon,
    added: 6,
    removed: 0,
    diff: `@@ -0,0 +1,6 @@
+export function safeRedirect(value: string | null) {
+  if (!value || !value.startsWith("/") || value.startsWith("//")) {
+    return "/dashboard";
+  }
+  return value;
+}`,
  },
];

export default function TraceCommitDemo() {
  return (
    <Trace className="max-w-sm">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GitCommitHorizontalIcon />
            </TraceIcon>
            <TraceTitle>Committed 7d3e1f0: Guard the sign-in redirect</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {changes.map((change) => (
              <Drawer key={change.path} direction="right">
                <DrawerTrigger>
                  <TraceLine>
                    <TraceIcon>
                      <change.icon />
                    </TraceIcon>
                    <TraceTitle>
                      {change.verb} {change.path}
                    </TraceTitle>
                    <TraceDescription className="ms-auto font-mono">
                      <span className="text-success">+{change.added}</span>{" "}
                      <span className="text-destructive">-{change.removed}</span>
                    </TraceDescription>
                  </TraceLine>
                </DrawerTrigger>
                <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
                  <DrawerHeader>
                    <DrawerTitle className="font-mono text-sm">{change.path}</DrawerTitle>
                    <DrawerDescription>
                      {change.added} lines added, {change.removed} removed.
                    </DrawerDescription>
                  </DrawerHeader>
                  <div className="overflow-auto px-4 pb-4">
                    <CodeBlock code={change.diff} language="diff" />
                  </div>
                </DrawerContent>
              </Drawer>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
