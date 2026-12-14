"use client"

import { getCalApi } from "@calcom/embed-react"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

function removeCalFloatingButton() {
  document
    .querySelectorAll(
      [
        "[data-cal-link='khinstallaties/30min']",
        "[data-cal-namespace='30min']",
        ".cal-floating-button",
        "cal-floating-button",
      ].join(",")
    )
    .forEach((element) => {
      if (element instanceof HTMLElement) {
        element.remove()
      }
    })
}

export function CalFloatingButton() {
  const pathname = usePathname()

  useEffect(() => {
    const shouldHide = pathname === "/contact" || pathname === "/afspraak-inplannen"

    if (shouldHide) {
      removeCalFloatingButton()
      return
    }

    ;(async function () {
      const cal = await getCalApi({ namespace: "30min" })
      cal("floatingButton", {
        calLink: "khinstallaties/30min",
        config: {
          layout: "month_view",
          useSlotsViewOnSmallScreen: "true",
          theme: "light",
        },
        buttonText: "Plan gratis adviesgesprek",
        buttonPosition: "bottom-right",
        hideButtonIcon: false,
        buttonColor: "#0a61be",
      })
      cal("ui", {
        theme: "light",
        cssVarsPerTheme: {
          light: {
            "cal-brand": "#0a61be",
          },
        },
        hideEventTypeDetails: true,
        layout: "month_view",
      })
    })()

    return () => removeCalFloatingButton()
  }, [pathname])

  return null
}

export default CalFloatingButton;
