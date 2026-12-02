import { Form, Link } from '@inertiajs/react';

interface Product {
    id: number;
    name: string;
    price: string | number;
    image: string;
}

interface Props {
    products: Product[];
}

export default function Index({ products }: Props) {
    return (
        <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
            <div className="mx-auto max-w-6xl">
                <header className="mb-8 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Catalog</p>
                        <h1 className="mt-2 text-4xl font-bold tracking-tight">Products</h1>
                        <p className="mt-2 text-slate-500">Manage product details and image paths.</p>
                    </div>
                    <Link href="/products/create" className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700">
                        Add product
                    </Link>
                </header>

                {products.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
                        <h2 className="text-xl font-semibold">No products yet</h2>
                        <p className="mt-2 text-slate-500">Add your first product to get started.</p>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((product) => (
                            <article key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="aspect-[4/3] bg-slate-100">
                                    <img src={`/storage/${product.image}`} alt={product.name} className="h-full w-full object-cover" />
                                </div>
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <h2 className="text-lg font-semibold">{product.name}</h2>
                                        <p className="whitespace-nowrap font-bold text-indigo-700">${Number(product.price).toFixed(2)}</p>
                                    </div>
                                    <p className="mt-2 truncate text-sm text-slate-400" title={product.image}>{product.image}</p>
                                    <div className="mt-5 flex items-center justify-between">
                                        <Link href={`/products/${product.id}/edit`} className="font-semibold text-indigo-600 hover:text-indigo-800">Edit</Link>
                                        <Form action={`/products/${product.id}`} method="delete">
                                            {({ processing }) => (
                                                <button type="submit" disabled={processing} className="font-semibold text-rose-600 hover:text-rose-800 disabled:opacity-50">
                                                    {processing ? 'Deleting…' : 'Delete'}
                                                </button>
                                            )}
                                        </Form>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
