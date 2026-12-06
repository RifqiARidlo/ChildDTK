import { Card } from "@/components/ui/card";
import { APP_NAME } from "@/config/app";
import { sourceDocs } from "@/lib/content";

export const metadata = { title: "Sumber pedoman" };

export default function SourcesPage() {
  const docs = sourceDocs();
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Sumber pedoman</h1>
        <p className="type-body text-text-secondary">
          Materi, resep, dan perhitungan di {APP_NAME} diambil dari dokumen berikut. Setiap kartu materi dan resep juga
          menyebut halaman sumbernya.
        </p>
      </div>
      <Card className="p-0">
        <ul className="flex flex-col divide-y divide-border-default">
          {docs.map((doc) => (
            <li key={doc.title} className="flex flex-col gap-1 p-4">
              <p className="type-body-strong">
                {doc.url ? (
                  <a href={doc.url} className="text-action-primary underline" rel="noreferrer" target="_blank">
                    {doc.title}
                  </a>
                ) : (
                  doc.title
                )}
              </p>
              <p className="type-small text-text-secondary">
                {doc.publisher}, {doc.year}
              </p>
              <p className="type-small">Dipakai untuk: {doc.usedFor}</p>
            </li>
          ))}
        </ul>
      </Card>
      <p className="type-caption text-text-secondary">Edukasi umum, bukan diagnosis. Konsultasikan ke tenaga kesehatan.</p>
    </>
  );
}
