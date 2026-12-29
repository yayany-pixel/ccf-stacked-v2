import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBlogPostBySlug, getPostImage, getPostImageAlt } from "@/lib/blogPosts";
import styles from "./TerrariumArticles.module.css";

const articles = [
  "how-to-build-a-miniature-rainforest-in-a-glass-jar",
  "moss-waterfall-terrarium",
  "wardian-case-terrarium-history",
].map(getBlogPostBySlug);

export function isTerrariumWorkshop(title: string) {
  return /\b(?:terrariums?|terraria|tiny[\s-]+jungle)\b/i.test(title);
}

export default function TerrariumArticles() {
  return (
    <section className={styles.section} aria-labelledby="terrarium-reading">
      <h2 id="terrarium-reading">Terrarium guides and stories</h2>
      <div className={styles.grid}>
        {articles.map(post => post && (
          <Link key={post.slug} href={"/blog/" + post.slug} className={styles.card}>
            <div className={styles.photo}>
              <Image src={getPostImage(post)} alt={getPostImageAlt(post)} fill
                sizes="(max-width: 680px) 32vw, (max-width: 1140px) 30vw, 350px" />
            </div>
            <div className={styles.copy}>
              <h3>{post.title}</h3>
              <span>{post.readTime} <ArrowRight size={18} aria-hidden="true" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
