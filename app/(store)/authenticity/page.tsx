import type { Metadata } from "next";
import Link from "next/link";
import { PackageCheck } from "lucide-react";
import { InfoChecklist } from "@/components/info/info-checklist";
import { InfoHero } from "@/components/info/info-hero";
import { InfoSection } from "@/components/info/info-section";

export const metadata: Metadata = { title: "סנוס מקורי: בדיקת אריזה ומקוריות", description: "מידע לבני 18 ומעלה על בדיקת אריזת שקיקי ניקוטין, סימון ובירור אי־התאמה. ניקוטין ממכר.", alternates: { canonical: "/authenticity" } };

export default function AuthenticityPage() {
  return (
    <main className="container info-page">
      <InfoHero
        eyebrow="שקיפות"
        title="סנוס מקורי: בדיקת אריזה ומקוריות"
        lede="המוצרים נמכרים באריזות היצרן הסגורות ובהתאם למלאי הקיים. תמונות האתר נועדו לזהות את המוצר, אך ייתכנו שינויי אריזה מצד היצרן."
      />
      <InfoSection icon={PackageCheck} title="מה לבדוק בקבלת המשלוח">
        <InfoChecklist
          items={[
            "שהאריזה סגורה ולא נפגעה.",
            "ששם המותג והטעם תואמים להזמנה.",
            "שהאזהרות וסימון העוצמה מופיעים על האריזה.",
          ]}
        />
        <p style={{ marginTop: 16 }}>במקרה של אי־התאמה, אין לפתוח את המוצר ויש לפנות לשירות הלקוחות. תמונה או שינוי בעיצוב אינם הוכחת מקוריות או זיוף; ניתן לברר פרטי אריזה מול היצרן. המידע לבני 18 ומעלה; ניקוטין ממכר.</p>
        <p><Link href="/blog/nicotine-pouch-order-discrepancy-check">איך מתעדים אי־התאמה בין ההזמנה לאריזה?</Link></p>
      </InfoSection>
    </main>
  );
}
