(() => {
  const workList = document.querySelector('[data-openalex-works]');
  const author = workList.dataset.openalexAuthor;
  const lifetime = 6 * 60 * 60 * 1000;
  const scholarlyTypes = new Set([
    'article', 'review', 'preprint', 'book', 'book-chapter', 'conference-paper',
    'conference-proceedings', 'dissertation', 'report', 'editorial', 'letter',
  ]);
  const publicationSection = workList.closest('.publication-section');
  const knownTitles = new Set([...publicationSection.querySelectorAll('.record-list h3')]
    .map(heading => titleKey(heading.textContent)));
  const knownDois = new Set([...publicationSection.querySelectorAll('a[href^="https://doi.org/"]')]
    .map(anchor => doiKey(anchor.href)));

  function titleKey(title) {
    return title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  }

  function doiKey(doi) {
    return (doi || '').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '');
  }

  async function getOpenAlex(apiPath, params) {
    const url = new URL(apiPath, 'https://api.openalex.org');
    url.search = new URLSearchParams(params);
    const response = await fetch(url, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`OpenAlex HTTP ${response.status}`);
    return response.json();
  }

  async function fetchPublications() {
    const works = [];
    const pageSize = 100;
    for (let page = 1; ; page += 1) {
      const { meta, results } = await getOpenAlex('/works', {
        filter: `author.id:${author}`,
        sort: 'publication_date:desc',
        per_page: pageSize,
        page,
        select: 'id,doi,display_name,publication_year,authorships,primary_location,type,language',
      });
      if (!Array.isArray(results)) throw new Error('Invalid OpenAlex publication list');
      works.push(...results.filter(work => scholarlyTypes.has(work.type)).map(work => ({
        id: work.id,
        doi: doiKey(work.doi),
        title: work.display_name,
        year: work.publication_year,
        language: work.language,
        authors: (work.authorships || []).slice(0, 8).map(entry => entry.author?.display_name).filter(Boolean),
        moreAuthors: (work.authorships || []).length > 8,
        venue: work.primary_location?.source?.display_name,
      })));
      if (results.length < pageSize || page * pageSize >= meta?.count) break;
    }
    return works;
  }

  function showPublications(works) {
    const uniqueTitles = new Set(knownTitles);
    const uniqueDois = new Set(knownDois);
    const uniqueIds = new Set();
    const items = [];
    for (const work of works) {
      const title = typeof work.title === 'string' ? titleKey(work.title) : '';
      if (!title || uniqueIds.has(work.id) || uniqueTitles.has(title) || uniqueDois.has(work.doi)) continue;
      const hasDoi = /^10\.\d{4,9}\/\S+$/i.test(work.doi);
      const hasId = /^https:\/\/openalex\.org\/W\d+$/.test(work.id);
      if (!hasDoi && !hasId) continue;

      uniqueTitles.add(title);
      if (work.doi) uniqueDois.add(work.doi);
      if (hasId) uniqueIds.add(work.id);

      const item = document.createElement('li');
      const content = document.createElement('div');
      const heading = document.createElement('h3');
      heading.textContent = work.title;
      if (/^[a-z]{2,3}$/i.test(work.language)) heading.lang = work.language;
      content.append(heading);

      const authors = work.authors.join(', ') + (work.moreAuthors ? ' …' : '');
      const metadata = [authors, work.venue].filter(Boolean).join(' · ');
      if (metadata) {
        const detail = document.createElement('p');
        detail.textContent = metadata;
        content.append(detail);
      }

      const links = document.createElement('div');
      links.className = 'record-links';
      const link = document.createElement('a');
      link.className = 'text-link';
      link.href = hasDoi ? `https://doi.org/${work.doi.split('/').map(encodeURIComponent).join('/')}` : work.id;
      link.textContent = hasDoi ? `DOI ${work.doi}` : 'OpenAlex';
      links.append(link);
      content.append(links);
      item.append(content);

      if (Number.isInteger(work.year)) {
        const year = document.createElement('span');
        year.className = 'record-date';
        year.textContent = work.year;
        item.append(year);
      }
      items.push(item);
    }
    workList.replaceChildren(...items);
    workList.parentElement.hidden = items.length === 0;
  }

  async function refreshPublications() {
    const cacheKey = `resume-openalex-v1-${author}-works`;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      if (cached && Number.isFinite(cached.time) && Array.isArray(cached.values)) {
        showPublications(cached.values);
        if (Date.now() - cached.time < lifetime) return;
      }
    } catch {
      // The saved page remains usable when the browser blocks storage or the cache is invalid.
    }
    try {
      const values = await fetchPublications();
      const time = Date.now();
      showPublications(values);
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ time, values }));
      } catch {
        // The freshly loaded data is already displayed.
      }
    } catch {
      // Keep the most recent usable data when OpenAlex is unavailable.
    }
  }

  refreshPublications();
})();
