import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import { Close, HighlightOff } from '@mui/icons-material';
import {
  COMMISSION_MESSAGES,
  COMMISSION_REQUEST_STATUS,
  COMMISSION_STATUS_CONFIG,
  type CommissionRequestItem,
} from '../../constants/commissions';

interface CommissionDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  request: CommissionRequestItem | null;
}

export function CommissionDetailsDialog({
  open,
  onClose,
  request,
}: CommissionDetailsDialogProps) {
  if (!request) return null;

  const statusConfig = COMMISSION_STATUS_CONFIG[request.status];
  const dealPrice = request.deal?.dealPrice || 0;
  const basePrice = request.property?.basePrice || 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className="flex items-center justify-between !pb-2">
        <Box className="flex items-center gap-2">
          <Typography variant="h6" className="font-bold">
            {COMMISSION_MESSAGES.VIEW_DIALOG_TITLE}
          </Typography>
          <Chip
            size="small"
            label={statusConfig.label}
            color={statusConfig.color}
            sx={{ fontWeight: 600 }}
          />
        </Box>
        <IconButton onClick={onClose} size="small">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="!pt-4 space-y-4">
        {/* Basic Property Details Card */}
        <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <Typography variant="subtitle2" color="primary" className="font-bold">
            {COMMISSION_MESSAGES.SECTION_PROPERTY_DETAILS}
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={12}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_PROPERTY_TITLE}
              </Typography>
              <Typography variant="body2" className="font-semibold">
                {request.property?.title || '-'}
              </Typography>
            </Grid>

            <Grid size={8}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_PROPERTY_ADDRESS}
              </Typography>
              <Typography variant="body2">
                {request.property?.address || '-'}
              </Typography>
            </Grid>

            <Grid size={4}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_BASE_PRICE}
              </Typography>
              <Typography variant="body2" className="font-semibold">
                {basePrice.toLocaleString('en-IN')}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Closed Deal Details Card */}
        <Box className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <Typography variant="subtitle2" color="primary" className="font-bold">
            {COMMISSION_MESSAGES.SECTION_DEAL_DETAILS}
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_CLOSED_DEAL_PRICE}
              </Typography>
              <Typography variant="body2" className="font-bold text-emerald-700">
                {dealPrice.toLocaleString('en-IN')}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_STATUS}
              </Typography>
              <Typography variant="body2" className="font-semibold">
                {request.deal?.status || 'Closed'}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_BUYER_NAME}
              </Typography>
              <Typography variant="body2">
                {request.deal?.buyer?.name || '-'}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_BUYER_EMAIL}
              </Typography>
              <Typography variant="body2">
                {request.deal?.buyer?.email || '-'}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Commission Request Information */}
        <Box className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 space-y-2">
          <Typography variant="subtitle2" color="indigo.main" className="font-bold">
            {COMMISSION_MESSAGES.SECTION_COMMISSION_INPUT}
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_REQUESTED_AMOUNT}
              </Typography>
              <Typography variant="h6" className="font-bold text-indigo-900">
                {request.amount.toLocaleString('en-IN')}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_REQUESTED_PERCENTAGE}
              </Typography>
              <Typography variant="h6" className="font-bold text-indigo-900">
                {request.percentage}%
              </Typography>
            </Grid>

            <Grid size={12}>
              <Typography variant="caption" color="text.secondary">
                {COMMISSION_MESSAGES.LABEL_SUBMITTED_ON}
              </Typography>
              <Typography variant="body2">
                {new Date(request.createdAt).toLocaleString()}
              </Typography>
            </Grid>
          </Grid>
        </Box>
        {request.status === COMMISSION_REQUEST_STATUS.REJECTED && request.rejectionComment && (
          <Alert severity="error" icon={<HighlightOff />}>
            <Typography variant="subtitle2" className="font-bold">
              {COMMISSION_MESSAGES.LABEL_REJECTION_REASON}:
            </Typography>
            <Typography variant="body2">{request.rejectionComment}</Typography>
            {request.reviewedBy && (
              <Typography variant="caption" color="text.secondary" className="block mt-1">
                {COMMISSION_MESSAGES.LABEL_REVIEWED_BY}: {request.reviewedBy.name}
              </Typography>
            )}
          </Alert>
        )}

      </DialogContent>

      <Divider />

      <DialogActions className="!px-6 !py-3">
        <Button onClick={onClose} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700" sx={{ px: 3 }}>
          {COMMISSION_MESSAGES.BUTTON_CLOSE}
        </Button>
      </DialogActions>
    </Dialog>
  );
}