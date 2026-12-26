import { Details } from "@/components/details";
import { Footer } from "@/components/footer";
import { MoreProjects } from "@/components/more/more-projects";
import { Opening } from "@/components/opening/opening";
import { Project } from "@/components/projects/project";
import { projects } from "@/content";

export default function Page() {
  return (
    <>
      <Opening />
      <main>
        <div id="work">
          {/* Without scripts nobody can move the line, so everything under it is open */}
          <noscript>
            <style>{"#work section { --line: 0px !important }"}</style>
          </noscript>
          {projects.map((project, i) => (
            <Project key={project.id} project={project} flipped={i % 2 === 1} hint={i === 0} />
          ))}
        </div>
        <MoreProjects />
        <Details />
      </main>
      <Footer />
    </>
  );
}
