import { FileText } from 'lucide-react';

export function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-layout">
      <aside className="auth-brand-panel">
        <div className="brand"><FileText size={22} aria-hidden />Build-Resume</div>
        <div className="auth-intro">
          <h2>Build your resume.</h2>
          <p>Bring your experience, skills, and projects together in one profile. Tailor a resume for each role.</p>
        </div>
      </aside>
      <div className="auth-content">
        <div className="auth-form">
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
