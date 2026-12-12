'use client'

import { useState } from 'react'

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@/components/kino/menu'
import {
  Menubar,
} from '@/components/kino/menubar'

function AppMenubar() {
  const [sidebar, setSidebar] = useState(true)
  const [minimap, setMinimap] = useState(false)
  const [wrap, setWrap] = useState(true)
  const [zoom, setZoom] = useState('100')
  return (
    <Menubar aria-label='Editor'>
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuItem shortcut='mod+n'>
            New file
          </MenuItem>
          <MenuItem shortcut='shift+mod+n'>
            New window
          </MenuItem>
          <MenuItem shortcut='mod+o'>
            Open…
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Open recent</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Q3 launch plan</MenuItem>
              <MenuItem>Interviews with Acme</MenuItem>
              <MenuItem>Field research brief</MenuItem>
              <MenuSeparator />
              <MenuItem>Clear recently opened</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem shortcut='mod+s'>
            Save
          </MenuItem>
          <MenuItem shortcut='shift+mod+s'>
            Save as…
          </MenuItem>
          <MenuSeparator />
          <MenuItem shortcut='mod+w'>
            Close window
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent>
          <MenuItem shortcut='mod+z'>
            Undo
          </MenuItem>
          <MenuItem shortcut='shift+mod+z' disabled>
            Redo
          </MenuItem>
          <MenuSeparator />
          <MenuItem shortcut='mod+x'>
            Cut
          </MenuItem>
          <MenuItem shortcut='mod+c'>
            Copy
          </MenuItem>
          <MenuItem shortcut='mod+v'>
            Paste
          </MenuItem>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Find</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem shortcut='mod+f'>
                Find…
              </MenuItem>
              <MenuItem shortcut='mod+g'>
                Find next
              </MenuItem>
              <MenuItem shortcut='shift+mod+g'>
                Find previous
              </MenuItem>
              <MenuSub>
                <MenuSubTrigger>Find in files</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItem>In this folder</MenuItem>
                  <MenuItem>In the whole workspace</MenuItem>
                </MenuSubContent>
              </MenuSub>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem shortcut='mod+b' value='sidebar' checked={sidebar} onCheckedChange={setSidebar}>
            Show sidebar
          </MenuCheckboxItem>
          <MenuCheckboxItem value='minimap' checked={minimap} onCheckedChange={setMinimap}>
            Show minimap
          </MenuCheckboxItem>
          <MenuCheckboxItem shortcut='alt+z' value='wrap' checked={wrap} onCheckedChange={setWrap}>
            Wrap long lines
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Zoom</MenuGroupLabel>
            <MenuRadioGroup value={zoom} onValueChange={setZoom}>
              <MenuRadioItem value='75'>75%</MenuRadioItem>
              <MenuRadioItem value='100'>100%</MenuRadioItem>
              <MenuRadioItem value='125'>125%</MenuRadioItem>
              <MenuRadioItem value='150'>150%</MenuRadioItem>
            </MenuRadioGroup>
          </MenuGroup>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Help</MenuTrigger>
        <MenuContent>
          <MenuItem>Documentation</MenuItem>
          <MenuItem shortcut='mod+/'>
            Keyboard shortcuts
          </MenuItem>
          <MenuSeparator />
          <MenuItem>Report an issue</MenuItem>
        </MenuContent>
      </Menu>
    </Menubar>
  )
}

export function Menubar1() {
  return <AppMenubar />
}