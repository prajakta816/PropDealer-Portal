import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    IconButton,
    TextField,
    Typography,
} from '@mui/material';
import { CheckCircleOutlined, Close, PaymentsOutlined } from '@mui/icons-material';
import {
    INVOICE_MESSAGES,
    INVOICE_STATUS,
    INVOICE_STATUS_CONFIG,
    type InvoiceItem,
} from '../../constants/invoices';
import { markInvoicePaidApi } from '../../api/invoicesApi';

interface InvoiceDetailsDialogProps {
    open: boolean;
    onClose: () => void;
    invoice: InvoiceItem | null;
    canManagePayments: boolean;
    onSuccess: (message: string) => void;
    onError: (message: string) => void;
}

export function InvoiceDetailsDialog({
    open,
    onClose,
    invoice,
    canManagePayments,
    onSuccess,
    onError,
}: InvoiceDetailsDialogProps) {
    const [isPaying, setIsPaying] = useState(false);
    const [paymentReference, setPaymentReference] = useState('');
    const [refError, setRefError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!invoice) return null;

    const statusConfig = INVOICE_STATUS_CONFIG[invoice.status];
    const isPending = invoice.status === INVOICE_STATUS.PENDING;
    const isPaid = invoice.status === INVOICE_STATUS.PAID;

    const handleClose = () => {
        if (isSubmitting) return;
        setIsPaying(false);
        setPaymentReference('');
        setRefError(null);
        onClose();
    };

    const handleConfirmPayment = async () => {
        if (!paymentReference.trim()) {
            setRefError(INVOICE_MESSAGES.VALIDATION_PAYMENT_REFERENCE_REQUIRED);
            return;
        }

        setIsSubmitting(true);
        try {
            await markInvoicePaidApi(invoice.id, paymentReference.trim());
            handleClose();
            onSuccess(INVOICE_MESSAGES.TOAST_PAY_SUCCESS);
        } catch (err: unknown) {
            onError(
                err instanceof Error ? err.message : INVOICE_MESSAGES.TOAST_PAY_ERROR,
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle className="flex items-center justify-between !pb-2">
                <Box className="flex items-center gap-2">
                    <Typography variant="h6" className="font-bold">
                        {INVOICE_MESSAGES.DETAILS_DIALOG_TITLE}
                    </Typography>
                    <Chip
                        size="small"
                        label={statusConfig.label}
                        color={statusConfig.color}
                        sx={{ fontWeight: 600 }}
                    />
                </Box>
                <IconButton onClick={handleClose} size="small" disabled={isSubmitting}>
                    <Close fontSize="small" />
                </IconButton>
            </DialogTitle>

            <Divider />

            <DialogContent className="!pt-4 space-y-4">
                {/* 1. Invoice Info */}
                <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <Typography variant="subtitle2" color="primary" className="font-bold">
                        {INVOICE_MESSAGES.SECTION_INVOICE_INFO}
                    </Typography>
                    <Grid container spacing={1.5}>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_INVOICE_NUMBER}
                            </Typography>
                            <Typography variant="body2" className="font-bold">
                                {invoice.invoiceNumber}
                            </Typography>
                        </Grid>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_GENERATED_DATE}
                            </Typography>
                            <Typography variant="body2">
                                {new Date(invoice.createdAt).toLocaleString()}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>

                {/* 2. Property Details */}
                <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <Typography variant="subtitle2" color="primary" className="font-bold">
                        {INVOICE_MESSAGES.SECTION_PROPERTY_INFO}
                    </Typography>
                    <Grid container spacing={1.5}>
                        <Grid size={12}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_PROPERTY_TITLE}
                            </Typography>
                            <Typography variant="body2" className="font-semibold">
                                {invoice.property?.title || '-'}
                            </Typography>
                        </Grid>
                        <Grid size={8}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_PROPERTY_ADDRESS}
                            </Typography>
                            <Typography variant="body2">
                                {invoice.property?.address || '-'}
                            </Typography>
                        </Grid>
                        <Grid size={4}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_BASE_PRICE}
                            </Typography>
                            <Typography variant="body2" className="font-semibold">
                                {(invoice.property?.basePrice || 0).toLocaleString('en-IN')}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>

                {/* 3. Deal Details */}
                <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <Typography variant="subtitle2" color="primary" className="font-bold">
                        {INVOICE_MESSAGES.SECTION_DEAL_INFO}
                    </Typography>
                    <Grid container spacing={1.5}>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_BUYER_NAME}
                            </Typography>
                            <Typography variant="body2" className="font-semibold">
                                {invoice.deal?.buyer?.name || '-'}
                            </Typography>
                        </Grid>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_CLOSED_PRICE}
                            </Typography>
                            <Typography variant="body2" className="font-bold text-emerald-700">
                                {(invoice.deal?.dealPrice || 0).toLocaleString('en-IN')}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>

                {/* 4. Commission Details */}
                <Box className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 space-y-2">
                    <Typography variant="subtitle2" color="indigo.main" className="font-bold">
                        {INVOICE_MESSAGES.SECTION_COMMISSION_INFO}
                    </Typography>
                    <Grid container spacing={1.5}>
                        <Grid size={12}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_AGENT_NAME}
                            </Typography>
                            <Typography variant="body2" className="font-semibold">
                                {invoice.agent?.name || '-'}
                            </Typography>
                        </Grid>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_COMMISSION_AMOUNT}
                            </Typography>
                            <Typography variant="h6" className="font-bold text-indigo-900">
                                {invoice.amount.toLocaleString('en-IN')}
                            </Typography>
                        </Grid>
                        <Grid size={6}>
                            <Typography variant="caption" color="text.secondary">
                                {INVOICE_MESSAGES.LABEL_COMMISSION_PERCENTAGE}
                            </Typography>
                            <Typography variant="h6" className="font-bold text-indigo-900">
                                {invoice.commissionRequest?.percentage ?? '-'}%
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>

                {/* 5. Payment Details (once Paid) */}
                {isPaid && (
                    <Alert severity="success" icon={<CheckCircleOutlined />}>
                        <Typography variant="subtitle2" className="font-bold">
                            {INVOICE_MESSAGES.SECTION_PAYMENT_INFO}
                        </Typography>
                        <Typography variant="body2" className="mt-1">
                            <strong>{INVOICE_MESSAGES.LABEL_PAYMENT_REFERENCE}:</strong>{' '}
                            {invoice.paymentReference || '-'}
                        </Typography>
                        {invoice.paidAt && (
                            <Typography variant="caption" color="text.secondary" className="block mt-1">
                                {INVOICE_MESSAGES.LABEL_PAID_DATE}:{' '}
                                {new Date(invoice.paidAt).toLocaleString()}
                            </Typography>
                        )}
                        {invoice.paidBy && (
                            <Typography variant="caption" color="text.secondary" className="block">
                                {INVOICE_MESSAGES.LABEL_PAID_BY}: {invoice.paidBy.name}
                            </Typography>
                        )}
                    </Alert>
                )}

                {/* 6. Mark as Paid Input (only Pending + Manager/Admin) */}
                {canManagePayments && isPending && isPaying && (
                    <Box className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-2">
                        <Typography variant="subtitle2" className="font-bold">
                            {INVOICE_MESSAGES.LABEL_PAYMENT_REFERENCE}
                        </Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            placeholder={INVOICE_MESSAGES.LABEL_PAYMENT_REFERENCE_PLACEHOLDER}
                            value={paymentReference}
                            onChange={(e) => {
                                setPaymentReference(e.target.value);
                                if (refError) setRefError(null);
                            }}
                            error={Boolean(refError)}
                            helperText={refError}
                            disabled={isSubmitting}
                        />
                    </Box>
                )}
            </DialogContent>

            <Divider />

            <DialogActions className="!px-6 !py-3 flex justify-between">
                <Button onClick={handleClose} disabled={isSubmitting} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700">
                    {INVOICE_MESSAGES.BUTTON_CLOSE}
                </Button>

                {canManagePayments && isPending && (
                    <Box className="flex items-center gap-2">
                        {!isPaying ? (
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={<PaymentsOutlined />}
                                onClick={() => setIsPaying(true)}
                            >
                                {INVOICE_MESSAGES.BUTTON_MARK_AS_PAID}
                            </Button>
                        ) : (
                            <>
                                <Button
                                    onClick={() => {
                                        setIsPaying(false);
                                        setPaymentReference('');
                                        setRefError(null);
                                    }}
                                    disabled={isSubmitting}
                                    className="!normal-case !bg-red-600 !text-white hover:!bg-red-700"
                                >
                                    {INVOICE_MESSAGES.BUTTON_CANCEL}
                                </Button>
                                <Button
                                    variant="contained"
                                    color="success"
                                    onClick={handleConfirmPayment}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <CircularProgress size={20} color="inherit" />
                                    ) : (
                                        INVOICE_MESSAGES.BUTTON_CONFIRM_PAYMENT
                                    )}
                                </Button>
                            </>
                        )}
                    </Box>
                )}
            </DialogActions>
        </Dialog>
    );
}