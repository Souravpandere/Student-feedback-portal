import { useMemo, useState } from 'react';

const DEPARTMENTS = ['All', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI&DS', 'Other'];
const PAGE_SIZE = 5;

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function exportToCSV(feedbacks) {
  if (!feedbacks.length) return;

  const headers = ['Name', 'Roll No', 'Department', 'Rating', 'Feedback', 'Date'];
  const rows = feedbacks.map((f) => [
    f.name,
    f.rollNo,
    f.department,
    f.rating,
    `"${(f.feedback || '').replace(/"/g, '""')}"`,
    formatDate(f.createdAt),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `feedback_export_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function FeedbackList({
  feedbacks,
  loading,
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  onDelete,
  avgRating,
  totalCount,
}) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(feedbacks.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return feedbacks.slice(start, start + PAGE_SIZE);
  }, [feedbacks, page]);

  const handleSearch = (value) => {
    setPage(1);
    onSearchChange(value);
  };

  const handleDepartment = (value) => {
    setPage(1);
    onDepartmentChange(value);
  };

  return (
    <div className="card">
      <div className="list-header">
        <h2>📋 Recent Feedback</h2>
        <div className="top-actions">
          <button className="btn btn-secondary" onClick={() => exportToCSV(feedbacks)}>
            ⬇️ Export CSV
          </button>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stat">
          <span className="value">{avgRating ? avgRating.toFixed(2) : '0.00'} ⭐</span>
          <span className="label">Average Rating</span>
        </div>
        <div className="stat">
          <span className="value">{totalCount}</span>
          <span className="label">Total Responses</span>
        </div>
      </div>

      <div className="controls">
        <input
          type="text"
          placeholder="🔍 Search by student name..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <select value={department} onChange={(e) => handleDepartment(e.target.value)}>
          {DEPARTMENTS.map((dep) => (
            <option key={dep} value={dep}>
              {dep === 'All' ? 'All Departments' : dep}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-state">Loading feedback...</div>
      ) : feedbacks.length === 0 ? (
        <div className="empty-state">No feedback found. Try adjusting your search or filter.</div>
      ) : (
        <>
          {paginated.map((item) => (
            <div className="feedback-item" key={item._id}>
              <div className="feedback-item-top">
                <div>
                  <div className="feedback-item-name">
                    👤 {item.name}{' '}
                    <span className="stars-display">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
                  </div>
                  <div className="feedback-item-meta">
                    {item.rollNo} • {item.department}
                  </div>
                </div>
                <button className="btn btn-danger" onClick={() => onDelete(item._id)}>
                  🗑️ Delete
                </button>
              </div>
              <p className="feedback-item-text">{item.feedback}</p>
              <div className="feedback-item-date">{formatDate(item.createdAt)}</div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
