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
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import { Close, DeleteOutlined, WarningAmber } from '@mui/icons-material';

import {
  BUYER_DIALOG_MODES,
  BUYER_MESSAGES,
  type BuyerDialogMode,
} from '../../constants/buyers';
import {
  createBuyerApi,
  updateBuyerApi,
  deleteBuyerApi,
  type BuyerItem,
} from '../../api/buyersApi';
import { validateName, validateEmail } from '../../utils/validation';

interface BuyerDialogProps {
  open: boolean;
  mode: BuyerDialogMode | null;
  item: BuyerItem | null;
  onClose: () => void;
  onSuccess: (item?: BuyerItem) => void;
}

export function BuyerDialog({
  open,
  mode,
  item,
  onClose,
  onSuccess,
}: BuyerDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isViewMode = mode === BUYER_DIALOG_MODES.VIEW;

  useEffect(() => {
    if (!open) return;

    if (
      (mode === BUYER_DIALOG_MODES.EDIT ||
        mode === BUYER_DIALOG_MODES.VIEW) &&
      item
    ) {
      setName(item.name);
      setEmail(item.email);
    } else {
      setName('');
      setEmail('');
    }

    setNameError(null);
    setEmailError(null);
    setErrorMessage(null);
  }, [open, mode, item]);

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isViewMode) {
      onClose();
      return;
    }

    setNameError(null);
    setEmailError(null);
    setErrorMessage(null);

    const nameValidationError = validateName(name);
    const emailValidationError = validateEmail(email);

    if (nameValidationError || emailValidationError) {
      setNameError(nameValidationError);
      setEmailError(emailValidationError);
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === BUYER_DIALOG_MODES.CREATE) {
        const created = await createBuyerApi({
          name: name.trim(),
          email: email.trim().toLowerCase(),
        });
        onSuccess(created);
      } else if (mode === BUYER_DIALOG_MODES.EDIT && item) {
        const updated = await updateBuyerApi(item.id, {
          name: name.trim(),
          email: email.trim().toLowerCase(),
        });
        onSuccess(updated);
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : BUYER_MESSAGES.GENERIC_ERROR,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
    if (mode === BUYER_DIALOG_MODES.CREATE) return BUYER_MESSAGES.DIALOG_TITLE_CREATE;
    if (mode === BUYER_DIALOG_MODES.EDIT) return BUYER_MESSAGES.DIALOG_TITLE_EDIT;
    return BUYER_MESSAGES.DIALOG_TITLE_VIEW;
  };

  const getSubtitle = () => {
    if (mode === BUYER_DIALOG_MODES.CREATE) return BUYER_MESSAGES.DIALOG_SUBTITLE_CREATE;
    if (mode === BUYER_DIALOG_MODES.EDIT) return BUYER_MESSAGES.DIALOG_SUBTITLE_EDIT;
    return BUYER_MESSAGES.DIALOG_SUBTITLE_VIEW;
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <Box>
          <Typography
            variant="h6"
            className="!font-bold !text-slate-900"
          >
            {getTitle()}
          </Typography>
          <Typography variant="caption" className="!text-slate-500">
            {getSubtitle()}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent className="px-6 py-5">
        {errorMessage && (
          <Alert severity="error" className="!mb-4 !rounded-xl">
            {errorMessage}
          </Alert>
        )}

        <Box
          component="form"
          id="buyer-dialog-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 pt-2"
        >
            <Box>
              <Typography className="!mb-1.5 !text-sm !font-semibold !text-slate-700">
                Full Name {!isViewMode && <span className="text-rose-500">*</span>}
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. name surname"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(null);
                  if (errorMessage) setErrorMessage(null);
                }}
                error={Boolean(nameError)}
                helperText={nameError}
                disabled={isSubmitting || isViewMode}
                slotProps={{
                  input: { className: 'rounded-xl' },
                }}
              />
            </Box>

            <Box>
              <Typography className="!mb-1.5 !text-sm !font-semibold !text-slate-700">
                {BUYER_MESSAGES.LABEL_EMAIL_ADDRESS} {!isViewMode && <span className="text-rose-500">*</span>}
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                placeholder={BUYER_MESSAGES.PLACEHOLDER_EMAIL}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                  if (errorMessage) setErrorMessage(null);
                }}
                error={Boolean(emailError)}
                helperText={emailError}
                disabled={isSubmitting || isViewMode}
                slotProps={{
                  input: { className: 'rounded-xl' },
                }}
              />
            </Box>

            {isViewMode && item && (
              <Box className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <Box className="flex justify-between">
                  <Typography variant="caption" className="!font-semibold !text-slate-500 uppercase">
                    {BUYER_MESSAGES.LABEL_CREATED_BY}
                  </Typography>
                  <Typography variant="body2" className="!text-slate-800">
                    {item.createdBy?.name ?? '—'}
                  </Typography>
                </Box>

                <Box className="flex justify-between">
                  <Typography variant="caption" className="!font-semibold !text-slate-500 uppercase">
                    {BUYER_MESSAGES.LABEL_CREATED_DATE}
                  </Typography>
                  <Typography variant="body2" className="!text-slate-800">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Typography>
                </Box>

                <Box className="flex justify-between">
                  <Typography variant="caption" className="!font-semibold !text-slate-500 uppercase">
                    {BUYER_MESSAGES.LABEL_LAST_UPDATED}
                  </Typography>
                  <Typography variant="body2" className="!text-slate-800">
                    {new Date(item.updatedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        {isViewMode ? (
          <Button
            onClick={handleClose}
            className="!normal-case !bg-red-600 !text-white hover:!bg-red-700"
            sx={{ px: 3, borderRadius: 2, fontWeight: 700 }}
          >
            {BUYER_MESSAGES.BUTTON_CLOSE}
          </Button>
        ) : (
          <>
            <Button
              onClick={handleClose}
              disabled={isSubmitting}
              className="!normal-case !bg-red-600 !text-white hover:!bg-red-700"
            >
              {BUYER_MESSAGES.BUTTON_CANCEL}
            </Button>
            <Button
              type="submit"
              form="buyer-dialog-form"
              variant="contained"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : undefined
              }
              sx={{ px: 3, borderRadius: 2, fontWeight: 700, textTransform: 'none' }}
            >
              {isSubmitting
                ? mode === BUYER_DIALOG_MODES.CREATE
                  ? BUYER_MESSAGES.BUTTON_ADDING
                  : BUYER_MESSAGES.BUTTON_SAVING
                : mode === BUYER_DIALOG_MODES.CREATE
                  ? BUYER_MESSAGES.BUTTON_ADD_BUYER
                  : BUYER_MESSAGES.BUTTON_SAVE_CHANGES}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

