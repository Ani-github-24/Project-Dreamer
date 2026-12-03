export interface FormattedPaperLink {
  badgeText: string;
  copyText: string;
  href: string;
  linkLabel: string;
}

export function formatPaperReference(rawId: string): FormattedPaperLink {
  const trimmed = rawId.trim();

  if (trimmed.toLowerCase().startsWith('doi:')) {
    const doi = trimmed.slice(4).trim();
    return {
      badgeText: `DOI:${doi}`,
      copyText: `https://doi.org/${doi}`,
      href: `https://doi.org/${encodeURI(doi)}`,
      linkLabel: 'Open DOI',
    };
  }

  if (trimmed.toLowerCase().startsWith('oa:')) {
    const oaId = trimmed.slice(3).trim();
    return {
      badgeText: `OpenAlex:${oaId}`,
      copyText: `https://openalex.org/${oaId}`,
      href: `https://openalex.org/${encodeURIComponent(oaId)}`,
      linkLabel: 'Open OpenAlex',
    };
  }

  return {
    badgeText: `arXiv:${trimmed}`,
    copyText: `arXiv:${trimmed}`,
    href: `https://arxiv.org/abs/${encodeURIComponent(trimmed)}`,
    linkLabel: 'Open arXiv',
  };
}
