import { motion, type Variants } from "motion/react";
import type { GitHubRepo } from "../types.ts";
import { getLanguageColor } from "../language-colors.ts";
import { StarIcon, ForkIcon, IssueIcon, ExternalLinkIcon } from "../icons.tsx";
import { SwipeHint } from "./SwipeHint.tsx";

interface RepoCardProps {
  repo: GitHubRepo;
  index: number;
  isFirst: boolean;
}

function formatCount(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

const cardVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
};

const topicsContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const topicVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export function RepoCard({ repo, index, isFirst }: RepoCardProps) {
  const langColor = getLanguageColor(repo.language);

  return (
    <motion.article
      className="card"
      data-index={index}
      style={
        {
          "--lang-color": langColor,
        } as React.CSSProperties
      }
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
      variants={cardVariants}
    >
      <div className="card-bg" aria-hidden="true" />

      <div className="card-content">
        <header className="card-header">
          <img
            className="card-avatar"
            src={repo.owner.avatar_url}
            alt={repo.owner.login}
            width={32}
            height={32}
            loading="lazy"
          />
          <span className="card-owner">{repo.owner.login}</span>
        </header>

        <h1 className="card-repo-name">{repo.name}</h1>

        {repo.description !== null ? <p className="card-description">{repo.description}</p> : null}

        <div className="card-stats">
          <span className="card-stat">
            <StarIcon size={14} />
            {formatCount(repo.stargazers_count)}
          </span>
          <span className="card-stat">
            <ForkIcon size={14} />
            {formatCount(repo.forks_count)}
          </span>
          {repo.open_issues_count > 0 ? (
            <span className="card-stat">
              <IssueIcon size={14} />
              {formatCount(repo.open_issues_count)}
            </span>
          ) : null}
        </div>

        {repo.language !== null ? (
          <div className="card-language">
            <span className="card-lang-dot" aria-hidden="true" />
            {repo.language}
          </div>
        ) : null}

        {repo.topics.length > 0 ? (
          <motion.div
            className="card-topics"
            variants={topicsContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
          >
            {repo.topics.slice(0, 6).map((topic) => (
              <motion.span key={topic} className="card-topic" variants={topicVariants}>
                #{topic}
              </motion.span>
            ))}
          </motion.div>
        ) : null}

        <a className="card-link" href={repo.html_url} target="_blank" rel="noopener noreferrer">
          View on GitHub
          <ExternalLinkIcon size={13} />
        </a>
      </div>

      {isFirst ? <SwipeHint /> : null}
    </motion.article>
  );
}
