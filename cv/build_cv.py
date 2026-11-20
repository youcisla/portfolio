"""Build the scan-first CV (EN + FR): PROFESSIONAL SUMMARY, WORK EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS, INTERESTS.

ATS rules applied: single column, standard section headings, no tables or text boxes, keyword-rich skills grouped by
category, and every skill backed by an experience bullet. Experience uses short theme labels inside a role so the
page stays scannable. Run:  uv run --with python-docx python build_cv.py
"""

import os

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = ["summary", "experience", "education", "certifications", "skills", "languages", "interests"]

CONTENT = {
    "en": {
        "file": "CHEHBOUB_Youcef_CV_EN",
        "name": "YOUCEF CHEHBOUB",
        "headline": "AI Engineer | Full-Stack Developer | Automation Engineer",
        "contact": "Fontainebleau, France | chehbouby@gmail.com | linkedin.com/in/youcisla | github.com/youcisla | youcef-chehboub.vercel.app",
        "h": {
            "summary": "Professional Summary",
            "experience": "Work Experience",
            "education": "Education",
            "certifications": "Certifications",
            "skills": "Skills",
            "languages": "Languages",
            "interests": "Interests",
        },
        "summary": (
            "AI engineer, full-stack developer and automation engineer. At INSEAD I build and run enterprise platforms: "
            "Symfony and SQL Server on the backend, Next.js on the front, owning the schema changes and production "
            "releases. Outside work I ship AI products and automated content pipelines, where most of the effort goes "
            "into making the output trustworthy: validated output, human approval gates and an audit trail. Three "
            "years on enterprise platforms."
        ),
        "experience": [
            {
                "role": "Systems Analyst, INSEAD",
                "dates": "Fontainebleau, France  |  Dec 2023 - Present",
                "bullets": [
                    "Own a core business domain of APOL across four Symfony bundles: application forms, "
                    "financial profiles, evaluator views, awards and reporting. Take each change from "
                    "specification through development and UAT to production.",
                    "Rebuilt financial integrity for awards and budgets: numeric-amount validation, cleanup of "
                    "invalid records, withdrawal-aware queries and the reversal workflow.",
                    "Shipped a budget and funding dashboard (academic-year scoping, allocation, exports) and a "
                    "paginated catalogue API v2 with gender, nationality and programme filters.",
                    "Extended large application forms: new rounds, campus selection, conditional rendering and "
                    "interview scheduling.",
                    "Led the PeopleSoft to Salesforce Ascend migration review: SQL view diffing and key-join "
                    "reconciliation across 91 CP1252-encoded CSV exports, delivering the executive summary and "
                    "technical reports behind the wrap-up plan.",
                    "Fixed cross-system defects at source: PeopleSoft email keys, country-to-nationality "
                    "mapping, duplicate records and asset redirection.",
                    "Run APOL in production Docker and own the SQL Server schema change each release depends on.",
                    "Wrote INSEAD's AI-assisted development framework: classify by data and integration risk, "
                    "build safely, review, promote, then own or retire.",
                    "Wrote the APOL single-source-of-truth documentation and a code knowledge-graph explorer so "
                    "the platform's structure is not held by one person.",
                    "Mentored 4 high-school interns (2024-2026) from no code to shipped AI-assisted apps; "
                    "coach 2 apprentices through Jira tickets to production, with pre/post-deploy tests, "
                    "daily commits and documentation for the next developer.",
                ],
            },
            {
                "role": "Independent AI Engineer & Full-Stack Developer",
                "dates": "Freelance  |  2024 - Present",
                "bullets": [
                    "Multi-agent products: design and ship agent systems where specialised roles (advocates, "
                    "analysis, jury, judge) converge on one shared output, with permissions enforced in the "
                    "database and hard stops before a generation runs.",
                    "Agent tooling: build skill libraries, role definitions and orchestrators, backed by a judge "
                    "on a written rubric, an evaluation harness and quality gates that run as checks.",
                    "Systems with limited authority: approval gates, separate consent tokens, idempotency keys "
                    "and JSONL audit trails for anything that touches money or production.",
                    "Automation and data: n8n workflow stacks, JSON-to-video renderers (TTS, ffmpeg, captions) "
                    "and Bronze/Silver/Gold lakehouses over live and batch feeds with Kafka, Spark and Airflow, "
                    "including reconciliation across legacy and current schemas.",
                ],
            },
        ],
        "education": [
            ("Mastère I.A., Dev & Datas", "IPSSI, Paris", "2025 - Jan 2027"),
            ("Bachelor Concepteur de projets SI", "ETNA, Ivry-sur-Seine", "2024 - Feb 2025"),
            ("DEUG in Computer Science", "Université Savoie Mont Blanc", ""),
        ],
        "certifications": [
            "Impactful Communication for Leaders, INSEAD Executive Education, Sep - Dec 2025",
        ],
        "skills": [
            ("Languages and frontend", "TypeScript, Python, PHP 8, SQL, T-SQL, React 19, Next.js 15, Symfony, Twig, Node.js"),
            ("Backend and data", "FastAPI, Prisma, Doctrine, PostgreSQL, SQL Server, MySQL"),
            ("AI engineering", "multi-agent orchestration, structured output, prompt evaluation, RAG, MCP, Anthropic / OpenAI APIs, Ollama"),
            ("Automation and delivery", "n8n, Docker, Git, GitHub Actions, Vercel, Supabase, Playwright, Spark, Kafka, Airflow"),
        ],
        "languages": ["English - fluent", "French - fluent", "Arabic - native"],
        "interests": "Photography, sports, gaming, puzzles, and following the latest AI research to keep the stack current.",
    },
    "fr": {
        "file": "CHEHBOUB_Youcef_CV_FR",
        "name": "YOUCEF CHEHBOUB",
        "headline": "Ingénieur IA | Développeur Full-Stack | Ingénieur Automatisation",
        "contact": "Fontainebleau, France | chehbouby@gmail.com | linkedin.com/in/youcisla | github.com/youcisla | youcef-chehboub.vercel.app",
        "h": {
            "summary": "Profil professionnel",
            "experience": "Expérience professionnelle",
            "education": "Formation",
            "certifications": "Certifications",
            "skills": "Compétences",
            "languages": "Langues",
            "interests": "Centres d'intérêt",
        },
        "summary": (
            "Ingénieur IA, développeur full-stack et ingénieur automatisation. À l'INSEAD, je construis et j'exploite "
            "des plateformes d'entreprise : Symfony et SQL Server côté backend, Next.js côté front, dont j'assure "
            "les changements de schéma et les mises en production. En parallèle, je livre des produits IA et des "
            "pipelines de contenu automatisés, où l'essentiel du travail consiste à rendre la sortie fiable : "
            "sorties validées, validation humaine et audit. Trois ans en plateformes d'entreprise."
        ),
        "experience": [
            {
                "role": "Analyste Systèmes, INSEAD",
                "dates": "Fontainebleau, France  |  Déc. 2023 - aujourd'hui",
                "bullets": [
                    "Responsable d'un domaine métier d'APOL sur quatre bundles Symfony : formulaires, profils "
                    "financiers, vues évaluateurs, attributions et reporting, de la spécification à l'UAT puis à "
                    "la production.",
                    "Refonte de l'intégrité financière des attributions et budgets : validation des montants, "
                    "nettoyage des enregistrements invalides, requêtes tenant compte des retraits et processus "
                    "d'annulation.",
                    "Livraison d'un tableau de bord Budget & Financement (cadrage par année académique, "
                    "allocation, exports) et d'une API catalogue v2 paginée avec filtres genre, nationalité et "
                    "programme.",
                    "Extension de formulaires volumineux : nouvelles sessions, choix du campus, rendu conditionnel "
                    "et planification des entretiens.",
                    "Revue de migration PeopleSoft vers Salesforce Ascend : comparaison de vues SQL et "
                    "réconciliation sur 91 exports CSV CP1252, avec résumé exécutif et rapports techniques.",
                    "Correction des anomalies inter-systèmes à la source : clés email PeopleSoft, correspondance "
                    "pays-nationalité, doublons et redirections d'assets.",
                    "Exploitation d'APOL en production sous Docker, avec la responsabilité du changement de "
                    "schéma SQL Server dont dépend chaque version.",
                    "Rédaction du cadre INSEAD de développement assisté par IA : classer selon le risque, "
                    "construire prudemment, revoir, promouvoir, puis posséder ou retirer.",
                    "Documentation de référence unique d'APOL et explorateur de graphe de code pour que la "
                    "structure de la plateforme ne dépende pas d'une seule personne.",
                    "Encadré 4 stagiaires de lycée (2024-2026), de zéro code à des applications assistées par IA "
                    "livrées ; accompagné 2 apprentis sur des tickets Jira jusqu'à la production, avec tests, "
                    "commits quotidiens et documentation.",
                ],
            },
            {
                "role": "Ingénieur IA & Développeur Full-Stack indépendant",
                "dates": "Freelance  |  2024 - aujourd'hui",
                "bullets": [
                    "Produits multi-agents : livrer des systèmes d'agents où des rôles spécialisés (avocats, "
                    "analyse, jury, juge) convergent vers une sortie commune, permissions appliquées en base de "
                    "données et arrêts fermes avant génération.",
                    "Outillage d'agents : bibliothèques de skills, définitions de rôles et orchestrateurs, avec "
                    "un juge sur rubrique écrite, un harnais d'évaluation et des portes de qualité exécutables.",
                    "Systèmes à autorité limitée : portes d'approbation, jetons de consentement séparés, clés "
                    "d'idempotence et pistes d'audit JSONL pour tout ce qui touche à l'argent ou à la production.",
                    "Automatisation et données : workflows n8n, moteurs JSON vers vidéo (TTS, ffmpeg, sous-titres) "
                    "et lakehouses Bronze/Silver/Gold sur flux temps réel et batch avec Kafka, Spark et Airflow.",
                ],
            },
        ],
        "education": [
            ("Mastère I.A., Dev & Datas", "IPSSI, Paris", "2025 - janv. 2027"),
            ("Bachelor Concepteur de projets SI", "ETNA, Ivry-sur-Seine", "2024 - févr. 2025"),
            ("DEUG en informatique", "Université Savoie Mont Blanc", ""),
        ],
        "certifications": [
            "Impactful Communication for Leaders, INSEAD Executive Education, sept. - déc. 2025",
        ],
        "skills": [
            ("Langages et frontend", "TypeScript, Python, PHP 8, SQL, T-SQL, React 19, Next.js 15, Symfony, Twig, Node.js"),
            ("Backend et données", "FastAPI, Prisma, Doctrine, PostgreSQL, SQL Server, MySQL"),
            ("Ingénierie IA", "orchestration multi-agents, sorties structurées, évaluation de prompts, RAG, MCP, API Anthropic / OpenAI, Ollama"),
            ("Automatisation et delivery", "n8n, Docker, Git, GitHub Actions, Vercel, Supabase, Playwright, Spark, Kafka, Airflow"),
        ],
        "languages": ["Anglais - courant", "Français - courant", "Arabe - langue maternelle"],
        "interests": "Photographie, sport, jeux vidéo, puzzles, et veille sur les dernières avancées de la recherche en IA.",
    },
}


def build_docx(lang, out_path):
    from docx import Document
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt, Inches, RGBColor
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement

    c = CONTENT[lang]
    h = c["h"]
    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.4)
        section.bottom_margin = Inches(0.4)
        section.left_margin = Inches(0.5)
        section.right_margin = Inches(0.5)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10)
    normal.paragraph_format.space_after = Pt(1)
    normal.paragraph_format.line_spacing = 1.0

    def para(text="", bold=False, size=10, space_before=0, space_after=1, color=None, italic=False, keep=False):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(space_before)
        p.paragraph_format.space_after = Pt(space_after)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        if keep:
            p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.bold, r.italic = bold, italic
        r.font.size = Pt(size)
        r.font.name = "Calibri"
        if color:
            r.font.color.rgb = RGBColor(*color)
        return p

    def heading(text):
        p = para(text.upper(), bold=True, size=10, space_before=5, space_after=1, color=(0x1F, 0x3A, 0x5F))
        p.paragraph_format.keep_with_next = True
        pPr = p._p.get_or_add_pPr()
        borders = OxmlElement("w:pBdr")
        bottom = OxmlElement("w:bottom")
        bottom.set(qn("w:val"), "single")
        bottom.set(qn("w:sz"), "6")
        bottom.set(qn("w:space"), "1")
        bottom.set(qn("w:color"), "1F3A5F")
        borders.append(bottom)
        pPr.append(borders)
        return p

    def bullet(text):
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(0.5)
        p.paragraph_format.left_indent = Inches(0.2)
        p.paragraph_format.first_line_indent = Inches(-0.15)
        r = p.add_run(text)
        r.font.size = Pt(10)
        r.font.name = "Calibri"
        return p

    def strong_line(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.bold = True
        r.font.size = Pt(10.5)
        r.font.name = "Calibri"
        return p

    def group_line(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(1.5)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.bold = True
        r.italic = True
        r.font.size = Pt(9.5)
        r.font.name = "Calibri"
        r.font.color.rgb = RGBColor(0x33, 0x44, 0x55)
        return p

    para(c["name"], bold=True, size=18, space_after=1)
    para(c["headline"], bold=True, size=11, space_after=1, color=(0x1F, 0x3A, 0x5F))
    para(c["contact"], size=8.8, space_after=2)

    for key in ORDER:
        if key not in c or not c[key]:
            continue
        heading(h[key])
        if key == "summary":
            para(c["summary"])
        elif key == "experience":
            for job in c["experience"]:
                strong_line(job["role"])
                para(job["dates"], italic=True, size=9, space_after=0.5, keep=True)
                if "groups" in job:
                    for label, bullets in job["groups"]:
                        group_line(label)
                        for b in bullets:
                            bullet(b)
                else:
                    for b in job["bullets"]:
                        bullet(b)
        elif key == "education":
            for degree, school, dates in c["education"]:
                p = doc.add_paragraph()
                p.paragraph_format.space_before = Pt(1)
                p.paragraph_format.space_after = Pt(0)
                r = p.add_run(degree)
                r.bold = True
                r.font.size = Pt(10)
                r.font.name = "Calibri"
                if dates:
                    r2 = p.add_run(f"  |  {dates}")
                    r2.font.size = Pt(9.5)
                    r2.italic = True
                    r2.font.name = "Calibri"
                para(school, size=9.5, space_after=0.5)
        elif key == "certifications":
            for item in c["certifications"]:
                bullet(item)
        elif key == "skills":
            for label, items in c["skills"]:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(0.5)
                r1 = p.add_run(f"{label}: ")
                r1.bold = True
                r1.font.size = Pt(10)
                r1.font.name = "Calibri"
                r2 = p.add_run(items)
                r2.font.size = Pt(10)
                r2.font.name = "Calibri"
        elif key == "languages":
            para("  |  ".join(c["languages"]))
        elif key == "interests":
            para(c["interests"])

    doc.save(out_path)
    return out_path


if __name__ == "__main__":
    for lang in ("en", "fr"):
        p = build_docx(lang, os.path.join(HERE, CONTENT[lang]["file"] + ".docx"))
        print(p, os.path.getsize(p), "bytes")
