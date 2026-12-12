"use client";

import * as React from "react";
import { ChevronsDownUpIcon, ChevronsUpDownIcon, ShieldCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  createTreeController,
  type TreeItemData,
} from "@/components/ui/tree";

const sections: TreeItemData[] = [
  {
    value: "account",
    label: "Account",
    children: [
      { value: "profile", label: "Profile" },
      {
        value: "security",
        label: "Security",
        children: [
          { value: "password", label: "Password" },
          { value: "two-factor", label: "Two-factor authentication" },
        ],
      },
    ],
  },
  {
    value: "workspace",
    label: "Workspace",
    children: [
      { value: "members", label: "Members" },
      { value: "billing", label: "Billing" },
    ],
  },
];

function Items({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children && <TreeItemIndicator />}
        <span>{item.label}</span>
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

export default function TreeController() {
  const [settings] = React.useState(() => createTreeController());

  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <div className="flex flex-wrap gap-2 border-b pb-3">
        <ButtonGroup>
          <Button variant="outline" size="sm" onClick={() => settings.expandAll()}>
            <ChevronsUpDownIcon aria-hidden="true" />
            Expand all
          </Button>
          <Button variant="outline" size="sm" onClick={() => settings.collapseAll()}>
            <ChevronsDownUpIcon aria-hidden="true" />
            Collapse all
          </Button>
        </ButtonGroup>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            settings.setValue("two-factor");
            settings.reveal("two-factor");
          }}
        >
          <ShieldCheckIcon aria-hidden="true" />
          Find 2FA
        </Button>
      </div>
      <Tree aria-label="Settings" items={sections} controller={settings}>
        <Items items={sections} />
      </Tree>
    </div>
  );
}
