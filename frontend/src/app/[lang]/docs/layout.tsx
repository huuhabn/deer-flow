import "katex/dist/katex.min.css";

import { redirect } from "next/navigation";
import { Search } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import { Layout } from "nextra-theme-docs";

import { DocsHtmlLang } from "@/components/docs/docs-html-lang";
import { DocsLanguageProvider } from "@/components/docs/docs-language-context";
import { buildLocalizedDocsPageMap } from "@/components/docs/docs-page-map";
import {
  isSupportedDocsLang,
  resolveDocsLang,
} from "@/components/docs/localized-links";
import { Footer } from "@/components/landing/footer";
import { Header } from "@/components/landing/header";
import { getLocaleByLang } from "@/core/i18n/locale";
import { getI18n } from "@/core/i18n/server";
import "nextra-theme-docs/style.css";

const i18n = [
  { locale: "en", name: "English" },
  { locale: "zh", name: "中文" },
  { locale: "vi", name: "Tiếng Việt" },
];

export default async function DocLayout({ children, params }) {
  const { lang: requestedLang } = await params;
  // Docs MDX ships for en/zh/vi only; unsupported locales must not call Nextra
  // with a missing content tree (SSR TypeError). Deep paths are rewritten by
  // nginx when present; this layout guard covers direct Next access.
  if (!isSupportedDocsLang(requestedLang)) {
    redirect(`/${resolveDocsLang(requestedLang)}/docs`);
  }
  const lang = requestedLang;
  const locale = getLocaleByLang(lang);
  const pages = await getPageMap(`/${lang}`);
  const pageMap = buildLocalizedDocsPageMap(`/${lang}/docs`, pages);
  const { t } = await getI18n(locale);
  // Pagefind keeps one index per language (see scripts/build-search-index.mjs);
  // the lang filter also scopes queries if <html lang> has not synced yet.
  const search = (
    <Search
      className="[&_input]:border-border [&_input]:bg-secondary/60 [&_input]:border"
      placeholder={t.home.searchDocs}
      aria-label={t.home.searchDocsLabel}
      emptyResult={t.home.searchNoResults}
      errorText={t.home.searchLoadFailed}
      loading={t.home.searchLoading}
      searchOptions={{ filters: { lang } }}
    />
  );

  return (
    <DocsLanguageProvider lang={lang}>
      <Layout
        navbar={
          <Header
            className="sticky max-w-full px-10"
            homeURL="/"
            locale={locale}
            search={search}
          />
        }
        pageMap={pageMap}
        // Search lives in the custom Header; Nextra's own mobile menu is never
        // shown, and a second instance would steal the Cmd/Ctrl+K shortcut.
        search={null}
        docsRepositoryBase="https://github.com/bytedance/deer-flow/tree/main/frontend"
        footer={<Footer className="mt-0" />}
        i18n={i18n}
        // ... Your additional layout options
      >
        <DocsHtmlLang lang={lang} />
        <span hidden data-pagefind-filter={`lang:${lang}`} />
        {children}
      </Layout>
    </DocsLanguageProvider>
  );
}
