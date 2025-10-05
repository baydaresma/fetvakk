import { useState } from "react";

export default function SearchForm({ onSearch }) {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("semantic");
  const [nResults, setNResults] = useState(10);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ query, search_type: searchType, n_results: nResults, page: 1 });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Sorgu girin..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <select value={searchType} onChange={(e) => setSearchType(e.target.value)}>
        <option value="semantic">Semantic</option>
        <option value="keyword">Keyword</option>
        <option value="hybrid">Hybrid</option>
      </select>
      <select value={nResults} onChange={(e) => setNResults(parseInt(e.target.value))}>
        <option value={10}>10</option>
        <option value={20}>20</option>
        <option value={30}>30</option>
        <option value={40}>40</option>
        <option value={50}>50</option>
      </select>
      <button type="submit">Ara</button>
    </form>
  );
}
