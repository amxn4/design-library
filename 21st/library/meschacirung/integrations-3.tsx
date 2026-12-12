'use client'

import {
  type DirectoryIntegration,
  type IntegrationCategory,
  IntegrationsDirectory,
} from '@/components/kino/integrations-directory/integrations-directory'

/* Every tool, filed under a category, with a word beside a new one's name. */

const CATEGORIES: IntegrationCategory[] = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'communication', label: 'Communication' },
  { value: 'calendar', label: 'Calendar' },
  { value: 'docs', label: 'Docs' },
  { value: 'automation', label: 'Automation' },
  { value: 'ai', label: 'AI' },
]

const INTEGRATIONS: DirectoryIntegration[] = [
  {
    value: 'github',
    name: 'GitHub',
    description: 'Close issues when their pull requests merge, and see review status on every card.',
    category: 'engineering',
    logo: { src: 'https://kinoui.com/logos/tools/github.svg', width: 24, height: 24 },
    href: '#github',
  },
  {
    value: 'claude',
    name: 'Claude',
    description: 'Ask what’s at risk this week, or have Claude file and size issues through Kino’s MCP server.',
    category: 'ai',
    badge: 'New',
    logo: { src: 'https://kinoui.com/logos/tools/claude.svg', width: 24, height: 24 },
    href: '#claude',
  },
  {
    value: 'figma',
    name: 'Figma',
    description: 'Embed live frames in an issue, and see when a design changes after hand-off.',
    category: 'design',
    logo: { src: 'https://kinoui.com/logos/tools/figma.svg', width: 24, height: 24 },
    href: '#figma',
  },
  {
    value: 'googlecalendar',
    name: 'Google Calendar',
    description: 'Block time for the week’s plan, and see who is away before you assign work.',
    category: 'calendar',
    logo: { src: 'https://kinoui.com/logos/tools/googlecalendar.svg', width: 24, height: 24 },
    href: '#googlecalendar',
  },
  {
    value: 'notion',
    name: 'Notion',
    description: 'Link specs to the issues they describe, and keep both in step.',
    category: 'docs',
    logo: { src: 'https://kinoui.com/logos/tools/notion.svg', width: 24, height: 24 },
    href: '#notion',
  },
  {
    value: 'sentry',
    name: 'Sentry',
    description: 'Turn an error into an issue with its stack trace, and reopen it if it comes back.',
    category: 'engineering',
    logo: { src: 'https://kinoui.com/logos/tools/sentry.svg', width: 24, height: 24 },
    href: '#sentry',
  },
  {
    value: 'cursor',
    name: 'Cursor',
    description: 'Pick up an issue in your editor, with its spec and history in context.',
    category: 'ai',
    badge: 'New',
    logo: { src: 'https://kinoui.com/logos/tools/cursor.svg', width: 24, height: 24 },
    href: '#cursor',
  },
  {
    value: 'make',
    name: 'Make',
    description: 'Build flows that move issues when something changes in another app.',
    category: 'automation',
    logo: { src: 'https://kinoui.com/logos/tools/make.svg', width: 24, height: 24 },
    href: '#make',
  },
  {
    value: 'discord',
    name: 'Discord',
    description: 'Post the week’s plan to a channel, and file an issue from any message.',
    category: 'communication',
    logo: { src: 'https://kinoui.com/logos/tools/discord.svg', width: 24, height: 24 },
    href: '#discord',
  },
  {
    value: 'miro',
    name: 'Miro',
    description: 'Turn sticky notes from a workshop into issues in one go.',
    category: 'design',
    logo: { src: 'https://kinoui.com/logos/tools/miro.svg', width: 24, height: 24 },
    href: '#miro',
  },
  {
    value: 'vercel',
    name: 'Vercel',
    description: 'See the preview for every pull request on its issue.',
    category: 'engineering',
    logo: { src: 'https://kinoui.com/logos/tools/vercel.svg', width: 24, height: 24 },
    href: '#vercel',
  },
  {
    value: 'gmail',
    name: 'Gmail',
    description: 'Forward an email to file it as an issue, attachments included.',
    category: 'communication',
    logo: { src: 'https://kinoui.com/logos/tools/gmail.svg', width: 24, height: 24 },
    href: '#gmail',
  },
  {
    value: 'googledrive',
    name: 'Google Drive',
    description: 'Attach docs and sheets that stay up to date.',
    category: 'docs',
    logo: { src: 'https://kinoui.com/logos/tools/googledrive.svg', width: 24, height: 24 },
    href: '#googledrive',
  },
  {
    value: 'gitlab',
    name: 'GitLab',
    description: 'Link merge requests and pipelines to the issues they ship.',
    category: 'engineering',
    logo: { src: 'https://kinoui.com/logos/tools/gitlab.svg', width: 24, height: 24 },
    href: '#gitlab',
  },
  {
    value: 'calendly',
    name: 'Calendly',
    description: 'Turn a booked customer call into a follow-up issue with its notes.',
    category: 'calendar',
    logo: { src: 'https://kinoui.com/logos/tools/calendly.svg', width: 24, height: 24 },
    href: '#calendly',
  },
  {
    value: 'n8n',
    name: 'n8n',
    description: 'Run your own workflows on Kino’s events, self-hosted.',
    category: 'automation',
    badge: 'Beta',
    logo: { src: 'https://kinoui.com/logos/tools/n8n.svg', width: 24, height: 24 },
    href: '#n8n',
  },
  {
    value: 'jira',
    name: 'Jira',
    description: 'Bring your projects, issues and history over in one import.',
    category: 'engineering',
    logo: { src: 'https://kinoui.com/logos/tools/jira.svg', width: 24, height: 24 },
    href: '#jira',
  },
  {
    value: 'loom',
    name: 'Loom',
    description: 'Record a walkthrough on an issue, and play it inline.',
    category: 'communication',
    logo: { src: 'https://kinoui.com/logos/tools/loom.svg', width: 24, height: 24 },
    href: '#loom',
  },
]

export function Integrations3() {
  return (
    <IntegrationsDirectory
      eyebrow='Integrations'
      title='Kino works with the tools you already use'
      description='Issues move when pull requests merge, plans land in your calendar, and your agent reads the week. Connect a tool in a click.'
      categories={CATEGORIES}
      integrations={INTEGRATIONS}
      requestHref='#request-an-integration'
    />
  )
}
