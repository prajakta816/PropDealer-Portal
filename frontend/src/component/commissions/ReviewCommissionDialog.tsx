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
import { CheckCircleOutlined, Close, HighlightOff } from '@mui/icons-material';
import {
  COMMISSION_MESSAGES,
  COMMISSION_REQUEST_STATUS,
  COMMISSION_STATUS_CONFIG,
  type CommissionRequestItem,
} from '../../constants/commissions';
import { reviewCommissionRequestApi } from '../../api/commissionRequestsApi';

interface ReviewCommissionDialogProps {
  open: boolean;
  onClose: () => void;
  request: CommissionRequestItem | null;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function ReviewCommissionDialog({
  open,
  onClose,
  request,
  onSuccess,
  onError,
}: ReviewCommissionDialogProps) {

  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionComment, setRejectionComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!request) return null;

  const statusConfig = COMMISSION_STATUS_CONFIG[request.status];
  const dealPrice = request.deal?.dealPrice || 0;
  const basePrice = request.property?.basePrice || 0;
  const isActive = request.status === COMMISSION_REQUEST_STATUS.ACTIVE;

  const handleClose = () => {
    if (isSubmitting) return;
    setIsRejecting(false);
    setRejectionComment('');
    setCommentError(null);
    onClose();
  };

  const handleApprove = async () => {
    setIsSubmitting(true);
    try {
      await reviewCommissionRequestApi(request.id, {
        action: COMMISSION_REQUEST_STATUS.APPROVED,
      });
      handleClose();
      onSuccess(COMMISSION_MESSAGES.TOAST_APPROVE_SUCCESS);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : COMMISSION_MESSAGES.TOAST_REVIEW_ERROR;
      onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartReject = () => {
    setIsRejecting(true);
    setCommentError(null);
  };

  const handleCancelReject = () => {
    setIsRejecting(false);
    setRejectionComment('');
    setCommentError(null);
  };

  const handleConfirmReject = async () => {
    if (!rejectionComment.trim()) {
      setCommentError(COMMISSION_MESSAGES.VALIDATION_REJECTION_COMMENT_REQUIRED);
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewCommissionRequestApi(request.id, {
        action: COMMISSION_REQUEST_STATUS.REJECTED,
        comment: rejectionComment.trim(),
      });
      handleClose();
      onSuccess(COMMISSION_MESSAGES.TOAST_REJECT_SUCCESS);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : COMMISSION_MESSAGES.TOAST_REVIEW_ERROR;
      onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle className="flex items-center justify-between !pb-2">
        <Box className="flex items-center gap-2">
          <Typography variant="h6" className="font-bold">
            {COMMISSION_MESSAGES.REVIEW_DIALOG_TITLE}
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

        {/* Closed Deal & Agent Details Card */}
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
                {COMMISSION_MESSAGES.COL_BUYER}
              </Typography>
              <Typography variant="body2" className="font-semibold">
                {request.deal?.buyer?.name || '-'}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                Agent
              </Typography>
              <Typography variant="body2" className="font-semibold">
                {request.agent?.name || '-'}
              </Typography>
            </Grid>

            <Grid size={6}>
              <Typography variant="caption" color="text.secondary">
                Agent Email
              </Typography>
              <Typography variant="body2">
                {request.agent?.email || '-'}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Commission Request Information Card */}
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

        {/* Existing Rejection Info (if already rejected) */}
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

        {/* Existing Approval Info (if already approved) */}
        {request.status === COMMISSION_REQUEST_STATUS.APPROVED && (
          <Alert severity="success" icon={<CheckCircleOutlined />}>
            <Typography variant="subtitle2" className="font-bold">
              {COMMISSION_MESSAGES.LABEL_COMMISSION_APPROVED}
            </Typography>
            {request.reviewedBy && (
              <Typography variant="caption" color="text.secondary" className="block mt-1">
                {COMMISSION_MESSAGES.LABEL_REVIEWED_BY}: {request.reviewedBy.name}
              </Typography>
            )}
          </Alert>
        )}

        {/* Rejection Form Input (when rejecting an Active request) */}
        {isActive && isRejecting && (
          <Box className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-2">
            <Typography variant="subtitle2" color="error" className="font-bold">
              {COMMISSION_MESSAGES.LABEL_REJECTION_COMMENT}
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder={COMMISSION_MESSAGES.LABEL_REJECTION_COMMENT_PLACEHOLDER}
              value={rejectionComment}
              onChange={(e) => {
                setRejectionComment(e.target.value);
                if (commentError) setCommentError(null);
              }}
              error={Boolean(commentError)}
              helperText={commentError}
              disabled={isSubmitting}
            />
          </Box>
        )}
      </DialogContent>

      <Divider />

      <DialogActions className="!px-6 !py-3 flex justify-between">
        <Button onClick={handleClose} disabled={isSubmitting} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700">
          {COMMISSION_MESSAGES.BUTTON_CLOSE}
        </Button>

        {isActive && (
          <Box className="flex items-center gap-2">
            {!isRejecting ? (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<HighlightOff />}
                  onClick={handleStartReject}
                  disabled={isSubmitting}
                >
                  {COMMISSION_MESSAGES.BUTTON_REJECT}
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleOutlined />}
                  onClick={handleApprove}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    COMMISSION_MESSAGES.BUTTON_APPROVE
                  )}
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleCancelReject} disabled={isSubmitting} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700">
                  {COMMISSION_MESSAGES.BUTTON_CANCEL}
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleConfirmReject}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    COMMISSION_MESSAGES.BUTTON_CONFIRM_REJECT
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












