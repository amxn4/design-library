// Website audit report template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Data: all scores and findings are fictional examples. Supply assessed results from your own audit; unavailable checks must remain unassessed and must not contribute a zero to your aggregate.
//  - Links: replace example.com destinations with your implementation notes and affected pages.
//  - Scoring: the host owns aggregation and scoring rules. These blocks display the values supplied.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import ReportAuditOverview, { spec as ReportAuditOverviewSpec } from '../blocks/report-audit-overview';
import ReportAuditModules, { spec as ReportAuditModulesSpec } from '../blocks/report-audit-modules';
import ReportAuditRecommendations, { spec as ReportAuditRecommendationsSpec } from '../blocks/report-audit-recommendations';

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

export default function AuditReportTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="overview">
        <ReportAuditOverview
          props={{
            ...ReportAuditOverviewSpec.defaults,
            ...{
              "eyebrow": "Website audit",
              "title": "Search readiness report",
              "description": "A technical baseline for Cedar Studio. These checks describe the sampled pages, not a prediction of traffic or rankings.",
              "score": 68,
              "scoreLabel": "Overall readiness",
              "unavailable": "Not assessed",
              "verdict": "A useful foundation, with three gaps to address first.",
              "facts": [
                {
                  "label": "Website",
                  "value": "cedar.example"
                },
                {
                  "label": "Scope",
                  "value": "12 sampled pages"
                },
                {
                  "label": "Checked",
                  "value": "12 October 2026"
                }
              ],
              "source": "Public pages, sampled crawl",
              "sourceNote": "Unavailable checks are excluded. This is a point-in-time assessment.",
              "action": {
                "label": "See recommended changes",
                "href": "#recommendations"
              },
              "headingLevel": "1"
            },
          } as typeof ReportAuditOverviewSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="modules" tone="muted">
        <ReportAuditModules
          props={{
            ...ReportAuditModulesSpec.defaults,
            ...{
              "eyebrow": "Assessment",
              "title": "What was checked",
              "description": "Read each module independently. A missing assessment is not a failed check.",
              "modules": [
                {
                  "title": "Crawl and discovery",
                  "state": "scored",
                  "score": 82,
                  "status": "Assessed",
                  "findings": [
                    "The sitemap is reachable.",
                    "Two sampled pages are missing canonical URLs."
                  ]
                },
                {
                  "title": "Structured data",
                  "state": "scored",
                  "score": 45,
                  "status": "Needs attention",
                  "findings": [
                    "Organization markup is present.",
                    "Service pages have no matching structured data."
                  ]
                },
                {
                  "title": "Accessibility",
                  "state": "unavailable",
                  "score": null,
                  "status": "Not assessed — excluded from the overall score",
                  "findings": [
                    "The automated browser check did not complete."
                  ]
                },
                {
                  "title": "Content readiness",
                  "state": "pending",
                  "score": null,
                  "status": "Waiting for assessment",
                  "findings": []
                }
              ]
            },
          } as typeof ReportAuditModulesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="recommendations">
        <ReportAuditRecommendations
          props={{
            ...ReportAuditRecommendationsSpec.defaults,
            ...{
              "eyebrow": "Next moves",
              "title": "Fix these first",
              "description": "An ordered shortlist. Confirm each finding before changing the site.",
              "items": [
                {
                  "title": "Give every service page a canonical URL",
                  "impact": "High impact",
                  "effort": "Small effort",
                  "scope": "Page-level",
                  "reason": "Two sampled service pages do not declare their preferred URL.",
                  "next": "Add self-referencing canonical tags, then check the rendered HTML.",
                  "pages": [
                    {
                      "label": "Service page",
                      "href": "https://example.com/services"
                    }
                  ],
                  "action": {
                    "label": "Open implementation notes",
                    "href": "https://example.com/notes"
                  }
                },
                {
                  "title": "Describe the organization consistently",
                  "impact": "Medium impact",
                  "effort": "Small effort",
                  "scope": "Site-wide",
                  "reason": "Organization details differ between the homepage and service pages.",
                  "next": "Use one set of organization details and validate the structured data.",
                  "pages": [],
                  "action": {
                    "label": "",
                    "href": ""
                  }
                }
              ]
            },
          } as typeof ReportAuditRecommendationsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
