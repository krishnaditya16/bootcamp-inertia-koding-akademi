<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class OrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render("order/index", [
            "data" => Order::with('user', 'items', 'items.product')->get()
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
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
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function payOrder(Request $request)
    {
        $request->validate([
            'address' => ['required', 'string'],
            'phone' => ['required', 'string'],
            'postal_code' => ['required', 'string'],
            'products.*.id' => ['required', 'exists:products,id'],
            'products.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        DB::beginTransaction();

        try {
            $order = Order::create([
                'user_id' => $request->user()->id,
                'address' => $request->address,
                'phone' => $request->phone,
                'postal_code' => $request->postal_code,
            ]);

            $total = 0;

            foreach ($request->products as $productData) {
                $product = Product::find($productData['id']);

                if ($product->stock < $productData['quantity']) {
                    throw new Exception("Product product with ID {$product->id} is out of stock.");
                }

                $product->decrement('stock', $productData['quantity']);

                $price = $product->price * $productData['quantity'];

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $productData['quantity'],
                    'price' => $price,
                ]);

                $total += $price;
            }

            $order->update(['total' => $total]);

            // Reuse existing invoice if available
            if ($order->url) {
                DB::commit();
                return Inertia::location($order->url);
            }

            $apiKey = env('XENDIT_API_KEY');

            $payload = [
                'external_id'      => (string) $order->id,
                'description'      => "Invoice for order {$order->id}",
                'amount'           => $order->total,
                'invoice_duration' => 172800, // 2 days
                'currency'         => 'IDR',
                'reminder_time'    => 1,
            ];

            // Direct CURL usage for full control over API behavior
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://api.xendit.co/v2/invoices');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Authorization: Basic ' . base64_encode($apiKey . ':'),
            ]);

            $response = curl_exec($ch);

            if (curl_errno($ch)) {
                throw new Exception('Curl error: ' . curl_error($ch));
            }

            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if (!in_array($httpCode, [200, 201])) {
                $errorResponse = json_decode($response, true);
                $message = $errorResponse['message'] ?? 'Failed to create invoice';
                throw new Exception($message);
            }

            $result = json_decode($response, true);

            $order->update(['url' => $result['invoice_url']]);

            DB::commit();

            return Inertia::location($result['invoice_url']);
        } catch (Exception $e) {
            DB::rollBack();
            return back()->with('error', $e->getMessage());
        }
    }
}
