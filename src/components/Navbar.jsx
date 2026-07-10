export default function Navbar({ theme, onToggleTheme }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="logo">🎓</span>
        <h1>Student Feedback Portal</h1>
      </div>
      <button className="theme-toggle" onClick={onToggleTheme}>
        {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
    </nav>
  );
}
