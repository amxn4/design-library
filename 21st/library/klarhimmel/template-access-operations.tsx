// Reception and access template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Data: every count, arrival and access code is fictional. The host loads records, checks authorization and supplies validity; blocks do not create or revoke access.
//  - Selection: wire table selection to the detail record in your app. The demo shows one fixed example and does not claim a live selection relationship.
//  - Privacy: do not put real guest details or active access codes in public pages.
//  - Shell: app blocks start at h2. Add one page h1 in your host application.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import AppShellSidebar, { spec as AppShellSidebarSpec } from '../blocks/app-shell-sidebar';
import AppOperationsSummary, { spec as AppOperationsSummarySpec } from '../blocks/app-operations-summary';
import AppDataTable, { spec as AppDataTableSpec } from '../blocks/app-data-table';
import AppAccessDetail, { spec as AppAccessDetailSpec } from '../blocks/app-access-detail';

const style: Style = {
  "preset": "Klarhimmel",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f7",
    "surface": "#ffffff",
    "ink": "#17171a",
    "muted": "#6b6b75",
    "line": "#e8e6e1",
    "accent": "#1c6ee0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b0b0d",
    "surface": "#1a1a1f",
    "ink": "#f2f1ee",
    "muted": "#8f8f9a",
    "line": "#383842",
    "accent": "#5b9bf5",
    "accentFg": "#0b1a2c"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "Geist Mono"
  },
  "radius": 8,
  "size": 16
};

export default function AccessOperationsTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <div className="@container">
        <div className="grid @4xl:grid-cols-[18rem_1fr]">
          <aside aria-label="App navigation" className="border-b border-kh-line bg-kh-surface-2 @4xl:border-b-0 @4xl:border-r">
      <BlockSurface id="sidebar">
        <AppShellSidebar
          props={{
            ...AppShellSidebarSpec.defaults,
            ...{
              "brand": "Cedar Lodge",
              "navLabel": "Main navigation",
              "groups": [
                {
                  "label": "Reception",
                  "collapsible": false,
                  "open": true,
                  "items": [
                    {
                      "label": "Today",
                      "icon": "gauge",
                      "href": "#overview"
                    },
                    {
                      "label": "Arrivals",
                      "icon": "book",
                      "href": "#arrivals"
                    },
                    {
                      "label": "Access details",
                      "icon": "lock",
                      "href": "#detail"
                    }
                  ]
                }
              ],
              "active": "Today",
              "collapsed": false,
              "toggle": {
                "collapse": "Collapse sidebar",
                "expand": "Expand sidebar"
              }
            },
          } as typeof AppShellSidebarSpec.defaults}
        />
      </BlockSurface>
          </aside>
          <main className="min-w-0">
      <BlockSurface id="overview">
        <AppOperationsSummary
          props={{
            ...AppOperationsSummarySpec.defaults,
            ...{
              "eyebrow": "Today",
              "title": "Arrivals and access",
              "description": "A daily overview for the reception team.",
              "items": [
                {
                  "label": "Arriving",
                  "value": "8"
                },
                {
                  "label": "Access ready",
                  "value": "7"
                },
                {
                  "label": "Needs attention",
                  "value": "1"
                },
                {
                  "label": "Departing",
                  "value": "4"
                }
              ],
              "attention": "One arrival has no active code. Check the booking before creating access.",
              "source": "Local reception copy",
              "sourceNote": "Last synchronized at 08:40. Changes made elsewhere may not appear here yet."
            },
          } as typeof AppOperationsSummarySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="arrivals">
        <AppDataTable
          props={{
            ...AppDataTableSpec.defaults,
            ...{
              "eyebrow": "Reception",
              "title": "Today’s arrivals",
              "description": "Demo arrivals for Cedar Lodge. Select a record in your application to load its authorized access details.",
              "caption": "Demo arrivals",
              "columns": [
                {
                  "label": "Room",
                  "align": "left",
                  "sortable": true,
                  "kind": "text"
                },
                {
                  "label": "Arrival",
                  "align": "left",
                  "sortable": true,
                  "kind": "date"
                },
                {
                  "label": "Access",
                  "align": "left",
                  "sortable": true,
                  "kind": "text"
                }
              ],
              "rows": [
                {
                  "cells": [
                    "Garden suite",
                    "12 Oct 2026",
                    "Ready"
                  ]
                },
                {
                  "cells": [
                    "Courtyard room",
                    "12 Oct 2026",
                    "Needs attention"
                  ]
                },
                {
                  "cells": [
                    "Loft",
                    "12 Oct 2026",
                    "Ready"
                  ]
                }
              ],
              "selectable": false
            },
          } as typeof AppDataTableSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="detail" tone="muted">
        <AppAccessDetail
          props={{
            ...AppAccessDetailSpec.defaults,
            ...{
              "eyebrow": "Selected access",
              "title": "Garden suite",
              "description": "The access details for this room. Confirm the validity before sharing the code.",
              "code": "DEMO-4821",
              "copyLabel": "Copy demo access code",
              "validity": "Valid 12–15 October, until 12:00",
              "note": "Example only. The host supplies active codes and validity; this block does not create access.",
              "permissionsTitle": "Opens",
              "permissions": [
                "Main entrance",
                "Garden corridor",
                "Garden suite"
              ],
              "unknownPermissions": "Permissions could not be read. Do not assume access is available.",
              "emptyPermissions": "This code opens no doors.",
              "historyTitle": "Recorded history",
              "history": [
                {
                  "time": "12 Oct · 08:42",
                  "event": "Demo access created by Reception"
                },
                {
                  "time": "12 Oct · 08:43",
                  "event": "Demo access copied for handover"
                }
              ],
              "emptyHistory": "No events recorded by this system.",
              "source": "Reception journal",
              "sourceNote": "Only events recorded here are shown. This is not the complete lock-system history.",
              "action": {
                "label": "Review access settings",
                "href": "https://example.com/access"
              }
            },
          } as typeof AppAccessDetailSpec.defaults}
        />
      </BlockSurface>
          </main>
        </div>
      </div>
    </Theme>
  );
}
