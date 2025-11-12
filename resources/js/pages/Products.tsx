import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { ChevronLeft, ChevronRight, Grid, List, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FilterModal } from '../components/FilterModal';
import { FilterSidebar } from '../components/FilterSidebar';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { FilterProvider, useFilter } from '../context/FilterContext';
import HomeLayout from '@/layouts/home-layout';
import { Product } from '@/types';

// Extracted inner component so it can use useFilter()
function ProductsContent() {
    const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
    const {
        selectedCategory,
        setSelectedCategory,
        sortBy,
        setSortBy,
        searchQuery,
        setSearchQuery,
        priceRange,
        setPriceRange,
        currentPage,
        setCurrentPage,
        categories,
        paginatedProducts,
        totalPages,
        clearFilters,
        viewMode,
        setViewMode,
    } = useFilter();

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) setIsFilterMenuOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handlePreviousPage = () => setCurrentPage(Math.max(currentPage - 1, 1));
    const handleNextPage = () => setCurrentPage(Math.min(currentPage + 1, totalPages));
    const handlePageClick = (page: number) => setCurrentPage(page);
    const handleViewModeChange = (mode: 'grid' | 'list') => setViewMode(mode);

    return (
        <HomeLayout>
            <Navbar />
            <div>
                <Hero
                    title="Our Products"
                    description="Check out our latest collection of fashion products."
                    image="https://img.freepik.com/free-photo/arrangement-different-traveling-elements_23-2148884922.jpg?t=st=1738137007~exp=1738140607~hmac=b4a9afa17b0eb4c59bf04222b0190ca142248d140a30d8a2ee4d5b6922b8e34a&w=996"
                />

                <div className="mx-auto max-w-7xl px-4 py-16">
                    {/* Header */}
                    <div className="mb-8 flex flex-col items-center justify-between md:flex-row">
                        <h1 className="mb-4 text-3xl font-bold text-black md:mb-0">Our Products</h1>
                        <div className="flex w-full gap-4 md:w-auto">
                            <button
                                onClick={() => handleViewModeChange('grid')}
                                className="hidden h-10 w-10 items-center justify-center rounded-md border text-black hover:bg-gray-100 md:flex"
                                aria-label="Grid view"
                                type="button"
                            >
                                <Grid className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => handleViewModeChange('list')}
                                className="hidden h-10 w-10 items-center justify-center rounded-md border text-black hover:bg-gray-100 md:flex"
                                aria-label="List view"
                                type="button"
                            >
                                <List className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => setIsFilterMenuOpen(true)}
                                className="rounded-lg bg-black p-2 text-white md:hidden"
                                aria-label="Open filters"
                                type="button"
                            >
                                <SlidersHorizontal className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-8 md:flex-row">
                        {/* Sidebar (Desktop) */}
                        <div className="hidden md:block">
                            <FilterSidebar
                                searchQuery={searchQuery}
                                setSearchQuery={setSearchQuery}
                                selectedCategory={selectedCategory}
                                setSelectedCategory={setSelectedCategory}
                                categories={categories}
                                priceRange={priceRange}
                                setPriceRange={setPriceRange}
                                sortBy={sortBy}
                                setSortBy={setSortBy}
                                clearFilters={clearFilters}
                                setCurrentPage={setCurrentPage}
                            />
                        </div>

                        {/* Modal (Mobile) */}
                        {isFilterMenuOpen && (
                            <FilterModal
                                isFilterMenuOpen={isFilterMenuOpen}
                                setIsFilterMenuOpen={setIsFilterMenuOpen}
                                searchQuery={searchQuery}
                                setSearchQuery={setSearchQuery}
                                selectedCategory={selectedCategory}
                                setSelectedCategory={setSelectedCategory}
                                categories={categories}
                                priceRange={priceRange}
                                setPriceRange={setPriceRange}
                                sortBy={sortBy}
                                setSortBy={setSortBy}
                                clearFilters={clearFilters}
                                setCurrentPage={setCurrentPage}
                            />
                        )}

                        {/* Products */}
                        <div className="flex-1">
                            {paginatedProducts.length === 0 ? (
                                <div className="py-12 text-center">
                                    <p className="text-xl text-gray-600">
                                        No products found matching your criteria.
                                    </p>
                                    <button
                                        onClick={clearFilters}
                                        className="mt-4 text-black hover:underline"
                                        aria-label="Clear all filters"
                                        type="button"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div
                                        className={
                                            viewMode === 'grid'
                                                ? 'grid grid-cols-1 gap-8 md:grid-cols-3'
                                                : 'flex flex-col gap-8'
                                        }
                                    >
                                        {paginatedProducts.map((product) => (
                                            <ProductCard key={product.id} product={product} viewMode={viewMode} />
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="mt-12 flex items-center justify-center gap-4">
                                            <button
                                                onClick={handlePreviousPage}
                                                disabled={currentPage === 1}
                                                className="rounded-full p-2 text-black hover:bg-gray-100 disabled:opacity-50"
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                            </button>

                                            <div className="flex gap-2">
                                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                    <button
                                                        key={page}
                                                        onClick={() => handlePageClick(page)}
                                                        className={`h-8 w-8 rounded-full ${currentPage === page
                                                                ? 'bg-black text-white'
                                                                : 'text-black hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        {page}
                                                    </button>
                                                ))}
                                            </div>

                                            <button
                                                onClick={handleNextPage}
                                                disabled={currentPage === totalPages}
                                                className="rounded-full p-2 text-black hover:bg-gray-100 disabled:opacity-50"
                                            >
                                                <ChevronRight className="h-5 w-5" />
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </HomeLayout>
    );
}

// Wrap the page with FilterProvider
export default function Products({ products }: { products: Product[] }) {
    return (
        <FilterProvider products={products}>
            <ProductsContent />
        </FilterProvider>
    );
}
