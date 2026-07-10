import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar.jsx';
import FeedbackForm from './components/FeedbackForm.jsx';
import FeedbackList from './components/FeedbackList.jsx';

const API_BASE = '/api/feedback';

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [avgRating, setAvgRating] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState('light');

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (department !== 'All') params.department = department;

      const [listRes, statsRes] = await Promise.all([
        axios.get(API_BASE, { params }),
        axios.get(`${API_BASE}/stats/average`, { params: department !== 'All' ? { department } : {} }),
      ]);

      setFeedbacks(listRes.data);
      setAvgRating(statsRes.data.avgRating);
      setTotalCount(statsRes.data.count);
    } catch (err) {
      console.error(err);
      showToast('Failed to load feedback. Is the backend running?', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleAddFeedback = async (form) => {
    setSubmitting(true);
    try {
      await axios.post(API_BASE, form);
      showToast('Feedback submitted successfully! 🎉', 'success');
      await fetchFeedbacks();
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit feedback';
      showToast(message, 'error');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    try {
      await axios.delete(`${API_BASE}/${id}`);
      showToast('Feedback deleted', 'success');
      await fetchFeedbacks();
    } catch (err) {
      showToast('Failed to delete feedback', 'error');
    }
  };

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <div className="app">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <div className="container">
        <FeedbackForm onSubmit={handleAddFeedback} submitting={submitting} />

        <FeedbackList
          feedbacks={feedbacks}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          department={department}
          onDepartmentChange={setDepartment}
          onDelete={handleDelete}
          avgRating={avgRating}
          totalCount={totalCount}
        />
      </div>

      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
