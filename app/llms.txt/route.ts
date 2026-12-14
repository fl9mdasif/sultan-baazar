import { getCategories } from "@/lib/seoApi";
import { SITE, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const categories = (await getCategories()).filter((c) => c.isActive !== false);
  const body = `# ${SITE.name} (${SITE.nameEn})

> ${SITE.name} is a Dhaka-based online grocery store and showroom selling 100% natural spices, pure mustard oil and everyday cooking essentials, with home delivery across Bangladesh. Operated by ${SITE.legalName}.

## Key facts
- Website: ${SITE_URL}
- Showroom: ${SITE.address.street}, ${SITE.address.city} ${SITE.address.postalCode}, Bangladesh
- Phone / WhatsApp: ${SITE.phoneDisplay}
- Email: ${SITE.email}
- Payment: Cash on Delivery
- Delivery: all over Bangladesh
- Returns: see the return policy

## Main pages
- [Shop all products](${SITE_URL}/shop)
- [About us](${SITE_URL}/about)
- [Contact](${SITE_URL}/contact)
- [FAQ](${SITE_URL}/faq)
- [Return policy](${SITE_URL}/return-policy)
- [Privacy policy](${SITE_URL}/privacy-policy)
${categories.length ? `\n## Categories\n${categories.map((c) => `- [${c.name}](${SITE_URL}/shop?category=${encodeURIComponent(c.name)})`).join("\n")}\n` : ""}
## Sitemap
${SITE_URL}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
