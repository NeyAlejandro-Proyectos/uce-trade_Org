# Interactive islands

React components (`.tsx`) that run in the browser go here. Everything outside this folder ships as static HTML.

Load an island from an `.astro` file with a client directive, for example:

```astro
---
import DemoGallery from '@/components/islands/DemoGallery';
---

<DemoGallery client:visible />
```

`client:visible` downloads and hydrates the component only when it enters the viewport.
