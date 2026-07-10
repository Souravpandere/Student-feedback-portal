import { useState } from 'react';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI&DS', 'Other'];

const initialState = {
  name: '',
  rollNo: '',
  department: 'CSE',
  rating: 0,
  feedback: '',
};

export default function FeedbackForm({ onSubmit, submitting }) {
  const [form, setForm] = useState(initialState);
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStarClick = (value) => {
    setForm((prev) => ({ ...prev, rating: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.rollNo.trim()) newErrors.rollNo = 'Roll number is required';
    if (!form.department) newErrors.department = 'Department is required';
    if (!form.rating) newErrors.rating = 'Please select a rating';
    if (!form.feedback.trim()) newErrors.feedback = 'Feedback is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const success = await onSubmit(form);
    if (success) {
      setForm(initialState);
      setErrors({});
    }
  };

  return (
    <div className="card">
      <h2 className="form-title">📝 Give Your Feedback</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="e.g. Sourav Kumar"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <div className="field-error">{errors.name}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="rollNo">Roll Number</label>
          <input
            type="text"
            id="rollNo"
            name="rollNo"
            placeholder="e.g. 22CS001"
            value={form.rollNo}
            onChange={handleChange}
          />
          {errors.rollNo && <div className="field-error">{errors.rollNo}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="department">Department</label>
          <select id="department" name="department" value={form.department} onChange={handleChange}>
            {DEPARTMENTS.map((dep) => (
              <option key={dep} value={dep}>
                {dep}
              </option>
            ))}
          </select>
          {errors.department && <div className="field-error">{errors.department}</div>}
        </div>

        <div className="form-group">
          <label>Rating</label>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <span
                key={value}
                className={`star ${value <= (hoverRating || form.rating) ? 'filled' : ''}`}
                onClick={() => handleStarClick(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                role="button"
                aria-label={`${value} star`}
              >
                ★
              </span>
            ))}
          </div>
          {errors.rating && <div className="field-error">{errors.rating}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="feedback">Feedback</label>
          <textarea
            id="feedback"
            name="feedback"
            placeholder="Share your thoughts about the session..."
            value={form.feedback}
            onChange={handleChange}
          />
          {errors.feedback && <div className="field-error">{errors.feedback}</div>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}
