import { Search } from "lucide-react";

interface SearchBarProps {
  search: string;
  setSearch: (value: string) => void;
  placeholder?: string;
}

export const SearchBar = ({ search, setSearch, placeholder = "Pesquise sua moto" }: SearchBarProps) => {
  const executeSearch = () => {
    setSearch(search);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeSearch();
    }
  };

  return (
    <div className="w-full max-w-[760px] mx-auto mb-8 px-4 sm:px-[5%] md:px-0">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeSearch();
        }}
        className="group relative flex items-center h-[60px] w-full rounded-full bg-gradient-to-r from-[#0b4f9c] to-[#1e64b8] shadow-[0_8px_24px_-6px_rgba(11,79,156,0.45)] transition-all duration-300 ease-out hover:from-[#093d7a] hover:to-[#17529c] hover:shadow-[0_10px_28px_-6px_rgba(11,79,156,0.55)] focus-within:shadow-[0_0_0_4px_rgba(30,100,184,0.25),0_10px_28px_-6px_rgba(11,79,156,0.55)]"
      >
        <div className="pl-6 pr-3 flex-shrink-0">
          <Search className="w-6 h-6 text-white/90" strokeWidth={2} />
        </div>

        <input
          type="text"
          placeholder={placeholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 h-full bg-transparent border-0 text-white text-lg placeholder:text-white/70 focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0"
        />

        <button
          type="submit"
          className="hidden sm:flex items-center h-full pl-5 pr-7 border-l border-white/20 flex-shrink-0 cursor-pointer transition-colors duration-200 hover:bg-white/10 focus:outline-none"
        >
          <span className="text-white font-semibold text-base tracking-wide">Buscar</span>
        </button>
      </form>
    </div>
  );
};