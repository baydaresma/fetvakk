from fastapi import FastAPI
from pydantic import BaseModel
from chroma_setup import semantic_search, keyword_search, hybrid_search
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FETVA API")

# CORS ayarları
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str
    search_type: str       # semantic / keyword / hybrid
    n_results: int = 10    # toplam alınacak sonuç sayısı
    page: int = 1          # sayfa numarası

@app.get("/")
def root():
    return {"message": "API çalışıyor..."}

@app.post("/search")
async def search(req: QueryRequest):
    # Arama türüne göre sonuç al
    if req.search_type == "semantic":
        all_results = semantic_search(req.query, n_results=req.n_results)
        # Distance threshold uygula
        distance_threshold = 0.4
        filtered_results = [r for r in all_results if r.get("distance", 0) <= distance_threshold]
    elif req.search_type == "keyword":
        all_results = keyword_search(req.query, n_results=req.n_results)
        # Keyword search’te distance yok, direkt al
        filtered_results = all_results
    elif req.search_type == "hybrid":
        all_results = hybrid_search(req.query, req.query, n_results=req.n_results)
        # Hybrid’de distance yerine score var, opsiyonel threshold
        score_threshold = 0.5
        filtered_results = [r for r in all_results if r.get("score", 0) >= score_threshold]
    else:
        return {"error": "Geçersiz search_type"}

    # Server-side pagination: her sayfa 10 sonuç
    results_per_page = 10
    start = (req.page - 1) * results_per_page
    end = start + results_per_page
    page_results = filtered_results[start:end]

    return {
        "query": req.query,               # frontend highlight için
        "search_type": req.search_type,
        "page": req.page,
        "total_results": len(filtered_results),
        "results": page_results
    }
