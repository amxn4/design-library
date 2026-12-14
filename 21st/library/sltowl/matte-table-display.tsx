import * as React from "react";

interface MatteTableRow {
  id: string;
  name: string;
  size: number;
  type: string;
}

interface MatteTableDisplayProps {
  title?: string;
  pillLabel?: string;
  caption?: string;
  rows?: MatteTableRow[];
  className?: string;
}

const defaultRows: MatteTableRow[] = [
  { id: "brief", name: "Brief.pdf", size: 240, type: "PDF document" },
  { id: "icons", name: "Icons.svg", size: 86, type: "Vector graphics" },
  { id: "notes", name: "Notes.md", size: 12, type: "Markdown document" },
  { id: "tokens", name: "Tokens.json", size: 32, type: "Design tokens" },
];

type SortColumn = "name" | "size";
type SortDirection = "ascending" | "descending";

function MatteTableDisplay({
  title = "Project files",
  pillLabel = "4 files",
  caption = "Sort either column, then select a row.",
  rows = defaultRows,
  className,
}: MatteTableDisplayProps) {
  const [sortColumn, setSortColumn] = React.useState<SortColumn>("name");
  const [sortDirection, setSortDirection] =
    React.useState<SortDirection>("ascending");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [selectionText, setSelectionText] = React.useState(
    "Select a file for details.",
  );
  const [liveMessage, setLiveMessage] = React.useState("");

  const sortedRows = React.useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const diff =
        sortColumn === "size"
          ? a.size - b.size
          : a.name.localeCompare(b.name, "en");
      return sortDirection === "ascending" ? diff : -diff;
    });
    return copy;
  }, [rows, sortColumn, sortDirection]);

  function handleSort(column: SortColumn) {
    const nextDirection: SortDirection =
      sortColumn === column && sortDirection === "ascending"
        ? "descending"
        : "ascending";
    setSortColumn(column);
    setSortDirection(nextDirection);
    setLiveMessage(`Sorted by ${column}, ${nextDirection}.`);
  }

  function handleSelect(row: MatteTableRow) {
    setSelectedId(row.id);
    const text = `${row.name} \u00b7 ${row.type} \u00b7 ${row.size} KB`;
    setSelectionText(text);
    setLiveMessage(text);
  }

  return (
    <div
      className={"dd-demo" + (className ? " " + className : "")}
      data-display="table"
      tabIndex={-1}
    >
      <div className="dd-scene">
        <section className="dd-card dd-card--table" aria-label="Sortable table">
          <div className="dd-head">
            <h3>{title}</h3>
            <span className="dd-pill">{pillLabel}</span>
          </div>
          <table className="dd-table">
            <caption className="dd-sr">
              Project files. Sort by name or size.
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  aria-sort={sortColumn === "name" ? sortDirection : "none"}
                >
                  <button type="button" onClick={() => handleSort("name")}>
                    Name
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="m8 9 4-4 4 4m-8 6 4 4 4-4" />
                    </svg>
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={sortColumn === "size" ? sortDirection : "none"}
                >
                  <button type="button" onClick={() => handleSort("size")}>
                    Size
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="m8 9 4-4 4 4m-8 6 4 4 4-4" />
                    </svg>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.id} data-row={row.id}>
                  <td>
                    <button
                      type="button"
                      aria-pressed={selectedId === row.id}
                      onClick={() => handleSelect(row)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h5" />
                      </svg>
                      <span>{row.name}</span>
                    </button>
                  </td>
                  <td>{row.size} KB</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dd-selection">{selectionText}</p>
        </section>
      </div>
      <p className="dd-caption">{caption}</p>
      <span
        className="dd-sr"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveMessage}
      </span>
    </div>
  );
}

export default MatteTableDisplay;
