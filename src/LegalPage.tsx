import { Footer, Nav } from './App';
import legal from './data/legal.json';
import { copy } from './i18n';
import { useReveal } from './motion';

/** Rows render only when the value exists: the page never states a figure it does not have. */
const rows = (): Array<[string, string]> => {
  const out: Array<[string, string]> = [['Éditeur du site', legal.publisher]];
  if (legal.status) out.push(['Statut juridique', legal.status]);
  if (legal.address) out.push(['Adresse', legal.address]);
  if (legal.siret) out.push(['SIRET', legal.siret]);
  if (legal.vat) out.push(['TVA intracommunautaire', legal.vat]);
  out.push(['Directeur de la publication', legal.publicationDirector]);
  out.push(['Contact', legal.email]);
  out.push(['Hébergeur', `${legal.host.name} — ${legal.host.address}`]);
  return out;
};

export function LegalPage() {
  useReveal();
  const c = copy.fr;
  return (
    <>
      <a className="skip-link" href="#main">
        {c.skip}
      </a>
      <Nav tab="work" locale="fr" />
      <main id="main">
        <section className="tile tile--light note">
          <div className="wrap note-inner">
            <h1 className="display-lg">Mentions légales</h1>

            <h2>Éditeur</h2>
            <dl>
              {rows().map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <h2>Propriété intellectuelle</h2>
            <p>
              Les textes et le code de ce site sont protégés par le droit d’auteur. Les chiffres publiés
              sont reproductibles : leur source et leur méthode de mesure figurent dans le fichier de
              référence du dépôt public.
            </p>

            <h2>Données personnelles</h2>
            <p>
              Ce site ne dépose aucun cookie et n’utilise aucun traceur publicitaire. La mesure d’audience
              et de performance est assurée sans cookie par Vercel Analytics et Speed Insights, qui
              n’identifient pas les visiteurs. Aucune donnée n’est revendue ni transmise à des tiers.
            </p>
            <p>
              Les seules données conservées sont celles que vous envoyez volontairement par e-mail. Pour
              exercer vos droits d’accès, de rectification ou d’effacement, écrivez à {legal.email}.
            </p>

            <h2>Responsabilité</h2>
            <p>
              Les liens vers des sites externes sont fournis à titre informatif. Leur contenu ne relève
              pas de la responsabilité de l’éditeur.
            </p>

            <p className="caption muted">Dernière mise à jour : {legal.updated_at}.</p>
          </div>
        </section>
      </main>
      <Footer locale="fr" />
    </>
  );
}
