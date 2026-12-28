import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllProducts } from "@/lib/catalog/local-repository";
import { absoluteUrl, breadcrumbSchema, getPageSeo, mergePageSeo } from "@/lib/seo";

const brandGuides: Record<string, { title: string; description: string }> = {
  BIT: {
    title: "Bit סנוס ביט: שקיקי ניקוטין וקריאת תווית",
    description: "מידע על שקיקי ניקוטין Bit ביט: בדיקת גרסה, רכיבים, תאריך ויחידות על האריזה. לבני 18 ומעלה בלבד; ניקוטין ממכר.",
  },
  KILLA: {
    title: "KILLA סנוס קילה: שקיקי ניקוטין וקריאת תווית",
    description: "מידע על שקיקי ניקוטין KILLA קילה: זיהוי גרסה, סימון ויחידות ניקוטין על האריזה. לבני 18 ומעלה בלבד; ניקוטין ממכר.",
  },
  CUBA: {
    title: "CUBA סנוס קובה – שקיקי ניקוטין וסימון הסדרות Black ו־White",
    description: "שקיקי ניקוטין CUBA (קובה) בקטלוג. איך מזהים את שם הסדרה, מה בודקים בתווית ומה עושים כשיחידת המדידה חסרה? לבני 18 ומעלה בלבד. ניקוטין ממכר.",
  },
  NOIS: {
    title: "NOIS סנוס נויס: שקיקי ניקוטין ומידע על התווית",
    description: "מידע על שקיקי ניקוטין NOIS נויס, קריאת תווית ויחידות ניקוטין. לבני 18 ומעלה; ניקוטין ממכר.",
  },
  HQD: {
    title: "HQD סנוס: שקיקי ניקוטין ומידע על התווית",
    description: "מידע על שקיקי ניקוטין HQD, קריאת תווית ויחידות ניקוטין. לבני 18 ומעלה; ניקוטין ממכר.",
  },
};

export async function generateStaticParams() {
  const products = await getAllProducts();
  return [...new Set(products.map((product) => product.brand.toLowerCase()))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const brand = (await params).slug.toUpperCase();
  const products = await getAllProducts();
  const items = products.filter((product) => product.brand === brand);
  if (!items.length) return {};
  const primary = brand === "HQD" ? `שקיקי ניקוטין ${brand}` : `סנוס ${brand} ושקיקי ניקוטין ${brand}`;
  const description = `${primary}: כל הטעמים, העוצמות, המחירים והזמינות במקום אחד. המוצרים ללא טבק ומיועדים לבגירים בלבד.`;
  const seo = await getPageSeo(`brands/${brand.toLowerCase()}`);
  const guide = brandGuides[brand];
  const copy = mergePageSeo(guide ? { ...seo, metaTitle: null, metaDescription: null, heading: null, summary: null } : seo, { metaTitle: guide?.title || primary, metaDescription: guide?.description || description, heading: guide?.title || primary, summary: guide?.description || description });
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: { canonical: seo.canonicalUrl || `/brands/${brand.toLowerCase()}` },
    robots: seo.indexable === false ? { index: false, follow: true } : undefined,
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      url: `/brands/${brand.toLowerCase()}`,
      images: [{ url: copy.ogImage || absoluteUrl(items[0].images[0]), alt: copy.heading }],
    },
  };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const brand = (await params).slug.toUpperCase();
  const products = await getAllProducts();
  const items = products.filter((product) => product.brand === brand);
  if (!items.length) notFound();
  const itemList = {
    "@type": "ItemList",
    name: `מוצרי ${brand}`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/shop/${item.slug}`),
      name: item.name,
    })),
  };
  const breadcrumbs = breadcrumbSchema([
    { name: "דף הבית", path: "/" },
    { name: "מותגים", path: "/#brands" },
    { name: brand, path: `/brands/${brand.toLowerCase()}` },
  ]);
  const heading = brand === "HQD" ? `שקיקי ניקוטין ${brand}` : `סנוס ${brand} ושקיקי ניקוטין ${brand}`;
  const fallbackSummary = `כל מוצרי ${brand} ללא טבק הזמינים כרגע בחנות, לפי טעם ועוצמה.`;
  const seo = await getPageSeo(`brands/${brand.toLowerCase()}`);
  const guide = brandGuides[brand];
  const copy = mergePageSeo(guide ? { ...seo, metaTitle: null, metaDescription: null, heading: null, summary: null } : seo, { metaTitle: guide?.title || heading, metaDescription: guide?.description || fallbackSummary, heading: guide?.title || heading, summary: guide?.description || fallbackSummary });
  const collection = guide && { "@type": "CollectionPage", name: copy.heading, description: copy.summary, url: absoluteUrl(`/brands/${brand.toLowerCase()}`), inLanguage: "he-IL", mainEntity: itemList };
  return <><JsonLd data={collection ? [collection, breadcrumbs] : [itemList, breadcrumbs]} /><div className="page-hero"><div className="container"><p className="eyebrow">מותג</p><h1>{copy.heading}</h1><p>{copy.summary}</p></div></div><section className="section"><div className="container product-grid">{items.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>{guide && <section className="container article"><h2>מה בודקים על אריזת {brand}?</h2><p>שם המוצר או הטעם לבדו אינו מאמת את הרכיבים או את כמות הניקוטין. יש לבדוק את פרטי היצרן, הרכיבים, האזהרות ויחידת המדידה על אריזת המוצר המסוים.</p><h2>מ״ג לשקיק לעומת מ״ג לגרם</h2><p>מ״ג לשקיק מציין כמות בשקיק אחד; מ״ג לגרם מציין כמות ביחס למשקל. כדי להשוות ביניהם נדרשים משקל השקיק ויחידות מאומתים. למידע נוסף ראו את <Link href="/blog/strength-guide">מדריך סימון הניקוטין</Link> ואת <Link href="/snus">ההסבר על סנוס ושקיקי ניקוטין</Link>.</p>{brand === "CUBA" && (
    <>
      <h2>איך מזהים את סדרות CUBA Black ו־White בקטלוג?</h2>
      <p>בחלק מהכותרות שם הסדרה מופיע בעברית כ״בלאק״ או ״וויט״. אם מופיע רק שם הטעם לצד המותג והמספר, אין להסיק מכך לאיזו סדרה שייך המוצר. ראו <Link href="/blog/cuba-watermelon-missing-series">דוגמה לבדיקת שם סדרה חסר בכותרת של CUBA ווטרמלון</Link>.</p>
      <p>גם כששם הסדרה ברור, יש לבדוק את יחידת הניקוטין בכל אריזה בנפרד. לקריאה נוספת ראו את <Link href="/blog/nicotine-pouch-brand-manufacturer-importer">המדריך לזיהוי המותג, היצרן והיבואן על התווית</Link>.</p>
    </>
  )}{brand === "BIT" && <><h2>Bit ביט: גרסה, רכיבים וסימוני אריזה</h2><p>בקטלוג מוצגות הגרסאות הזמינות לפי נתוני האתר; שם טעם או תמונה אינם מאמתים את הרכיבים של אריזה מסוימת. בדקו את רשימת הרכיבים, שם היצרן והאזהרות על האריזה, ובררו פרט חסר מול היצרן או היבואן.</p><p>מספר אצווה ותאריך הם פרטים נפרדים. אם משמעות הסימון אינה ברורה, אין לנחש אותה. ראו <Link href="/blog/bit-nicotine-pouch-batch-expiry-label">איך בודקים מספר אצווה ותאריך באריזת Bit</Link> ואת <Link href="/blog/nicotine-pouch-brand-manufacturer-importer">המדריך לזיהוי יצרן ויבואן</Link>. המידע נבדק ב־27.12.2026 ואינו אימות של אריזה פיזית.</p></>}{brand === "KILLA" && <><h2>KILLA קילה: איך בודקים את הגרסה והסימון?</h2><p>בדקו את שם הגרסה המלא ואת סימון הרכיבים והניקוטין על האריזה המסוימת. מספר בשם מוצר אינו מבהיר לבדו אם היחידה היא לשקיק או לגרם. אם היחידה חסרה, יש לברר אותה עם היצרן או היבואן. ראו את <Link href="/blog/killa-16-mg-label-unit-check">בדיקת יחידת הניקוטין בכותרת KILLA 16 מ״ג</Link> ואת <Link href="/blog/nicotine-pouch-brand-manufacturer-importer">המדריך לזיהוי יצרן ויבואן</Link>.</p></>}{brand === "HQD" && <><h2>HQD שקיקי ניקוטין: זיהוי המוצר והגרסה</h2><p>שם המותג לבדו אינו מזהה את סוג המוצר או את יחידת הניקוטין. בדקו את שם הגרסה המלא ואת הסימון על האריזה המסוימת; פרט חסר יש לברר מול היצרן. ראו את <Link href="/blog/hqd-nicotine-pouch-product-identification">מדריך זיהוי מוצר וסימון HQD</Link> ואת <Link href="/blog/hqd-flavors-strengths-israel-guide">מדריך HQD הקיים</Link>.</p></>}{brand === "NOIS" && <><h2>NOIS נויס: בדיקת התאמה בין גרסאות</h2><p>לפני הסתמכות על מפרט מקוון יש לוודא ששם הגרסה, היחידה והאזהרות מתייחסים לאריזה המסוימת. פרטים חסרים או סותרים יש לברר עם היצרן. ראו <Link href="/blog/nois-product-label-version-check">איך בודקים את תווית NOIS מול מידע מקוון</Link> ואת <Link href="/blog/nois-flavors-strengths-guide">מדריך NOIS הקיים</Link>.</p></>}<p>המידע לבני 18 ומעלה. ניקוטין ממכר ואינו מיועד למי שאינם משתמשים בניקוטין. במקרה של חשיפה או בליעה יש לפנות למרכז הרעלות או לשירותי חירום.</p></section>}</>;
}
