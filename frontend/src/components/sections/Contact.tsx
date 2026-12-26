import { Link } from 'react-router-dom';
import { personal } from '../../data/personal';

const solidClass = 'btn border-white bg-white text-band hover:border-white hover:bg-white/90';
const outlineClass = 'btn border-white bg-transparent text-white hover:border-white hover:bg-white/10';

export function Contact() {
  return (
    <section id="contact" className="bg-band py-[72px] text-center text-white [&_:focus-visible]:outline-white">
      <div className="wrap">
        <h2 className="section-title text-white">Kontakt</h2>
        <p id="faq" className="section-intro anchor-inset mb-0">
          Ob Festanstellung oder Projektarbeit: Ich arbeite remote, in Hagen, im Ruhrgebiet und in NRW auch
          hybrid oder vor Ort.
        </p>
        <div className="btn-group">
          <Link to="/termin" className={solidClass}>
            Termin anfragen
          </Link>
          <a href={`mailto:${personal.email}`} className={outlineClass}>
            {personal.email}
          </a>
          <a href={personal.phoneHref} className={outlineClass}>
            {personal.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
