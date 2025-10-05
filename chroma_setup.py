import json
from pathlib import Path
import chromadb
from chromadb.utils import embedding_functions
import re

# 1️⃣ ChromaDB PersistentClient
client = chromadb.PersistentClient(path="./chroma_db")

# 2️⃣ Embedding fonksiyonu
embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
)

collection_name = "diyanetfetva"

# 3️⃣ Koleksiyon oluştur / getir
collection = client.get_or_create_collection(
    name=collection_name,
    embedding_function=embedding_function
)

# 4️⃣ JSON verisini oku
data_path = Path(__file__).parent / "data" / "fetvatam.json"
with open(data_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# 5️⃣ Koleksiyon boşsa verileri ekle
if collection.count() == 0:
    documents, metadatas, ids = [], [], []
    for item in data:
        full_document = f"Soru: {item['title']}\n\nCevap: {item['content']}"
        documents.append(full_document)
        metadatas.append({
            "id": str(item["id"]),
            "category": item.get("category",""),
            "subcategory": item.get("subcategory",""),
            "url": item.get("url",""),
            "date": item.get("date",""),
            "author": item.get("author","")
        })
        ids.append(str(item["id"]))

    collection.add(documents=documents, metadatas=metadatas, ids=ids)
    print(f"✅ {len(documents)} döküman koleksiyona eklendi.")
else:
    print(f"ℹ️ Koleksiyonda zaten {collection.count()} döküman var.")

# 6️⃣ Arama fonksiyonları
def semantic_search(query_text, n_results):
    results = collection.query(query_texts=[query_text], n_results=n_results)
    return [
        {"document": doc,
         "metadata": results["metadatas"][0][i],
         "distance": results["distances"][0][i]}
        for i, doc in enumerate(results["documents"][0])
    ]

def keyword_search(query_text, n_results):
    pattern = rf"\b{re.escape(query_text)}\b"
    filtered = []
    for item in data:
        doc = f"Soru: {item['title']}\n\nCevap: {item['content']}"
        if re.search(pattern, doc, flags=re.IGNORECASE):
            filtered.append({"document": doc,
                             "metadata": {
                                 "id": str(item["id"]),
                                 "category": item.get("category",""),
                                 "subcategory": item.get("subcategory",""),
                                 "url": item.get("url",""),
                                 "date": item.get("date",""),
                                 "author": item.get("author","")
                             }})
    return filtered[:n_results]

def hybrid_search(query_text, keyword_text, n_results):
    sem = semantic_search(query_text, n_results=n_results)
    pattern = rf"\b{re.escape(keyword_text)}\b"
    hybrid_results = []
    for item in sem:
        keyword_count = len(re.findall(pattern, item["document"], flags=re.IGNORECASE))
        keyword_bonus = 0.05 * keyword_count
        sem_score = 1 / (1 + item["distance"])
        hybrid_results.append({**item, "score": sem_score + keyword_bonus})
    hybrid_results = sorted(hybrid_results, key=lambda x: x.get("score",0), reverse=True)
    
        # 4️⃣ Threshold uygula (semantic distance gibi)
    distance_threshold = 0.4
    filtered_results = [r for r in hybrid_results if r.get("distance", 0) <= distance_threshold]
    return filtered_results[:n_results]
