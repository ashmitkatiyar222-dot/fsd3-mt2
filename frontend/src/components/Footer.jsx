import { STUDENT_INFO } from '../config/student.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-identity">
          <span>{STUDENT_INFO.name}</span>
          <span className="footer-roll">Roll No: {STUDENT_INFO.rollNumber}</span>
        </div>
        <div className="footer-meta">
          Campus Event Registration System &middot; React (Vite), Express.js &amp; MongoDB
        </div>
      </div>
    </footer>
  );
}
