import React from 'react';
import { Search, X, Filter } from 'lucide-react';

/**
 * SearchFilter - Componente de busca e filtros
 * 
 * Uso:
 * <SearchFilter
 *   searchPlaceholder="Buscar por nome..."
 *   onSearch={handleSearch}
 *   filters={[
 *     { id: 'status', label: 'Status', options: ['Ativo', 'Inativo'] },
 *     { id: 'type', label: 'Tipo', options: ['A', 'B', 'C'] }
 *   ]}
 *   onFilterChange={handleFilterChange}
 * />
 */
export default function SearchFilter({
  searchValue = '',
  onSearch,
  searchPlaceholder = 'Buscar...',
  filters = [],
  activeFilters = {},
  onFilterChange,
  onClear,
  className = ''
}) {
  const [showMobileFilters, setShowMobileFilters] = React.useState(false);
  const [localSearch, setLocalSearch] = React.useState(searchValue);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    onSearch?.(value);
  };

  const handleFilterChange = (filterId, value) => {
    onFilterChange?.(filterId, value);
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    onSearch?.('');
  };

  const activeFilterCount = Object.values(activeFilters).filter(v => v).length;
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={localSearch}
          onChange={handleSearchChange}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
        />
        {localSearch && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Filters */}
      {filters.length > 0 && (
        <>
          {/* Desktop Filters */}
          <div className="hidden sm:flex gap-4 flex-wrap items-center">
            {filters.map(filter => (
              <div key={filter.id} className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {filter.label}
                </label>
                <select
                  value={activeFilters[filter.id] || ''}
                  onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm"
                >
                  <option value="">Todos</option>
                  {filter.options?.map(option => (
                    <option key={option.value || option} value={option.value || option}>
                      {option.label || option}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {hasActiveFilters && (
              <button
                onClick={onClear}
                className="px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
              >
                Limpar filtros ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Mobile Filters Button */}
          <div className="sm:hidden">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Filter className="w-5 h-5" />
              Filtros
              {hasActiveFilters && (
                <span className="ml-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Mobile Filters Dropdown */}
            {showMobileFilters && (
              <div className="mt-3 space-y-3 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800">
                {filters.map(filter => (
                  <div key={filter.id}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {filter.label}
                    </label>
                    <select
                      value={activeFilters[filter.id] || ''}
                      onChange={(e) => {
                        handleFilterChange(filter.id, e.target.value);
                        setShowMobileFilters(false);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                    >
                      <option value="">Todos</option>
                      {filter.options?.map(option => (
                        <option key={option.value || option} value={option.value || option}>
                          {option.label || option}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      onClear?.();
                      setShowMobileFilters(false);
                    }}
                    className="w-full px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Hook para gerenciar busca e filtros
 * 
 * Uso:
 * const search = useSearch();
 * <SearchFilter {...search} filters={filters} />
 */
export function useSearch(defaultSearch = '', defaultFilters = {}) {
  const [searchValue, setSearchValue] = React.useState(defaultSearch);
  const [activeFilters, setActiveFilters] = React.useState(defaultFilters);

  const handleSearch = (value) => {
    setSearchValue(value);
  };

  const handleFilterChange = (filterId, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterId]: value || undefined
    }));
  };

  const handleClear = () => {
    setSearchValue('');
    setActiveFilters({});
  };

  const getQueryParams = () => {
    const params = new URLSearchParams();
    if (searchValue) params.append('search', searchValue);
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    return params.toString();
  };

  return {
    searchValue,
    activeFilters,
    onSearch: handleSearch,
    onFilterChange: handleFilterChange,
    onClear: handleClear,
    getQueryParams,
    hasFilters: searchValue || Object.values(activeFilters).some(v => v)
  };
}