import { Form, Link } from '@inertiajs/react';

interface Product {
    id: number;
    name: string;
    price: string | number;
    image: string;
}

export default function Edit({ product }: { product: Product }) {
    return (
        <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
            <div className="mx-auto max-w-2xl">
                <Link href="/products" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">← Products</Link>
                <h1 className="mt-5 text-3xl font-bold tracking-tight">Edit product</h1>
                <p className="mt-2 text-slate-500">Update the product details or choose a replacement image.</p>
                <Form action={`/products/${product.id}`} method="put" className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                    {({ errors, processing }) => (
                        <>
                            <Field label="Name" name="name" defaultValue={product.name} error={errors.name} />
                            <Field label="Price" name="price" type="number" defaultValue={product.price} error={errors.price} />
                            <div>
                                <span className="mb-2 block text-sm font-semibold">Current image</span>
                                <img src={`/storage/${product.image}`} alt={product.name} className="mb-4 h-40 w-full rounded-xl bg-slate-100 object-cover" />
                                <Field label="Replace image" name="image" type="file" error={errors.image} />
                            </div>
                            <div className="flex items-center justify-end gap-4 pt-2">
                                <Link href="/products" className="font-semibold text-slate-500">Cancel</Link>
                                <button disabled={processing} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                                    {processing ? 'Saving…' : 'Save changes'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </main>
    );
}

function Field({ label, name, error, defaultValue, type = 'text' }: { label: string; name: string; error?: string; defaultValue?: string | number; type?: string }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold">{label}</span>
            <input name={name} type={type} accept={type === 'file' ? 'image/*' : undefined} defaultValue={defaultValue} step={type === 'number' ? '0.01' : undefined} min={type === 'number' ? '0' : undefined} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-semibold file:text-indigo-700" />
            {error && <span className="mt-2 block text-sm text-rose-600">{error}</span>}
        </label>
    );
}
