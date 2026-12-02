import { useMemo, useState } from "react";
import { Search, Phone, ChevronRight, Wallet } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/Table";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/Card";
import Input from "@/components/Input";
import { formatPhone, maskedPhone } from "@/utils/phone.util";
import { Link } from "@inertiajs/react";
import Button from "@/components/Button";

export interface PendingCustomer {
    id: number;
    full_name: string;
    phone: string;
    pending_orders: number;
    pending_amount: number;
}

interface Props {
    customers: PendingCustomer[];
    onSelectCustomer?: (customer: PendingCustomer) => void;
}

export default function PendingPaymentsTable({
    customers = [],
    onSelectCustomer,
}: Props) {
    const [search, setSearch] = useState("");

    const filteredCustomers = useMemo(() => {
        const term = search.toLowerCase().trim();

        return customers.filter((customer) =>
            customer.full_name.toLowerCase().includes(term) ||
            customer.phone.includes(term)
        );
    }, [customers, search]);

    const totalPending = customers.reduce(
        (total, customer) => total + customer.pending_amount,
        0
    );

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat("es-PE", {
            style: "currency",
            currency: "PEN",
        }).format(amount);

    return (
        <div className="space-y-4">
            {/* Resumen */}
            <div className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-50 p-3">
                        <Wallet className="h-5 w-5 text-orange-600" />
                    </div>

                    <div>
                        <p className="text-sm ">
                            Total pendiente por cobrar
                        </p>

                        <p className="text-2xl font-semibold">
                            {formatCurrency(totalPending)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Tabla */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="font-semibold">
                                Pagos pendientes
                            </h3>
                            <p className="text-sm text-muted">
                                Clientes con saldos por cobrar
                            </p>
                        </div>

                        <div className="w-full sm:w-64">


                            <Input
                                leftIcon={<Search className="h-4 w-4 text-muted" />}
                                type="text"
                                placeholder="Buscar cliente..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    Cliente
                                </TableHead>
                                <TableHead>
                                    Pedidos pendientes
                                </TableHead>
                                <TableHead>
                                    Saldo pendiente
                                </TableHead>
                                <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {filteredCustomers.map((customer) => (
                                <TableRow
                                    key={customer.id}
                                    className="transition-colors hover:bg-gray-50"
                                >
                                    <TableCell>
                                        <div className="font-medium">
                                            {customer.full_name}
                                        </div>

                                        <div className="mt-1 flex items-center gap-1 text-xs text-muted">
                                            <Phone className="h-3 w-3" />
                                            {maskedPhone(customer.phone)}
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700">
                                            {customer.pending_orders}
                                        </span>
                                    </TableCell>

                                    <TableCell>
                                        {formatCurrency(customer.pending_amount)}
                                    </TableCell>

                                    <TableCell>
                                        <Link href={`/customers/${customer.id}`}>
                                            <Button
                                                type="button"
                                                variant="outline"
                                            >
                                                Ver
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </Link>

                                    </TableCell>
                                </TableRow>
                            ))}

                            {filteredCustomers.length === 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="px-5 py-12 text-center text-muted"
                                    >
                                        {search
                                            ? "No se encontraron clientes."
                                            : "No hay pagos pendientes."}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
                <CardFooter>
                    <div className="text-xs text-muted">
                        {filteredCustomers.length} de {customers.length} clientes
                    </div>
                </CardFooter>


            </Card>
        </div>
    );
}
