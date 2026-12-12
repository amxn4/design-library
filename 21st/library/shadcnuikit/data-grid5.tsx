"use client";

import { Badge } from "@/components/ui/badge";
import { DataGrid, DataGridTable, DataGridViewMenu, type DataGridColumn } from "@/components/ui/data-grid";

type Employee = {
  id: string;
  name: string;
  title: string;
  department: string;
  location: string;
  manager: string;
  type: "Full-time" | "Part-time" | "Contract";
  salary: number;
  started: string;
};

const employees: Employee[] = [
  { id: "E-1001", name: "Amelia Turner", title: "Engineering Manager", department: "Engineering", location: "Berlin", manager: "Daniel Ross", type: "Full-time", salary: 142000, started: "2019-04-01" },
  { id: "E-1002", name: "Benjamin Cole", title: "Senior Frontend Engineer", department: "Engineering", location: "Lisbon", manager: "Amelia Turner", type: "Full-time", salary: 118000, started: "2021-09-13" },
  { id: "E-1003", name: "Charlotte Reed", title: "Product Designer", department: "Design", location: "London", manager: "Nora Price", type: "Full-time", salary: 96000, started: "2022-02-07" },
  { id: "E-1004", name: "David Ortiz", title: "Data Analyst", department: "Operations", location: "Madrid", manager: "Samuel Grant", type: "Contract", salary: 74000, started: "2024-06-17" },
  { id: "E-1005", name: "Eleanor Shaw", title: "Customer Success Lead", department: "Support", location: "Toronto", manager: "Samuel Grant", type: "Full-time", salary: 88000, started: "2020-11-30" },
  { id: "E-1006", name: "Felix Morgan", title: "Backend Engineer", department: "Engineering", location: "Remote", manager: "Amelia Turner", type: "Full-time", salary: 109000, started: "2023-03-20" },
  { id: "E-1007", name: "Hannah Webb", title: "Content Strategist", department: "Marketing", location: "New York", manager: "Nora Price", type: "Part-time", salary: 52000, started: "2025-01-15" },
  { id: "E-1008", name: "Isaac Foster", title: "Account Executive", department: "Sales", location: "Austin", manager: "Daniel Ross", type: "Full-time", salary: 91000, started: "2022-08-01" },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const columns: DataGridColumn<Employee>[] = [
  { id: "name", header: "Name", value: (e) => e.name, width: 170, pinned: true, hideable: false },
  { id: "title", header: "Title", value: (e) => e.title, width: 210 },
  { id: "department", header: "Department", value: (e) => e.department, width: 140 },
  { id: "location", header: "Location", value: (e) => e.location, width: 120 },
  { id: "manager", header: "Manager", value: (e) => e.manager, width: 150 },
  {
    id: "type",
    header: "Type",
    value: (e) => e.type,
    width: 120,
    cell: (e) => <Badge variant={e.type === "Full-time" ? "secondary" : "outline"}>{e.type}</Badge>,
  },
  { id: "salary", header: "Salary", type: "number", value: (e) => e.salary, text: (e) => money.format(e.salary), width: 120 },
  { id: "started", header: "Start date", type: "date", value: (e) => e.started, width: 130 },
  { id: "id", header: "Employee ID", value: (e) => e.id, width: 120, hidden: true },
];

export default function DataGridColumnManagement() {
  return (
    <DataGrid label="Employees" rows={employees} columns={columns} getRowId={(e) => e.id} getRowLabel={(e) => e.name}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-xl text-sm text-muted-foreground">
          Drag a column edge to resize it, or use the column menu to pin, move and hide columns. On a focused header,
          Alt with the arrows resizes and Alt with Shift moves.
        </p>
        <DataGridViewMenu density={false} />
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
