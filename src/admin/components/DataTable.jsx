export default function DataTable({ columns, rows, actions, loading, emptyMessage = 'No records yet.' }) {
  if (loading) {
    return (
      <div className="admin-table-empty">
        <div className="admin-spinner" aria-hidden="true" />
        <p>Loading...</p>
      </div>
    )
  }

  if (!rows || rows.length === 0) {
    return <div className="admin-table-empty">{emptyMessage}</div>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
            {actions && <th className="admin-table-actions-head">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((col) => (
                <td key={col.key} data-label={col.label}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
              {actions && <td className="admin-table-actions">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
