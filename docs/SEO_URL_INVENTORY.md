# WordPress sitemap inventory — user-supplied, December 2026

The user subsequently confirmed that all five category archive pages open in the browser. This confirms route availability, not complete category membership, visual parity, or production SEO.

Phase 6A.3 read-only API verification confirmed all five listed category paths and their parent relationships. The recruitment parent has ID 8; the hr, manpower and real-estate children have IDs 14, 13 and 15, while Uncategorized is ID 1. These IDs are verification evidence, not hardcoded application data. Direct live card queries returned the user-observed first HR article and featured images. The previous localhost process served LocalWP rather than the live source. Browser re-acceptance of the corrected pages is outstanding.

The user retrieved 38 sitemap-listed URLs: five primary pages, 27 posts, one archive and five categories. Sitemap presence is not evidence of Google indexing. Current runtime content remains dynamic and may have changed since this snapshot.

| Original path | Type | Next.js route / status |
| --- | --- | --- |
| `/` | Page | `/` implemented |
| `/contact-us/` | Page | Same, implemented |
| `/top-recruitment-agency-in-bangalore/` | Page | Same, implemented |
| `/services/` | Page | Same, implemented |
| `/about-us/` | Page | Same, implemented |
| `/home-page/` | Archive | Same, implemented; noindex pending canonical decision |
| `/category/recruitment-agency/hr-agency/` | Category | Dynamic hierarchy route; membership unverified |
| `/category/recruitment-agency/manpower-agency-bangalore/` | Category | Dynamic hierarchy route; membership unverified |
| `/category/recruitment-agency/` | Category | Dynamic hierarchy route; membership unverified |
| `/category/recruitment-agency/recruitment-for-real-estate-companies-in-bangalore/` | Category | Dynamic hierarchy route; membership unverified |
| `/category/uncategorized/` | Category | Dynamic hierarchy route; membership unverified |

## Article paths

The following 27 paths resolve through the root-level dynamic article route when the corresponding published WordPress post exists. All 27 were rechecked through an isolated Next.js server against live WordPress during Phase 6A.4.

| WordPress path | Next.js route |
| --- | --- |
| `/best-recruitment-agency-in-bangalore-jobshubhr/` | Same, dynamic |
| `/top-recruitment-agency-in-bangalore-recruitment/` | Same, dynamic |
| `/top-recruitment-agency-in-bangalore-recruitment-and-manpower/` | Same, dynamic |
| `/best-recruitment-agency-in-bangalore-hiring-solution/` | Same, dynamic |
| `/top-manpower-consultant-bangalore/` | Same, dynamic |
| `/recruitment-agency-in-bangalore/` | Same, dynamic |
| `/4-peo-services-that-may-surprise-you/` | Same, dynamic |
| `/national-peo-week-6-signs-youve-found-the-right-peo-partner-in-texas/` | Same, dynamic |
| `/manpower-consultancy-bangalore-hiring-solutions-for-business/` | Same, dynamic |
| `/recruitment-agency-in-bangalore-hiring-solutions/` | Same, dynamic |
| `/why-clients-trust-jobshub-hr-hiring-agency-in-bangalore/` | Same, dynamic |
| `/how-to-improve-employee-retention-5-key-strategies/` | Same, dynamic |
| `/trusted-manpower-agency-bangalore/` | Same, dynamic |
| `/benefits-of-outsourcing-recruitment/` | Same, dynamic |
| `/recruitment-for-real-estate-companies-in-bangalore/` | Same, dynamic |
| `/manpower-consultancy-bangalore-for-hiring/` | Same, dynamic |
| `/recruitment-consultants-bangalore-for-business-growth/` | Same, dynamic |
| `/recruitment-agency/` | Same, dynamic |
| `/recruitment-consultants-bangalore/` | Same, dynamic |
| `/top-recruitment-agencies-in-bangalore/` | Same, dynamic |
| `/manufacturing-companies-in-bangalore/` | Same, dynamic |
| `/manpower-recruitment-agency/` | Same, dynamic |
| `/the-right-people-for-better-care-hr-agency-for-health-care-industry/` | Same, dynamic |
| `/5-reasons-to-choose-the-top-recruitment-agency-in-bangalore/` | Same, dynamic |
| `/recruitment-agency-in-bangalore-trusted-hiring-partner/` | Same, dynamic |
| `/5-recruitment-challenges-top-recruitment-agency-in-bangalore/` | Same, dynamic |
| `/best-recruitment-agency-in-bangalore-for-quality-hiring/` | Same, dynamic |

The user verified that live `/home-page/` displays Archives and large images, and `/category/recruitment-agency/hr-agency/` displays Category: hr agency. This does not verify full membership, pagination or canonical metadata. Robots advertised `/sitemap_index.xml`, which listed `/post-sitemap.xml`, `/page-sitemap.xml` and `/category-sitemap.xml`; a tag sitemap was not advertised and did not open for the user. These four legacy endpoints redirect to `/sitemap.xml` locally. Legal, feed, tag and other non-sitemap destinations and their redirect requirements need separate verification. No unrelated homepage redirects are approved.

## Phase 6A.4 live article route checks

Each row passed the automated checks for HTTP status, title, nonempty sanitized body, public canonical, featured image, comment-section markup and absence of executable tags or event handlers in the sanitized body. These checks do not establish visual parity or Google indexing.

| Article path | HTTP | Result |
| --- | --- | --- |
| `/best-recruitment-agency-in-bangalore-jobshubhr/` | 200 | Pass |
| `/top-recruitment-agency-in-bangalore-recruitment/` | 200 | Pass |
| `/top-recruitment-agency-in-bangalore-recruitment-and-manpower/` | 200 | Pass |
| `/best-recruitment-agency-in-bangalore-hiring-solution/` | 200 | Pass |
| `/top-manpower-consultant-bangalore/` | 200 | Pass |
| `/recruitment-agency-in-bangalore/` | 200 | Pass |
| `/4-peo-services-that-may-surprise-you/` | 200 | Pass |
| `/national-peo-week-6-signs-youve-found-the-right-peo-partner-in-texas/` | 200 | Pass |
| `/manpower-consultancy-bangalore-hiring-solutions-for-business/` | 200 | Pass |
| `/recruitment-agency-in-bangalore-hiring-solutions/` | 200 | Pass |
| `/why-clients-trust-jobshub-hr-hiring-agency-in-bangalore/` | 200 | Pass |
| `/how-to-improve-employee-retention-5-key-strategies/` | 200 | Pass |
| `/trusted-manpower-agency-bangalore/` | 200 | Pass |
| `/benefits-of-outsourcing-recruitment/` | 200 | Pass |
| `/recruitment-for-real-estate-companies-in-bangalore/` | 200 | Pass |
| `/manpower-consultancy-bangalore-for-hiring/` | 200 | Pass |
| `/recruitment-consultants-bangalore-for-business-growth/` | 200 | Pass |
| `/recruitment-agency/` | 200 | Pass |
| `/recruitment-consultants-bangalore/` | 200 | Pass |
| `/top-recruitment-agencies-in-bangalore/` | 200 | Pass |
| `/manufacturing-companies-in-bangalore/` | 200 | Pass |
| `/manpower-recruitment-agency/` | 200 | Pass |
| `/the-right-people-for-better-care-hr-agency-for-health-care-industry/` | 200 | Pass |
| `/5-reasons-to-choose-the-top-recruitment-agency-in-bangalore/` | 200 | Pass |
| `/recruitment-agency-in-bangalore-trusted-hiring-partner/` | 200 | Pass |
| `/5-recruitment-challenges-top-recruitment-agency-in-bangalore/` | 200 | Pass |
| `/best-recruitment-agency-in-bangalore-for-quality-hiring/` | 200 | Pass |
