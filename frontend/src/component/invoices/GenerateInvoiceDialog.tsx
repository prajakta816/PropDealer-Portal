import { useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { Close, ReceiptLong } from '@mui/icons-material';
import {
    INVOICE_MESSAGES,
    type EligibleCommissionRequestItem,
} from '../../constants/invoices';
import {
    createInvoiceApi,
    getEligibleCommissionRequestsApi,
} from '../../api/invoicesApi';

interface GenerateInvoiceDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: (message: string) => void;
    onError: (message: string) => void;
}

export function GenerateInvoiceDialog({
    open,
    onClose,
    onSuccess,
    onError,
}: GenerateInvoiceDialogProps) {
    const [eligibleRequests, setEligibleRequests] = useState<
        EligibleCommissionRequestItem[]
    >([]);
    const [selectedId, setSelectedId] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        const loadEligible = async () => {
            setIsLoading(true);
            setSelectedId('');
            setValidationError(null);
            try {
                const data = await getEligibleCommissionRequestsApi();
                setEligibleRequests(data);
            } catch (err: unknown) {
                onError(
                    err instanceof Error ? err.message : INVOICE_MESSAGES.TOAST_FETCH_ERROR,
                );
            } finally {
                setIsLoading(false);
            }
        };

        loadEligible();
    }, [open, onError]);

    const selectedRequest = eligibleRequests.find((r) => r.id === selectedId);

    const handleClose = () => {
        if (isSubmitting) return;
        setSelectedId('');
        setValidationError(null);
        onClose();
    };

    const handleSubmit = async () => {
        if (!selectedId) {
            setValidationError(INVOICE_MESSAGES.VALIDATION_REQUEST_REQUIRED);
            return;
        }

        setIsSubmitting(true);
        try {
            await createInvoiceApi(selectedId);
            handleClose();
            onSuccess(INVOICE_MESSAGES.TOAST_CREATE_SUCCESS);
        } catch (err: unknown) {
            onError(
                err instanceof Error ? err.message : INVOICE_MESSAGES.TOAST_CREATE_ERROR,
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle className="flex items-center justify-between !pb-2">
                <Typography variant="h6" className="font-bold">
                    {INVOICE_MESSAGES.GENERATE_DIALOG_TITLE}
                </Typography>
                <IconButton onClick={handleClose} size="small" disabled={isSubmitting}>
                    <Close fontSize="small" />
                </IconButton>
            </DialogTitle>

            <Divider />

            <DialogContent className="!pt-4 space-y-4">
                <Typography variant="body2" color="text.secondary">
                    {INVOICE_MESSAGES.GENERATE_DIALOG_SUBTITLE}
                </Typography>

                {isLoading ? (
                    <Box className="flex justify-center py-6">
                        <CircularProgress size={28} />
                    </Box>
                ) : eligibleRequests.length === 0 ? (
                    <Alert severity="info">{INVOICE_MESSAGES.EMPTY_ELIGIBLE_REQUESTS}</Alert>
                ) : (
                    <>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label={INVOICE_MESSAGES.LABEL_SELECT_COMMISSION_REQUEST}
                            value={selectedId}
                            onChange={(e) => {
                                setSelectedId(e.target.value);
                                if (validationError) setValidationError(null);
                            }}
                            error={Boolean(validationError)}
                            helperText={validationError}
                            disabled={isSubmitting}
                        >
                            {eligibleRequests.map((req) => (
                                <MenuItem key={req.id} value={req.id}>
                                    {req.property?.title || '-'} — {req.agent?.name || '-'} (
                                    {req.amount.toLocaleString('en-IN')})
                                </MenuItem>
                            ))}
                        </TextField>

                        {selectedRequest && (
                            <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                                <Typography variant="body2">
                                    <strong>{INVOICE_MESSAGES.LABEL_PROPERTY_TITLE}:</strong>{' '}
                                    {selectedRequest.property?.title || '-'}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>{INVOICE_MESSAGES.LABEL_AGENT_NAME}:</strong>{' '}
                                    {selectedRequest.agent?.name || '-'}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>{INVOICE_MESSAGES.LABEL_BUYER_NAME}:</strong>{' '}
                                    {selectedRequest.deal?.buyer?.name || '-'}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>{INVOICE_MESSAGES.LABEL_COMMISSION_AMOUNT}:</strong>{' '}
                                    {selectedRequest.amount.toLocaleString('en-IN')} (
                                    {selectedRequest.percentage}%)
                                </Typography>
                            </Box>
                        )}
                    </>
                )}
            </DialogContent>

            <Divider />

            <DialogActions className="!px-6 !py-3">
                <Button onClick={handleClose} disabled={isSubmitting}   className="!normal-case !bg-red-600 !text-white hover:!bg-red-700"
>
                    {INVOICE_MESSAGES.BUTTON_CANCEL}
                </Button>
                <Button
                    variant="contained"
                    startIcon={<ReceiptLong />}
                    onClick={handleSubmit}
                    disabled={isLoading || isSubmitting || eligibleRequests.length === 0}
                >
                    {isSubmitting ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        INVOICE_MESSAGES.BUTTON_GENERATE
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
}