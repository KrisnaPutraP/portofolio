import { awards, experience } from "@/content";
import styles from "./details.module.css";

function List({ id, name, rows }: { id: string; name: string; rows: { title: string; detail: string }[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-name`}>
      <h2 id={`${id}-name`}>{name}</h2>
      <ul>
        {rows.map(({ title, detail }) => (
          <li key={title + detail}>
            <b>{title}</b>
            {detail}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Details() {
  return (
    <div className={styles.details}>
      <List id="awards" name="Awards" rows={awards} />
      <List id="experience" name="Experience" rows={experience} />
    </div>
  );
}
