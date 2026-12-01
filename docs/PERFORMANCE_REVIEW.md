# Performance and accessibility review

## Local baseline and repeat

Measurements were taken with a production build on a loopback server using the live, read-only WordPress content API. They are single HTTP samples, not field data or a controlled benchmark. The before/after document time to first byte in milliseconds was: homepage 531/740, About 85/57, Services 76/59, Contact 77/85, blog 110/88, article `/recruitment-agency/` 3728/2048 and HR category 3289/3073. Dynamic timings depend on WordPress and cache state; no speed improvement can be inferred from these samples.

The summed uncompressed JavaScript response bodies referenced by the HTML were 611,513/611,579 bytes for the homepage and 605,856/605,894 bytes for the article. This is not compressed transfer size and does not establish a meaningful reduction. Lighthouse, network waterfall, LCP, CLS, TBT and INP measurements were not obtained. INP requires field interaction measurement and is not interchangeable with TBT.

## Local manual acceptance

The user confirmed all ten acceptance checks on the local production build: all five main pages; desktop and mobile layouts; navigation and mobile menu; images; blog Load More and article links; category archive pagination; all five contact maps; the WhatsApp button; keyboard navigation and the skip link; and enquiry and comment form display. Phase 6C local implementation and manual acceptance are complete. These checks do not establish full accessibility compliance, measured Core Web Vitals improvements or production readiness.

## Findings and changes

- Mission and vision images were displayed at at most 240 CSS pixels but did not supply responsive `sizes`; they now give the browser a bounded selection hint. Actual transferred bytes require browser verification. Other local images already use Next Image; remote WordPress images have existing hosting-dependent handling. Confirm the production image optimizer and remote media strategy on the selected host.
- Comment field validation is now isolated from the module that imports the HTML sanitizer, allowing client code to import only validation. The measured initial JavaScript totals above show no demonstrable bundle-size benefit. Sanitization of public content remains server-side.
- A keyboard-visible skip link, a required indication for the contact audience and an announced comment validation summary improve accessibility. Verify focus order, mobile navigation, form errors, contrast, touch targets and reduced motion manually with assistive technology; no WCAG conformance is claimed.
- Contact map iframes already use lazy loading and accessible titles. No external font fetch was identified in the inspected styles; preserve existing font fallbacks and verify actual font rendering on staging.
- WordPress content and public comments retain their existing 300-second revalidation policy and failure handling. Metadata/render lookups share existing request-level caching where supported; the proxy performs its own lookup to preserve actual 404/503 responses. Submission requests remain uncached. No durations or proxy behavior were changed.

## Acceptance still required

Run repeatable desktop and mobile Lighthouse and browser network tests on the actual staging host, including cold and warm responses, image transfer, LCP, CLS and accessibility. Check real-user INP after approved production monitoring exists. Verify all five maps, responsive layouts, archive pagination, image dimensions, links, keyboard interactions and forms using an isolated approved test configuration. Keep indexing and public submissions disabled pending the security, privacy, mail, hosting and SEO requirements in `PRODUCTION_READINESS.md` and `SECURITY_REVIEW.md`.
