"use client";

import { type Translator } from "../../runtime/messages";
import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useEffect, useId, useRef, useState, type ReactNode, type Ref, type CSSProperties } from "react";
import { useForm } from "react-hook-form";
import { Fingerprint } from "lucide-react";
import {
  AuthDivider,
  AuthDoneAvatar,
  AuthProviderList,
  otpFitClass,
  useCapsLock,
  type AuthProviderListClassNames,
} from "../../components/_shared/auth";
import { useHeightMorph } from "../../hooks/use-height-morph";
import { Bezel } from "../../components/bezel/bezel";
import { Button } from "../../components/button/button";
import { Form, FormError, FormField, FormSubmit } from "../../components/form/form";
import { Input } from "../../components/input/input";
import { OtpInput } from "../../components/otp-input/otp-input";
import { PasswordField } from "../../components/password-field/password-field";
import { Spinner } from "../../components/spinner/spinner";
import { authErrorField, authErrorMessage, isEmailAddress, type AuthAccount, type AuthProvider } from "../../lib/auth";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import { TextAction } from "../../components/_shared/text-action";

export type SignInMethod = "password" | "code" | "link";
/** How the person got in: one of the methods, a passkey or a single sign-on provider. */
export type SignInVia = SignInMethod | "passkey" | "provider";

export type { AuthProviderListClassNames };
export type SignInClassNames = Partial<
  Record<
    | "avatar"
    | "email"
    | "password"
    | "formError"
    | "divider"
    | "bezel"
    | "bezelInner"
    | "headingGroup"
    | "heading"
    | "description"
    | "done"
    | "accountEmail"
    | "restart"
    | "code"
    | "address"
    | "otp"
    | "codeStatus"
    | "countdown"
    | "resend"
    | "changeEmail"
    | "link"
    | "codeError"
    | "linkStatus"
    | "linkActions"
    | "switchMethod"
    | "start"
    | "alternatives"
    | "passkey"
    | "providerError"
    | "form"
    | "passwordGroup"
    | "forgotPassword"
    | "submit"
    | "methods"
    | "method"
    | "unconfigured"
    | "root"
    | "footer"
    | "switchMode"
    | "step"
    | "challenge",
    string
  >
>;
export interface SignInProps {
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: SignInClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the provider component's named parts; no overrides by default. */
  providerClassNames?: AuthProviderListClassNames;
  /** Your product's name, used in the heading: "Sign in to Northline". */
  product?: string;
  /** Replaces the heading of the first step. */
  title?: ReactNode;
  /** Replaces the line under the first heading. */
  description?: ReactNode;
  /** The way in shown first, controlled. Only methods whose handlers you pass exist. */
  method?: SignInMethod;
  /** Initial sign-in method; defaults to the first configured password, code or link method in that order. */
  defaultMethod?: SignInMethod;
  /** Reports sign-in method after a change; no callback by default. */
  onMethodChange?: (method: SignInMethod) => void;
  /** Controlled email in the entry form; omitted by default to keep typed email locally. */
  email?: string;
  /** Initial email when uncontrolled; defaults to an empty string. */
  defaultEmail?: string;
  /** Reports typed email before trimming; no callback by default. */
  onEmailChange?: (email: string) => void;
  /** Check an email and password. Reject with AuthFieldError to blame a field, or any Error for a form message. */
  onPasswordSignIn?: (credentials: { email: string; password: string }) => Promise<AuthAccount>;
  /** Email a one-time code. */
  onRequestCode?: (email: string) => Promise<void>;
  /** Check the code and resolve with the account. */
  onVerifyCode?: (email: string, code: string) => Promise<AuthAccount>;
  /** Email a sign-in link. Your link route finishes the sign-in. */
  onRequestLink?: (email: string) => Promise<void>;
  /** Run the WebAuthn ceremony; also turns on passkey autofill in the email field. */
  onPasskey?: () => Promise<AuthAccount>;
  /** Single sign-on choices, with your own icons. */
  providers?: AuthProvider[];
  /** Start single sign-on (usually a redirect). Resolve with the account if it completes in place. */
  onProvider?: (provider: AuthProvider) => Promise<void | AuthAccount>;
  /** Shows "Forgot password?" under the password field; gets the email typed so far. */
  onForgotPassword?: (email: string) => void;
  /** Shows "No account? Sign up". */
  onSwitchToSignUp?: () => void;
  /** Runs once sign-in succeeds, by any route. */
  onSuccess?: (account: AuthAccount, via: SignInVia) => void;
  /**
   * Your auth service's bot check, drawn in the card under the steps (Clerk: `<div id="clerk-captcha"
   * data-cl-size="flexible" />`). It stays mounted across steps and takes no room until it has height.
   */
  challenge?: ReactNode;
  /** Characters in an emailed code. Default 6. */
  codeLength?: number;
  /** Seconds before another code or link can be sent. Default 30. */
  resendAfter?: number;
  /** The heading level of each step. Default 1 (the card is usually the page's main content). */
  headingLevel?: 1 | 2 | 3;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

type Step = "start" | "code" | "link" | "done";
interface Values {
  email: string;
  password: string;
}

const ORDER: SignInMethod[] = ["password", "code", "link"];
function localizedSWITCH_LABEL(i18n: Translator<typeof englishMessages>): Record<SignInMethod, string> {
  return {
    password: i18n("signInWithAPasswordInstead"),
    code: i18n("emailMeASignInCodeInstead"),
    link: i18n("emailMeASignInLinkInstead"),
  };
}
function localizedSUBMIT_LABEL(i18n: Translator<typeof englishMessages>): Record<SignInMethod, string> {
  return { password: i18n("signIn"), code: i18n("continue"), link: i18n("emailMeALink") };
}
const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * The sign-in card. It never talks to a server itself: each method appears when its handler is passed (password,
 * emailed code, magic link, passkey, single sign-on), and every step shows what the handler is doing — progress on
 * the button that started it, its error next to the field it is about, and a signed-in step when it resolves.
 */
export function SignIn({
  product,
  title,
  description,
  method: methodProp,
  defaultMethod,
  onMethodChange,
  email: emailProp,
  defaultEmail = "",
  onEmailChange,
  onPasswordSignIn,
  onRequestCode,
  onVerifyCode,
  onRequestLink,
  onPasskey,
  providers = [],
  onProvider,
  onForgotPassword,
  onSwitchToSignUp,
  onSuccess,
  challenge,
  codeLength = 6,
  resendAfter = 30,
  headingLevel = 1,
  className,
  classNames,
  providerClassNames,
  style,
  ref,
}: SignInProps) {
  const i18n = useMessages("sign-in", englishMessages);

  const H = `h${headingLevel}` as "h1";
  const headingId = useId();
  const root = useRef<HTMLElement | null>(null);
  const composedRef = useComposedRef(root, ref);
  const reduced = useReducedMotionSafe();

  const available = ORDER.filter((m) =>
    m === "password" ? !!onPasswordSignIn : m === "code" ? !!(onRequestCode && onVerifyCode) : !!onRequestLink,
  );
  const [wanted, chooseMethod] = useControllable<SignInMethod | undefined, SignInMethod>(
    methodProp,
    defaultMethod,
    onMethodChange,
  );
  const method: SignInMethod | undefined = wanted && available.includes(wanted) ? wanted : available[0];

  const [step, setStep] = useState<Step>("start");
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<AuthAccount | null>(null);
  // the passkey or provider request in flight, and the problem it reported
  const [busy, setBusy] = useState<string | null>(null);
  const [otherError, setOtherError] = useState<string | null>(null);
  // code step
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | undefined>();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [wait, setWait] = useState(0);
  const focusNext = useRef<"heading" | "email" | "code" | null>(null);

  const form = useForm<Values>({ defaultValues: { email: emailProp ?? defaultEmail, password: "" } });
  useEffect(() => {
    if (emailProp !== undefined) form.setValue("email", emailProp);
  }, [emailProp, form]);
  const caps = useCapsLock();
  const submitting = form.formState.isSubmitting;
  const locked = submitting || !!busy;
  // the card's height follows each step and each way in (a password field arriving, the code step, signed in)
  const bezel = useRef<HTMLElement>(null);
  useHeightMorph(bezel, `${step}:${method}`);

  // the resend countdown runs only while there is something to count
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // after a step change, put focus where the step starts; after a wrong code, back in the boxes
  useEffect(() => {
    const el = root.current,
      target = focusNext.current;
    if (!el || !target) return;
    focusNext.current = null;
    if (target === "heading") el.querySelector<HTMLElement>("[data-slot=sign-in-heading]")?.focus();
    else if (target === "email") form.setFocus("email");
    else el.querySelector<HTMLElement>("[data-slot=otp-input-field]")?.focus();
  });

  const go = (next: Step, focus: typeof focusNext.current) => {
    focusNext.current = focus;
    setStep(next);
  };
  const finish = (acc: AuthAccount, via: SignInVia) => {
    setAccount(acc);
    go("done", "heading");
    onSuccess?.(acc, via);
  };

  const submit = async ({ email: typed, password }: Values) => {
    const address = typed.trim();
    setOtherError(null);
    try {
      if (method === "password") finish(await onPasswordSignIn!({ email: address, password }), "password");
      else if (method === "code") {
        await onRequestCode!(address);
        setEmail(address);
        setCode("");
        setCodeError(undefined);
        setWait(resendAfter);
        go("code", "code");
      } else if (method === "link") {
        await onRequestLink!(address);
        setEmail(address);
        setWait(resendAfter);
        go("link", "heading");
      }
    } catch (e) {
      const field = authErrorField(e);
      if (field === "email" || field === "password")
        form.setError(field, { message: authErrorMessage(e, i18n("authFailure")) }, { shouldFocus: true });
      else throw e; // Form shows it above the button
    }
  };

  const verify = async (value: string) => {
    setChecking(true);
    setCodeError(undefined);
    try {
      finish(await onVerifyCode!(email, value), "code");
    } catch (e) {
      setCodeError(authErrorMessage(e, i18n("authFailure")));
      setCode("");
      focusNext.current = "code";
    } finally {
      setChecking(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setCodeError(undefined);
    try {
      await (step === "code" ? onRequestCode! : onRequestLink!)(email);
      setCode("");
      setWait(resendAfter);
      if (step === "code") focusNext.current = "code";
    } catch (e) {
      setCodeError(authErrorMessage(e, i18n("authFailure")));
    } finally {
      setResending(false);
    }
  };

  const run = async (id: string, job: () => Promise<void | AuthAccount>, via: SignInVia, cancelled: string) => {
    setBusy(id);
    setOtherError(null);
    try {
      const acc = await job();
      if (acc) finish(acc, via);
    } catch (e) {
      setOtherError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? cancelled
          : authErrorMessage(e, i18n("authFailure")),
      );
    } finally {
      setBusy(null);
    }
  };

  const restart = () => {
    form.setValue("email", email);
    setCode("");
    setCodeError(undefined);
    setOtherError(null);
    setAccount(null);
    go("start", "email");
  };

  const heading = (text: ReactNode, line?: ReactNode) => (
    <div data-slot="sign-in-headingGroup" className={cn("grid gap-1.5", classNames?.headingGroup)}>
      <H
        id={headingId}
        tabIndex={-1}
        data-slot="sign-in-heading"
        className={cn("text-heading text-balance text-ink outline-none", classNames?.heading)}
      >
        {text}
      </H>
      {line && (
        <p
          data-slot="sign-in-description"
          className={cn("text-sm leading-relaxed text-pretty text-ink-2", classNames?.description)}
        >
          {line}
        </p>
      )}
    </div>
  );
  const nothing = !method && !onPasskey && !(providers.length && onProvider);

  let body: ReactNode;
  if (step === "done" && account) {
    body = (
      <div
        className={cn("grid justify-items-center gap-4 py-2 text-center", classNames?.done)}
        data-slot="sign-in-done"
      >
        <AuthDoneAvatar className={classNames?.avatar} name={account.name} src={account.avatar} />
        {heading(
          i18n("welcomeBack", { value: firstName(account.name) }),
          <>
            {i18n("signedInAs")}{" "}
            <span data-slot="sign-in-accountEmail" className={cn("text-ink-2", classNames?.accountEmail)}>
              {account.email}
            </span>
          </>,
        )}
        <TextAction data-slot="sign-in-restart" className={cn("text-sm", classNames?.restart)} onClick={restart}>
          {i18n("useAnotherAccount")}
        </TextAction>
      </div>
    );
  } else if (step === "code") {
    body = (
      <div className={cn("grid gap-5", classNames?.code)} data-slot="sign-in-code">
        {heading(
          i18n("checkYourEmail"),
          <>
            {i18n("enterTheDigitCodeWeSentTo", { codeLength: codeLength })}{" "}
            <span data-slot="sign-in-address" className={cn("font-medium text-ink-2", classNames?.address)}>
              {email}
            </span>
            {i18n("itExpiresIn10Minutes")}
          </>,
        )}
        <OtpInput
          label={i18n("verificationCode")}
          showLabel={false}
          length={codeLength}
          value={code}
          onValueChange={(v) => {
            setCode(v);
            if (codeError) setCodeError(undefined);
          }}
          onComplete={verify}
          disabled={checking}
          error={codeError}
          className={cn(otpFitClass, classNames?.otp)}
        />
        <p
          data-slot="sign-in-codeStatus"
          aria-live="polite"
          className={cn(
            "flex min-h-5 flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-ink-2",
            classNames?.codeStatus,
          )}
        >
          {checking ? (
            <>
              <Spinner size="sm" label={i18n("checkingCode")} />
              {i18n("checkingCode2")}
            </>
          ) : wait > 0 ? (
            <>
              {i18n("didnTGetItYouCanResend")}{" "}
              <span data-slot="sign-in-countdown" className={cn("font-numeric text-ink", classNames?.countdown)}>
                {clock(wait)}
              </span>
            </>
          ) : (
            <>
              {i18n("didnTGetIt")}{" "}
              <TextAction
                data-slot="sign-in-resend"
                className={classNames?.resend}
                disabled={resending}
                onClick={resend}
              >
                {resending ? i18n("sending") : i18n("resendCode")}
              </TextAction>
            </>
          )}
        </p>
        <TextAction
          data-slot="sign-in-changeEmail"
          className={cn("justify-self-center text-sm text-ink-2", classNames?.changeEmail)}
          disabled={checking}
          onClick={restart}
        >
          {i18n("useADifferentEmail")}
        </TextAction>
      </div>
    );
  } else if (step === "link") {
    body = (
      <div className={cn("grid gap-5", classNames?.link)} data-slot="sign-in-link">
        {heading(
          i18n("checkYourInbox"),
          <>
            {i18n("weSentASignInLinkTo")}{" "}
            <span data-slot="sign-in-address" className={cn("font-medium text-ink-2", classNames?.address)}>
              {email}
            </span>
            {i18n("openItOnThisDeviceToFinish")}
          </>,
        )}
        {codeError && (
          <p data-slot="sign-in-codeError" role="alert" className={cn("text-sm text-red", classNames?.codeError)}>
            {codeError}
          </p>
        )}
        <p
          data-slot="sign-in-linkStatus"
          aria-live="polite"
          className={cn("text-sm text-ink-2", classNames?.linkStatus)}
        >
          {wait > 0 ? (
            <>
              {i18n("nothingYetYouCanSendAnotherIn")}{" "}
              <span data-slot="sign-in-countdown" className={cn("font-numeric text-ink", classNames?.countdown)}>
                {clock(wait)}
              </span>
            </>
          ) : (
            <>
              {i18n("nothingYet")}{" "}
              <TextAction
                data-slot="sign-in-resend"
                className={classNames?.resend}
                disabled={resending}
                onClick={resend}
              >
                {resending ? i18n("sending") : i18n("sendAnotherLink")}
              </TextAction>
            </>
          )}
        </p>
        <div
          data-slot="sign-in-linkActions"
          className={cn("flex flex-wrap gap-x-4 gap-y-2 text-sm", classNames?.linkActions)}
        >
          <TextAction
            data-slot="sign-in-changeEmail"
            className={cn("text-ink-2", classNames?.changeEmail)}
            onClick={restart}
          >
            {i18n("useADifferentEmail")}
          </TextAction>
          {available.includes("code") && (
            <TextAction
              data-slot="sign-in-switchMethod"
              className={classNames?.switchMethod}
              onClick={() => {
                chooseMethod("code");
                restart();
              }}
            >
              {i18n("useACodeInstead")}
            </TextAction>
          )}
        </div>
      </div>
    );
  } else {
    const others = available.filter((m) => m !== method);
    const alternatives = (providers.length > 0 && !!onProvider) || !!onPasskey;
    body = (
      <div className={cn("grid gap-5", classNames?.start)} data-slot="sign-in-start">
        {heading(
          title ?? (product ? i18n("signInTo", { product: product }) : i18n("signIn")),
          description ?? i18n("welcomeUseYourWorkEmailToContinue"),
        )}
        {alternatives && (
          <div data-slot="sign-in-alternatives" className={cn("grid gap-2", classNames?.alternatives)}>
            {providers.length > 0 && onProvider && (
              <AuthProviderList
                classNames={providerClassNames}
                providers={providers}
                verb={i18n("continueWith")}
                busy={busy}
                disabled={locked}
                onSelect={(p) =>
                  run(
                    p.id,
                    () => onProvider(p),
                    "provider",
                    i18n("signInWasClosedBeforeItFinished", { label: p.label }),
                  )
                }
              />
            )}
            {onPasskey && (
              <Button
                variant="secondary"
                className={cn("w-full", classNames?.passkey)}
                loading={busy === "passkey"}
                disabled={locked && busy !== "passkey"}
                onClick={() => run("passkey", onPasskey, "passkey", i18n("passkeySignInWasCancelledOrTimed"))}
              >
                <Fingerprint />
                {i18n("signInWithAPasskey")}
              </Button>
            )}
            {otherError && (
              <p
                data-slot="sign-in-providerError"
                role="alert"
                className={cn("text-sm leading-snug text-red", classNames?.providerError)}
              >
                {otherError}
              </p>
            )}
          </div>
        )}
        {alternatives && method && <AuthDivider className={classNames?.divider} />}
        {method && (
          <Form form={form} onSubmit={submit} className={cn("gap-4", classNames?.form)} aria-labelledby={headingId}>
            <FormField
              name="email"
              rules={{
                required: i18n("enterYourEmailAddress"),
                validate: (v: string) => isEmailAddress(v) || i18n("fullEmailAddress"),
              }}
              render={({ field, error }) => (
                <Input
                  className={classNames?.email}
                  label={i18n("email")}
                  type="email"
                  inputMode="email"
                  autoComplete={onPasskey ? "username webauthn" : "username"}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={i18n("nameCompanyCom")}
                  error={error}
                  {...field}
                  value={emailProp ?? field.value}
                  onChange={(event) => {
                    const next = event.target.value;
                    field.onChange(emailProp === undefined ? next : emailProp);
                    onEmailChange?.(next);
                  }}
                />
              )}
            />
            {method === "password" && (
              <div data-slot="sign-in-passwordGroup" className={cn("grid gap-1.5", classNames?.passwordGroup)}>
                <FormField
                  name="password"
                  rules={{
                    validate: (v: string) => method !== "password" || v.length > 0 || i18n("enterYourPassword"),
                  }}
                  render={({ field, error }) => (
                    <PasswordField
                      className={classNames?.password}
                      label={i18n("password")}
                      autoComplete="current-password"
                      error={error}
                      description={caps.hint}
                      {...field}
                      {...caps.handlers}
                      onBlur={() => {
                        field.onBlur();
                        caps.handlers.onBlur();
                      }}
                    />
                  )}
                />
                {onForgotPassword && (
                  <TextAction
                    data-slot="sign-in-forgotPassword"
                    className={cn("justify-self-end text-xs", classNames?.forgotPassword)}
                    onClick={() => onForgotPassword(form.getValues("email").trim())}
                  >
                    {i18n("forgotPassword")}
                  </TextAction>
                )}
              </div>
            )}
            <FormError className={classNames?.formError} />
            <FormSubmit className={cn("w-full", classNames?.submit)} disabled={!!busy}>
              {localizedSUBMIT_LABEL(i18n)[method]}
            </FormSubmit>
            {others.length > 0 && (
              <div
                data-slot="sign-in-methods"
                className={cn("grid justify-items-center gap-1.5 text-sm", classNames?.methods)}
              >
                {others.map((m) => (
                  <TextAction
                    data-slot="sign-in-method"
                    key={m}
                    className={classNames?.method}
                    disabled={locked}
                    onClick={() => {
                      form.clearErrors();
                      chooseMethod(m);
                    }}
                  >
                    {localizedSWITCH_LABEL(i18n)[m]}
                  </TextAction>
                ))}
              </div>
            )}
          </Form>
        )}
        {nothing && (
          <p
            data-slot="sign-in-unconfigured"
            role="note"
            className={cn("rounded-control bg-surface-2 px-3 py-2 text-sm text-ink-2", classNames?.unconfigured)}
          >
            {i18n("signInIsNotSetUpYet")}
          </p>
        )}
      </div>
    );
  }

  return (
    <section
      ref={composedRef}
      style={style}
      aria-labelledby={headingId}
      data-slot="sign-in"
      data-step={step}
      data-method={method}
      className={cn("@container w-full max-w-[400px]", classNames?.root, className)}
    >
      <Bezel
        ref={bezel}
        className={classNames?.bezel}
        innerClassName={cn("p-6 @max-[23.75rem]:p-5", classNames?.bezelInner)}
        footer={
          onSwitchToSignUp && step === "start" ? (
            <p
              data-slot="sign-in-footer"
              className={cn("w-full py-1.5 text-center text-sm text-ink-2", classNames?.footer)}
            >
              {i18n("noAccount")}{" "}
              <TextAction data-slot="sign-in-switchMode" className={classNames?.switchMode} onClick={onSwitchToSignUp}>
                {i18n("signUp")}
              </TextAction>
            </p>
          ) : undefined
        }
      >
        <div data-slot="sign-in-step" key={step} className={cn(!reduced && "animate-enter-rise", classNames?.step)}>
          {body}
        </div>
        {challenge != null && (
          <SignInChallenge className={classNames?.challenge} rise={!reduced}>
            {challenge}
          </SignInChallenge>
        )}
      </Bezel>
    </section>
  );
}

/**
 * Where an auth service draws its bot check. A sibling of the steps, so a check that starts on one step survives the
 * next; open only while it has height (it is asking for a click), measured on size changes alone.
 */
function SignInChallenge({ children, className, rise }: { children: ReactNode; className?: string; rise: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setAsking(el.offsetHeight > 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      data-slot="sign-in-challenge"
      data-state={asking ? "open" : "closed"}
      className={cn(
        // a check with a minimum width (Turnstile: 300 px) wider than a phone's card stays centred
        "grid grid-cols-1 justify-items-center *:m-0! *:w-full *:min-w-min data-[state=open]:mt-4",
        asking && rise && "animate-enter-rise",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default SignIn;
