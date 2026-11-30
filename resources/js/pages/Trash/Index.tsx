import { router } from "@inertiajs/react";
import { useState } from "react";
import {
    Trash2,
    RotateCcw,
} from "lucide-react";
import Layout from "@/layouts/Layout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/Table";
import Button from "@/components/Button";
import { formatDateTime } from "@/utils/date";
import { Card, CardContent } from "@/components/Card";

interface TrashRecord {
    id: number;
    type: string;
    type_label: string;
    name: string;
    deleted_at: string;
}

interface Props {
    records: TrashRecord[];
    filters: {
        type: string;
    };
}

export default function Index({ records, filters }: Props) {
    const [selected, setSelected] = useState<TrashRecord | null>(null);
    const [action, setAction] = useState<"restore" | "delete" | null>(null);

    const filterOptions = [
        { value: "all", label: "Todos" },
        { value: "customers", label: "Clientes" },
        { value: "categories", label: "Categorías" },
        { value: "products", label: "Productos" },
        { value: "expenses", label: "Gastos" },
        { value: "orders", label: "Pedidos" },
    ];

    const changeFilter = (type: string) => {
        router.get(
            '/trash',
            { type },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openConfirmation = (
        record: TrashRecord,
        type: "restore" | "delete"
    ) => {
        setSelected(record);
        setAction(type);
    };

    const executeAction = () => {
        if (!selected || !action) return;

        const url = action === "restore"
            ? `/trash/${selected.type}/${selected.id}/restore`
            : `/trash/${selected.type}/${selected.id}/destroy`;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setSelected(null);
                setAction(null);
            },
        };

        if (action === "restore") {
            router.patch(url, {}, options);
        } else {
            router.delete(url, options);
        }
    };

    return (
        <Layout title="Papelera">
            <div className="space-y-6">

                <div>
                    <h1 className="text-xl md:text-3xl font-semibold">
                        Papelera
                    </h1>
                    <p className="text-sm md:text-base text-muted">
                        Administra los registros eliminados.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {filterOptions.map(option => (
                        <Button
                            key={option.value}
                            onClick={() => changeFilter(option.value)}

                            variant={filters.type === option.value
                                ? "primary"
                                : "outline"}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>

                <div className="overflow-hidden">

                    <div className="py-4">
                        <h2 className="font-semibold">
                            Registros eliminados
                        </h2>
                    </div>

                    {records.length === 0 ? (

                        <Card>
                            <CardContent>
                                <div className="py-16 text-center">
                                    <Trash2 className="mx-auto mb-3 text-muted-foreground" size={32} />
                                    <p className="font-medium">
                                        La papelera está vacía
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Aquí aparecerán los registros eliminados.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                    ) : (

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Registro</TableHead>
                                    <TableHead>Módulo</TableHead>
                                    <TableHead>Fecha de eliminación</TableHead>
                                    <TableHead>Acciones</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {records.map(record => (
                                    <TableRow key={`${record.type}-${record.id}`}>
                                        <TableCell>
                                            {record.name}
                                        </TableCell>

                                        <TableCell>
                                            {record.type_label}
                                        </TableCell>

                                        <TableCell className="text-muted">
                                            {formatDateTime(record.deleted_at)}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    onClick={() => openConfirmation(record, "restore")}
                                                >
                                                    <RotateCcw size={15} />
                                                    Restaurar
                                                </Button>

                                                {/* <button
                                                    onClick={() => openConfirmation(record, "delete")}
                                                    className="rounded-lg border p-2 text-destructive hover:bg-destructive/10"
                                                    aria-label="Eliminar definitivamente"
                                                >
                                                    <Trash2 size={16}/>
                                                </button> */}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}

                </div>

                {selected && action && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-xl">

                            <h2 className="text-lg font-semibold">
                                {action === "restore"
                                    ? "¿Restaurar registro?"
                                    : "¿Eliminar definitivamente?"}
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                {action === "restore"
                                    ? `Se restaurará "${selected.name}" y volverá a estar disponible.`
                                    : `Se eliminará permanentemente "${selected.name}". Esta acción no se puede deshacer.`}
                            </p>

                            <div className="mt-6 flex justify-end gap-2">
                                <Button
                                    onClick={() => {
                                        setSelected(null);
                                        setAction(null);
                                    }}
                                    variant="outline"
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    onClick={executeAction}
                                    variant={action === "delete"
                                        ? "danger"
                                        : "primary"}
                                >
                                    {action === "restore"
                                        ? "Restaurar"
                                        : "Eliminar definitivamente"}
                                </Button>
                            </div>

                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
}