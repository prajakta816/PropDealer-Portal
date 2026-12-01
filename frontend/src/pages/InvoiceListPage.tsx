import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    IconButton,
    InputAdornment,
    MenuItem,
    Snackbar,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import {
    Add,
    Refresh,
    Search,
    VisibilityOutlined,
} from '@mui/icons-material';
import {
    DataGrid,
    type GridColDef,
    type GridPaginationModel,
    type GridRenderCellParams,
    type GridSortModel,
} from '@mui/x-data-grid';
import { useAuth } from '../context';
import { ROLES } from '../constants/roles';
import {
    INVOICE_DEFAULT_PAGE_SIZE,
    INVOICE_MESSAGES,
    INVOICE_SORT_FIELDS,
    INVOICE_STATUS_CONFIG,
    INVOICE_STATUS_FILTER_OPTIONS,
    INVOICE_TABLE_PAGE_SIZE_OPTIONS,
    type InvoiceItem,
    type InvoiceSortField,
    type InvoiceStatus,
} from '../constants/invoices';
import type { SortDirection } from '../constants/properties';
import { getInvoicesApi } from '../api/invoicesApi';
import { GenerateInvoiceDialog } from '../component/invoices/GenerateInvoiceDialog';
import { InvoiceDetailsDialog } from '../component/invoices/InvoiceDetailsDialog';

export function InvoiceListPage() {
    const { user } = useAuth();
    const canManageInvoices =
        user?.role === ROLES.ADMIN || user?.role === ROLES.COMMISSION_MANAGER;

    const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: INVOICE_DEFAULT_PAGE_SIZE,
    });
    const [sortModel, setSortModel] = useState<GridSortModel>([
        { field: INVOICE_SORT_FIELDS.CREATED_AT, sort: 'desc' },
    ]);

    const [generateOpen, setGenerateOpen] = useState<boolean>(false);
    const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);
    const [detailsOpen, setDetailsOpen] = useState<boolean>(false);

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

    const fetchInvoices = useCallback(async (isActive: () => boolean = () => true) => {
        setIsLoading(true);
        try {
            const sortField =
                (sortModel[0]?.field as InvoiceSortField) || INVOICE_SORT_FIELDS.CREATED_AT;
            const sortDirection = (sortModel[0]?.sort as SortDirection) || 'desc';

            const response = await getInvoicesApi({
                search: searchQuery.trim() || undefined,
                status:
                    statusFilter !== 'all' ? (statusFilter as InvoiceStatus) : undefined,
                sortField,
                sortDirection,
                page: paginationModel.page + 1,
                limit: paginationModel.pageSize,
            });
            if (isActive()) {
                setInvoices(response.items || []);
                setTotalCount(response.total || 0);
            }
        } catch (error: unknown) {
            if (isActive()) {
                setToastSeverity('error');
                setToastMessage(
                    error instanceof Error ? error.message : INVOICE_MESSAGES.TOAST_FETCH_ERROR,
                );
            }
        } finally {
            if (isActive()) {
                setIsLoading(false);
            }
        }
    }, [searchQuery, statusFilter, paginationModel, sortModel]);

    useEffect(() => {
        let isMounted = true;
        void fetchInvoices(() => isMounted);
        return () => {
            isMounted = false;
        };
    }, [fetchInvoices]);

    const handleActionSuccess = (msg: string) => {
        setToastSeverity('success');
        setToastMessage(msg);
        fetchInvoices();
    };

    const handleActionError = (msg: string) => {
        setToastSeverity('error');
        setToastMessage(msg);
    };

    const columns: GridColDef[] = [
        {
            field: 'actions',
            headerName: INVOICE_MESSAGES.COL_ACTIONS,
            width: 90,
            sortable: false,
            align: 'center',
            headerAlign: 'center',
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Tooltip title={INVOICE_MESSAGES.TOOLTIP_VIEW_DETAILS} arrow>
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={() => {
                                setSelectedInvoice(item);
                                setDetailsOpen(true);
                            }}
                        >
                            <VisibilityOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                );
            },
        },
        {
            field: INVOICE_SORT_FIELDS.INVOICE_NUMBER,
            headerName: INVOICE_MESSAGES.COL_INVOICE_NUMBER,
            flex: 1.1,
            minWidth: 160,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Typography variant="body2" className="font-bold text-slate-800">
                        {item.invoiceNumber}
                    </Typography>
                );
            },
        },
        {
            field: 'property',
            headerName: INVOICE_MESSAGES.COL_PROPERTY,
            flex: 1.4,
            minWidth: 180,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Box className="flex flex-col py-1">
                        <Typography variant="body2" className="font-semibold">
                            {item.property?.title || '-'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {item.property?.address || '-'}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            field: 'agent',
            headerName: INVOICE_MESSAGES.COL_AGENT,
            flex: 1.1,
            minWidth: 150,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Box className="flex flex-col py-1">
                        <Typography variant="body2" className="font-medium">
                            {item.agent?.name || '-'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {item.agent?.email || '-'}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            field: INVOICE_SORT_FIELDS.AMOUNT,
            headerName: INVOICE_MESSAGES.COL_AMOUNT,
            flex: 1,
            minWidth: 140,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Typography variant="body2" className="font-bold text-indigo-700">
                        {item.amount.toLocaleString('en-IN')}
                    </Typography>
                );
            },
        },
        {
            field: INVOICE_SORT_FIELDS.STATUS,
            headerName: INVOICE_MESSAGES.COL_STATUS,
            flex: 0.8,
            minWidth: 110,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                const config = INVOICE_STATUS_CONFIG[item.status];
                return (
                    <Chip
                        size="small"
                        label={config?.label || item.status}
                        color={config?.color || 'default'}
                        sx={{ fontWeight: 600 }}
                    />
                );
            },
        },
        {
            field: INVOICE_SORT_FIELDS.CREATED_AT,
            headerName: INVOICE_MESSAGES.COL_CREATED_AT,
            flex: 1,
            minWidth: 130,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as InvoiceItem;
                return (
                    <Typography variant="caption">
                        {new Date(item.createdAt).toLocaleDateString()}
                    </Typography>
                );
            },
        },
    ];

    return (
        <Box className="space-y-6">
            {/* Page Header */}
            <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <Box>
                    <Typography variant="h5" className="font-bold tracking-tight">
                        {INVOICE_MESSAGES.PAGE_TITLE}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {canManageInvoices
                            ? INVOICE_MESSAGES.PAGE_SUBTITLE_MANAGER
                            : INVOICE_MESSAGES.PAGE_SUBTITLE_AGENT}
                    </Typography>
                </Box>

                <Box className="flex items-center gap-2">
                    {canManageInvoices && (
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() => setGenerateOpen(true)}
                        >
                            {INVOICE_MESSAGES.BUTTON_GENERATE_INVOICE}
                        </Button>
                    )}
                    <IconButton
                        onClick={() => void fetchInvoices()}
                        title={INVOICE_MESSAGES.TOOLTIP_REFRESH}
                    >
                        <Refresh />
                    </IconButton>
                </Box>
            </Box>

            {/* Filter & Search Bar */}
            <Card variant="outlined" className="p-4">
                <Box className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <Box className="md:col-span-2">
                        <TextField
                            fullWidth
                            size="small"
                            placeholder={INVOICE_MESSAGES.SEARCH_PLACEHOLDER}
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPaginationModel((prev) => ({ ...prev, page: 0 }));
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                    </Box>

                    <TextField
                        select
                        fullWidth
                        size="small"
                        label={INVOICE_MESSAGES.LABEL_STATUS}
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPaginationModel((prev) => ({ ...prev, page: 0 }));
                        }}
                    >
                        {INVOICE_STATUS_FILTER_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Box>
            </Card>

            {/* DataGrid Table */}
            <Card variant="outlined">
                <DataGrid
                    rows={invoices}
                    columns={columns}
                    rowCount={totalCount}
                    loading={isLoading}
                    pageSizeOptions={INVOICE_TABLE_PAGE_SIZE_OPTIONS}
                    paginationModel={paginationModel}
                    paginationMode="server"
                    onPaginationModelChange={setPaginationModel}
                    sortingMode="server"
                    sortModel={sortModel}
                    onSortModelChange={setSortModel}
                    autoHeight
                    disableRowSelectionOnClick
                    slots={{
                        loadingOverlay: () => (
                            <Box className="h-full flex items-center justify-center p-8">
                                <CircularProgress size={32} />
                            </Box>
                        ),
                    }}
                    sx={{
                        border: 'none',
                        '& .MuiDataGrid-cell': {
                            display: 'flex',
                            alignItems: 'center',
                        },
                    }}
                />
            </Card>

            {/* Dialogs */}
            {canManageInvoices && (
                <GenerateInvoiceDialog
                    open={generateOpen}
                    onClose={() => setGenerateOpen(false)}
                    onSuccess={handleActionSuccess}
                    onError={handleActionError}
                />
            )}

            <InvoiceDetailsDialog
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                invoice={selectedInvoice}
                canManagePayments={canManageInvoices}
                onSuccess={handleActionSuccess}
                onError={handleActionError}
            />

            {/* Toast Feedback */}
            <Snackbar
                open={Boolean(toastMessage)}
                autoHideDuration={4000}
                onClose={() => setToastMessage(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    severity={toastSeverity}
                    onClose={() => setToastMessage(null)}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {toastMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
}