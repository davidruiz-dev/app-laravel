<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class PendingPaymentsService
{
    public function getPendingPayments(): array
    {
        $payments = DB::table('payments')
            ->select(
                'order_id',
                DB::raw('SUM(amount) as total_paid')
            )
            ->groupBy('order_id');

        // Clientes con pedidos que tienen saldo pendiente.
        $customers = DB::table('customers')
            ->join(
                'orders',
                'orders.customer_id',
                '=',
                'customers.id'
            )
            ->leftJoinSub(
                $payments,
                'payments',
                function ($join) {
                    $join->on(
                        'payments.order_id',
                        '=',
                        'orders.id'
                    );
                }
            )
            ->whereRaw(
                'orders.total > COALESCE(payments.total_paid, 0)'
            )
            ->select(
                'customers.id',
                'customers.full_name',
                'customers.phone'
            )
            ->selectRaw(
                'COUNT(orders.id) as pending_orders'
            )
            ->selectRaw(
                'SUM(orders.total - COALESCE(payments.total_paid, 0)) as pending_amount'
            )
            ->groupBy(
                'customers.id',
                'customers.full_name',
                'customers.phone'
            )
            ->orderByDesc('pending_amount')
            ->get();

        return $customers->map(function ($customer) {
            return [
                'id' => (int) $customer->id,
                'full_name' => $customer->full_name,
                'phone' => $customer->phone,
                'pending_orders' => (int) $customer->pending_orders,
                'pending_amount' => round(
                    (float) $customer->pending_amount,
                    2
                ),
            ];
        })->all();
    }
}
