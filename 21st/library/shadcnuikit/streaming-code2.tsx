import {
  CodeBlockCopyButton,
  CodeBlockLanguage,
} from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const code = `import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
  plan: z.enum(["free", "pro", "team"]).default("free"),
});

export type SignupValues = z.infer<typeof signupSchema>;`;

export default function StreamingCodeDemo() {
  return (
    <div className="w-full max-w-xl">
      <StreamingCode code={code} language="typescript">
        <StreamingCodeHeader>
          <StreamingCodeTitle>lib/schemas/signup.ts</StreamingCodeTitle>
          <CodeBlockLanguage />
          <StreamingCodeStatus />
          <CodeBlockCopyButton className="rounded-full" />
        </StreamingCodeHeader>
      </StreamingCode>
    </div>
  );
}
