import { useState } from "react";
import SearchForm from "../components/searchForm";
import SearchResults from "../components/searchResults";

export default function Home() {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [params, setParams] = useState(null);

  const handleSearch = async (searchParams) => {
    setParams(searchParams);
    setPage(1);
    fetchResults(searchParams, 1);
  };

  const fetchResults = async (searchParams, pageNum) => {
    const res = await fetch("http://localhost:8000/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...searchParams, page: pageNum })
    });

    const data = await res.json();

    // data sonuçları güvenli şekilde al
    const resultsList = data.results || [];
    const currentPage = data.page || 1;
    const totalResults = data.total_results || resultsList.length;
    const nPerPage = data.n_results_per_page || 10; // default 10

    setResults(resultsList);
    setPage(currentPage);
    setTotalPages(Math.ceil(totalResults / nPerPage));
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    fetchResults(params, newPage);
  };

  return (
    <div>
      <SearchForm onSearch={handleSearch} />

      <SearchResults
        results={results}
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        searchType={params?.search_type}   
        query={params?.query}              
      />
    </div>
  );
}
