<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class TopProductsService
{
    public function getTopProducts(int $days): array
    {
        $days = in_array($days, [7, 30, 90], true)
            ? $days
            : 30;

        $end = now()->endOfDay();

        $start = now()
            ->subDays($days - 1)
            ->startOfDay();

        $baseQuery = DB::table('order_items')
            ->join(
                'orders',
                'orders.id',
                '=',
                'order_items.order_id'
            )
            ->join(
                'product_variants',
                'product_variants.id',
                '=',
                'order_items.variant_id'
            )
            ->join(
                'products',
                'products.id',
                '=',
                'product_variants.product_id'
            )
            ->whereBetween('orders.created_at', [$start, $end]);

        // Total de pedidos.
        $totalSales = (clone $baseQuery)
            ->distinct()
            ->count('orders.id');

        // Productos más vendidos.
        $products = (clone $baseQuery)
            ->select(
                'products.id',
                'products.name',
                DB::raw('COUNT(DISTINCT orders.id) as total_sales')
            )
            ->groupBy(
                'products.id',
                'products.name'
            )
            ->orderByDesc('total_sales')
            ->limit(5)
            ->get();

        return $products
            ->map(function ($product) use ($totalSales) {
                $sales = (int) $product->total_sales;

                return [
                    'id' => (int) $product->id,
                    'name' => $product->name,
                    'total_sales' => $sales,
                    'percentage' => $totalSales > 0
                        ? round(($sales / $totalSales) * 100, 1)
                        : 0,
                ];
            })
            ->values()
            ->all();
    }
}
