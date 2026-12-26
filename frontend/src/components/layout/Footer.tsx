import { Link } from 'react-router-dom';
import { personal } from '../../data/personal';

export function Footer() {
  return (
    <footer>
      <div className="wrap flex flex-wrap justify-center gap-[26px] py-7 text-[15px]">
        <a href={personal.githubUrl} target="_blank" rel="noopener nofollow" className="link">
          GitHub
        </a>
        <a href={personal.linkedinUrl} target="_blank" rel="noopener nofollow" className="link">
          LinkedIn
        </a>
        <a href={personal.resumePdf} download className="link">
          Lebenslauf als PDF
        </a>
        <Link to="/impressum" className="link">
          Impressum
        </Link>
        <Link to="/datenschutz" className="link">
          Datenschutz
        </Link>
      </div>
    </footer>
  );
}
