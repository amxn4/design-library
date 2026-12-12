// RemixCN File Tree: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { rovingFocus } from '#remixcn/lib/composite.ts'
import { ChevronRightIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { mergeStyles, transition } from '#remixcn/lib/styles.ts'
import { Collapsible, CollapsibleContent, CollapsibleTrigger, collapsibleChangeType } from '#remixcn/ui/collapsible.tsx'

// The files an agent changed, as folders that open. A folder is a
// Collapsible and a file a native button that calls your onSelect with its
// path. The tree is one tab stop: the arrow keys move between the rows you
// can see, Right opens a folder or enters it, Left closes it or goes to its
// parent, Home and End jump, and typing a name moves to it.
//
// Which folders are open and which file is selected is kept by path, so a
// tree whose entries change, move or get renamed keeps the right folders
// open and the right row focused. The parts run in the browser inside your
// client entry, as FileTreeExample does. Before that, the tree shows the
// folders it starts with open.

/** A file or folder, by its path from the tree's root, such as `app/routes/home.tsx`. */
export type FileTreeNode =
  | { type: 'file'; name: string; path: string }
  | { type: 'folder'; name: string; path: string; children: FileTreeNode[] }

/** Every folder's path in the tree, such as for `defaultExpanded` to start with all of them open. */
export function folderPaths(nodes: readonly FileTreeNode[]): string[] {
  return nodes.flatMap((node) => (node.type === 'folder' ? [node.path, ...folderPaths(node.children)] : []))
}

/** The paths after opening or closing one folder, in the order they were opened. */
export function toggleExpanded(expanded: readonly string[], path: string, open: boolean): string[] {
  let rest = expanded.filter((item) => item !== path)
  return open ? [...rest, path] : rest
}

export interface FileTreeProps extends Omit<Props<'div'>, 'onSelect'> {
  /** The paths of the open folders, for a tree whose owner keeps them. Update it from `onExpandedChange`. */
  expanded?: readonly string[]
  /** The paths of the folders that start open. */
  defaultExpanded?: readonly string[]
  /** Called with the open folders' paths after the reader opens or closes one. */
  onExpandedChange?: (expanded: string[]) => void
  /** The selected file's path, or `null` for none, for a tree whose owner keeps it. Update it from `onSelect`. */
  selectedPath?: string | null
  /** The path of the file selected at the start. */
  defaultSelectedPath?: string
  /** Called with a file's path when the reader picks it. */
  onSelect?: (path: string) => void
}

interface FileTreeContext {
  isExpanded(path: string): boolean
  isSelected(path: string): boolean
  select(path: string): void
}

function useTree(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let tree = handle.context.get(FileTree) as FileTreeContext | undefined
  if (!tree) throw new Error(`${part} must be inside a FileTree`)
  return tree
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const row = '[data-slot="file-tree-row"]'
const folder = '[data-slot="file-tree-folder"]'

const treeStyles = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  minWidth: 0,
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1px',
  minWidth: 0,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  // A folder's entries sit a step in, under its folder icon.
  '& &': { paddingInlineStart: space(4) },
})

/** The row the key acts on, the folder it opens, and the rows of the tree around it. */
function findRow(tree: HTMLElement, target: EventTarget | null) {
  let item = target instanceof HTMLElement ? target.closest<HTMLElement>(row) : null
  return item && tree.contains(item) ? item : null
}

function triggerOf(item: Element | null) {
  return item?.querySelector<HTMLElement>(`:scope > [data-slot="collapsible"] > ${row}`) ?? null
}

/**
 * The tree. Put FileTreeFolder and FileTreeFile parts in it, or a
 * FileTreeItems with your data. Give it a name, such as
 * `aria-label="Changed files"`.
 */
export function FileTree(handle: Handle<FileTreeProps, FileTreeContext>) {
  let uncontrolledExpanded = [...(handle.props.defaultExpanded ?? [])]
  let uncontrolledSelected = handle.props.defaultSelectedPath

  let expanded = () => handle.props.expanded ?? uncontrolledExpanded
  let selected = () => (handle.props.selectedPath === undefined ? uncontrolledSelected : handle.props.selectedPath)

  function setExpanded(path: string, open: boolean) {
    if (expanded().includes(path) === open) return
    let next = toggleExpanded(expanded(), path, open)
    if (handle.props.expanded === undefined) {
      uncontrolledExpanded = next
      void handle.update()
    }
    handle.props.onExpandedChange?.(next)
  }

  handle.context.set({
    isExpanded: (path) => expanded().includes(path),
    isSelected: (path) => selected() === path,
    select(path) {
      if (handle.props.selectedPath === undefined && uncontrolledSelected !== path) {
        uncontrolledSelected = path
        void handle.update()
      }
      handle.props.onSelect?.(path)
    },
  })

  function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    let tree = event.currentTarget as HTMLElement
    let item = findRow(tree, event.target)
    if (!item) return

    let rtl = getComputedStyle(tree).direction === 'rtl'
    let inward = rtl ? 'ArrowLeft' : 'ArrowRight'
    let outward = rtl ? 'ArrowRight' : 'ArrowLeft'
    if (event.key !== inward && event.key !== outward) return
    event.preventDefault()

    let path = item.dataset.path ?? ''
    let isFolder = item.dataset.kind === 'folder'
    let open = isFolder && item.getAttribute('aria-expanded') === 'true'

    if (event.key === inward) {
      if (!isFolder) return
      if (!open) {
        item.click()
        return
      }
      item.closest(folder)?.querySelector<HTMLElement>(`:scope [data-slot="collapsible-content"] ${row}`)?.focus()
      return
    }

    if (open) {
      item.click()
      return
    }
    let parent = item.closest(folder)
    if (isFolder) parent = parent?.parentElement?.closest(folder) ?? null
    let target = triggerOf(parent)
    if (target && tree.contains(target) && target.dataset.path !== path) target.focus()
  }

  return () => {
    let {
      expanded: _expanded,
      defaultExpanded: _defaultExpanded,
      onExpandedChange: _onExpandedChange,
      selectedPath: _selectedPath,
      defaultSelectedPath: _defaultSelectedPath,
      onSelect: _onSelect,
      children,
      mix,
      ...props
    } = handle.props

    return (
      <div
        data-slot="file-tree"
        role="group"
        {...props}
        mix={[
          treeStyles,
          mix,
          rovingFocus({ items: row, orientation: 'vertical', typeahead: true, loop: false }),
          on<HTMLDivElement, 'keydown'>('keydown', onKeyDown),
          on(collapsibleChangeType, (event) => {
            let path = (event.target as HTMLElement).dataset.path
            if (path !== undefined && !event.defaultPrevented) setExpanded(path, event.open)
          }),
        ]}
      >
        <ul role="list" mix={listStyles}>
          {children}
        </ul>
      </div>
    )
  }
}

function FolderIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M4 19.5h16a1.5 1.5 0 0 0 1.5-1.5V8.5A1.5 1.5 0 0 0 20 7h-7.5l-2-2.5H4A1.5 1.5 0 0 0 2.5 6v12A1.5 1.5 0 0 0 4 19.5Z" />
    </Icon>
  )
}

function FileIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5L14 3.5Z" />
      <path d="M14 3.5v5h5" />
    </Icon>
  )
}

const rowStyles = css(
  mergeStyles(
    {
      display: 'flex',
      alignItems: 'flex-start',
      gap: space(1.5),
      boxSizing: 'border-box',
      width: '100%',
      minWidth: 0,
      minHeight: space(8),
      margin: 0,
      paddingBlock: space(1.5),
      paddingInline: space(2),
      border: 0,
      borderRadius: 'var(--radius-md)',
      backgroundColor: 'transparent',
      color: 'var(--foreground)',
      font: 'inherit',
      textAlign: 'start',
      cursor: 'pointer',
      '& svg': { flexShrink: 0, width: '1rem', height: '1lh', pointerEvents: 'none' },
      '&:hover': {
        backgroundColor: 'light-dark(var(--muted), color-mix(in oklab, var(--muted) 50%, transparent))',
      },
      // The selected file says so with weight and a fill, and with an outline that forced colors draws.
      '&[aria-current="true"]': {
        backgroundColor: 'var(--accent)',
        color: 'var(--accent-foreground)',
        fontWeight: 500,
        outline: '1px solid transparent',
        outlineOffset: '-1px',
      },
      // The theme's focus ring, which the selected file's outline would otherwise replace.
      '&:focus-visible': { outline: '2px solid var(--ring)', outlineOffset: '2px' },
    },
    transition('background-color', 'color'),
  ),
)

const nameStyles = css({ minWidth: 0, overflowWrap: 'anywhere' })

// The chevron points onward, mirrors in right-to-left text, and turns down while the folder is open.
const chevronStyles = css({
  display: 'inline-flex',
  '& > svg': {
    transitionProperty: 'transform',
    transitionDuration: 'var(--duration-normal)',
    transitionTimingFunction: 'var(--ease-out)',
  },
  ':where([aria-expanded="true"]) > & > svg': { transform: 'rotate(90deg)' },
  '&:dir(rtl) > svg': { transform: 'scaleX(-1)' },
  ':where([aria-expanded="true"]) > &:dir(rtl) > svg': { transform: 'scaleX(-1) rotate(90deg)' },
})

const itemStyles = css({ display: 'flex', flexDirection: 'column', minWidth: 0 })

export interface FileTreeFolderProps {
  /** The folder's path, which keeps its open state across changes. */
  path: string
  /** The name the row shows. */
  name: string
  /** The icon before the name. Defaults to a folder. */
  icon?: RemixNode
  /** The folder's files and folders. */
  children?: RemixNode
}

/** A folder: a row that opens and closes the entries inside it. */
export function FileTreeFolder(handle: Handle<FileTreeFolderProps>) {
  return () => {
    let tree = useTree(handle, 'FileTreeFolder')
    let { path, name, icon, children } = handle.props
    let open = tree.isExpanded(path)

    return (
      <li data-slot="file-tree-folder" data-path={path} mix={itemStyles}>
        <Collapsible open={open} data-path={path}>
          <CollapsibleTrigger data-slot="file-tree-row" data-kind="folder" data-path={path} mix={rowStyles}>
            <span mix={chevronStyles} aria-hidden="true">
              <ChevronRightIcon />
            </span>
            {icon ?? <FolderIcon />}
            <span data-slot="file-tree-name" mix={nameStyles}>
              {name}
            </span>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul role="list" mix={listStyles}>
              {children}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    )
  }
}

const fileRowStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: space(1),
  minWidth: 0,
})
// Under the folder's chevron, so file and folder icons line up. The actions
// wrap below the name before it gets narrower than 8rem.
const fileButtonStyles = css({
  flex: '1 1 8rem',
  paddingInlineStart: `calc(${space(2)} + 1rem + ${space(1.5)})`,
})

export interface FileTreeFileProps {
  /** The file's path, which onSelect gets and which keeps its selection across changes. */
  path: string
  /** The name the row shows. */
  name: string
  /** The icon before the name. Defaults to a file. */
  icon?: RemixNode
  /** Controls beside the row, such as a FileTreeActions. They stay out of the row's button. */
  children?: RemixNode
}

/** A file: a native button that selects it, marked `aria-current` while it's the selected one. */
export function FileTreeFile(handle: Handle<FileTreeFileProps>) {
  return () => {
    let tree = useTree(handle, 'FileTreeFile')
    let { path, name, icon, children } = handle.props
    let selected = tree.isSelected(path)

    return (
      <li data-slot="file-tree-file" data-path={path} mix={fileRowStyles}>
        <button
          type="button"
          data-slot="file-tree-row"
          data-kind="file"
          data-path={path}
          aria-current={selected ? 'true' : undefined}
          mix={[
            rowStyles,
            fileButtonStyles,
            on('click', () => {
              // The path as it renders now, so a renamed file reports its new path.
              let { path: current } = handle.props
              useTree(handle, 'FileTreeFile').select(current)
            }),
          ]}
        >
          {icon ?? <FileIcon />}
          <span data-slot="file-tree-name" mix={nameStyles}>
            {name}
          </span>
        </button>
        {children}
      </li>
    )
  }
}

const actionsStyles = css({
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  gap: space(1),
  marginInlineStart: 'auto',
})

/** Controls for a file, beside its row, such as a Button that opens its diff. They keep their own tab stops. */
export function FileTreeActions(handle: Handle<Props<'span'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <span data-slot="file-tree-actions" {...props} mix={[actionsStyles, mix]} />
  }
}

/** Folders and files from plain data, keyed by their paths. */
export function FileTreeItems(handle: Handle<{ nodes: readonly FileTreeNode[] }>) {
  return () =>
    handle.props.nodes.map((node) =>
      node.type === 'folder' ? (
        <FileTreeFolder key={node.path} path={node.path} name={node.name}>
          <FileTreeItems nodes={node.children} />
        </FileTreeFolder>
      ) : (
        <FileTreeFile key={node.path} path={node.path} name={node.name} />
      ),
    )
}

const widthStyles = css({ width: '100%', maxWidth: '20rem' })
const selectionStyles = css({
  margin: 0,
  marginBlockStart: space(3),
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  overflowWrap: 'anywhere',
})

const exampleFiles: FileTreeNode[] = [
  {
    type: 'folder',
    name: 'app',
    path: 'app',
    children: [
      { type: 'file', name: 'layout.tsx', path: 'app/layout.tsx' },
      { type: 'file', name: 'page.tsx', path: 'app/page.tsx' },
    ],
  },
  {
    type: 'folder',
    name: 'components',
    path: 'components',
    children: [
      {
        type: 'folder',
        name: 'ui',
        path: 'components/ui',
        children: [{ type: 'file', name: 'button.tsx', path: 'components/ui/button.tsx' }],
      },
      { type: 'file', name: 'login-form.tsx', path: 'components/login-form.tsx' },
    ],
  },
]

/**
 * The files of a change, every folder open, with one file selected. Picking
 * a file says which one, below the tree. Pass your own files as plain data.
 */
export const FileTreeExample = clientEntry(
  import.meta.url,
  function FileTreeExample(handle: Handle<{ files?: FileTreeNode[]; selected?: string }>) {
    let selected = handle.props.selected ?? 'components/ui/button.tsx'

    return () => {
      let files = handle.props.files ?? exampleFiles

      return (
        <div mix={widthStyles}>
          <FileTree
            aria-label="Changed files"
            defaultExpanded={folderPaths(files)}
            selectedPath={selected}
            onSelect={(path) => {
              selected = path
              void handle.update()
            }}
          >
            <FileTreeItems nodes={files} />
          </FileTree>
          <p mix={selectionStyles} aria-live="polite">
            Selected: {selected}
          </p>
        </div>
      )
    }
  },
)
