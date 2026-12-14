"use client"

/**
 * File Tree Scaffold Builder
 *
 * An editable, accessible file tree paired with a live `tree`-style ASCII preview
 * that can be copied to the clipboard. Add files and folders, rename them inline
 * and delete them, then copy the generated structure into docs, READMEs or prompts.
 *
 * Dependencies: `lucide-react`. Also uses `cn` from `@/lib/utils` (clsx + tailwind-merge).
 *
 * Keyboard: Arrow keys move and expand/collapse, Home/End jump, Enter/Space toggle,
 * F2 renames, Delete removes the focused row, Enter saves a rename and Escape cancels it.
 *
 * @example
 * <FileTreeScaffoldBuilder
 *   rootName='my-app'
 *   initialTree={[{ id: 'src', name: 'src', children: [{ id: 'src/main.tsx', name: 'main.tsx' }] }]}
 *   defaultExpanded={['src']}
 * />
 */

import type {
  ButtonHTMLAttributes,
  CSSProperties,
  FocusEvent,
  KeyboardEvent,
  ReactNode,
} from "react"
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react"
import {
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  FileIcon,
  FilePlusIcon,
  FolderIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  PencilIcon,
  TerminalIcon,
  Trash2Icon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** A node in the tree. Nodes with a `children` array (even an empty one) are folders. */
export type FileTreeNode = {
  /** Unique, stable id for the node. */
  id: string
  /** Display name of the file or folder. */
  name: string
  /** Child nodes. When present the node is rendered as a folder. */
  children?: FileTreeNode[]
}

/** Text used by the controls. Every key is optional and falls back to an English default. */
export type FileTreeScaffoldBuilderLabels = {
  /** Root "add file" button text. Default: `'File'`. */
  addFile?: string
  /** Root "add folder" button text. Default: `'Folder'`. */
  addFolder?: string
  /** Accessible label of the copy button. Default: `'Copy tree'`. */
  copy?: string
  /** Text announced and shown once copied. Default: `'Copied'`. */
  copied?: string
  /** Accessible label of the tree widget. Default: `'Project scaffold'`. */
  tree?: string
  /** Accessible label of the ASCII preview. Default: `'Tree preview'`. */
  preview?: string
}

export interface FileTreeScaffoldBuilderProps {
  /** Name of the project root, shown in the header and as the first line of the ASCII output. */
  rootName: string
  /** Starting tree. Default: `[]` (empty state). */
  initialTree?: FileTreeNode[]
  /** Folder ids that are expanded on first render. Default: `[]`. */
  defaultExpanded?: string[]
  /** Name given to newly created files before they are renamed. Default: `'new-file'`. */
  newFileName?: string
  /** Name given to newly created folders before they are renamed. Default: `'new-folder'`. */
  newFolderName?: string
  /** Message shown when the tree is empty. Default: `'Add a file to get started'`. */
  emptyMessage?: string
  /** Overrides for button and accessibility labels. */
  labels?: FileTreeScaffoldBuilderLabels
  /** Indentation per nesting level, in pixels. Default: `14`. */
  indent?: number
  /** Called with the new tree after every add, rename or delete. */
  onTreeChange?: (tree: FileTreeNode[]) => void
  /** Called with the ASCII output after it has been copied. */
  onCopy?: (ascii: string) => void
  /** Extra classes for the outer card. */
  className?: string
}

const defaultLabels: Required<FileTreeScaffoldBuilderLabels> = {
  addFile: "File",
  addFolder: "Folder",
  copy: "Copy tree",
  copied: "Copied",
  tree: "Project scaffold",
  preview: "Tree preview",
}

/* -------------------------------------------------------------------------------------------------
 * Tree helpers
 * -----------------------------------------------------------------------------------------------*/

const sortTree = (nodes: FileTreeNode[]): FileTreeNode[] =>
  [...nodes]
    .sort(
      (a, b) =>
        Number(!!b.children) - Number(!!a.children) ||
        a.name.localeCompare(b.name)
    )
    .map((node) =>
      node.children ? { ...node, children: sortTree(node.children) } : node
    )

const updateTree = (
  nodes: FileTreeNode[],
  id: string,
  update: (node: FileTreeNode) => FileTreeNode | null
): FileTreeNode[] =>
  nodes.flatMap((node) => {
    if (node.id === id) {
      const next = update(node)

      return next ? [next] : []
    }

    return node.children
      ? [{ ...node, children: updateTree(node.children, id, update) }]
      : [node]
  })

const toAscii = (nodes: FileTreeNode[], prefix = ""): string[] =>
  sortTree(nodes).flatMap((node, index, list) => {
    const isLast = index === list.length - 1
    const line = `${prefix}${isLast ? "└── " : "├── "}${node.name}${node.children ? "/" : ""}`

    return node.children
      ? [
          line,
          ...toAscii(node.children, `${prefix}${isLast ? "    " : "│   "}`),
        ]
      : [line]
  })

/* -------------------------------------------------------------------------------------------------
 * Button
 * -----------------------------------------------------------------------------------------------*/

const buttonBase =
  "inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-xs font-medium whitespace-nowrap transition-colors outline-none select-none motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background active:translate-y-px motion-reduce:active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0"

const buttonVariants = {
  outline:
    "h-6 gap-1 px-2 border-border bg-background text-foreground shadow-xs hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:size-3",
  ghost:
    "size-6 text-foreground hover:bg-muted dark:hover:bg-muted/50 [&_svg]:size-3.5",
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: keyof typeof buttonVariants
}

const Button = ({
  variant,
  className,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonBase, buttonVariants[variant], className)}
    {...props}
  />
)

/* -------------------------------------------------------------------------------------------------
 * Accessible tree primitives (WAI-ARIA tree pattern with roving tabindex)
 * -----------------------------------------------------------------------------------------------*/

type TreeContextValue = {
  expanded: string[]
  selected: string | null
  toggle: (id: string, open?: boolean) => void
  select: (id: string) => void
  rove: (item: HTMLElement) => void
}

const TreeContext = createContext<TreeContextValue | null>(null)
const TreeDepthContext = createContext(0)

const useTree = () => {
  const context = useContext(TreeContext)

  if (!context) throw new Error("Tree rows must be rendered inside <Tree>")

  return context
}

const getVisibleItems = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]')).filter(
    (item) => !item.closest('[role="group"][data-state="closed"]')
  )

type TreeProps = {
  expanded: string[]
  onExpandedChange: (expanded: string[]) => void
  indent: number
  label: string
  children: ReactNode
}

const Tree = ({
  expanded,
  onExpandedChange,
  indent,
  label,
  children,
}: TreeProps) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const toggle = (id: string, open?: boolean) => {
    const isOpen = expanded.includes(id)
    const nextOpen = open ?? !isOpen

    if (nextOpen === isOpen) return
    onExpandedChange(
      nextOpen ? [...expanded, id] : expanded.filter((item) => item !== id)
    )
  }

  // Roving tabindex is applied to the DOM directly so moving focus never re-renders the rows
  const rove = (item: HTMLElement) => {
    const root = rootRef.current

    if (!root) return

    root
      .querySelectorAll<HTMLElement>('[role="treeitem"][tabindex="0"]')
      .forEach((other) => {
        if (other !== item) other.tabIndex = -1
      })
    item.tabIndex = 0
    root.tabIndex = -1
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const root = rootRef.current
    const current = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="treeitem"]'
    )

    if (!root || !current || event.target !== current) return

    const items = getVisibleItems(root)
    const index = items.indexOf(current)
    const id = current.dataset.id ?? ""
    const isFolder = current.hasAttribute("aria-expanded")
    const isOpen = current.getAttribute("aria-expanded") === "true"

    switch (event.key) {
      case "ArrowDown":
        items[index + 1]?.focus()
        break
      case "ArrowUp":
        items[index - 1]?.focus()
        break
      case "Home":
        items[0]?.focus()
        break
      case "End":
        items[items.length - 1]?.focus()
        break
      case "ArrowRight":
        if (isFolder && !isOpen) toggle(id, true)
        else if (isFolder) items[index + 1]?.focus()
        break
      case "ArrowLeft":
        if (isFolder && isOpen) toggle(id, false)
        else
          current.parentElement
            ?.closest('[role="group"]')
            ?.parentElement?.querySelector<HTMLElement>(
              ':scope > [role="treeitem"]'
            )
            ?.focus()
        break
      case "Enter":
      case " ":
        current.click()
        break
      default:
        return
    }

    event.preventDefault()
  }

  // Keeps the tree reachable with Tab when the focused row is deleted or hidden inside a collapsed folder
  useEffect(() => {
    const root = rootRef.current

    if (!root) return

    const active = root.querySelector<HTMLElement>(
      '[role="treeitem"][tabindex="0"]'
    )

    if (active && !active.closest('[role="group"][data-state="closed"]')) return
    if (active) active.tabIndex = -1
    root.tabIndex = 0
  })

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target !== rootRef.current || !rootRef.current) return

    const items = getVisibleItems(rootRef.current)

    ;(items.find((item) => item.dataset.id === selected) ?? items[0])?.focus()
  }

  return (
    <TreeContext.Provider
      value={{ expanded, selected, toggle, select: setSelected, rove }}
    >
      <div
        ref={rootRef}
        role="tree"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        style={{ "--file-tree-indent": `${indent}px` } as CSSProperties}
        className="flex flex-col rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {children}
      </div>
    </TreeContext.Provider>
  )
}

type TreeRowProps = {
  id: string
  name: ReactNode
  suffix?: ReactNode
  onRowKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
}

const rowClassName =
  "group/file-tree-row text-foreground hover:bg-[color-mix(in_oklab,var(--color-accent)_60%,var(--color-card))] focus-within:bg-[color-mix(in_oklab,var(--color-accent)_60%,var(--color-card))] focus-visible:ring-ring/50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground relative flex h-8 cursor-pointer items-center gap-1.5 rounded-md pe-2 ps-[calc(var(--depth)*var(--file-tree-indent)+0.5rem)] outline-none select-none focus-visible:ring-[3px]"

const TreeFolder = ({
  id,
  name,
  suffix,
  onRowKeyDown,
  children,
}: TreeRowProps & { children: ReactNode }) => {
  const { expanded, selected, toggle, select, rove } = useTree()
  const depth = useContext(TreeDepthContext)
  const isOpen = expanded.includes(id)
  const groupId = `file-tree-group-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`

  return (
    <div className="flex flex-col">
      <div
        role="treeitem"
        data-id={id}
        aria-level={depth + 1}
        aria-expanded={isOpen}
        aria-controls={groupId}
        aria-selected={selected === id}
        data-selected={selected === id}
        tabIndex={-1}
        onFocus={(event) => rove(event.currentTarget)}
        onKeyDown={onRowKeyDown}
        onClick={() => {
          toggle(id)
          select(id)
        }}
        style={{ "--depth": depth } as CSSProperties}
        className={rowClassName}
      >
        <ChevronRightIcon
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            isOpen && "rotate-90"
          )}
        />
        {isOpen ? (
          <FolderOpenIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        ) : (
          <FolderIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        )}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {suffix && <RowActions>{suffix}</RowActions>}
      </div>
      <div
        id={groupId}
        role="group"
        data-state={isOpen ? "open" : "closed"}
        className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col">
            <TreeDepthContext.Provider value={depth + 1}>
              {children}
            </TreeDepthContext.Provider>
          </div>
        </div>
      </div>
    </div>
  )
}

const TreeFile = ({ id, name, suffix, onRowKeyDown }: TreeRowProps) => {
  const { selected, select, rove } = useTree()
  const depth = useContext(TreeDepthContext)

  return (
    <div
      role="treeitem"
      data-id={id}
      aria-level={depth + 1}
      aria-selected={selected === id}
      data-selected={selected === id}
      tabIndex={-1}
      onFocus={(event) => rove(event.currentTarget)}
      onKeyDown={onRowKeyDown}
      onClick={() => select(id)}
      style={{ "--depth": depth } as CSSProperties}
      className={rowClassName}
    >
      <span aria-hidden="true" className="size-4 shrink-0" />
      <FileIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {suffix && <RowActions>{suffix}</RowActions>}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Inline rename input (focused once on mount, only after the user chose to rename or create)
 * -----------------------------------------------------------------------------------------------*/

type RenameInputProps = {
  name: string
  onCommit: (value: string) => void
  onCancel: () => void
}

const RenameInput = ({ name, onCommit, onCancel }: RenameInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  return (
    <input
      ref={inputRef}
      autoComplete="off"
      spellCheck={false}
      aria-label={`Rename ${name}`}
      defaultValue={name}
      onClick={(event) => event.stopPropagation()}
      onBlur={(event) => onCommit(event.target.value)}
      onKeyDown={(event) => {
        event.stopPropagation()

        if (event.key === "Enter") onCommit(event.currentTarget.value)

        if (event.key === "Escape") {
          // Unmounting the input fires blur, which would otherwise save the discarded text
          event.currentTarget.value = name
          onCancel()
        }
      }}
      className="h-6 w-full rounded-sm border border-input bg-background px-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    />
  )
}

// Overlaid on the row's end so revealing the actions never changes the row's (or the card's) size
const RowActions = ({ children }: { children: ReactNode }) => (
  <span className="absolute inset-y-0 end-0 hidden items-center gap-1.5 rounded-e-md bg-inherit ps-1.5 pe-2 group-focus-within/file-tree-row:flex group-hover/file-tree-row:flex">
    {children}
  </span>
)

const RowAction = ({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) => (
  <Button
    variant="ghost"
    aria-label={label}
    title={label}
    onClick={(event) => {
      event.stopPropagation()
      onClick()
    }}
  >
    {children}
  </Button>
)

/* -------------------------------------------------------------------------------------------------
 * FileTreeScaffoldBuilder
 * -----------------------------------------------------------------------------------------------*/

const FileTreeScaffoldBuilder = ({
  rootName,
  initialTree = [],
  defaultExpanded = [],
  newFileName = "new-file",
  newFolderName = "new-folder",
  emptyMessage = "Add a file to get started",
  labels: labelsProp,
  indent = 14,
  onTreeChange,
  onCopy,
  className,
}: FileTreeScaffoldBuilderProps) => {
  const labels = { ...defaultLabels, ...labelsProp }
  const [tree, setTreeState] = useState(initialTree)
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [editing, setEditing] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const idPrefix = useId()
  const counter = useRef(0)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const setTree = (update: (current: FileTreeNode[]) => FileTreeNode[]) => {
    const next = update(tree)

    setTreeState(next)
    onTreeChange?.(next)
  }

  const addChild = (parentId: string | null, folder: boolean) => {
    counter.current += 1

    const node: FileTreeNode = {
      id: `${idPrefix}-new-${counter.current}`,
      name: folder ? newFolderName : newFileName,
      ...(folder && { children: [] }),
    }

    setTree((current) =>
      parentId
        ? updateTree(current, parentId, (parent) => ({
            ...parent,
            children: [...(parent.children ?? []), node],
          }))
        : [...current, node]
    )
    if (parentId)
      setExpanded((current) =>
        current.includes(parentId) ? current : [...current, parentId]
      )
    setEditing(node.id)
  }

  const rename = (id: string, name: string) => {
    const trimmed = name.trim()

    if (trimmed)
      setTree((current) =>
        updateTree(current, id, (node) => ({ ...node, name: trimmed }))
      )
    setEditing(null)
  }

  const remove = (id: string) =>
    setTree((current) => updateTree(current, id, () => null))

  const handleRowKeyDown =
    (node: FileTreeNode) => (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return

      if (event.key === "F2") {
        event.preventDefault()
        setEditing(node.id)
      } else if (event.key === "Delete") {
        event.preventDefault()
        remove(node.id)
      }
    }

  const renderName = (node: FileTreeNode) =>
    editing === node.id ? (
      <RenameInput
        name={node.name}
        onCommit={(value) => rename(node.id, value)}
        onCancel={() => setEditing(null)}
      />
    ) : (
      node.name
    )

  const renderActions = (node: FileTreeNode) => (
    <>
      {node.children && (
        <>
          <RowAction
            label={`New file in ${node.name}`}
            onClick={() => addChild(node.id, false)}
          >
            <FilePlusIcon aria-hidden="true" />
          </RowAction>
          <RowAction
            label={`New folder in ${node.name}`}
            onClick={() => addChild(node.id, true)}
          >
            <FolderPlusIcon aria-hidden="true" />
          </RowAction>
        </>
      )}
      <RowAction
        label={`Rename ${node.name}`}
        onClick={() => setEditing(node.id)}
      >
        <PencilIcon aria-hidden="true" />
      </RowAction>
      <RowAction label={`Delete ${node.name}`} onClick={() => remove(node.id)}>
        <Trash2Icon aria-hidden="true" />
      </RowAction>
    </>
  )

  const renderNodes = (nodes: FileTreeNode[]): ReactNode =>
    sortTree(nodes).map((node) =>
      node.children ? (
        <TreeFolder
          key={node.id}
          id={node.id}
          name={renderName(node)}
          suffix={editing === node.id ? undefined : renderActions(node)}
          onRowKeyDown={handleRowKeyDown(node)}
        >
          {renderNodes(node.children)}
        </TreeFolder>
      ) : (
        <TreeFile
          key={node.id}
          id={node.id}
          name={renderName(node)}
          suffix={editing === node.id ? undefined : renderActions(node)}
          onRowKeyDown={handleRowKeyDown(node)}
        />
      )
    )

  const ascii = [`${rootName}/`, ...toAscii(tree)].join("\n")

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ascii)
      setCopied(true)
      onCopy?.(ascii)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      aria-label={rootName}
      className={cn(
        "grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
        className
      )}
    >
      <div className="flex flex-col gap-2 border-b p-3 sm:border-e sm:border-b-0">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="truncate text-sm font-medium">{rootName}</h2>
          <div className="flex gap-1">
            <Button variant="outline" onClick={() => addChild(null, false)}>
              <FilePlusIcon aria-hidden="true" />
              {labels.addFile}
            </Button>
            <Button variant="outline" onClick={() => addChild(null, true)}>
              <FolderPlusIcon aria-hidden="true" />
              {labels.addFolder}
            </Button>
          </div>
        </div>
        <Tree
          expanded={expanded}
          onExpandedChange={setExpanded}
          indent={indent}
          label={labels.tree}
        >
          {renderNodes(tree)}
        </Tree>
        {!tree.length && (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        )}
      </div>
      <div className="relative flex min-w-0 flex-col bg-muted/40">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="flex items-center gap-1.5 truncate font-mono text-xs text-muted-foreground">
            <TerminalIcon aria-hidden="true" className="size-3.5 shrink-0" />$
            tree {rootName}
          </span>
          <Button
            variant="ghost"
            aria-label={copied ? labels.copied : labels.copy}
            title={labels.copy}
            onClick={copy}
          >
            {copied ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
          </Button>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? labels.copied : ""}
          </span>
        </div>
        <pre
          tabIndex={0}
          aria-label={labels.preview}
          className="min-h-56 overflow-x-auto p-3 font-mono text-xs leading-5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {ascii}
        </pre>
      </div>
    </section>
  )
}

export default FileTreeScaffoldBuilder
