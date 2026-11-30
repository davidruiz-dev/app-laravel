<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Expense;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TrashController extends Controller
{
    public function index(Request $request)
    {
        $type = $request->input('type', 'all');

        $models = [
            'customers' => [
                'model' => Customer::class,
                'label' => 'Cliente',
            ],
            'products' => [
                'model' => Product::class,
                'label' => 'Producto',
            ],
            'expenses' => [
                'model' => Expense::class,
                'label' => 'Gasto',
            ],
            'categories' => [
                'model' => Category::class,
                'label' => 'Categoría',
            ],
            'orders' => [
                'model' => Order::class,
                'label' => 'Pedidos',
            ],
        ];

        abort_unless(
            $type === 'all' || isset($models[$type]),
            404
        );

        $types = $type === 'all'
            ? array_keys($models)
            : [$type];

        $records = collect();

        foreach ($types as $key) {
            $config = $models[$key];

            $items = $config['model']::onlyTrashed()
                ->get()
                ->map(fn($item) => [
                    'id' => $item->id,
                    'type' => $key,
                    'type_label' => $config['label'],
                    'name' => match ($key) {
                        'customers' => $item->full_name,
                        'products' => $item->name,
                        'expenses' => $item->description,
                        'categories' => $item->name,
                        'orders' => $item->id,
                    },
                    'deleted_at' => $item->deleted_at,
                ]);

            $records = $records->concat($items);
        }

        $records = $records
            ->sortByDesc('deleted_at')
            ->values();

        return Inertia::render('Trash/Index', [
            'records' => $records,
            'filters' => [
                'type' => $type,
            ],
        ]);
    }

    public function restore(string $type, int $id)
    {
        $models = [
            'customers' => Customer::class,
            'products' => Product::class,
            'expenses' => Expense::class,
            'categories' => Category::class,
        ];

        abort_unless(isset($models[$type]), 404);

        $model = $models[$type];

        $record = $model::onlyTrashed()->findOrFail($id);

        $record->restore();

        return back()->with(
            'success',
            'El registro se restauró correctamente.'
        );
    }
}
