"use client";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";
import type { ListProps } from "../../lib/list";
import { useRecordList } from "../../components/_shared/record-list";
import { useRetainedRows } from "../../components/_shared/list-state";
import { ListFeedback, ListFooter, ListSelection } from "../../components/_shared/list-extras";

import { type Translator } from "../../runtime/messages";
import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useScreenFormatters } from "../../components/_shared/screen";
import { useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import { Link2, MailPlus, MoreHorizontal, Send, ShieldAlert, ShieldCheck, UserPlus, Users } from "lucide-react";
import { Avatar } from "../../components/avatar/avatar";
import { Badge } from "../../components/badge/badge";
import { Button } from "../../components/button/button";
import { DialogContent, Dialog } from "../../components/dialog/dialog";
import { DropdownMenu } from "../../components/dropdown-menu/dropdown-menu";
import { EmptyState } from "../../components/empty-state/empty-state";
import { Progress } from "../../components/progress/progress";
import { SearchField } from "../../components/search-field/search-field";
import { SegmentedControl } from "../../components/segmented-control/segmented-control";
import { Select } from "../../components/select/select";
import { SlotText } from "../../components/slot-text/slot-text";
import { Table, TableBody, TableCell, TableFold, TableHead, TableHeader, TableRow } from "../../components/table/table";
import { TagInput } from "../../components/tag-input/tag-input";
import { ToastStack, ToastStackProvider, useToastStack } from "../../components/toast/toast";
import {
  ScreenHeader,
  ScreenLoading,
  ScreenProblem,
  errorText,
  useControllable,
  useDeferredCommit,
} from "../../components/_shared/screen";
import { copyText } from "../../lib/clipboard";
import { keepPlaceIfRemoved } from "../../lib/focus";
import { useNow } from "../../lib/now";
import { cn } from "../../lib/utils";

export interface TeamMember {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Human-readable name of this record. Required. */
  name: string;
  /** Email address shown for this person. Required. */
  email: string;
  /** A role's value from `roles`; "owner" is shown as a word and never offered in the select. */
  role: string;
  /** active (default), invited (waiting for an answer) or expired (the invitation ran out). */
  status?: "active" | "invited" | "expired";
  /** URL of the person avatar. Omitted by default. */
  avatar?: string;
  /** Last sign-in or activity (ms); null when they never signed in; leave it out when you do not know. */
  lastActive?: number | null;
  /** Two-step sign-in on or off; leave it out when you do not track it (the column is then not shown). */
  twoFactor?: boolean;
  /** For invitations: who sent it and when, and when it stops working (ms). */
  invitedBy?: string;
  /** Invitation timestamp in milliseconds since the Unix epoch. Omitted by default. */
  invitedAt?: number;
  /** Expiry timestamp in milliseconds since the Unix epoch. Omitted by default. */
  expiresAt?: number;
}
export interface TeamRole {
  /** Value represented by this item. Required. */
  value: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** One line on what the role may do, shown in the invite dialog and the role select. */
  description?: string;
}
export type TeamView = "members" | "invitations";
export type TeamMembersClassNames = Partial<
  Record<"root" | "header" | "seats" | "toolbar" | "table" | "row" | "empty" | "inviteDialog" | "toasts", string>
>;

export interface TeamMembersProps extends ListProps {
  /** Everyone in the workspace and everyone invited, controlled: pass with onMembersChange. */
  members?: TeamMember[];
  /** The people to start from when the screen keeps its own copy. */
  defaultMembers?: TeamMember[];
  /** The whole new list after an invite, a role change or a committed removal. */
  onMembersChange?: (members: TeamMember[]) => void;
  /** Roles people can be given. Default owner, admin, member, viewer. */
  roles?: TeamRole[];
  /** The signed-in person's id: marked You; their own role and removal are locked. */
  me?: string;
  /** Seats on the plan; null or left out for no limit. Active members and live invitations count. */
  seats?: number | null;
  /** Send invitations; resolve with the new invitation rows. A rejection keeps the dialog open with its message. */
  onInvite?: (emails: string[], role: string) => Promise<TeamMember[]>;
  /** A role change, applied at once; a rejection steps it back. */
  onRoleChange?: (id: string, role: string) => Promise<void>;
  /** Removes a member or withdraws an invitation, called when the Undo window has closed; a rejection brings the row back. */
  onRemove?: (id: string) => Promise<void>;
  /** Sends an invitation again. Shows Resend on invitation rows. */
  onResend?: (id: string) => Promise<void>;
  /** The invitation's link, to copy. Shows Copy invite link on invitation rows. */
  onCopyInviteLink?: (id: string) => Promise<string> | string;
  /** Controlled display mode; omit to use defaultView. */
  /** @deprecated Use filters.view. */
  view?: TeamView;
  /** Initial view when uncontrolled. Defaults to "members". */
  /** @deprecated Use defaultFilters.view. */
  defaultView?: TeamView;
  /** Reports view after a change; no callback by default. */
  /** @deprecated Use onFiltersChange. */
  onViewChange?: (view: TeamView) => void;
  /** The list is loading: rows in its shape. */
  loading?: boolean;
  /** The list could not load: why, with Try again when onRetry is given. */
  error?: ListProps["error"];
  /** Runs the retry action for the failed operation; no handler by default. */
  onRetry?: () => void | Promise<unknown>;
  /** Your company's email domain ("northline.app"): a hint in the invite dialog, and outside addresses are named. */
  domain?: string;
  /** Heading level: 1 when the screen is the page, 2 under your own page heading. */
  level?: 1 | 2;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: TeamMembersClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}
function localizedROLES(i18n: Translator<typeof englishMessages>): TeamRole[] {
  return [
    { value: "owner", label: i18n("owner"), description: i18n("everythingIncludingBillingAndDeletingTheWorkspace") },
    { value: "admin", label: i18n("admin"), description: i18n("managePeopleSettingsAndIntegrations") },
    { value: "member", label: i18n("member"), description: i18n("createAndEditWorkInviteGuests") },
    { value: "viewer", label: i18n("viewer"), description: i18n("readAndCommentOnly") },
  ];
}
const isEmail = (v: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim());
const live = (m: TeamMember) => (m.status ?? "active") !== "expired";
const invitation = (m: TeamMember) => m.status === "invited" || m.status === "expired";

/**
 * The people page of a workspace: seats used against the plan, members and invitations in one list with search and a
 * role filter, role changes that apply at once and step back when refused, invitations by pasted email list, and
 * removal with Undo that reaches your API only after the Undo window.
 */
export function TeamMembers(props: TeamMembersProps) {
  return (
    <ToastStackProvider>
      <TeamMembersBody {...props} />
    </ToastStackProvider>
  );
}

function TeamMembersBody({
  members: membersProp,
  defaultMembers = [],
  onMembersChange,
  roles: rolesInput,
  me,
  seats = null,
  onInvite,
  onRoleChange,
  onRemove,
  onResend,
  onCopyInviteLink,
  view: viewProp,
  defaultView,
  onViewChange,
  loading,
  error: errorProp,
  onRetry,
  domain,
  level = 1,
  className,
  classNames,
  style,
  ref,
  ...listProps
}: TeamMembersProps) {
  const i18n = useMessages("team-members", englishMessages);
  const roles = rolesInput === undefined ? localizedROLES(i18n) : rolesInput;

  const { ago } = useScreenFormatters();

  const [membersInput, setMembers] = useControllable(membersProp, defaultMembers, onMembersChange);
  const error = errorProp instanceof Error ? errorProp.message : errorProp;
  const members = useRetainedRows(membersInput, !!loading || !!listProps.loadingMore, error);

  // removed rows wait out their Undo hidden, so your list stays true until the removal is committed
  const [hidden, setHidden] = useState<string[]>([]);
  const [resending, setResending] = useState<string[]>([]);
  const [inviting, setInviting] = useState(false);
  const { toast } = useToastStack();
  const now = useNow(true, 30000);
  const tableRef = useRef<HTMLDivElement>(null);

  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v;
  const shown = useMemo(() => members.filter((m) => !hidden.includes(m.id)), [members, hidden]);
  const people = shown.filter((m) => !invitation(m));
  const invites = shown.filter(invitation);
  const used = shown.filter(live).length;
  const tracksTwoFactor = people.some((m) => m.twoFactor !== undefined);
  useDeprecatedProp(
    "TeamMembers",
    "view/defaultView/onViewChange",
    "filters/defaultFilters/onFiltersChange",
    viewProp !== undefined || defaultView !== undefined || onViewChange !== undefined,
  );
  const list = useRecordList<TeamMember>(
    {
      defaultFilters: { view: [defaultView ?? "members"] },
      ...listProps,
      loading,
      error,
      onRetry,
      onFiltersChange: (next) => {
        listProps.onFiltersChange?.(next);
        const nextView = (next.view?.[0] ?? "members") as TeamView;
        if (!listProps.onFiltersChange && nextView !== view) onViewChange?.(nextView);
      },
    },
    shown,
    [
      { id: "id" },
      { id: "name" },
      { id: "email" },
      { id: "role" },
      { id: "view", value: (m) => (invitation(m) ? "invitations" : "members") },
    ],
    viewProp !== undefined ? { view: [viewProp] } : undefined,
  );
  const { query, setQuery, rows } = list;
  const view: TeamView = (list.filters.view?.[0] ?? "members") as TeamView;
  const setView = (value: TeamView) => list.setFilters({ ...list.filters, view: [value] });
  const roleFilter = list.filters.role?.[0] ?? "all";
  const setRoleFilter = (value: string) => list.setFilters({ ...list.filters, role: value === "all" ? [] : [value] });
  const filtered = query.trim() !== "" || roleFilter !== "all";
  const fill = seats ? used / seats : 0;

  const removal = useDeferredCommit<TeamMember>(async (m) => {
    await onRemove?.(m.id);
  });
  const remove = (m: TeamMember, row: Element | null) => {
    keepPlaceIfRemoved(row, { scope: tableRef.current });
    setHidden((h) => [...h, m.id]);
    const undo = () => {
      if (removal.cancel(m.id)) setHidden((h) => h.filter((id) => id !== m.id));
    };
    removal.schedule(m.id, m, (e) => {
      setHidden((h) => h.filter((id) => id !== m.id));
      if (e) {
        toast({
          type: "error",
          title: invitation(m)
            ? i18n("theInvitationToIsStillOpen", { email: m.email })
            : i18n("isStillInTheWorkspace", { name: m.name }),
          description: errorText(e, i18n("tryAgain")),
        });
        return;
      }
      setMembers((list) => list.filter((x) => x.id !== m.id));
    });
    toast({
      type: "success",
      title: invitation(m) ? i18n("withdrewTheInvitationTo", { email: m.email }) : i18n("removed", { name: m.name }),
      description: invitation(m) ? i18n("theLinkStopsWorking") : i18n("theyLoseAccessWhenThisCloses"),
      action: { label: i18n("undo"), onClick: undo },
      duration: removal.windowMs,
    });
  };

  const changeRole = async (m: TeamMember, role: string) => {
    const was = m.role;
    setMembers((list) => list.map((x) => (x.id === m.id ? { ...x, role } : x)));
    try {
      await onRoleChange?.(m.id, role);
      toast({
        type: "success",
        title: i18n("isNow", { name: m.name, value: roleLabel(role).toLowerCase() }),
      });
    } catch (e) {
      setMembers((list) => list.map((x) => (x.id === m.id ? { ...x, role: was } : x)));
      toast({
        type: "error",
        title: i18n("isStill", { name: m.name, value: roleLabel(was).toLowerCase() }),
        description: errorText(e, i18n("theRoleDidNotChange")),
        action: { label: i18n("retry"), onClick: () => void changeRole({ ...m, role: was }, role) },
      });
    }
  };

  const resend = async (m: TeamMember) => {
    if (!onResend) return;
    setResending((r) => [...r, m.id]);
    try {
      await onResend(m.id);
      setMembers((list) =>
        list.map((x) =>
          x.id === m.id ? { ...x, status: "invited", invitedAt: Date.now(), expiresAt: Date.now() + 7 * 864e5 } : x,
        ),
      );
      toast({
        type: "success",
        title: i18n("sentTheInvitationToAgain", { email: m.email }),
        description: i18n("itWorksFor7Days"),
      });
    } catch (e) {
      toast({
        type: "error",
        title: i18n("couldNotResendTo", { email: m.email }),
        description: errorText(e, i18n("tryAgain")),
      });
    } finally {
      setResending((r) => r.filter((id) => id !== m.id));
    }
  };
  const copyLink = async (m: TeamMember) => {
    if (!onCopyInviteLink) return;
    try {
      const ok = await copyText(await onCopyInviteLink(m.id));
      toast(
        ok
          ? {
              type: "success",
              title: i18n("inviteLinkCopied"),
              description: i18n("anyoneWithItCanJoinAs", { value: roleLabel(m.role).toLowerCase() }),
            }
          : { type: "error", title: i18n("copyingWasRefused"), description: i18n("yourBrowserBlockedTheClipboard") },
      );
    } catch (e) {
      toast({ type: "error", title: i18n("noLinkToCopy"), description: errorText(e, i18n("tryAgain")) });
    }
  };

  const seatsBox = (
    <div data-slot="team-members-seats" className={cn("flex min-w-36 flex-col gap-1.5", classNames?.seats)}>
      <span className="flex items-baseline gap-1 text-sm text-ink-2" aria-live="polite">
        <SlotText value={used} className="font-numeric text-ink" />
        {listProps.manual ? (
          <span>{i18n("loadedSeats")}</span>
        ) : seats ? (
          <span className="font-numeric">{i18n("ofSeats", { seats })}</span>
        ) : (
          <span>{i18n("seatUnit", { count: used })}</span>
        )}
      </span>
      {seats && !listProps.manual ? (
        <Progress
          size="sm"
          value={Math.min(used, seats)}
          max={seats}
          aria-label={i18n("ofSeatsUsed", { used: used, seats: seats })}
          tone={fill >= 1 ? "danger" : fill >= 0.9 ? "warning" : "accent"}
        />
      ) : null}
    </div>
  );

  return (
    <div
      ref={ref}
      style={style}
      data-slot="team-members"
      aria-busy={loading || listProps.loadingMore || undefined}
      data-view={view}
      className={cn("@container relative flex min-h-0 w-full flex-col gap-5", classNames?.root, className)}
    >
      <ScreenHeader
        level={level}
        className={classNames?.header}
        title={i18n("team")}
        description={i18n("whoIsInThisWorkspaceAndWhat")}
        actions={
          <>
            {seatsBox}
            {onInvite && (
              <Button onClick={() => setInviting(true)} disabled={loading || !!error}>
                <UserPlus className="size-4" />
                {i18n("invitePeople")}
              </Button>
            )}
          </>
        }
      />

      {members.length > 0 && <ListFeedback loading={loading} error={error} onRetry={onRetry} />}
      <ListSelection state={list} props={listProps} getRowId={(m) => m.id} getLabel={(m) => m.name || m.email} />
      {error && !members.length ? (
        <ScreenProblem title={i18n("theTeamCouldNotLoad")} error={error} onRetry={onRetry} />
      ) : loading && !members.length ? (
        <ScreenLoading label={i18n("loadingTheTeam")} />
      ) : (
        <>
          <div
            data-slot="team-members-toolbar"
            className={cn("flex flex-wrap items-center gap-2", classNames?.toolbar)}
          >
            <SegmentedControl
              showLabel={false}
              label={i18n("show")}
              value={view}
              onValueChange={(v) => setView(v as TeamView)}
              options={[
                { value: "members", label: i18n("members"), accessory: <Count n={people.length} /> },
                { value: "invitations", label: i18n("invitations"), accessory: <Count n={invites.length} /> },
              ]}
            />
            <SearchField
              className="min-w-40 flex-1 @2xl:max-w-72"
              label={i18n("searchPeople")}
              shortcut="/"
              beam="focus"
              placeholder={i18n("searchNameOrEmail")}
              value={query}
              onValueChange={setQuery}
            />
            <Select
              className="w-40"
              label={i18n("role")}
              showLabel={false}
              size="md"
              value={roleFilter}
              onValueChange={setRoleFilter}
              options={[
                { value: "all", label: i18n("allRoles") },
                ...roles.map((r) => ({ value: r.value, label: r.label })),
              ]}
            />
          </div>

          <div ref={tableRef} className="m-surface relative overflow-hidden rounded-card">
            <Table
              className={classNames?.table}
              aria-label={view === "members" ? i18n("members") : i18n("invitations")}
            >
              <TableHeader>
                <TableRow>
                  <TableHead className="w-full">{view === "members" ? i18n("person") : i18n("invited")}</TableHead>
                  <TableHead className="w-32 @2xl:w-44">{i18n("role")}</TableHead>
                  {view === "members" ? (
                    <>
                      {tracksTwoFactor && (
                        <TableHead fold="xl" className="w-36">
                          {i18n("twoStepSignIn")}
                        </TableHead>
                      )}
                      <TableHead fold="lg" className="w-40">
                        {i18n("lastActive")}
                      </TableHead>
                    </>
                  ) : (
                    <TableHead fold="lg" className="w-48">
                      {i18n("sent")}
                    </TableHead>
                  )}
                  <TableHead className="w-10 @2xl:w-28">
                    <span className="sr-only">{i18n("actions")}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody flip>
                {rows.map((m) => {
                  const mine = m.id === me;
                  const locked = mine || m.role === "owner" || !onRoleChange;
                  const lastActive =
                    m.lastActive === undefined
                      ? i18n("unknown")
                      : m.lastActive === null
                        ? i18n("neverSignedIn")
                        : ago(m.lastActive, now);
                  const expired =
                    m.status === "expired" || (m.expiresAt !== undefined && now !== null && m.expiresAt < now);
                  const sent = m.invitedAt
                    ? `${m.invitedBy ? `${m.invitedBy} · ` : ""}${ago(m.invitedAt, now)}`
                    : (m.invitedBy ?? i18n("invited"));
                  return (
                    <TableRow key={m.id} data-flip={m.id} data-state={m.status ?? "active"} className={classNames?.row}>
                      <TableCell className="max-w-0">
                        <span className="flex min-w-0 items-center gap-3">
                          <Avatar name={invitation(m) ? m.email : m.name} src={m.avatar} size="sm" />
                          <span className="flex min-w-0 flex-col">
                            <span className="flex min-w-0 items-center gap-1.5 text-ink">
                              <span className="truncate">{invitation(m) ? m.email : m.name}</span>
                              {mine && (
                                <Badge size="sm" tone="accent">
                                  {i18n("you")}
                                </Badge>
                              )}
                              {expired && (
                                <Badge size="sm" tone="warning">
                                  {i18n("expired")}
                                </Badge>
                              )}
                            </span>
                            {!invitation(m) && <span className="truncate text-xs text-ink-3">{m.email}</span>}
                            <TableFold at="lg" className="text-xs text-ink-3">
                              {view === "members" ? lastActive : sent}
                            </TableFold>
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>
                        {locked ? (
                          <span className="text-sm text-ink-2">{roleLabel(m.role)}</span>
                        ) : (
                          <Select
                            label={i18n("roleFor", { name: m.name })}
                            showLabel={false}
                            size="sm"
                            value={m.role}
                            onValueChange={(role) => void changeRole(m, role)}
                            options={roles
                              .filter((r) => r.value !== "owner")
                              .map((r) => ({ value: r.value, label: r.label }))}
                          />
                        )}
                      </TableCell>
                      {view === "members" ? (
                        <>
                          {tracksTwoFactor && (
                            <TableCell fold="xl">
                              {m.twoFactor === undefined ? (
                                <span className="text-sm text-ink-3">{i18n("unknown")}</span>
                              ) : m.twoFactor ? (
                                <Badge size="sm" tone="success" icon={<ShieldCheck />}>
                                  {i18n("on")}
                                </Badge>
                              ) : (
                                <Badge size="sm" tone="warning" icon={<ShieldAlert />}>
                                  {i18n("off")}
                                </Badge>
                              )}
                            </TableCell>
                          )}
                          <TableCell fold="lg" className="text-sm whitespace-nowrap text-ink-2">
                            {lastActive}
                          </TableCell>
                        </>
                      ) : (
                        <TableCell fold="lg" className="text-sm text-ink-2">
                          {sent}
                        </TableCell>
                      )}
                      <TableCell>
                        <span className="flex items-center justify-end gap-1">
                          {invitation(m) && onResend && (
                            <Button
                              size="sm"
                              variant={expired ? "secondary" : "ghost"}
                              loading={resending.includes(m.id)}
                              onClick={() => void resend(m)}
                              aria-label={i18n("resendTheInvitationTo", { email: m.email })}
                              className={expired ? undefined : "reveal"}
                            >
                              <Send className="size-3.5" />
                              <span className="hidden @2xl:inline">{i18n("resend")}</span>
                            </Button>
                          )}
                          {!mine && m.role !== "owner" && onRemove && (
                            <span className="reveal inline-flex">
                              <DropdownMenu
                                label={i18n("actionsFor", { value: invitation(m) ? m.email : m.name })}
                                icon={<MoreHorizontal className="size-4" />}
                                variant="ghost"
                                size="sm"
                                align="end"
                                items={[
                                  ...(invitation(m) && onCopyInviteLink
                                    ? [
                                        {
                                          label: i18n("copyInviteLink"),
                                          icon: <Link2 />,
                                          onSelect: () => void copyLink(m),
                                        },
                                      ]
                                    : []),
                                  {
                                    label: invitation(m) ? i18n("withdrawInvitation") : i18n("removeFromWorkspace"),
                                    tone: "danger" as const,
                                    separatorBefore: invitation(m) && !!onCopyInviteLink,
                                    onSelect: () =>
                                      remove(m, tableRef.current?.querySelector(`[data-flip="${m.id}"]`) ?? null),
                                  },
                                ]}
                              />
                            </span>
                          )}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {rows.length === 0 ? (
              <div data-slot="team-members-empty" className={cn("grid place-items-center p-8", classNames?.empty)}>
                {filtered ? (
                  <EmptyState
                    size="sm"
                    title={i18n("nobodyMatches")}
                    description={
                      query
                        ? i18n("noOneBy", {
                            value: query.trim(),
                            value2:
                              roleFilter !== "all" ? i18n("as", { value: roleLabel(roleFilter).toLowerCase() }) : "",
                          })
                        : i18n("noOneIs", { value: roleLabel(roleFilter).toLowerCase() })
                    }
                    action={
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setQuery("");
                          setRoleFilter("all");
                        }}
                      >
                        {i18n("clearFilters")}
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    size="sm"
                    icon={<MailPlus />}
                    title={i18n("noInvitationsWaiting")}
                    description={i18n("peopleYouInviteShowHereUntilThey")}
                    action={
                      onInvite ? (
                        <Button size="sm" variant="secondary" onClick={() => setInviting(true)}>
                          {i18n("invitePeople")}
                        </Button>
                      ) : undefined
                    }
                  />
                )}
              </div>
            ) : view === "members" && people.length === 1 && invites.length === 0 && !filtered && onInvite ? (
              <div data-slot="team-members-empty" className={cn("border-t border-line-soft p-6", classNames?.empty)}>
                <EmptyState
                  size="sm"
                  layout="row"
                  icon={<Users />}
                  title={i18n("itSJustYouSoFar")}
                  description={i18n("inviteThePeopleYouWorkWithThey")}
                  action={
                    <Button size="sm" variant="secondary" onClick={() => setInviting(true)}>
                      {i18n("invitePeople")}
                    </Button>
                  }
                />
              </div>
            ) : null}
          </div>
        </>
      )}

      <ListFooter state={list} props={{ ...listProps, loading, error, onRetry }} />
      {onInvite && (
        <InviteDialog
          open={inviting}
          onOpenChange={setInviting}
          roles={roles}
          members={members}
          seatsLeft={listProps.manual || seats === null ? null : Math.max(0, seats - used)}
          domain={domain}
          className={classNames?.inviteDialog}
          onSend={async (emails, role) => {
            const added = await onInvite(emails, role);
            setMembers((list) => [...list, ...added]);
            list.setFilters({ ...list.filters, view: ["invitations"], role: [] });
            setQuery("");
            toast({
              type: "success",
              title: i18n("sent2", { count: added.length }),
              description: i18n("asTheyWorkFor7Days", { value: roleLabel(role).toLowerCase() }),
            });
          }}
        />
      )}
      <ToastStack className={classNames?.toasts} contained position="bottom-right" />
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="font-numeric text-xs text-ink-3">{n}</span>;
}

function InviteDialog({
  open,
  onOpenChange,
  roles,
  members,
  seatsLeft,
  domain,
  className,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: TeamRole[];
  members: TeamMember[];
  seatsLeft: number | null;
  domain?: string;
  className?: string;
  onSend: (emails: string[], role: string) => Promise<void>;
}) {
  const i18n = useMessages("team-members", englishMessages);

  const offered = roles.filter((r) => r.value !== "owner");
  const [emails, setEmails] = useState<string[]>([]);
  const [role, setRole] = useState(offered.find((r) => r.value === "member")?.value ?? offered[0]?.value ?? "");
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const known = new Set(members.map((m) => m.email.toLowerCase()));
  const outside = domain ? emails.filter((e) => !e.toLowerCase().endsWith(`@${domain.toLowerCase()}`)) : [];
  const over = seatsLeft !== null && emails.length > seatsLeft;
  const send = async () => {
    if (!emails.length || over || sending) return;
    setSending(true);
    setFailure(null);
    try {
      await onSend(emails, role);
      setEmails([]);
      onOpenChange(false);
    } catch (e) {
      setFailure(errorText(e, i18n("theInvitationsWereNotSentTryAgain")));
    } finally {
      setSending(false);
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (sending) return;
        onOpenChange(o);
        if (o) setFailure(null);
      }}
    >
      <DialogContent
        className={className}
        title={i18n("invitePeople")}
        description={
          domain ? i18n("pasteAListOrTypeAddressesAt", { domain: domain }) : i18n("pasteAListOrTypeTheirAddresses")
        }
        dismissible={!sending}
        showClose={!sending}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            void send();
          }
        }}
        footer={
          <>
            <Button variant="secondary" disabled={sending} onClick={() => onOpenChange(false)}>
              {i18n("cancel")}
            </Button>
            <Button loading={sending} disabled={!emails.length || over} onClick={() => void send()}>
              {emails.length ? i18n("send", { count: emails.length }) : i18n("sendInvites")}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <TagInput
            label={i18n("emailAddresses")}
            placeholder={domain ? i18n("name", { domain: domain }) : i18n("nameCompanyCom")}
            value={emails}
            onValueChange={(v) => {
              setEmails(v);
              setFailure(null);
            }}
            validate={(v) =>
              !isEmail(v)
                ? i18n("notAnEmailAddress")
                : known.has(v.toLowerCase())
                  ? i18n("alreadyInTheTeamOrInvited")
                  : undefined
            }
            error={failure}
            description={
              outside.length
                ? i18n("outsideTheyJoinAsGuestsOfYour", {
                    count: outside.length,
                    domain: domain ?? "",
                  })
                : undefined
            }
          />
          <Select
            label={i18n("role")}
            value={role}
            onValueChange={setRole}
            options={offered.map((r) => ({ value: r.value, label: r.label }))}
            description={offered.find((r) => r.value === role)?.description}
          />
          {seatsLeft !== null && (
            <p
              data-slot="team-members-seatsCheck"
              data-over={over || undefined}
              aria-live="polite"
              className={cn("text-sm", over ? "text-red" : "text-ink-2")}
            >
              {over
                ? i18n("needThanThePlanHasLeftRemove", {
                    count: emails.length,
                    value2: i18n("moreseatCount", { count: emails.length - seatsLeft }),
                    seatsLeft: seatsLeft,
                  })
                : i18n("leftOnYourPlan", {
                    count: seatsLeft,
                    value2: emails.length ? i18n("theseUse", { length: emails.length }) : "",
                  })}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default TeamMembers;
