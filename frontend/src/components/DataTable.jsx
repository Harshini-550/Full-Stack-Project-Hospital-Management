import { useMemo, useState } from "react";

export default function DataTable({ columns, rows, empty = "No records found", pageSize = 8 }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, safePage, pageSize]);

  return (
    <div className="tableBox">
      <div className="tableWrap">
        <table>
          <thead>
            <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
            ) : visibleRows.map((row) => (
              <tr key={row._id || row.id}>
                {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > pageSize && (
        <div className="pagination">
          <span>Page {safePage} of {pageCount}</span>
          <div>
            <button disabled={safePage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Prev</button>
            <button disabled={safePage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
