import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Container,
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
    FilterList,
    RestartAlt,
    Search,
    VisibilityOutlined,
} from '@mui/icons-material';
import {
    DataGrid,
    type GridColDef,
    type GridPaginationModel,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { useAuth } from '../context';
import { ROLES } from '../constants/roles';
import {
    INVOICE_DEFAULT_PAGE_SIZE,
    INVOICE_MESSAGES,
    INVOICE_ORDER_OPTIONS,
    INVOICE_SORT_FIELD_OPTIONS,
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
import { useDebounce } from '../hooks/useDebounce';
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
    const debouncedSearch = useDebounce(searchQuery, 350);
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [sortField, setSortField] = useState<InvoiceSortField>(
        INVOICE_SORT_FIELDS.CREATED_AT,
    );
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: INVOICE_DEFAULT_PAGE_SIZE,
    });

    const [generateOpen, setGenerateOpen] = useState<boolean>(false);
    const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);
    const [detailsOpen, setDetailsOpen] = useState<boolean>(false);

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

    const fetchInvoices = useCallback(async (isActive: () => boolean = () => true) => {
        setIsLoading(true);
        try {
            const response = await getInvoicesApi({
                search: debouncedSearch.trim() || undefined,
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
    }, [debouncedSearch, statusFilter, sortField, sortDirection, paginationModel]);

    useEffect(() => {
        setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
    }, [debouncedSearch]);

    useEffect(() => {
        let isMounted = true;
        void fetchInvoices(() => isMounted);
        return () => {
            isMounted = false;
        };
    }, [fetchInvoices]);

    const handleClearFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setSortField(INVOICE_SORT_FIELDS.CREATED_AT);
        setSortDirection('desc');
        setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
    };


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
        <Box
            className="flex-1 p-6 md:p-8"
            sx={{
                background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 50%, #f0fdf4 100%)',
                minHeight: '100%',
            }}
        >
            <Container maxWidth="xl" disableGutters>
                {/* Hero Banner */}
                <Box
                    sx={{
                        background: 'linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 50%, #2563eb 100%)',
                        borderRadius: '20px',
                        p: { xs: 3, md: 4 },
                        mb: 4,
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 20px 60px rgba(29, 78, 216, 0.35)',
                    }}
                >
                    <Box
                        sx={{
                            position: 'absolute',
                            top: -40,
                            right: -40,
                            width: 220,
                            height: 220,
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.06)',
                            pointerEvents: 'none',
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: -60,
                            left: '40%',
                            width: 180,
                            height: 180,
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.04)',
                            pointerEvents: 'none',
                        }}
                    />

                    <Box
                        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                        sx={{ position: 'relative', zIndex: 1 }}
                    >
                        <Box>
                            <Typography
                                variant="h4"
                                component="h1"
                                sx={{ fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}
                            >
                                {INVOICE_MESSAGES.PAGE_TITLE}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
                                {canManageInvoices
                                    ? INVOICE_MESSAGES.PAGE_SUBTITLE_MANAGER
                                    : INVOICE_MESSAGES.PAGE_SUBTITLE_AGENT}
                                {' · '}
                                {totalCount} {INVOICE_MESSAGES.TOTAL_SUBTITLE_SUFFIX}
                            </Typography>
                        </Box>

                        <Box className="flex items-center gap-2">
                            {canManageInvoices && (
                                <Button
                                    onClick={() => setGenerateOpen(true)}
                                    variant="contained"
                                    startIcon={<Add />}
                                    sx={{
                                        background: '#fff',
                                        color: '#1d4ed8',
                                        fontWeight: 700,
                                        borderRadius: '12px',
                                        px: 3,
                                        py: 1.5,
                                        textTransform: 'none',
                                        boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            background: '#eff6ff',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 12px 32px rgba(0,0,0,0.2)',
                                        },
                                    }}
                                >
                                    {INVOICE_MESSAGES.BUTTON_ADD_NEW_INVOICE}
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Box>

                {/* Search, Filter & Sort Toolbar */}
                <Box
                    sx={{
                        background: '#fff',
                        borderRadius: '20px',
                        border: '1px solid #e2e8f0',
                        p: { xs: 2, md: 3 },
                        mb: 3,
                        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                    }}
                >
                    <Box className="mb-5">
                        <Typography
                            variant="subtitle1"
                            sx={{ fontWeight: 700, color: '#0f172a', mb: 1.5 }}
                        >
                            {INVOICE_MESSAGES.SEARCH_HEADING}
                        </Typography>

                        <TextField
                            fullWidth
                            size="small"
                            placeholder={INVOICE_MESSAGES.SEARCH_PLACEHOLDER}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search className="text-slate-400" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                    className: 'rounded-xl',
                                },
                            }}
                        />
                    </Box>

                    <Box sx={{ borderTop: '1px solid #e2e8f0', pt: 2.5 }}>
                        <Box className="mb-3 flex items-center gap-2">
                            <FilterList sx={{ color: '#2563eb' }} />
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0f172a' }}>
                                {INVOICE_MESSAGES.FILTER_SORT_HEADING}
                            </Typography>
                        </Box>

                        <Box className="flex flex-col gap-3 md:flex-row md:items-center">
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label={INVOICE_MESSAGES.LABEL_STATUS}
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPaginationModel((prev) =>
                                        prev.page === 0 ? prev : { ...prev, page: 0 },
                                    );
                                }}
                            >
                                {INVOICE_STATUS_FILTER_OPTIONS.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                fullWidth
                                size="small"
                                label={INVOICE_MESSAGES.LABEL_SORT_BY}
                                value={sortField}
                                onChange={(e) => {
                                    setSortField(e.target.value as InvoiceSortField);
                                    setPaginationModel((prev) =>
                                        prev.page === 0 ? prev : { ...prev, page: 0 },
                                    );
                                }}
                            >
                                {INVOICE_SORT_FIELD_OPTIONS.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                fullWidth
                                size="small"
                                label={INVOICE_MESSAGES.LABEL_ORDER}
                                value={sortDirection}
                                onChange={(e) => {
                                    setSortDirection(e.target.value as SortDirection);
                                    setPaginationModel((prev) =>
                                        prev.page === 0 ? prev : { ...prev, page: 0 },
                                    );
                                }}
                            >
                                {INVOICE_ORDER_OPTIONS.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <Button
                                onClick={handleClearFilters}
                                variant="outlined"
                                startIcon={<RestartAlt />}
                                sx={{
                                    minWidth: { xs: '100%', md: '160px' },
                                    py: 1,
                                    borderRadius: '10px',
                                    textTransform: 'none',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {INVOICE_MESSAGES.BUTTON_CLEAR_FILTERS}
                            </Button>
                        </Box>
                    </Box>
                </Box>

                {/* DataGrid Table */}
                <Box
                    sx={{
                        background: '#fff',
                        borderRadius: '20px',
                        border: '1px solid #e2e8f0',
                        overflow: 'hidden',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                        mb: 2,
                    }}
                >
                    <Box
                        sx={{
                            '& .MuiDataGrid-root': { border: 'none', fontFamily: 'inherit' },
                            '& .MuiDataGrid-columnHeaders': {
                                background: 'linear-gradient(90deg, #f8fafc, #f1f5f9)',
                                borderBottom: '2px solid #e2e8f0',
                            },
                            '& .MuiDataGrid-columnHeaderTitle': {
                                fontWeight: 700,
                                color: '#374151',
                                fontSize: '0.78rem',
                                textTransform: 'uppercase',
                                letterSpacing: '0.06em',
                            },
                            '& .MuiDataGrid-row': {
                                transition: 'all 0.18s ease',
                                cursor: 'default',
                            },
                            '& .MuiDataGrid-row:hover': {
                                background: 'linear-gradient(90deg, #eff6ff, #f8fafc)',
                                transform: 'scale(1.001)',
                                boxShadow: '0 2px 12px rgba(37, 99, 235, 0.08)',
                            },
                            '& .MuiDataGrid-cell': {
                                borderBottom: '1px solid #f1f5f9',
                                display: 'flex',
                                alignItems: 'center',
                            },
                            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
                                outline: 'none',
                            },
                            '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                                outline: 'none',
                            },
                            '& .MuiDataGrid-footerContainer': {
                                borderTop: '1px solid #e2e8f0',
                                background: 'linear-gradient(90deg, #f8fafc, #f1f5f9)',
                            },
                            '& .MuiTablePagination-root': { color: '#64748b' },
                            '& .MuiDataGrid-virtualScroller': { minHeight: '200px' },
                        }}
                    >
                        <DataGrid
                            rows={invoices}
                            columns={columns}
                            rowCount={totalCount}
                            loading={isLoading}
                            pageSizeOptions={INVOICE_TABLE_PAGE_SIZE_OPTIONS}
                            paginationModel={paginationModel}
                            paginationMode="server"
                            onPaginationModelChange={setPaginationModel}
                            autoHeight
                            disableColumnSorting
                            disableColumnMenu
                            disableRowSelectionOnClick
                            rowHeight={72}
                            slots={{
                                loadingOverlay: () => (
                                    <Box className="h-full flex items-center justify-center p-8">
                                        <CircularProgress size={32} />
                                    </Box>
                                ),
                            }}
                        />
                    </Box>
                </Box>
            </Container>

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
