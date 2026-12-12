"use client";

import { DataGrid, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  joined: string;
};

const members: Member[] = [
  { id: "u1", name: "Olivia Martin", email: "olivia@northwind.io", role: "Owner", team: "Platform", joined: "2023-02-14" },
  { id: "u2", name: "Jackson Lee", email: "jackson@northwind.io", role: "Admin", team: "Design", joined: "2023-06-02" },
  { id: "u3", name: "Isabella Nguyen", email: "isabella@northwind.io", role: "Editor", team: "Marketing", joined: "2024-01-19" },
  { id: "u4", name: "William Kim", email: "will@northwind.io", role: "Viewer", team: "Sales", joined: "2024-03-27" },
  { id: "u5", name: "Sofia Davis", email: "sofia@northwind.io", role: "Editor", team: "Platform", joined: "2024-08-11" },
  { id: "u6", name: "Ethan Brooks", email: "ethan@northwind.io", role: "Admin", team: "Support", joined: "2025-01-06" },
  { id: "u7", name: "Mia Patel", email: "mia@northwind.io", role: "Viewer", team: "Finance", joined: "2025-04-22" },
];

const columns: DataGridColumn<Member>[] = [
  { id: "name", header: "Name", value: (m) => m.name, width: 170 },
  { id: "email", header: "Email", value: (m) => m.email, width: 210 },
  { id: "role", header: "Role", value: (m) => m.role, width: 110 },
  { id: "team", header: "Team", value: (m) => m.team, width: 120 },
  { id: "joined", header: "Joined", type: "date", value: (m) => m.joined, width: 130 },
];

export default function DataGridBasic() {
  return (
    <DataGrid label="Team members" rows={members} columns={columns} getRowId={(m) => m.id} getRowLabel={(m) => m.name}>
      <DataGridTable />
    </DataGrid>
  );
}
