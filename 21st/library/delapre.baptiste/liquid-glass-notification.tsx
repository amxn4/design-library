
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { PointerEvent } from "react";

type NotificationData = {
  id: number;
  title: string;
  message: string;
  appName: string;
};

type Props = {
  appName?: string;
  title?: string;
  message?: string;
  duration?: number;
};

const LOGO_URL =
  "https://cdn.21st.dev/assets/mirror/2e/2e9b9a573599622b22b7173db50bfee2f72308e18830bdb9fbebfc32ede5483e.jpg";

function Logo21st() {
  return (
    <img
      className="notification-logo"
      src={LOGO_URL}
      alt="21st.dev"
      draggable={false}
    />
  );
}

function NotificationCard({
  notification,
  duration,
  onDismiss,
}: {
  notification: NotificationData;
  duration: number;
  onDismiss: (id: number, element: HTMLElement | null) => void;
}) {
  const elementRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const pointerStart = useRef({ y: 0, time: 0 });
  const dragging = useRef(false);
  const swiped = useRef(false);

  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const animation = element.animate(
      [
        {
          transform: "translate3d(0,-150%,0) scale(.94)",
          opacity: 0,
          filter: "blur(10px)",
        },
        {
          transform: "translate3d(0,8px,0) scale(1.015)",
          opacity: 1,
          filter: "blur(0px)",
          offset: 0.68,
        },
        {
          transform: "translate3d(0,-3px,0) scale(.998)",
          opacity: 1,
          offset: 0.84,
        },
        {
          transform: "translate3d(0,0,0) scale(1)",
          opacity: 1,
          filter: "blur(0px)",
        },
      ],
      {
        duration: 850,
        fill: "both",
        easing: "cubic-bezier(.22,1,.36,1)",
      }
    );

    return () => animation.cancel();
  }, []);

  useLayoutEffect(() => {
    if (expanded) return;

    const timer = window.setTimeout(() => {
      onDismiss(notification.id, elementRef.current);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [expanded, duration, notification.id, onDismiss]);

  const handlePointerDown = (
    event: PointerEvent<HTMLElement>
  ) => {
    pointerStart.current = {
      y: event.clientY,
      time: performance.now(),
    };

    dragging.current = true;
    swiped.current = false;

    elementRef.current?.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (!dragging.current || !elementRef.current) return;

    const delta = event.clientY - pointerStart.current.y;

    if (delta < 0) {
      swiped.current = true;
      elementRef.current.style.transform =
        `translate3d(0,${delta}px,0)`;

      elementRef.current.style.opacity = String(
        Math.max(0.2, 1 + delta / 180)
      );
    }
  };

  const handlePointerUp = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (!dragging.current || !elementRef.current) return;

    dragging.current = false;

    const delta = event.clientY - pointerStart.current.y;
    const elapsed = Math.max(
      1,
      performance.now() - pointerStart.current.time
    );
    const velocity = delta / elapsed;

    if (delta < -55 || velocity < -0.55) {
      swiped.current = true;
      onDismiss(notification.id, elementRef.current);
      return;
    }

    elementRef.current.style.transform = "";
    elementRef.current.style.opacity = "";

    if (Math.abs(delta) > 8) {
      swiped.current = true;
    }
  };

  const handleClick = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }

    setExpanded((value) => !value);
  };

  return (
    <article
      ref={elementRef}
      className={`liquid-notification ${expanded ? "is-expanded" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="notification-main">
        <div className="notification-icon">
          <Logo21st />
        </div>

        <div className="notification-content">
          <div className="notification-topline">
            <span className="notification-app">
              {notification.appName}
            </span>
            <span className="notification-time">
              À l'instant
            </span>
          </div>

          <h3 className="notification-title">
            {notification.title}
          </h3>

          <p className="notification-message">
            Un nouveau composant vient d'arriver.
          </p>
        </div>

        <div className="notification-chevron">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </div>
      </div>

      <div className="notification-preview">
        <div className="notification-preview-inner">
          <div className="preview-divider" />
          <p>{notification.message}</p>
          <span>Appuyez pour réduire</span>
        </div>
      </div>
    </article>
  );
}

export function LiquidNotification({
  appName = "21st.dev",
  title = "Nouveau composant disponible",
  message =
    "Un nouveau composant vient d'être ajouté à votre bibliothèque. Découvrez-le et personnalisez-le directement dans votre projet.",
  duration = 5000,
}: Props) {
  const [notifications, setNotifications] = useState<
    NotificationData[]
  >([]);

  const nextId = useRef(0);
  const stackRef = useRef<HTMLDivElement>(null);
  const previousPositions = useRef(new Map<number, number>());
  const exiting = useRef(new Set<number>());

  const capturePositions = useCallback(() => {
    const elements =
      stackRef.current?.querySelectorAll<HTMLElement>(
        "[data-notification-id]"
      );

    if (!elements) return;

    const positions = new Map<number, number>();

    elements.forEach((element) => {
      positions.set(
        Number(element.dataset.notificationId),
        element.getBoundingClientRect().top
      );
    });

    previousPositions.current = positions;
  }, []);

  useLayoutEffect(() => {
    const elements =
      stackRef.current?.querySelectorAll<HTMLElement>(
        "[data-notification-id]"
      );

    if (!elements) return;

    elements.forEach((element) => {
      const id = Number(element.dataset.notificationId);
      const oldTop = previousPositions.current.get(id);

      if (oldTop === undefined) return;

      const newTop = element.getBoundingClientRect().top;
      const delta = oldTop - newTop;

      if (Math.abs(delta) < 1) return;

      element.animate(
        [
          { transform: `translateY(${delta}px)` },
          { transform: "translateY(0)" },
        ],
        {
          duration: 650,
          easing: "cubic-bezier(.22,1,.36,1)",
        }
      );
    });

    previousPositions.current.clear();
  }, [notifications]);

  const createNotification = () => {
    capturePositions();

    const item: NotificationData = {
      id: ++nextId.current,
      title,
      message,
      appName,
    };

    setNotifications((current) =>
      [item, ...current].slice(0, 3)
    );
  };

  const dismissNotification = useCallback(
    (id: number, element: HTMLElement | null) => {
      if (exiting.current.has(id)) return;
      exiting.current.add(id);

      if (!element) {
        capturePositions();

        setNotifications((current) =>
          current.filter((item) => item.id !== id)
        );

        exiting.current.delete(id);
        return;
      }

      const animation = element.animate(
        [
          {
            transform: "translate3d(0,0,0) scale(1)",
            opacity: 1,
            filter: "blur(0px)",
            maxHeight: `${element.offsetHeight}px`,
            marginBottom: "0px",
          },
          {
            transform: "translate3d(0,-85px,0) scale(.96)",
            opacity: 0,
            filter: "blur(5px)",
            maxHeight: "0px",
            marginBottom: "-9px",
          },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(.4,0,1,1)",
          fill: "forwards",
        }
      );

      animation.onfinish = () => {
        capturePositions();

        setNotifications((current) =>
          current.filter((item) => item.id !== id)
        );

        exiting.current.delete(id);
      };

      animation.oncancel = () => {
        exiting.current.delete(id);
      };
    },
    [capturePositions]
  );

  return (
    <main className="liquid-demo">
      <div className="checkerboard" aria-hidden="true" />

      <div className="liquid-demo-content">
        <button
          type="button"
          className="trigger-button"
          onClick={createNotification}
        >
          Déclencher la
          <br />
          notification
        </button>
      </div>

      <div
        ref={stackRef}
        className="notification-stack"
        aria-live="polite"
      >
        {notifications.map((notification) => (
          <div
            className="notification-slot"
            key={notification.id}
            data-notification-id={notification.id}
          >
            <NotificationCard
              notification={notification}
              duration={duration}
              onDismiss={dismissNotification}
            />
          </div>
        ))}
      </div>
    </main>
  );
}
