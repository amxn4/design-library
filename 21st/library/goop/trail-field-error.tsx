'use client';

// The field's error line: what a form shows under a control whose value was refused (one line, the pack's circled
// exclamation icon stroked in the theme's red, then the sentence in the text colour) and the wiring that tells a screen
// reader the control is invalid and what is wrong with it. It paints nothing on the field or its controls: the control
// it marks `aria-invalid` draws its own border in the danger colour, and no fill, label or word turns red. The line's
// red is its icon's: a meaning colour painting a mark whose shape and words say the same thing (the alert's destructive
// kind paints the same mark with it).
import {
  cloneElement,
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { MEANING } from '@/lib/goop/trail/character';
import { foldBodyClass, foldClass, useFold } from '@/lib/goop/trail/fold';
import { Glyph } from '@/lib/goop/trail/glyph';
import { cn } from '@/lib/goop/trail/utils';

/** The icon's box, CSS px: the glyph box of the theme's 12 px controls (the small button's leading glyph). */
const ICON_BOX = { w: 14, h: 14 };

/**
 * The line: a row, the icon at the start of its first line. It takes its column's width up to the text field's cap (the
 * 340 px pane step): a short sentence stays on one line even under a narrow control (a checkbox, a trigger), and a long
 * one wraps inside the field's column, never past a capped text field's end.
 */
const LINE = 'flex items-start w-full max-w-pane-md gap-1.5';

/**
 * The sentence: the field description's type (field.tsx) in the row label's text ink, stronger than the grey it stands
 * under. It may shrink under its longest word, so an unbroken one wraps instead of running past the column.
 */
const SENTENCE = 'min-w-0 text-sm leading-auto font-book text-accent-foreground wrap-break-word';

/**
 * What the group hands its control, as Field's `FieldControlProps`: what a field handed the group (the id its label
 * points at, its description, `disabled`) and, under an error, `aria-invalid` with the error's id after what described
 * the control before. A key is there only when it has something to say: with no field round the group, the two
 * attributes alone (none with no error). A control of your own that `FieldInvalid` wraps takes these props and puts
 * them on its element; the function form's argument is the same: spread it on the nested control. The group sets
 * nothing else on it.
 */
export type FieldInvalidControlProps = {
  id?: string;
  'aria-describedby'?: string;
  disabled?: boolean;
  'aria-invalid'?: boolean | 'true' | 'false';
};

/**
 * The line's room (lib/fold.ts): as wide as the group's column whatever the group does with its control (HUG), its one
 * item holding the line. An error that appears opens it from nothing while the words fade in; one that clears folds it
 * shut while they fade out, so the fields under the group move with it instead of jumping. Under reduced motion the
 * room changes at once and the words keep their fade. Nothing else moves: the control and the group stay still (no
 * shake).
 */
const ROOM = 'self-stretch';

/** The 6 px between the control and its line: the line's own, so it opens and shuts with the line's room. */
const UNDER = 'mt-1.5';

/**
 * The control keeps its own width: a control as wide as its content (a range picker, a star rating, a code's cells, a
 * checkbox (a mixed one in its holder), a switch, a toggle, a button such as a date picker's trigger, a pill's or
 * chip's select trigger) stays that wide at the group's start, never stretched to the column; a text field or any
 * other control fills the group, as it fills a column. The line under it takes the column (LINE), so a short error
 * stays on one line under a narrow control.
 */
const HUG = [
  'has-[>[data-slot=date-range-picker],>[data-slot=rating],>[data-slot=otp-input],>[data-slot=checkbox],>[data-slot=checkbox-holder],>[data-slot=switch]]:items-start',
  'has-[>[data-slot=toggle-button],>[data-slot=button],>[data-slot=date-picker-trigger],>[data-slot=select-trigger]:not([data-shape=field])]:items-start',
].join(' ');

/**
 * The page's one alert among the error lines (a page holds one assertive region at a time): the line whose error
 * appeared last, and of several that appear at once (a submit refusing several fields), the first on the page. The
 * others are plain lines their controls are described by. Lines appearing in one render claim in page order; the
 * first claim of that render wins, until the next task.
 */
const alertLine = { holder: null as string | null, round: null as string | null, listeners: new Set<() => void>() };

function claimAlert(id: string) {
  if (alertLine.round !== null && alertLine.round !== id) return;
  if (alertLine.round === null) {
    alertLine.round = id;
    queueMicrotask(() => {
      alertLine.round = null;
    });
  }
  alertLine.holder = id;
  for (const listener of alertLine.listeners) listener();
}

function releaseAlert(id: string) {
  // a line that leaves ends its own round too, so the next page's (or the next render's) first error claims again
  if (alertLine.round === id) alertLine.round = null;
  if (alertLine.holder !== id) return;
  alertLine.holder = null;
  for (const listener of alertLine.listeners) listener();
}

function onAlertChange(listener: () => void) {
  alertLine.listeners.add(listener);
  return () => {
    alertLine.listeners.delete(listener);
  };
}

/** An error is shown when it is something to read: never `null`, `undefined`, `false` or an empty string. */
const shows = (error: ReactNode): boolean => error !== null && error !== undefined && error !== false && error !== '';

/**
 * The error line under a form control whose value was refused, saying what to fix, inside the control's Field.
 * The line under a control whose value was refused: the pack's circled exclamation icon in the theme's red, then the
 * sentence (`children`, the caller's words) in the small type of the field's description and the text colour, wrapping
 * under itself in the control's column. Give it an `id` and point the control's `aria-describedby` at it;
 * `FieldInvalid` does both, and its line is an alert. Used alone the line is not announced (a part with its own live
 * region, such as a list's refusal, holds it): give it `role="alert"` where it should be read the moment it appears.
 */
export function FieldError({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="field-error" className={cn(LINE, className)} {...props}>
      <Glyph
        data-slot="field-error-icon"
        aria-hidden="true"
        icon="alert-circle"
        box={ICON_BOX}
        className={cn('shrink-0', MEANING.bad.stroke)}
      />
      <span data-slot="field-error-text" className={SENTENCE}>
        {children}
      </span>
    </p>
  );
}

/** The props `FieldError` takes, by name. */
export type FieldErrorProps = ComponentProps<typeof FieldError>;

/**
 * A control and, when its value is refused, the error line under it. `error` is the sentence a person reads (the
 * caller's words: there is no default); while it is given the control is marked invalid (`aria-invalid="true"`, on
 * which every field of the theme draws its edge in the danger colour) and described by the line, after whatever
 * described it before (its own description, then a field's, then the error). With no error the control is drawn untouched and no line is in the page; the group stays, so the control never moves
 * when an error comes and goes, and the line's room opens and folds shut with it (its words fading), so what stands
 * under the field glides instead of jumping. The line is an alert (`role="alert"`): a screen reader reads the sentence the
 * moment it appears or changes, so a form that checks a field as the person leaves it is heard. A page holds one such
 * alert: when a submit refuses several fields at once, only the first refused field's line is the alert, and the
 * others are plain lines their controls are described by. The child is ONE
 * control element, or — for a control nested in another component (a select's trigger) — a function given the wiring to spread on it (`{ 'aria-invalid': true, 'aria-describedby': <the
 * error's id> }`, or `{}` with no error). Inside a field it takes either of the field's forms: straight inside it
 * (`<Field label="Work email"><FieldInvalid error={message}><TextInput type="email" /></FieldInvalid></Field>`) it hands
 * the control what the field hands it — the id the label points at (over the control's own), the field's description,
 * `disabled` — and the function given then holds them too; in the field's function form the caller spreads the field's
 * wiring on the control as usual. The group checks nothing itself: it shows the error it is given.
 */
export function FieldInvalid({
  error,
  errorId,
  id,
  'aria-describedby': handedDescription,
  disabled,
  className,
  children,
  ...props
}: Omit<ComponentProps<'div'>, 'children' | 'id' | 'aria-describedby'> & {
  /** What is wrong and how to put it right; nothing, `false` or `''` shows no error. */
  error?: ReactNode;
  /** The error line's id; a generated one when left out. */
  errorId?: string | undefined;
  /** The control's id, handed on to it (never the group's). */
  id?: string | undefined;
  /** What else describes the control, handed on to it before the error's id. */
  'aria-describedby'?: string | undefined;
  /**
   * Disables the control (never the group) and dims the error line with it. A disabled field holding the group hands
   * it on.
   */
  disabled?: boolean | undefined;
  /** The control, or a function that spreads the wiring on a nested control. */
  children: ReactElement<FieldInvalidControlProps> | ((control: FieldInvalidControlProps) => ReactNode);
}) {
  const own = useId();
  const lineId = errorId ?? `${own}-error`;
  const shown = shows(error);
  // An error that APPEARS (not one there at first paint, not a new sentence under a standing one) opens its line's room;
  // one that clears folds it shut, its last sentence kept on the line while it goes. The line stays mounted while the
  // error does, so a new sentence never plays the fold again.
  const fold = useFold(shown);
  const { body: foldBody } = fold;
  const [said, setSaid] = useState(error);
  if (shown && error !== said) setSaid(error);
  // The line claims the page's one alert as its error appears (before the page is painted, so it is read as it
  // arrives) and gives it up as its error goes.
  const alerting = useSyncExternalStore(
    onAlertChange,
    () => alertLine.holder === lineId,
    () => false,
  );
  useLayoutEffect(() => {
    if (!shown) return;
    claimAlert(lineId);
    return () => releaseAlert(lineId);
  }, [shown, lineId]);
  const handed = id !== undefined || Boolean(handedDescription) || Boolean(disabled);
  /** The wiring over what the control says itself: its own description first, then the handed one, then the error's. */
  const wiring = (ownDescription?: string): FieldInvalidControlProps => {
    const describedBy = [ownDescription, handedDescription, shown ? lineId : undefined].filter(Boolean).join(' ');
    return {
      ...(id !== undefined ? { id } : {}),
      ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      ...(disabled ? { disabled: true } : {}),
      ...(shown ? { 'aria-invalid': true } : {}),
    };
  };
  // A disabled control's line dims with it (the field's own words dim to the same half), whether a field handed the
  // group `disabled` or the control holds it itself.
  const off = Boolean(disabled) || (isValidElement(children) && Boolean(children.props.disabled));
  let control: ReactNode;
  if (typeof children === 'function') control = children(wiring());
  else if ((shown || handed) && isValidElement(children))
    control = cloneElement(children, wiring(children.props['aria-describedby']));
  else control = children;
  return (
    // As wide as its holder, as the control it wraps is: in a field's flex holder a group with no width would shrink to
    // its content, so a refused field in a stacked row would stop short of the row an accepted one fills. A control
    // that hugs its content keeps its width at the group's start (HUG).
    <div data-slot="field-error-group" className={cn('flex flex-col w-full min-w-0', HUG, className)} {...props}>
      {control}
      {/* the line's room, in the page (hidden) while there is no error, so the first one opens it from nothing */}
      <div hidden={!fold.shown} inert={!shown} className={cn(ROOM, foldClass(fold))}>
        <div ref={foldBody} className={foldBodyClass(fold)}>
          {fold.shown && (
            <FieldError
              id={lineId}
              role={alerting && shown ? 'alert' : undefined}
              data-disabled={off ? '' : undefined}
              className={cn(UNDER, 'data-[disabled]:opacity-disabled')}
            >
              {shown ? error : said}
            </FieldError>
          )}
        </div>
      </div>
    </div>
  );
}

/** The props `FieldInvalid` takes, by name. */
export type FieldInvalidProps = ComponentProps<typeof FieldInvalid>;
