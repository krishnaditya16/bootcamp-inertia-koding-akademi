<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render("product/index", [
            "data" => Product::with("category")->get()
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render("product/form", [
            'categories' => Category::all()
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            "category_id" => "required|exists:categories,id",
            "name" => "required|string|max:255",
            "description" => "required|string",
            "company" => "required|string|max:255",
            "price" => "required|min:0",
            "stock" => "required|min:0",
            "image" => "nullable|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048",
        ]);

        DB::transaction(function () use ($validated, $request) {
            if ($request->hasFile('image')) {
                $validated['image'] = $request->file('image')->store('products', 'public');
            }

            Product::create($validated);
        });

        return redirect()->route("products.index");
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $product = Product::findOrFail($id);

        return Inertia::render("product/form", [
            "product" => $product,
            'categories' => Category::all()
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            "category_id" => "required|exists:categories,id",
            "name" => "required|string|max:255",
            "description" => "required|string",
            "company" => "required|string|max:255",
            "price" => "required|min:0",
            "stock" => "required|min:0",
            "image" => "nullable|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048",
        ]);

        DB::transaction(function () use ($validated, $id, $request) {
            $product = Product::findOrFail($id);

            if ($request->hasFile('image')) {
                if ($product->image) {
                    Storage::disk('public')->delete($product->image);
                }
                
                $validated['image'] = $request->file('image')->store('products', 'public');
            } else {
                $validated['image'] = $product->image;
            }

            $product->update($validated);
        });

        return redirect()->route("products.index");
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        DB::transaction(function () use ($id) {
            $product = Product::findOrFail($id);

            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }

            $product->delete();
        });
    }
}
