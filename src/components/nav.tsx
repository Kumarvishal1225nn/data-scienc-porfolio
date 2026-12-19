import { siteConfig } from "@/config/site";

const links = [["Work", "#work"], ["Experience", "#experience"], ["Skills", "#skills"], ["Contact", "#contact"]];

export function Nav() {
  return (
    <header className="nav">
      <nav aria-label="Main">
        <a className="me" href="#home">Vishal</a>
        {links.map(([label, href]) => <a key={href} href={href} className="link">{label}</a>)}
        <a className="resume" href={siteConfig.resumePath} download>Resume</a>
      </nav>
    </header>
  );
}
