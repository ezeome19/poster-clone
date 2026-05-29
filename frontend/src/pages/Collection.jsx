import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProducts } from '../api/api';
import { ArrowLeft, Grid3X3 } from 'lucide-react';
import Masonry from 'react-masonry-css';

const SUBJECT_META = {
    'Abstract': { description: 'Bold expressions of color, form, and emotion.', gradient: 'from-purple-600 to-pink-600' },
    'Photography': { description: 'The world captured through the lens — raw, real, remarkable.', gradient: 'from-sky-600 to-blue-600' },
    'Vintage': { description: 'Timeless aesthetics from decades past, reimagined for today.', gradient: 'from-amber-600 to-orange-600' },
    'Anime': { description: 'Vibrant worlds and characters from Japanese animation culture.', gradient: 'from-red-500 to-pink-500' },
    'Music': { description: 'The rhythm, the soul, the art behind every note.', gradient: 'from-emerald-600 to-teal-600' },
    'Nature': { description: 'Earth\'s breathtaking beauty, from peaks to petals.', gradient: 'from-green-600 to-lime-600' },
};

const Collection = () => {
    const { subject } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const meta = SUBJECT_META[subject] || { description: `Explore our ${subject} collection.`, gradient: 'from-gray-600 to-gray-800' };

    useEffect(() => {
        setLoading(true);
        getProducts({ subject }).then(res => {
            setProducts(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [subject]);

    const breakpointColumnsObj = {
        default: 4,
        1100: 3,
        700: 2,
        500: 1
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Header */}
            <section className={`bg-gradient-to-br ${meta.gradient} mx-4 rounded-3xl py-24 px-8 text-white relative overflow-hidden`}>
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-white/70 text-xs font-black uppercase tracking-widest hover:text-white transition-colors mb-8"
                    >
                        <ArrowLeft size={14} /> Back to Home
                    </Link>
                    <h1 className="text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.9] mb-6">
                        {subject}
                    </h1>
                    <p className="text-white/80 text-lg font-medium max-w-xl mx-auto leading-relaxed">
                        {meta.description}
                    </p>
                    <div className="mt-8 inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-2">
                        <Grid3X3 size={14} />
                        <span className="text-sm font-bold">{products.length} {products.length === 1 ? 'piece' : 'pieces'}</span>
                    </div>
                </div>
            </section>

            {/* Products Grid */}
            <main className="max-w-7xl mx-auto px-4 py-20">
                {loading ? (
                    <div className="text-center py-40">
                        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-6" />
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Loading collection...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-40">
                        <p className="text-2xl font-black text-gray-300 mb-4">No pieces found</p>
                        <p className="text-gray-400">This collection is coming soon.</p>
                    </div>
                ) : (
                    <Masonry
                        breakpointCols={breakpointColumnsObj}
                        className="flex -ml-8 w-auto"
                        columnClassName="pl-8 bg-clip-padding"
                    >
                        {products.map((product, index) => (
                            <Link
                                key={product._id}
                                to={`/product/${product._id}`}
                                className="group mb-12 block animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
                                style={{ animationDelay: `${index * 80}ms` }}
                            >
                                <div className={`overflow-hidden rounded-3xl bg-gray-50 mb-6 transition-all duration-700 group-hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] group-hover:-translate-y-2 ${index % 3 === 0 ? 'aspect-[3/4]' : index % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]'}`}>
                                    <img
                                        src={product.images?.[0] || 'https://via.placeholder.com/300x400?text=No+Image'}
                                        alt={product.name}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                    />
                                </div>
                                <div className="px-2">
                                    <h3 className="font-black text-xl mb-1 uppercase tracking-tight group-hover:text-blue-600 transition-colors duration-300">{product.name}</h3>
                                    <div className="flex items-center justify-between opacity-60 group-hover:opacity-100 transition-opacity">
                                        <p className="text-xs font-bold uppercase tracking-widest">{product.subcategory || product.category}</p>
                                        <p className="font-black text-lg">₦{product.price?.toLocaleString()}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </Masonry>
                )}
            </main>
        </div>
    );
};

export default Collection;
