"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useEffect, useId, useRef, useState, type ReactNode, type Ref, type CSSProperties } from "react";
import { useForm } from "react-hook-form";
import { AlertCircle } from "lucide-react";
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
import { Checkbox } from "../../components/checkbox/checkbox";
import { Form, FormError, FormField, FormSubmit } from "../../components/form/form";
import { Input } from "../../components/input/input";
import { OtpInput } from "../../components/otp-input/otp-input";
import { PasswordField, scorePassword } from "../../components/password-field/password-field";
import { Spinner } from "../../components/spinner/spinner";
import { authErrorField, authErrorMessage, isEmailAddress, type AuthAccount, type AuthProvider } from "../../lib/auth";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { cn } from "../../lib/utils";
import { TextAction } from "../../components/_shared/text-action";

export interface SignupDetails {
  /** Human-readable name of this record. Required. */
  name: string;
  /** Email address shown for this person. Required. */
  email: string;
  /** Password provided by the person creating the account. Required. */
  password: string;
}

export type { AuthProviderListClassNames };
export type SignupFormClassNames = Partial<
  Record<
    | "avatar"
    | "email"
    | "password"
    | "formError"
    | "divider"
    | "bezel"
    | "bezelInner"
    | "name"
    | "consent"
    | "headingGroup"
    | "heading"
    | "description"
    | "done"
    | "accountEmail"
    | "verify"
    | "address"
    | "otp"
    | "codeStatus"
    | "countdown"
    | "resend"
    | "changeEmail"
    | "start"
    | "alternatives"
    | "providerError"
    | "form"
    | "termsLink"
    | "privacyLink"
    | "consentError"
    | "submit"
    | "root"
    | "footer"
    | "switchMode"
    | "step",
    string
  >
>;
export interface SignupFormProps {
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: SignupFormClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the provider component's named parts; no overrides by default. */
  providerClassNames?: AuthProviderListClassNames;
  /** Create the account. Reject with AuthFieldError to blame a field (a taken email), or any Error for a form message.
   *  With onVerifyEmail, resolve once the confirmation code is on its way. */
  onSubmit: (details: SignupDetails) => Promise<void | AuthAccount>;
  /** Adds a step that checks the code emailed to the new address. */
  onVerifyEmail?: (email: string, code: string) => Promise<void | AuthAccount>;
  /** Offers "Resend code" in that step once the countdown ends. */
  onResendCode?: (email: string) => Promise<void>;
  /** Single sign-on choices, with your own icons. */
  providers?: AuthProvider[];
  /** Start sign-up with a provider (usually a redirect). Resolve with the account if it completes in place. */
  onProvider?: (provider: AuthProvider) => Promise<void | AuthAccount>;
  /** Shows "Have an account? Sign in". */
  onSwitchToSignIn?: () => void;
  /** Runs once the account exists and, when verifying, the email is confirmed. */
  onSuccess?: (account: AuthAccount) => void;
  /** With either link, a required consent checkbox names both. */
  termsHref?: string;
  /** URL of the privacy policy linked from the form. Defaults to no privacy-policy link. */
  privacyHref?: string;
  /** Your product's name, used in the description. */
  product?: string;
  /** Default "Create an account". */
  title?: ReactNode;
  /** Supporting text beneath the label or heading. Defaults to no supporting text. */
  description?: ReactNode;
  /** Controlled name, email and password fields; omitted by default to keep edits locally. */
  values?: SignupDetails;
  /** Initial field values when uncontrolled; defaults to empty name, email and password strings. */
  defaultValues?: Partial<SignupDetails>;
  /** Reports a name, email or password edit; no callback by default, and consent is not included. */
  onValuesChange?: (values: SignupDetails) => void;
  /** Default 8. */
  minPasswordLength?: number;
  /** Characters in the emailed code. Default 6. */
  codeLength?: number;
  /** Seconds before another code can be sent. Default 30. */
  resendAfter?: number;
  /** The heading level of each step. Default 1. */
  headingLevel?: 1 | 2 | 3;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

type Step = "form" | "verify" | "done";
interface Values extends SignupDetails {
  terms: boolean;
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * The account creation card. Fields say what is wrong as soon as a submit fails and clear as they are fixed; the
 * password shows its strength and whether Caps Lock is on; your onSubmit's promise drives the button, and its
 * rejection lands next to the field it is about. With onVerifyEmail it continues to an emailed-code check.
 */
export function SignupForm({
  onSubmit,
  onVerifyEmail,
  onResendCode,
  providers = [],
  onProvider,
  onSwitchToSignIn,
  onSuccess,
  termsHref,
  privacyHref,
  product,
  title: titleProp,
  description,
  values,
  defaultValues,
  onValuesChange,
  minPasswordLength = 8,
  codeLength = 6,
  resendAfter = 30,
  headingLevel = 1,
  className,
  classNames,
  providerClassNames,
  style,
  ref,
}: SignupFormProps) {
  const i18n = useMessages("signup-form", englishMessages);
  const title = titleProp === undefined ? i18n("title") : titleProp;

  const H = `h${headingLevel}` as "h1";
  const headingId = useId();
  const root = useRef<HTMLElement | null>(null);
  const composedRef = useComposedRef(root, ref);
  const reduced = useReducedMotionSafe();
  const consent = !!(termsHref || privacyHref);

  const [step, setStep] = useState<Step>("form");
  const [details, setDetails] = useState<SignupDetails | null>(null);
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [otherError, setOtherError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | undefined>();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [wait, setWait] = useState(0);
  const focusNext = useRef<"heading" | "name" | "code" | null>(null);

  const form = useForm<Values>({
    defaultValues: { name: "", email: "", password: "", terms: false, ...defaultValues, ...values },
  });
  useEffect(() => {
    if (!values) return;
    form.setValue("name", values.name);
    form.setValue("email", values.email);
    form.setValue("password", values.password);
  }, [values, form]);
  const change = (key: keyof SignupDetails, next: string) => {
    const { name, email, password } = form.getValues();
    onValuesChange?.({ ...(values ?? { name, email, password }), [key]: next });
  };
  const caps = useCapsLock();
  const submitting = form.formState.isSubmitting;
  // the card's height follows each step (the form, the emailed code, the welcome)
  const bezel = useRef<HTMLElement>(null);
  useHeightMorph(bezel, step);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    const el = root.current,
      target = focusNext.current;
    if (!el || !target) return;
    focusNext.current = null;
    if (target === "heading") el.querySelector<HTMLElement>("[data-slot=signup-form-heading]")?.focus();
    else if (target === "name") form.setFocus("name");
    else el.querySelector<HTMLElement>("[data-slot=otp-input-field]")?.focus();
  });

  const go = (next: Step, focus: typeof focusNext.current) => {
    focusNext.current = focus;
    setStep(next);
  };
  const finish = (acc: AuthAccount) => {
    setAccount(acc);
    go("done", "heading");
    onSuccess?.(acc);
  };
  const accountOf = (d: SignupDetails, acc: void | AuthAccount) => acc || { name: d.name, email: d.email };

  const submit = async ({ name, email, password }: Values) => {
    const d = { name: name.trim(), email: email.trim(), password };
    setOtherError(null);
    try {
      const acc = await onSubmit(d);
      setDetails(d);
      if (onVerifyEmail) {
        setCode("");
        setCodeError(undefined);
        setWait(resendAfter);
        go("verify", "code");
      } else finish(accountOf(d, acc));
    } catch (e) {
      const field = authErrorField(e);
      if (field === "name" || field === "email" || field === "password" || field === "terms")
        form.setError(field, { message: authErrorMessage(e, i18n("authFailure")) }, { shouldFocus: true });
      else throw e;
    }
  };

  const verify = async (value: string) => {
    if (!details || !onVerifyEmail) return;
    setChecking(true);
    setCodeError(undefined);
    try {
      finish(accountOf(details, await onVerifyEmail(details.email, value)));
    } catch (e) {
      setCodeError(authErrorMessage(e, i18n("authFailure")));
      setCode("");
      focusNext.current = "code";
    } finally {
      setChecking(false);
    }
  };

  const resend = async () => {
    if (!details || !onResendCode) return;
    setResending(true);
    setCodeError(undefined);
    try {
      await onResendCode(details.email);
      setCode("");
      setWait(resendAfter);
      focusNext.current = "code";
    } catch (e) {
      setCodeError(authErrorMessage(e, i18n("authFailure")));
    } finally {
      setResending(false);
    }
  };

  const provider = async (p: AuthProvider) => {
    if (!onProvider) return;
    setBusy(p.id);
    setOtherError(null);
    try {
      const acc = await onProvider(p);
      if (acc) finish(acc);
    } catch (e) {
      setOtherError(authErrorMessage(e, i18n("providerFailed", { provider: p.label })));
    } finally {
      setBusy(null);
    }
  };

  const heading = (text: ReactNode, line?: ReactNode) => (
    <div data-slot="signup-form-headingGroup" className={cn("grid gap-1.5", classNames?.headingGroup)}>
      <H
        id={headingId}
        tabIndex={-1}
        data-slot="signup-form-heading"
        className={cn("text-heading text-balance text-ink outline-none", classNames?.heading)}
      >
        {text}
      </H>
      {line && (
        <p
          data-slot="signup-form-description"
          className={cn("text-sm leading-relaxed text-pretty text-ink-2", classNames?.description)}
        >
          {line}
        </p>
      )}
    </div>
  );
  let body: ReactNode;
  if (step === "done" && account) {
    body = (
      <div
        className={cn("grid justify-items-center gap-4 py-2 text-center", classNames?.done)}
        data-slot="signup-form-done"
      >
        <AuthDoneAvatar className={classNames?.avatar} name={account.name} src={account.avatar} />
        {heading(
          i18n("welcome", { value: product ? i18n("to", { product: product }) : "", value2: firstName(account.name) }),
          <>
            {i18n("yourAccountIsReadySignedInAs")}{" "}
            <span data-slot="signup-form-accountEmail" className={cn("text-ink-2", classNames?.accountEmail)}>
              {account.email}
            </span>
            .
          </>,
        )}
      </div>
    );
  } else if (step === "verify" && details) {
    body = (
      <div className={cn("grid gap-5", classNames?.verify)} data-slot="signup-form-verify">
        {heading(
          i18n("confirmYourEmail"),
          <>
            {i18n("enterTheDigitCodeWeSentTo", { codeLength: codeLength })}{" "}
            <span data-slot="signup-form-address" className={cn("font-medium text-ink-2", classNames?.address)}>
              {details.email}
            </span>
            {i18n("itExpiresIn10Minutes")}
          </>,
        )}
        <OtpInput
          label={i18n("confirmationCode")}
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
          data-slot="signup-form-codeStatus"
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
          ) : !onResendCode ? (
            <>{i18n("checkYourSpamFolderIfItIsn")}</>
          ) : wait > 0 ? (
            <>
              {i18n("didnTGetItYouCanResend")}{" "}
              <span data-slot="signup-form-countdown" className={cn("font-numeric text-ink", classNames?.countdown)}>
                {clock(wait)}
              </span>
            </>
          ) : (
            <>
              {i18n("didnTGetIt")}{" "}
              <TextAction
                data-slot="signup-form-resend"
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
          data-slot="signup-form-changeEmail"
          className={cn("justify-self-center text-sm text-ink-2", classNames?.changeEmail)}
          disabled={checking}
          onClick={() => {
            setCode("");
            setCodeError(undefined);
            go("form", "name");
          }}
        >
          {i18n("changeEmail")}
        </TextAction>
      </div>
    );
  } else {
    body = (
      <div className={cn("grid gap-5", classNames?.start)} data-slot="signup-form-start">
        {heading(
          title,
          description ??
            (product ? i18n("getStartedWithItTakesAboutA", { product: product }) : i18n("itTakesAboutAMinute")),
        )}
        {providers.length > 0 && onProvider && (
          <div data-slot="signup-form-alternatives" className={cn("grid gap-2", classNames?.alternatives)}>
            <AuthProviderList
              classNames={providerClassNames}
              providers={providers}
              verb={i18n("signUpWith")}
              busy={busy}
              disabled={submitting || !!busy}
              onSelect={provider}
            />
            {otherError && (
              <p
                data-slot="signup-form-providerError"
                role="alert"
                className={cn("text-sm leading-snug text-red", classNames?.providerError)}
              >
                {otherError}
              </p>
            )}
          </div>
        )}
        {providers.length > 0 && onProvider && <AuthDivider className={classNames?.divider} />}
        <Form form={form} onSubmit={submit} className={cn("gap-4", classNames?.form)} aria-labelledby={headingId}>
          <FormField
            name="name"
            rules={{ validate: (v: string) => v.trim().length > 0 || i18n("enterYourName") }}
            render={({ field, error }) => (
              <Input
                className={classNames?.name}
                label={i18n("fullName")}
                autoComplete="name"
                placeholder={i18n("mayaLindqvist")}
                error={error}
                {...field}
                value={values?.name ?? field.value}
                onChange={(event) => {
                  const next = event.target.value;
                  field.onChange(values === undefined ? next : values.name);
                  change("name", next);
                }}
              />
            )}
          />
          <FormField
            name="email"
            rules={{
              required: i18n("enterYourWorkEmail"),
              validate: (v: string) => isEmailAddress(v) || i18n("fullEmailAddress"),
            }}
            render={({ field, error }) => (
              <Input
                className={classNames?.email}
                label={i18n("workEmail")}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={i18n("nameCompanyCom")}
                error={error}
                {...field}
                value={values?.email ?? field.value}
                onChange={(event) => {
                  const next = event.target.value;
                  field.onChange(values === undefined ? next : values.email);
                  change("email", next);
                }}
              />
            )}
          />
          <FormField
            name="password"
            rules={{
              required: i18n("chooseAPassword"),
              validate: (v: string) =>
                v.length >= minPasswordLength
                  ? scorePassword(v) >= 2 || i18n("tooEasyToGuessAddLengthOr")
                  : i18n("useAtLeastCharacters", { minPasswordLength: minPasswordLength }),
            }}
            render={({ field, error }) => (
              <PasswordField
                className={classNames?.password}
                label={i18n("password")}
                autoComplete="new-password"
                showStrength
                error={error}
                description={
                  caps.hint ?? i18n("atLeastCharactersAShortPhraseWorks", { minPasswordLength: minPasswordLength })
                }
                {...field}
                {...caps.handlers}
                value={values?.password ?? field.value}
                onChange={(event) => {
                  const next = event.target.value;
                  field.onChange(values === undefined ? next : values.password);
                  change("password", next);
                }}
                onBlur={() => {
                  field.onBlur();
                  caps.handlers.onBlur();
                }}
              />
            )}
          />
          {consent && (
            <FormField
              name="terms"
              rules={{ validate: (v: boolean) => v || i18n("acceptTheTermsToCreateAnAccount") }}
              render={({ field, error }) => (
                <Checkbox
                  className={classNames?.consent}
                  name={field.name}
                  ref={field.ref}
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                  onBlur={field.onBlur}
                  invalid={!!error}
                  label={
                    <>
                      {i18n("iAgreeToThe")}{" "}
                      {termsHref ? (
                        <TextAction asChild className={classNames?.termsLink}>
                          <a data-slot="signup-form-termsLink" href={termsHref}>
                            {i18n("terms")}
                          </a>
                        </TextAction>
                      ) : (
                        i18n("terms")
                      )}{" "}
                      {i18n("and")}{" "}
                      {privacyHref ? (
                        <TextAction asChild className={classNames?.privacyLink}>
                          <a data-slot="signup-form-privacyLink" href={privacyHref}>
                            {i18n("privacyPolicy")}
                          </a>
                        </TextAction>
                      ) : (
                        i18n("privacyPolicy")
                      )}
                    </>
                  }
                  description={
                    error ? (
                      <span
                        data-slot="signup-form-consentError"
                        className={cn("flex items-start gap-1.5 text-red", classNames?.consentError)}
                      >
                        <AlertCircle aria-hidden className="mt-px size-3.5 shrink-0" />
                        {error}
                      </span>
                    ) : undefined
                  }
                />
              )}
            />
          )}
          <FormError className={classNames?.formError} />
          <FormSubmit className={cn("w-full", classNames?.submit)} disabled={!!busy}>
            {i18n("createAccount")}
          </FormSubmit>
        </Form>
      </div>
    );
  }

  return (
    <section
      ref={composedRef}
      style={style}
      aria-labelledby={headingId}
      data-slot="signup-form"
      data-step={step}
      className={cn("@container w-full max-w-[400px]", classNames?.root, className)}
    >
      <Bezel
        ref={bezel}
        className={classNames?.bezel}
        innerClassName={cn("p-6 @max-[23.75rem]:p-5", classNames?.bezelInner)}
        footer={
          onSwitchToSignIn && step === "form" ? (
            <p
              data-slot="signup-form-footer"
              className={cn("w-full py-1.5 text-center text-sm text-ink-2", classNames?.footer)}
            >
              {i18n("haveAnAccount")}{" "}
              <TextAction
                data-slot="signup-form-switchMode"
                className={classNames?.switchMode}
                onClick={onSwitchToSignIn}
              >
                {i18n("signIn")}
              </TextAction>
            </p>
          ) : undefined
        }
      >
        <div data-slot="signup-form-step" key={step} className={cn(!reduced && "animate-enter-rise", classNames?.step)}>
          {body}
        </div>
      </Bezel>
    </section>
  );
}

export default SignupForm;
