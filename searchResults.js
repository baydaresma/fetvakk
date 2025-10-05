import { useState } from "react";

export default function SearchResults({ results, page, totalPages, onPageChange, query, searchType }) {
  if (!results || results.length === 0) return <p>Sonuç bulunamadı.</p>;

  // Yardımcı fonksiyon: metni kısalt
  const truncateText = (text, wordLimit = 100) => {
    const words = text.split(" ");
    if (words.length <= wordLimit) return text;
    return words.slice(0, wordLimit).join(" ") + "...";
  };

  // Yardımcı fonksiyon: highlight (keyword ve hybrid için)
  const highlightText = (text, query) => {
    if (!query) return text;
    // Tam kelime eşleşmesi için \b kullanıyoruz
    const regex = new RegExp(`\\b(${query})\\b`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <span key={i} style={{ backgroundColor: "darkred", fontWeight: "bold" }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div>
      {results.map((item, idx) => {
        const [expanded, setExpanded] = useState(false);
        const docText = item.document || "";

        // Hangi arama tipinde highlight yapılacak
        const shouldHighlight = searchType === "keyword" || searchType === "hybrid";

        return (
          <div
            key={idx}
            className="result-item"
            style={{ border: "1px solid #ccc", padding: "10px", margin: "10px 0" }}
          >
            {/* Metin */}
            <p>
              {expanded
                ? shouldHighlight
                  ? highlightText(docText, query)
                  : docText
                : shouldHighlight
                  ? highlightText(truncateText(docText, 100), query)
                  : truncateText(docText, 100)}
            </p>
            {docText.split(" ").length > 100 && (
              <button onClick={() => setExpanded(!expanded)}>
                {expanded ? "Kısalt" : "Devamını Oku"}
              </button>
            )}

            {/* Metadata */}
            <div style={{ marginTop: "8px", fontSize: "14px", color: "#555" }}>
              <p><strong>Kategori:</strong> {item.metadata?.category || "-"}</p>
              <p><strong>Tarih:</strong> {item.metadata?.date || "-"}</p>
              <p>
                <strong>URL:</strong>{" "}
                <a href={item.metadata?.url} target="_blank" rel="noreferrer">
                  {item.metadata?.url}
                </a>
              </p>
              {item.distance !== undefined && (
                <p><strong>Benzerlik Uzaklığı:</strong> {item.distance.toFixed(3)}</p>
              )}
            </div>
          </div>
        );
      })}

      {/* Sayfalama */}
      <div className="pagination">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          Önceki
        </button>
        <span>Sayfa {page} / {totalPages}</span>
        <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Sonraki
        </button>
      </div>
    </div>
  );
}
