// App dashboard template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the screen. Links to https://example.com/app/... are placeholders for your other screens.
//  - Data: every figure, the chart points and the table rows are fixture data in the page file. Replace them with your own, and pass state="loading", "empty" or "error" while you fetch.
//  - Shell: the sidebar and the main column share one grid that stacks below 64rem of container width. The blocks have no h1: add one (the page title) when you build a real screen.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import AppShellSidebar, { spec as AppShellSidebarSpec } from '../blocks/app-shell-sidebar';
import AppShellTopbar, { spec as AppShellTopbarSpec } from '../blocks/app-shell-topbar';
import AppDashboardStats, { spec as AppDashboardStatsSpec } from '../blocks/app-dashboard-stats';
import AppDashboardChart, { spec as AppDashboardChartSpec } from '../blocks/app-dashboard-chart';
import AppDataFilters, { spec as AppDataFiltersSpec } from '../blocks/app-data-filters';
import AppDataTable, { spec as AppDataTableSpec } from '../blocks/app-data-table';
import AppDataPagination, { spec as AppDataPaginationSpec } from '../blocks/app-data-pagination';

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

export default function AppDashboardTemplate() {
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
              "brand": "Exempelhotellet",
              "navLabel": "Main navigation",
              "groups": [
                {
                  "label": "Workspace",
                  "collapsible": false,
                  "open": true,
                  "items": [
                    {
                      "label": "Overview",
                      "icon": "gauge",
                      "href": "#overview"
                    },
                    {
                      "label": "Bookings",
                      "icon": "book",
                      "href": "#bookings",
                      "badge": "14"
                    },
                    {
                      "label": "Rooms",
                      "icon": "box",
                      "href": "https://example.com/app/rooms"
                    },
                    {
                      "label": "Guests",
                      "icon": "users",
                      "href": "https://example.com/app/guests"
                    }
                  ]
                },
                {
                  "label": "Manage",
                  "collapsible": true,
                  "open": true,
                  "items": [
                    {
                      "label": "Team",
                      "icon": "heart",
                      "href": "https://example.com/app/team"
                    },
                    {
                      "label": "Reports",
                      "icon": "chart",
                      "href": "#revenue"
                    },
                    {
                      "label": "Settings",
                      "icon": "settings",
                      "href": "https://example.com/app/settings"
                    }
                  ]
                }
              ],
              "active": "Overview",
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
      <BlockSurface id="topbar">
        <AppShellTopbar
          props={{
            ...AppShellTopbarSpec.defaults,
            ...{
              "crumbsLabel": "You are here",
              "crumbs": [
                {
                  "label": "Exempelhotellet",
                  "href": "https://example.com/app"
                },
                {
                  "label": "Overview",
                  "href": "#overview"
                }
              ],
              "account": {
                "label": "Account menu",
                "name": "Maja Lindqvist",
                "email": "maja@exempelhotellet.example",
                "items": [
                  "Profile",
                  "Notifications",
                  "Billing"
                ],
                "signOut": "Sign out"
              }
            },
          } as typeof AppShellTopbarSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="overview">
        <AppDashboardStats
          props={{
            ...AppDashboardStatsSpec.defaults,
            ...{
              "title": "Today at Exempelhotellet"
            },
          } as typeof AppDashboardStatsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="revenue" tone="muted"><AppDashboardChart props={AppDashboardChartSpec.defaults} /></BlockSurface>
      <BlockSurface id="filters"><AppDataFilters props={AppDataFiltersSpec.defaults} /></BlockSurface>
      <BlockSurface id="bookings"><AppDataTable props={AppDataTableSpec.defaults} /></BlockSurface>
      <BlockSurface id="pages"><AppDataPagination props={AppDataPaginationSpec.defaults} /></BlockSurface>
          </main>
        </div>
      </div>
    </Theme>
  );
}
