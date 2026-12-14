"use client";

import * as React from "react";
import { AtSign, ChevronDown, FileText, Globe2, Image, Loader2, Paperclip, Reply, Send, X } from "lucide-react";

export interface ComposerPerson { id: string; name: string; arabicName?: string; handle: string; initials: string; }
export interface ComposerAttachment { id: string; name: string; size: number; kind: "document" | "image"; file?: File; }
export interface ComposerQuote { id: string; author: string; text: string; }
export interface ComposerMessage { id: string; author: string; initials: string; text: string; direction?: "auto" | "ltr" | "rtl"; timestamp: string; outgoing?: boolean; attachments?: ComposerAttachment[]; quote?: ComposerQuote; }
export interface ComposerPayload { text: string; direction: "auto" | "ltr" | "rtl"; attachments: ComposerAttachment[]; quote?: ComposerQuote; }
export interface MixedScriptComposerProps { initialLanguage?: "en" | "ar"; initialText?: string; initialMessages?: ComposerMessage[]; people?: ComposerPerson[]; maxLength?: number; className?: string; onSend?: (payload: ComposerPayload) => void | Promise<void>; }

const defaultPeople: ComposerPerson[] = [
  { id: "nora", name: "Nora", arabicName: "نورا", handle: "Nora", initials: "NO" },
  { id: "lina", name: "Lina", arabicName: "لينا", handle: "Lina", initials: "LI" },
  { id: "omar", name: "Omar", arabicName: "عمر", handle: "Omar", initials: "OM" },
];
const defaultMessages: ComposerMessage[] = [
  { id: "nora-note", author: "Nora", initials: "NO", text: "The release brief is ready. Please check PR-024 and share your notes with product@example.com.", timestamp: "2026-10-12T08:20:00Z" },
  { id: "lina-note", author: "لينا", initials: "LI", text: "راجعت النسخة العربية. العناوين واضحة، ويمكننا إضافة الملاحظات إلى release-notes.pdf قبل المراجعة النهائية.", timestamp: "2026-10-12T08:24:00Z" },
];
const sampleAttachments: ComposerAttachment[] = [
  { id: "sample-brief", name: "release-notes.pdf", size: 238592, kind: "document" },
  { id: "sample-arabic", name: "ملاحظات-الإطلاق.pdf", size: 88064, kind: "document" },
  { id: "sample-map", name: "workspace-map.png", size: 524288, kind: "image" },
];
const labels = {
  en: { workspace: "Team conversation", title: "Release room", local: "Local preview", language: "Interface language", conversation: "Conversation", you: "You", reply: "Reply to", cancelReply: "Remove quoted reply", composer: "Your message", preview: "Message preview", placeholder: "Write in Arabic, English, or both…", direction: "Message direction", auto: "Auto", ltr: "Left to right", rtl: "Right to left", attach: "Add attachment", attachmentMenu: "Attachments", closeAttachments: "Close attachments", chooseFile: "Choose local files", samples: "Try a sample", remove: "Remove attachment", mention: "Mention teammate", teammates: "Teammates", noMatches: "No matching teammates", send: "Send preview", sending: "Adding…", sent: "Message added to the local preview.", failed: "The message could not be added. Your draft and attachments are retained.", limit: "The message exceeds the character limit.", empty: "Write a message or attach a file.", footer: "Enter for a new line · Ctrl / ⌘ + Enter to send", retained: "Messages stay in this local preview.", attachmentLimit: "Keep up to 3 attachments, each no larger than 5 MiB.", draftLabel: "Draft", directionHint: "Direction follows the first strong letter in each paragraph.", fileTooLarge: "Some files were skipped. Use up to 3 files, each no larger than 5 MiB.", clear: "Clear draft", characters: "characters", timeZone: "Times in UTC" },
  ar: { workspace: "محادثة الفريق", title: "غرفة الإصدار", local: "معاينة محلية", language: "لغة الواجهة", conversation: "المحادثة", you: "أنت", reply: "الرد على", cancelReply: "إزالة الرد المقتبس", composer: "رسالتك", preview: "معاينة الرسالة", placeholder: "اكتب بالعربية أو الإنجليزية أو باللغتين…", direction: "اتجاه الرسالة", auto: "تلقائي", ltr: "من اليسار إلى اليمين", rtl: "من اليمين إلى اليسار", attach: "إضافة مرفق", attachmentMenu: "المرفقات", closeAttachments: "إغلاق المرفقات", chooseFile: "اختيار ملفات محلية", samples: "تجربة نموذج", remove: "إزالة المرفق", mention: "الإشارة إلى زميل", teammates: "الزملاء", noMatches: "لا يوجد زميل مطابق", send: "إرسال إلى المعاينة", sending: "جارٍ الإضافة…", sent: "تمت إضافة الرسالة إلى المعاينة المحلية.", failed: "تعذرت إضافة الرسالة. تم الاحتفاظ بالمسودة والمرفقات.", limit: "تجاوزت الرسالة الحد المسموح للأحرف.", empty: "اكتب رسالة أو أرفق ملفًا.", footer: "Enter لسطر جديد · Ctrl / ⌘ + Enter للإرسال", retained: "تبقى الرسائل في هذه المعاينة المحلية.", attachmentLimit: "حتى ٣ مرفقات، بحجم لا يتجاوز ٥ ميبيبايت لكل ملف.", draftLabel: "مسودة", directionHint: "يتبع الاتجاه أول حرف واضح الاتجاه في كل فقرة.", fileTooLarge: "تم تخطي بعض الملفات. اختر حتى ٣ ملفات، بحجم لا يتجاوز ٥ ميبيبايت لكل ملف.", clear: "مسح المسودة", characters: "أحرف", timeZone: "الأوقات بالتوقيت العالمي UTC" },
};
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function inferredDirection(text: string): "ltr" | "rtl" { const first = text.match(/\p{L}/u)?.[0]; return first && /[\u0590-\u08ff]/u.test(first) ? "rtl" : "ltr"; }
function MixedText({ text, direction = "auto" }: { text: string; direction?: "auto" | "ltr" | "rtl" }) {
  return <div className="space-y-2">{text.split("\n").map((line, index) => <p key={index} dir={direction} className="min-h-5 whitespace-pre-wrap break-words text-start leading-6">{line.split(/(https?:\/\/[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|@[A-Za-z0-9_-]+|[A-Z]{2,8}-\d+|[A-Za-z0-9_-]+\.(?:pdf|png|jpg|md|txt))/gi).map((piece, part) => /^(?:https?:\/\/|[A-Z0-9._%+-]+@|@[A-Za-z]|[A-Z]{2,8}-\d+|[A-Za-z0-9_-]+\.(?:pdf|png|jpg|md|txt))/i.test(piece) ? <bdi key={part} dir="ltr" className={piece.startsWith("@") ? "rounded bg-primary/10 px-1 py-0.5 text-primary" : "[overflow-wrap:anywhere]"}>{piece}</bdi> : <React.Fragment key={part}>{piece}</React.Fragment>)}</p>)}</div>;
}

export default function MixedScriptComposer({ initialLanguage = "en", initialText = "راجعت التحديثات الخاصة بـ PR-024.\n@Nora please check the final brief at https://example.com/brief before we continue.", initialMessages = defaultMessages, people = defaultPeople, maxLength = 600, className = "", onSend }: MixedScriptComposerProps) {
  const id = React.useId();
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const thread = React.useRef<HTMLDivElement>(null);
  const fileInput = React.useRef<HTMLInputElement>(null);
  const pendingCaret = React.useRef<number | null>(null);
  const sendingGuard = React.useRef(false);
  const messageSequence = React.useRef(0);
  const [language, setLanguage] = React.useState<"en" | "ar">(initialLanguage);
  const [text, setText] = React.useState(initialText);
  const [messages, setMessages] = React.useState(initialMessages);
  const [direction, setDirection] = React.useState<"auto" | "ltr" | "rtl">("auto");
  const [attachments, setAttachments] = React.useState<ComposerAttachment[]>([]);
  const [quote, setQuote] = React.useState<ComposerQuote | undefined>();
  const [menu, setMenu] = React.useState<"attachments" | "mentions" | null>(null);
  const [caret, setCaret] = React.useState(initialText.length);
  const [dismissedMention, setDismissedMention] = React.useState(false);
  const [activeMention, setActiveMention] = React.useState(0);
  const [sending, setSending] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [error, setError] = React.useState("");
  const t = labels[language];
  const uiRtl = language === "ar";
  const limit = Number.isFinite(maxLength) ? Math.max(1, Math.floor(maxLength)) : 600;
  const count = Array.from(text).length;
  const tooLong = count > limit;
  const mentionMatch = text.slice(0, caret).match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u);
  const query = mentionMatch?.[1]?.toLocaleLowerCase() ?? "";
  const mentioning = !sending && !dismissedMention && (menu === "mentions" || Boolean(mentionMatch));
  const matches = people.filter(person => `${person.name} ${person.arabicName ?? ""} ${person.handle}`.toLocaleLowerCase().includes(query));
  const selectedMention = matches[Math.min(activeMention, Math.max(0, matches.length - 1))];
  const effectiveDirection = direction === "auto" ? inferredDirection(text) : direction;
  const canSend = !sending && !tooLong && (Boolean(text.trim()) || attachments.length > 0);

  React.useEffect(() => { if (pendingCaret.current !== null && textarea.current) { const position = pendingCaret.current; pendingCaret.current = null; textarea.current.focus(); textarea.current.setSelectionRange(position, position); setCaret(position); } }, [text]);
  React.useEffect(() => { setActiveMention(0); }, [query]);
  React.useEffect(() => { if (thread.current) thread.current.scrollTop = thread.current.scrollHeight; }, [messages.length]);
  React.useEffect(() => {
    if (!menu && !mentioning) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setMenu(null); setDismissedMention(true); textarea.current?.focus(); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu, mentioning]);
  const insertMention = (person: ComposerPerson) => {
    const before = text.slice(0, caret);
    const after = text.slice(caret);
    const match = before.match(/@([\p{L}\p{N}_-]*)$/u);
    const prefix = match ? before.slice(0, before.length - match[0].length) : before + (before && !/\s$/.test(before) ? " " : "");
    const inserted = `${prefix}@${person.handle} `;
    pendingCaret.current = inserted.length;
    setText(inserted + after); setMenu(null); setDismissedMention(false); setError("");
  };
  const addSample = (attachment: ComposerAttachment) => { if (attachments.length >= 3 || attachments.some(item => item.id === attachment.id)) return; setAttachments(value => [...value, attachment]); setMenu(null); setError(""); textarea.current?.focus(); };
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    let skipped = false;
    const added: ComposerAttachment[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024 || attachments.length + added.length >= 3) { skipped = true; continue; }
      added.push({ id: `${id}-file-${messageSequence.current++}`, name: file.name, size: file.size, kind: file.type.startsWith("image/") ? "image" : "document", file });
    }
    setAttachments(value => [...value, ...added]); setMenu(null); setError(skipped ? "fileTooLarge" : "");
    if (fileInput.current) fileInput.current.value = "";
  };
  const send = async () => {
    if (sendingGuard.current || !canSend) return;
    sendingGuard.current = true; setSending(true); setError(""); setNotice(""); setMenu(null); setDismissedMention(true);
    const payload: ComposerPayload = { text: text.trim(), direction, attachments: [...attachments], ...(quote ? { quote: { ...quote } } : {}) };
    try {
      await onSend?.(payload);
      setMessages(value => [...value, { id: `${id}-message-${messageSequence.current++}`, author: "You", initials: "YO", timestamp: new Date().toISOString(), outgoing: true, ...payload }]);
      setText(""); setAttachments([]); setQuote(undefined); setCaret(0); setNotice("sent");
    } catch { setError("failed"); }
    finally { sendingGuard.current = false; setSending(false); window.setTimeout(() => textarea.current?.focus(), 0); }
  };
  const keyboard = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (mentioning && matches.length) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setActiveMention(value => (value + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length); return; }
      if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) { event.preventDefault(); if (selectedMention) insertMention(selectedMention); return; }
    }
    if (event.key === "Escape") { setMenu(null); setDismissedMention(true); return; }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void send(); }
  };

  return <section aria-label="Mixed script composer" lang={language} dir={uiRtl ? "rtl" : "ltr"} className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6"><div><div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{t.workspace}</div><h2 className="text-lg font-semibold tracking-tight">{t.title}</h2></div><div className="flex items-center gap-3"><span className="hidden rounded-full border border-border px-2.5 py-1 text-[10px] text-muted-foreground sm:inline-flex">{t.local}</span><div role="group" aria-label={t.language} dir="ltr" className="flex rounded-lg bg-muted p-1">{(["en", "ar"] as const).map(lang => <button type="button" key={lang} lang={lang} aria-label={lang === "en" ? "English" : "العربية"} aria-pressed={language === lang} onClick={() => setLanguage(lang)} className={`rounded-md px-2.5 py-1.5 text-xs ${focus} ${language === lang ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}>{lang === "en" ? "English" : "العربية"}</button>)}</div></div></header>
    <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-e">
        <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-4 text-[10px] uppercase tracking-[0.12em] text-muted-foreground"><span>{t.conversation}</span><div className="flex -space-x-1.5" dir="ltr">{people.slice(0, 3).map(person => <span key={person.id} className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-card bg-muted text-[7px] font-medium">{person.initials}</span>)}</div></div>
        <div ref={thread} role="log" aria-label={t.conversation} aria-live="off" className="h-60 overflow-y-auto overscroll-contain px-5 py-3 sm:h-64 sm:px-6">
          <div className="space-y-4">{messages.map(message => <article key={message.id} className={`flex gap-2.5 ${message.outgoing ? "flex-row-reverse" : ""}`}><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[8px] font-medium ${message.outgoing ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{message.outgoing ? "YO" : message.initials}</span><div className="min-w-0 max-w-[calc(100%_-_2.375rem)] flex-1"><div className={`mb-1 flex items-center gap-2 ${message.outgoing ? "justify-end" : ""}`}><span className="text-[10px] font-medium"><bdi>{message.outgoing ? t.you : message.author}</bdi></span><time dateTime={message.timestamp} className="text-[9px] text-muted-foreground"><bdi dir="ltr">{new Intl.DateTimeFormat(language === "ar" ? "ar-u-nu-arab" : "en", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(new Date(message.timestamp))}</bdi></time><button type="button" disabled={sending} aria-label={`${t.reply} ${message.outgoing ? t.you : message.author}`} onClick={() => { setQuote({ id: message.id, author: message.outgoing ? t.you : message.author, text: message.text.slice(0, 160) || message.attachments?.[0]?.name || "" }); textarea.current?.focus(); }} className={`rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-40 ${focus}`}><Reply aria-hidden="true" className={`h-3 w-3 ${uiRtl ? "-scale-x-100" : ""}`} /></button></div><div className={`rounded-xl border px-3 py-2.5 text-xs ${message.outgoing ? "border-primary/15 bg-primary/5" : "border-border bg-muted/30"}`}>{message.quote && <div className="mb-2 border-s-2 border-primary/30 ps-2 text-[10px] text-muted-foreground"><bdi className="font-medium">{message.quote.author}</bdi><div className="mt-1 max-h-12 overflow-hidden"><MixedText text={message.quote.text} /></div></div>}{message.text && <MixedText text={message.text} direction={message.direction ?? "auto"} />}{message.attachments?.map(attachment => <div key={attachment.id} className="mt-2 flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background p-2"><FileText aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><span className="min-w-0 break-all text-[10px]"><bdi dir="auto">{attachment.name}</bdi></span><span className="ms-auto shrink-0 text-[9px] text-muted-foreground"><bdi dir="ltr">{Math.ceil(attachment.size / 1024)} KiB</bdi></span></div>)}</div></div></article>)}</div>
        </div>
        <div className="px-5 pb-3 text-[9px] text-muted-foreground sm:px-6">{t.timeZone}</div>
      </div>
      <aside aria-label={t.preview} className="min-w-0 bg-muted/20 p-5 sm:p-6"><div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-muted-foreground"><span>{t.preview}</span><span className="rounded border border-border px-1.5 py-0.5 text-[9px]">{t.draftLabel}</span></div><div className="mt-4 min-h-40 rounded-xl border border-border bg-background p-4 text-xs">{quote && <div className="mb-3 border-s-2 border-primary/40 ps-3 text-[10px] text-muted-foreground"><p className="font-medium"><bdi>{quote.author}</bdi></p><div className="mt-1 max-h-12 overflow-hidden"><MixedText text={quote.text} /></div></div>}{text ? <MixedText text={text} direction={direction} /> : <p className="text-muted-foreground">{t.empty}</p>}{attachments.map(attachment => <div key={attachment.id} className="mt-2 flex items-center gap-2 rounded-lg bg-muted/60 p-2 text-[10px]"><Paperclip aria-hidden="true" className="h-3 w-3 shrink-0" /><bdi dir="auto" className="min-w-0 break-all">{attachment.name}</bdi></div>)}</div><div className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-muted-foreground"><Globe2 aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{direction === "auto" ? t.directionHint : direction === "rtl" ? t.rtl : t.ltr}</span></div></aside>
    </div>
    <div className="border-t border-border p-4 sm:px-6 sm:py-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor={`${id}-text`} className="text-xs font-medium">{t.composer}</label><label htmlFor={`${id}-direction`} className="flex items-center gap-2 text-[10px] text-muted-foreground">{t.direction}<select id={`${id}-direction`} value={direction} disabled={sending} onChange={event => setDirection(event.target.value as "auto" | "ltr" | "rtl")} className={`rounded-md border border-input bg-background px-2 py-1 text-[10px] text-foreground ${focus}`}><option value="auto">{t.auto}</option><option value="ltr">{t.ltr}</option><option value="rtl">{t.rtl}</option></select></label></div>
      <div className="relative rounded-xl border border-input bg-background focus-within:border-ring">
        {quote && <div className="mx-3 mt-3 flex items-start justify-between gap-2 rounded-lg border-s-2 border-primary bg-muted/50 p-2.5"><div className="min-w-0 text-[10px]"><p className="font-medium">{t.reply} <bdi>{quote.author}</bdi></p><p dir="auto" className="mt-1 truncate text-muted-foreground">{quote.text}</p></div><button type="button" disabled={sending} aria-label={t.cancelReply} onClick={() => setQuote(undefined)} className={`shrink-0 rounded p-1 hover:bg-muted ${focus}`}><X aria-hidden="true" className="h-3 w-3" /></button></div>}
        <textarea ref={textarea} id={`${id}-text`} dir={direction} placeholder={t.placeholder} value={text} disabled={sending} aria-invalid={tooLong} aria-describedby={`${id}-help ${id}-feedback`} aria-controls={mentioning ? `${id}-mentions` : undefined} aria-activedescendant={mentioning && selectedMention ? `${id}-person-${selectedMention.id}` : undefined} aria-haspopup="listbox" onChange={event => { setText(event.target.value); setCaret(event.target.selectionStart); setDismissedMention(false); setError(""); setNotice(""); }} onSelect={event => setCaret(event.currentTarget.selectionStart)} onKeyDown={keyboard} rows={3} className="block min-h-24 w-full resize-y rounded-xl bg-transparent px-3 py-3 text-start text-sm leading-7 text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60" />
        {attachments.length > 0 && <div className="flex flex-wrap gap-2 px-3 pb-3">{attachments.map(attachment => <span key={attachment.id} className="flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2 py-1.5 text-[10px]">{attachment.kind === "image" ? <Image aria-hidden="true" className="h-3 w-3 shrink-0 text-muted-foreground" /> : <FileText aria-hidden="true" className="h-3 w-3 shrink-0 text-muted-foreground" />}<bdi dir="auto" className="min-w-0 truncate">{attachment.name}</bdi><button type="button" disabled={sending} aria-label={`${t.remove}: ${attachment.name}`} onClick={() => setAttachments(value => value.filter(item => item.id !== attachment.id))} className={`shrink-0 rounded p-0.5 hover:bg-muted ${focus}`}><X aria-hidden="true" className="h-3 w-3" /></button></span>)}</div>}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2"><div className="flex items-center gap-1"><button type="button" disabled={sending || attachments.length >= 3} aria-label={t.attach} aria-expanded={menu === "attachments"} aria-controls={`${id}-attachments`} onClick={() => { setMenu(menu === "attachments" ? null : "attachments"); setDismissedMention(true); }} className={`rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-40 ${focus}`}><Paperclip aria-hidden="true" className="h-4 w-4" /></button><button type="button" disabled={sending} aria-label={t.mention} aria-expanded={mentioning} aria-controls={`${id}-mentions`} onClick={() => { setMenu(mentioning ? null : "mentions"); setDismissedMention(mentioning); textarea.current?.focus(); }} className={`rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-40 ${focus}`}><AtSign aria-hidden="true" className="h-4 w-4" /></button><span className="ms-1 rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"><bdi dir="ltr">{direction === "auto" ? `AUTO · ${effectiveDirection.toUpperCase()}` : direction.toUpperCase()}</bdi></span></div><div className="flex items-center gap-3"><span className={`font-mono text-[10px] tabular-nums ${tooLong ? "text-destructive" : "text-muted-foreground"}`} aria-label={`${count} / ${limit} ${t.characters}`}><bdi dir="ltr">{count}/{limit}</bdi></span><button type="button" disabled={!canSend} onClick={() => void send()} className={`flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40 ${focus}`}>{sending ? <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> : <Send aria-hidden="true" className={`h-3.5 w-3.5 ${uiRtl ? "-scale-x-100" : ""}`} />}{sending ? t.sending : t.send}</button></div></div>
        {menu === "attachments" && <div id={`${id}-attachments`} className="absolute inset-x-3 bottom-14 z-10 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-medium">{t.attachmentMenu}</span><button type="button" aria-label={t.closeAttachments} onClick={() => { setMenu(null); textarea.current?.focus(); }} className={`rounded p-1 hover:bg-muted ${focus}`}><X aria-hidden="true" className="h-3 w-3" /></button></div><button type="button" onClick={() => fileInput.current?.click()} className={`mb-3 flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-xs hover:bg-muted ${focus}`}>{t.chooseFile}<ChevronDown aria-hidden="true" className="h-3.5 w-3.5" /></button><p className="mb-2 text-[9px] uppercase tracking-wider text-muted-foreground">{t.samples}</p><div className="space-y-1">{sampleAttachments.map(attachment => <button type="button" key={attachment.id} disabled={attachments.some(item => item.id === attachment.id)} onClick={() => addSample(attachment)} className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-start text-[11px] hover:bg-muted disabled:opacity-40 ${focus}`}><FileText aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><bdi dir="auto" className="min-w-0 truncate">{attachment.name}</bdi><span className="ms-auto shrink-0 text-[9px] text-muted-foreground"><bdi dir="ltr">{Math.ceil(attachment.size / 1024)} KiB</bdi></span></button>)}</div><p className="mt-2 text-[9px] leading-5 text-muted-foreground">{t.attachmentLimit}</p></div>}
        {mentioning && <div id={`${id}-mentions`} role="listbox" aria-label={t.teammates} className="absolute inset-x-3 bottom-14 z-20 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"><p className="px-2 py-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">{t.teammates}</p>{matches.map(person => <button type="button" role="option" id={`${id}-person-${person.id}`} key={person.id} aria-selected={selectedMention?.id === person.id} onMouseDown={event => event.preventDefault()} onClick={() => insertMention(person)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start text-xs ${focus} ${selectedMention?.id === person.id ? "bg-muted" : "hover:bg-muted/50"}`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-secondary text-[8px] text-secondary-foreground">{person.initials}</span><span>{language === "ar" ? person.arabicName ?? person.name : person.name}</span><bdi dir="ltr" className="ms-auto text-[10px] text-muted-foreground">@{person.handle}</bdi></button>)}{!matches.length && <p className="p-2 text-xs text-muted-foreground">{t.noMatches}</p>}</div>}
      </div>
      <input ref={fileInput} type="file" multiple disabled={sending} aria-label={t.chooseFile} onChange={event => addFiles(event.target.files)} className="sr-only" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground"><p id={`${id}-help`}><bdi>{t.footer}</bdi></p><button type="button" disabled={sending || (!text && !attachments.length && !quote)} onClick={() => { setText(""); setAttachments([]); setQuote(undefined); setNotice(""); setError(""); setMenu(null); textarea.current?.focus(); }} className={`rounded px-1 py-1 hover:text-foreground disabled:opacity-40 ${focus}`}>{t.clear}</button></div><p id={`${id}-feedback`} role={error || tooLong ? "alert" : "status"} className={`mt-1 min-h-5 text-[10px] leading-5 ${error || tooLong ? "text-destructive" : "text-muted-foreground"}`}>{tooLong ? t.limit : error === "failed" ? t.failed : error === "fileTooLarge" ? t.fileTooLarge : notice === "sent" ? t.sent : t.retained}</p>
    </div>
  </section>;
}
