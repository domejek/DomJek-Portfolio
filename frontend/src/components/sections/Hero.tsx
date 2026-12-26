import { Link } from 'react-router-dom';
import { personal } from '../../data/personal';
import { portraitFallback, portraitSrcSet } from '../../data/portraitImages';
import { ResumeLink } from '../ui/ResumeLink';

export function Hero() {
  return (
    <div className="bg-tint pt-16 pb-[76px] text-center">
      <div className="wrap">
        <div className="mx-auto mb-[26px] h-[200px] w-[200px] overflow-hidden rounded-full bg-portrait">
          <img
            src={portraitFallback}
            srcSet={portraitSrcSet}
            sizes="200px"
            alt="Dominik Jeksties"
            width={400}
            height={423}
            fetchPriority="high"
            className="h-full w-full object-cover object-top"
          />
        </div>
        <h1 className="[font-kerning:normal] text-[38px] leading-[1.1] tracking-[-.025em] md:text-[50px]">{personal.name}</h1>
        <p className="mt-3 text-[23px] font-semibold text-primary">{personal.role}</p>
        <p className="mt-2.5 text-lg">{personal.subtitle}</p>
        <div className="btn-group">
          <Link to="/termin" className="btn">
            Termin anfragen
          </Link>
          <ResumeLink className="btn btn-outline">Lebenslauf (PDF)</ResumeLink>
          <Link to="/#projects" className="btn btn-outline">
            Projekte ansehen
          </Link>
        </div>
      </div>
    </div>
  );
}
