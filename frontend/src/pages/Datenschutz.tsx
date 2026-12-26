import { Link } from 'react-router-dom';
import { LegalPage, LegalSection } from '../components/legal/LegalPage';
import { addressLines, legal } from '../data/legal';
import { usePageMeta } from '../hooks/usePageMeta';

export function Datenschutz() {
  usePageMeta({
    title: 'Datenschutz – Dominik Jeksties',
    description:
      'Informationen zur Verarbeitung personenbezogener Daten beim Besuch von dominikjeksties.de.',
    path: '/datenschutz',
  });

  return (
    <LegalPage title="Datenschutzerklärung" updatedAt={legal.updatedAt}>
      <p>
        Diese Erklärung informiert darüber, welche personenbezogenen Daten beim Besuch dieser Website
        verarbeitet werden und welche Rechte daraus folgen. Die Website ist eine rein informative
        Portfolio-Seite ohne Benutzerkonten oder Shop. Über ein Formular können Termine angefragt
        werden.
      </p>

      <LegalSection title="Verantwortlicher">
        <p>
          {legal.name}
          <br />
          {addressLines.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
          E-Mail:{' '}
          <a href={`mailto:${legal.email}`} className="link">
            {legal.email}
          </a>
        </p>
      </LegalSection>

      <LegalSection title="Hosting und Server-Logfiles">
        <p>
          Diese Website wird über Cloudflare Workers ausgeliefert. Anbieter ist die Cloudflare, Inc.,
          101 Townsend St., San Francisco, CA 94107, USA. Cloudflare verarbeitet dabei technisch
          notwendige Verbindungsdaten, um die Seite auszuliefern und Angriffe abzuwehren. Mit dem
          Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.
        </p>
        <p>
          Bei jedem Aufruf werden automatisch Informationen in Server-Logfiles gespeichert:
          IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene URL, übertragene Datenmenge,
          Referrer sowie Browser- und Betriebssystemkennung. Diese Daten dienen ausschließlich der
          Sicherstellung eines störungsfreien Betriebs und der Systemsicherheit.
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren und
          stabilen Auslieferung). Die Daten werden gelöscht, sobald sie für die genannten Zwecke nicht
          mehr erforderlich sind.
        </p>
        <p>
          Da der Anbieter seinen Sitz in den USA hat, kann eine Übermittlung in ein Drittland
          stattfinden. Cloudflare ist nach dem EU-US Data Privacy Framework zertifiziert; ergänzend
          gelten die Standardvertragsklauseln der Europäischen Kommission.
        </p>
      </LegalSection>

      <LegalSection title="Kontaktaufnahme">
        <p>
          Bei einer Kontaktaufnahme per E-Mail werden die übermittelten Angaben (E-Mail-Adresse,
          Name, Inhalt der Nachricht) zur Bearbeitung der Anfrage gespeichert. Rechtsgrundlage ist
          Art. 6 Abs. 1 lit. b DSGVO bei vertragsbezogenen Anfragen, ansonsten Art. 6 Abs. 1 lit. f
          DSGVO. Die Daten werden gelöscht, sobald die Anfrage abschließend bearbeitet ist und keine
          gesetzlichen Aufbewahrungspflichten entgegenstehen.
        </p>
      </LegalSection>

      <LegalSection title="Terminanfragen">
        <p>
          Unter{' '}
          <Link to="/termin" className="link">
            Termin anfragen
          </Link>{' '}
          können Sie ein Online-Gespräch anfragen. Verarbeitet werden Name, E-Mail-Adresse, Anlass,
          gewünschter Termin und Zeitzone sowie die freiwilligen Angaben Unternehmen und Nachricht. Ihre IP-Adresse wird kurzzeitig genutzt, um massenhafte Anfragen zu verhindern.
        </p>
        <p>
          Für Terminverwaltung und E-Mail-Benachrichtigungen wird Cal.com eingesetzt, ein Dienst der
          Cal.com, Inc., 2261 Market Street #4382, San Francisco, CA 94114, USA. Die Angaben werden
          erst beim Absenden über den Server dieser Website an Cal.com übermittelt; Ihr Browser baut
          keine direkte Verbindung zu Cal.com auf. Die Verarbeitung erfolgt in den USA. Cal.com ist
          nach dem EU-US Data Privacy Framework zertifiziert.
        </p>
        <p>
          Wird der Termin bestätigt, entsteht ein Eintrag in meinem Google Kalender mit einem Link zu
          Google Meet. Anbieter ist die Google Ireland Limited, Gordon House, Barrow Street, Dublin 4,
          Irland. Für die Teilnahme am Gespräch gelten die Datenschutzbestimmungen von Google.
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit es um die Anbahnung eines Vertrags
          geht, ansonsten Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer einfachen
          Terminabstimmung). Die Daten werden gelöscht, sobald sie für die Anfrage und das Gespräch
          nicht mehr erforderlich sind. Alternativ können Sie Termine jederzeit per E-Mail vereinbaren.
        </p>
      </LegalSection>

      <LegalSection title="Cookies und Analyse">
        <p>
          Diese Website setzt keine Cookies zu Analyse- oder Marketingzwecken und verwendet keine
          Tracking-, Statistik- oder Werbedienste. Es findet keine Profilbildung statt.
        </p>
        <p>
          Wenn Sie über den Schalter in der Kopfzeile zwischen heller und dunkler Darstellung wechseln,
          speichert Ihr Browser diese Auswahl lokal auf Ihrem Gerät (Local Storage, Eintrag „theme“ mit
          dem Wert „light“ oder „dark“). Die Speicherung dient nur dazu, die gewählte Darstellung beim
          nächsten Besuch beizubehalten, und ist dafür nach § 25 Abs. 2 Nr. 2 TDDDG ohne Einwilligung
          zulässig. Die Auswahl wird nicht an den Server übertragen. Sie bleibt gespeichert, bis Sie die
          Websitedaten in Ihrem Browser löschen.
        </p>
        <p>
          Damit Sie beim Zurückblättern wieder an derselben Stelle landen, merkt sich Ihr Browser außerdem
          die Scrollposition der besuchten Seiten (Session Storage, Eintrag
          „react-router-scroll-positions“). Diese Angaben werden ebenfalls nicht an den Server übertragen
          und beim Schließen des Tabs gelöscht.
        </p>
      </LegalSection>

      <LegalSection title="Externe Links">
        <p>
          Die Website verlinkt auf Profile bei GitHub und LinkedIn. Es handelt sich um einfache Links;
          Inhalte Dritter werden nicht eingebettet. Beim Anklicken gelten die Datenschutzbestimmungen
          des jeweiligen Anbieters.
        </p>
      </LegalSection>

      <LegalSection title="Ihre Rechte">
        <p>Nach der DSGVO stehen Ihnen folgende Rechte zu:</p>
        <ul className="ml-6 list-disc space-y-1">
          <li>Auskunft über die verarbeiteten Daten (Art. 15 DSGVO)</li>
          <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
          <li>Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)</li>
        </ul>
        <p>
          Zur Ausübung genügt eine Nachricht an{' '}
          <a href={`mailto:${legal.email}`} className="link">
            {legal.email}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Beschwerderecht">
        <p>
          Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren. Zuständig ist:
        </p>
        <p>
          {legal.supervisoryAuthority.name}
          <br />
          {legal.supervisoryAuthority.address}
          <br />
          <a
            href={legal.supervisoryAuthority.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            {legal.supervisoryAuthority.url.replace('https://', '')}
          </a>
        </p>
      </LegalSection>

      <LegalSection title="Keine automatisierte Entscheidungsfindung">
        <p>
          Es findet keine automatisierte Entscheidungsfindung einschließlich Profiling im Sinne des
          Art. 22 DSGVO statt.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
