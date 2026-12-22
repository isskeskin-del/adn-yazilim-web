// Güvenli Markdown → HTML. Site derlemesi ve panel önizlemesi AYNI işleyiciyi kullanır.
// Ham HTML kaçırılır (betik/iframe enjekte edilemez); bağlantı ve görsel adresleri beyaz listeyle denetlenir.
import { Marked, type Renderer, type Tokens } from "marked";
import { guvenliBaglanti, slugla } from "./icerik-tipleri.ts";

const kacir = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export type MarkdownSonuc = { html: string; basliklar: { id: string; metin: string }[] };

export function markdownIsle(kaynak: string, sec: { basliklar?: boolean; medyaOnek?: string } = {}): MarkdownSonuc {
  const basliklar: MarkdownSonuc["basliklar"] = [];
  const kullanilan = new Set<string>();
  // Not: geçersiz kılmalar Marked yapıcısına düz nesne olarak verilmeli; yapıcıdan SONRA bir Renderer örneğine atanan
  // yöntemler uygulanmaz (bu hata testle yakalandı: ham HTML ve javascript: bağlantıları süzülmüyordu).
  const ic = new Marked({
    gfm: true, breaks: false, async: false,
    renderer: {
      html: ({ text }: Tokens.HTML | Tokens.Tag) => kacir(text),
      heading(this: Renderer, { tokens, depth }: Tokens.Heading) {
        const metin = tokens.map((t) => ("text" in t ? t.text : "")).join("");
        let id = slugla(metin) || "bolum";
        for (let n = 2; kullanilan.has(id); n++) id = `${slugla(metin) || "bolum"}-${n}`;
        kullanilan.add(id);
        const d = Math.min(Math.max(depth, 2), 4); // h1 sayfanın kendisindedir
        if (sec.basliklar !== false && d === 2) basliklar.push({ id, metin });
        return `<h${d} id="${id}">${this.parser.parseInline(tokens)}</h${d}>`;
      },
      link(this: Renderer, { href, title, tokens }: Tokens.Link) {
        const metin = this.parser.parseInline(tokens);
        if (!href || !guvenliBaglanti(href)) return metin;
        const dis = /^https?:\/\//i.test(href);
        return `<a href="${kacir(href)}"${title ? ` title="${kacir(title)}"` : ""}${dis ? ' rel="noopener noreferrer"' : ""}>${metin}</a>`;
      },
      image({ href, text, title }: Tokens.Image) {
        // Yalnız site içi medya: /m/... (yayın) ya da /medya/... (panel önizleme)
        if (!href || !/^\/(m|medya|images)\/[A-Za-z0-9/_.-]+$/.test(href)) return kacir(text || "");
        const src = sec.medyaOnek && href.startsWith("/m/") ? sec.medyaOnek + href.slice(3) : href;
        return `<img src="${kacir(src)}" alt="${kacir(text || "")}"${title ? ` title="${kacir(title)}"` : ""} loading="lazy" decoding="async">`;
      },
    },
  });
  // Ham HTML kaçırıldığı için çıktıdaki <table> yalnız Markdown tablosundan gelebilir.
  const html = (ic.parse(kaynak) as string).replace(/<table>/g, '<div class="tablo-kap"><table class="tablo">').replace(/<\/table>/g, "</table></div>");
  return { html, basliklar };
}
