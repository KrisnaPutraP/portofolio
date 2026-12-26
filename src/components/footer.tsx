import { colors, site } from "@/content";
import styles from "./footer.module.css";

export function Footer() {
  return (
    <footer id="contact" className={styles.footer} style={{ background: colors.orange }}>
      <a className={styles.email} href={`mailto:${site.email}`}>
        {site.email}
      </a>
      <nav aria-label="Elsewhere">
        <a href={site.resume}>Résumé</a>
        <a href={site.linkedin}>LinkedIn</a>
        <a href={site.github}>GitHub</a>
      </nav>
    </footer>
  );
}
