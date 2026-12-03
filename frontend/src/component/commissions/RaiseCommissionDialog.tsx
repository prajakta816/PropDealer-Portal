import { useState, useEffect, type FormEvent } from 'react';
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
    Grid,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from '@mui/material';
import { Close, CurrencyRupee, Percent } from '@mui/icons-material';
import {
    COMMISSION_MESSAGES,
} from '../../constants/commissions';
import type { Property } from '../../constants/properties';
import type { Deal } from '../../constants/deals';
import { createCommissionRequestApi } from '../../api/commissionRequestsApi';

interface RaiseCommissionDialogProps {
    open: boolean;
    onClose: () => void;
    property: Property | null;
    deal: Deal | null;
    onSuccess: () => void;
}

export function RaiseCommissionDialog({
    open,
    onClose,
    property,
    deal,
    onSuccess,
}: RaiseCommissionDialogProps) {
    const [amount, setAmount] = useState<string>('');
    const [percentage, setPercentage] = useState<string>('');
    const [activeInput, setActiveInput] = useState<'amount' | 'percentage' | null>(null);

    const [amountError, setAmountError] = useState<string | null>(null);
    const [percentageError, setPercentageError] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // reset form when new deal comes in
    useEffect(() => {
        if (open) {
            setAmount('');
            setPercentage('');
            setActiveInput(null);
            setAmountError(null);
            setPercentageError(null);
            setApiError(null);
            setIsSubmitting(false);
        }
    }, [open, deal]);

    const dealPrice = deal?.dealPrice || 0;

    // when user types amount, auto-calculate percentage
    const handleAmountChange = (value: string) => {
        setAmount(value);
        setAmountError(null);
        setPercentageError(null);

        if (value === '') {
            setActiveInput(null);
            setPercentage('');
            return;
        }

        setActiveInput('amount');
        const numericAmount = Number(value);
        if (!isNaN(numericAmount) && dealPrice > 0) {
            const calculatedPercentage = ((numericAmount / dealPrice) * 100).toFixed(2);
            setPercentage(calculatedPercentage);
        }
    };

    // when user types percentage, auto-calculate amount
    const handlePercentageChange = (value: string) => {
        setPercentage(value);
        setAmountError(null);
        setPercentageError(null);

        if (value === '') {
            setActiveInput(null);
            setAmount('');
            return;
        }

        setActiveInput('percentage');
        const numericPercentage = Number(value);
        if (!isNaN(numericPercentage) && dealPrice > 0) {
            const calculatedAmount = Math.round((numericPercentage / 100) * dealPrice);
            setAmount(calculatedAmount.toString());
        }
    };

    const validate = (): boolean => {
        let isValid = true;
        const numericAmount = Number(amount);
        const numericPercentage = Number(percentage);

        if (!amount || isNaN(numericAmount)) {
            setAmountError(COMMISSION_MESSAGES.VALIDATION_AMOUNT_REQUIRED);
            isValid = false;
        } else if (numericAmount <= 0) {
            setAmountError(COMMISSION_MESSAGES.VALIDATION_AMOUNT_POSITIVE);
            isValid = false;
        } else if (numericAmount > dealPrice) {
            setAmountError(COMMISSION_MESSAGES.VALIDATION_AMOUNT_EXCEEDS_DEAL);
            isValid = false;
        }

        if (!percentage || isNaN(numericPercentage)) {
            setPercentageError(COMMISSION_MESSAGES.VALIDATION_PERCENTAGE_REQUIRED);
            isValid = false;
        } else if (numericPercentage <= 0 || numericPercentage > 100) {
            setPercentageError(COMMISSION_MESSAGES.VALIDATION_PERCENTAGE_RANGE);
            isValid = false;
        }

        return isValid;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!deal || !validate()) return;

        try {
            setIsSubmitting(true);
            setApiError(null);

            await createCommissionRequestApi({
                dealId: deal.id,
                amount: Math.round(Number(amount)),
                percentage: Number(Number(percentage).toFixed(2)),
            });

            onSuccess();
            onClose();
        } catch (err: unknown) {
            setApiError(
                err instanceof Error ? err.message : COMMISSION_MESSAGES.TOAST_CREATE_ERROR,
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!property || !deal) return null;

    return (
        <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle className="flex items-center justify-between !pb-2">
                <Box>
                    <Typography variant="h6" className="font-bold">
                        {COMMISSION_MESSAGES.RAISE_DIALOG_TITLE}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {COMMISSION_MESSAGES.RAISE_DIALOG_SUBTITLE}
                    </Typography>
                </Box>
                <IconButton onClick={onClose} disabled={isSubmitting} size="small">
                    <Close fontSize="small" />
                </IconButton>
            </DialogTitle>

            <Divider />

            <form onSubmit={handleSubmit}>
                <DialogContent className="!pt-4 space-y-4">
                    {apiError && (
                        <Alert severity="error" onClose={() => setApiError(null)}>
                            {apiError}
                        </Alert>
                    )}

                    <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <Typography variant="subtitle2" color="primary" className="font-bold">
                            {COMMISSION_MESSAGES.SECTION_DEAL_DETAILS}
                        </Typography>

                        <Grid container spacing={1.5}>
                            <Grid size={6}>
                                <Typography variant="caption" color="text.secondary">
                                    {COMMISSION_MESSAGES.LABEL_PROPERTY_TITLE}
                                </Typography>
                                <Typography variant="body2" className="font-semibold">
                                    {property.title}
                                </Typography>
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="text.secondary">
                                    {COMMISSION_MESSAGES.LABEL_CLOSED_DEAL_PRICE}
                                </Typography>
                                <Typography variant="body2" className="font-semibold text-emerald-700">
                                    {dealPrice.toLocaleString('en-IN')}
                                </Typography>
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="text.secondary">
                                    {COMMISSION_MESSAGES.LABEL_BUYER_NAME}
                                </Typography>
                                <Typography variant="body2">
                                    {deal.buyer?.name || '-'}
                                </Typography>
                            </Grid>

                            <Grid size={6}>
                                <Typography variant="caption" color="text.secondary">
                                    {COMMISSION_MESSAGES.LABEL_BUYER_EMAIL}
                                </Typography>
                                <Typography variant="body2">
                                    {deal.buyer?.email || '-'}
                                </Typography>
                            </Grid>
                        </Grid>
                    </Box>

                    <Box className="space-y-3 pt-2">
                        <Typography variant="subtitle2" className="font-bold">
                            {COMMISSION_MESSAGES.SECTION_COMMISSION_INPUT}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" className="block">
                            {COMMISSION_MESSAGES.HELPER_MUTUAL_INPUT}
                        </Typography>

                        <TextField
                            label={COMMISSION_MESSAGES.LABEL_ENTER_AMOUNT}
                            type="number"
                            fullWidth
                            value={amount}
                            onChange={(e) => handleAmountChange(e.target.value)}
                            disabled={isSubmitting || activeInput === 'percentage'}
                            error={Boolean(amountError)}
                            helperText={amountError}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <CurrencyRupee fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <TextField
                            label={COMMISSION_MESSAGES.LABEL_ENTER_PERCENTAGE}
                            type="number"
                            fullWidth
                            value={percentage}
                            onChange={(e) => handlePercentageChange(e.target.value)}
                            disabled={isSubmitting || activeInput === 'amount'}
                            error={Boolean(percentageError)}
                            helperText={percentageError}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Percent fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                    </Box>
                </DialogContent>

                <Divider />

                <DialogActions className="!px-6 !py-4">
                    <Button onClick={onClose} disabled={isSubmitting} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700">
                        {COMMISSION_MESSAGES.BUTTON_CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmitting || (!amount && !percentage)}
                        startIcon={
                            isSubmitting ? <CircularProgress size={16} color="inherit" /> : null
                        }
                    >
                        {isSubmitting
                            ? COMMISSION_MESSAGES.BUTTON_SUBMITTING
                            : COMMISSION_MESSAGES.BUTTON_SUBMIT}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}