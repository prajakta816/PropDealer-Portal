import { useEffect, useState, type FormEvent } from 'react';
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
    IconButton,
    TextField,
    Typography,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { useAuth } from '../../context';
import { updateProfileApi } from '../../api/authApi';
import { PROFILE_MESSAGES } from '../../constants/profile';


interface EditProfileDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: (message: string) => void;
}

export function EditProfileDialog({ open, onClose, onSuccess }: EditProfileDialogProps) {
    const { user, updateUser } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!open || !user) return;
        setName(user.name);
        setEmail(user.email);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrorMessage(null);
    }, [open, user]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!name.trim()) {
            setErrorMessage(PROFILE_MESSAGES.VALIDATION_NAME_REQUIRED);
            return;
        }
        if (!email.trim()) {
            setErrorMessage(PROFILE_MESSAGES.VALIDATION_EMAIL_REQUIRED);
            return;
        }
        if (newPassword) {
            if (!currentPassword) {
                setErrorMessage(PROFILE_MESSAGES.VALIDATION_CURRENT_PASSWORD_REQUIRED);
                return;
            }
            if (newPassword.length < 8) {
                setErrorMessage(PROFILE_MESSAGES.VALIDATION_PASSWORD_LENGTH);
                return;
            }
            if (newPassword !== confirmPassword) {
                setErrorMessage(PROFILE_MESSAGES.VALIDATION_PASSWORD_MISMATCH);
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const response = await updateProfileApi({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                ...(newPassword ? { currentPassword, newPassword } : {}),
            });
            updateUser(response.data);
            onSuccess(PROFILE_MESSAGES.SUCCESS_UPDATED);
            onClose();
        } catch (err: unknown) {
            setErrorMessage(
                err instanceof Error ? err.message : PROFILE_MESSAGES.GENERIC_ERROR,
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle className="flex items-center justify-between border-b border-slate-100">
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {PROFILE_MESSAGES.TITLE}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {PROFILE_MESSAGES.SUBTITLE}
                    </Typography>
                </Box>
                <IconButton onClick={onClose} disabled={isSubmitting} size="small">
                    <Close fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent className="!px-6 !py-5">
                {errorMessage && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {errorMessage}
                    </Alert>
                )}

                <Box component="form" id="edit-profile-form" onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
                    <TextField
                        label={PROFILE_MESSAGES.LABEL_NAME}
                        placeholder={PROFILE_MESSAGES.PLACEHOLDER_NAME}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        size="small"
                        fullWidth
                        required
                    />
                    <TextField
                        label={PROFILE_MESSAGES.LABEL_EMAIL}
                        placeholder={PROFILE_MESSAGES.PLACEHOLDER_EMAIL}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        size="small"
                        fullWidth
                        required
                    />
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'inline', mr: 1 }}>
                            {PROFILE_MESSAGES.LABEL_ROLE}
                        </Typography>
                        <Chip label={user?.role ?? ''} size="small" color="primary" />
                    </Box>

                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 1 }}>
                        {PROFILE_MESSAGES.SECTION_CHANGE_PASSWORD}
                    </Typography>
                    <TextField
                        label={PROFILE_MESSAGES.LABEL_CURRENT_PASSWORD}
                        placeholder={PROFILE_MESSAGES.PLACEHOLDER_CURRENT_PASSWORD}
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        size="small"
                        fullWidth
                    />
                    <TextField
                        label={PROFILE_MESSAGES.LABEL_NEW_PASSWORD}
                        placeholder={PROFILE_MESSAGES.PLACEHOLDER_NEW_PASSWORD}
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        size="small"
                        fullWidth
                    />
                    <TextField
                        label={PROFILE_MESSAGES.LABEL_CONFIRM_PASSWORD}
                        placeholder={PROFILE_MESSAGES.PLACEHOLDER_CONFIRM_PASSWORD}
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        size="small"
                        fullWidth
                    />
                </Box>
            </DialogContent>

            <DialogActions className="!px-6 !pb-5">
                <Button onClick={onClose} disabled={isSubmitting} className="!normal-case !bg-red-600 !text-white hover:!bg-red-700">
                    {PROFILE_MESSAGES.BUTTON_CANCEL}
                </Button>
                <Button
                    type="submit"
                    form="edit-profile-form"
                    variant="contained"
                    disabled={isSubmitting}
                    startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
                >
                    {isSubmitting ? PROFILE_MESSAGES.BUTTON_SAVING : PROFILE_MESSAGES.BUTTON_SAVE}
                </Button>
            </DialogActions>
        </Dialog>
    );
}