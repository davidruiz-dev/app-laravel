
import Button from '@/components/Button';
import Modal from '@/components/Modal';

interface Props {
    show: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    loading?: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function ConfirmDialog({
    show,
    title = '¿Estás seguro?',
    message,
    confirmText = 'Confirmar',
    loading = false,
    onClose,
    onConfirm,
}: Props) {
    return (
        <Modal
            show={show}
            onClose={onClose}
            title={title}
        >
            <div className="space-y-5">
                <p className="text-sm text-muted">
                    {message}
                </p>

                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="danger"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? 'Procesando...' : confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
