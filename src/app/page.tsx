import Image from "next/image";
import { Nav } from "@/components/nav";
import { Story } from "@/components/story";
import { Finale } from "@/components/finale";
import { githubUrl } from "@/config/site";
import { certifications, education, experience, moreProjects, skills } from "@/data/content";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Story />

        <section id="more" className="plain" aria-labelledby="more-h">
          <div className="wrap">
            <h2 id="more-h">More projects</h2>
            <ul className="rows">
              {moreProjects.map((p) => (
                <li key={p.title}>
                  <details name="projects">
                    <summary><span>{p.title}</span><small>{p.tools}</small></summary>
                    <p>{p.text}</p>
                    {p.repo && <a className="btn" href={p.repo} target="_blank" rel="noreferrer">View code on GitHub</a>}
                  </details>
                </li>
              ))}
            </ul>
            <a className="all" href={`${githubUrl}?tab=repositories`} target="_blank" rel="noreferrer">See every repository on GitHub</a>
          </div>
        </section>

        <section id="experience" className="plain tinted" aria-labelledby="exp-h">
          <div className="wrap">
            <h2 id="exp-h">Where I&rsquo;ve worked</h2>
            <ol className="jobs">
              {experience.map((e) => (
                <li key={e.role + e.org} className={e.photo ? "with-photo" : undefined}>
                  {e.photo && (
                    <div className="job-photo">
                      <Image src={e.photo.src} alt={e.photo.alt} fill sizes="(min-width: 900px) 50vw, 92vw" style={{ objectPosition: e.photo.pos }} />
                    </div>
                  )}
                  <div>
                    <h3>{e.role}</h3>
                    <p className="org">{e.org}</p>
                    <p className="when">{e.when}</p>
                    {e.text && <p>{e.text}</p>}
                  </div>
                </li>
              ))}
            </ol>
            <h2 className="second">What I studied</h2>
            <ul className="study">
              {education.map((e) => (
                <li key={e.what}><h3>{e.what}</h3><p className="org">{e.where}</p><p className="when">{e.when}</p></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="skills" className="plain" aria-labelledby="skills-h">
          <div className="wrap">
            <h2 id="skills-h">What I work with</h2>
            <dl className="skills">
              {skills.map((s) => (
                <div key={s.name}><dt>{s.name}</dt><dd>{s.items.map((i) => <span key={i}>{i}</span>)}</dd></div>
              ))}
              <div><dt>Certificates</dt><dd className="certs">{certifications.map((i) => <span key={i}>{i}</span>)}</dd></div>
            </dl>
          </div>
        </section>

        <Finale />
      </main>
    </>
  );
}
