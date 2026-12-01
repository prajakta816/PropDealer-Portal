import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Box,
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
import { DataGrid, type GridColDef, type GridPaginationModel, type GridRenderCellParams, type GridSortModel } from '@mui/x-data-grid';
import { Refresh, Search, VisibilityOutlined } from '@mui/icons-material';
import {
    COMMISSION_DEFAULT_PAGE_SIZE,
    COMMISSION_MESSAGES,
    COMMISSION_SORT_FIELDS,
    COMMISSION_STATUS_CONFIG,
    COMMISSION_STATUS_FILTER_OPTIONS,
    COMMISSION_TABLE_PAGE_SIZE_OPTIONS,
    type CommissionRequestItem,
    type CommissionRequestStatus,
    type CommissionSortField,
} from '../constants/commissions';
import type { SortDirection } from '../constants/properties';
import { getAllCommissionRequestsApi } from '../api/commissionRequestsApi';
import { ReviewCommissionDialog } from '../component/commissions/ReviewCommissionDialog';

export function CommissionManagerListPage() {
    const [requests, setRequests] = useState<CommissionRequestItem[]>([]);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: COMMISSION_DEFAULT_PAGE_SIZE,
    });
    const [sortModel, setSortModel] = useState<GridSortModel>([
        { field: COMMISSION_SORT_FIELDS.CREATED_AT, sort: 'desc' },
    ]);

    const [selectedRequest, setSelectedRequest] = useState<CommissionRequestItem | null>(null);
    const [reviewDialogOpen, setReviewDialogOpen] = useState<boolean>(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

    const fetchRequests = useCallback(async (isActive: () => boolean = () => true) => {
        setIsLoading(true);
        try {
            const sortField = (sortModel[0]?.field as CommissionSortField) || COMMISSION_SORT_FIELDS.CREATED_AT;
            const sortDirection = (sortModel[0]?.sort as SortDirection) || 'desc';

            const response = await getAllCommissionRequestsApi({
                search: searchQuery.trim() || undefined,
                status: statusFilter !== 'all' ? (statusFilter as CommissionRequestStatus) : undefined,
                sortField,
                sortDirection,
                page: paginationModel.page + 1,
                limit: paginationModel.pageSize,
            });
            if (isActive()) {
                setRequests(response.items || []);
                setTotalCount(response.total || 0);
            }
        } catch (error: unknown) {
            if (isActive()) {
                setToastSeverity('error');
                setToastMessage(
                    error instanceof Error ? error.message : COMMISSION_MESSAGES.TOAST_FETCH_ERROR,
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
        void fetchRequests(() => isMounted);
        return () => {
            isMounted = false;
        };
    }, [fetchRequests]);

    const handleOpenReview = (request: CommissionRequestItem) => {
        setSelectedRequest(request);
        setReviewDialogOpen(true);
    };

    const handleReviewSuccess = (msg: string) => {
        setToastSeverity('success');
        setToastMessage(msg);
        fetchRequests();
    };

    const handleReviewError = (msg: string) => {
        setToastSeverity('error');
        setToastMessage(msg);
    };

    const columns: GridColDef[] = [
        {
            field: 'actions',
            headerName: COMMISSION_MESSAGES.COL_ACTIONS,
            width: 90,
            sortable: false,
            align: 'center',
            headerAlign: 'center',
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                return (
                    <Tooltip title={COMMISSION_MESSAGES.TOOLTIP_VIEW_DETAILS} arrow>
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenReview(item)}
                        >
                            <VisibilityOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                );
            },
        },
        {
            field: 'property',
            headerName: COMMISSION_MESSAGES.COL_PROPERTY,
            flex: 1.4,
            minWidth: 180,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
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
            headerName: COMMISSION_MESSAGES.COL_AGENT,
            flex: 1.1,
            minWidth: 150,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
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
            field: 'buyer',
            headerName: COMMISSION_MESSAGES.COL_BUYER,
            flex: 1.1,
            minWidth: 150,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                return (
                    <Box className="flex flex-col py-1">
                        <Typography variant="body2">
                            {item.deal?.buyer?.name || '-'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {item.deal?.buyer?.email || '-'}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            field: 'dealPrice',
            headerName: COMMISSION_MESSAGES.COL_DEAL_PRICE,
            flex: 0.9,
            minWidth: 120,
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                const price = item.deal?.dealPrice || 0;
                return (
                    <Typography variant="body2" className="font-semibold">
                        {price.toLocaleString('en-IN')}
                    </Typography>
                );
            },
        },
        {
            field: COMMISSION_SORT_FIELDS.AMOUNT,
            headerName: COMMISSION_MESSAGES.COL_AMOUNT,
            flex: 1,
            minWidth: 140,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                return (
                    <Typography variant="body2" className="font-bold text-indigo-700">
                        {item.amount.toLocaleString('en-IN')}
                    </Typography>
                );
            },
        },
        {
            field: COMMISSION_SORT_FIELDS.PERCENTAGE,
            headerName: COMMISSION_MESSAGES.COL_PERCENTAGE,
            flex: 0.8,
            minWidth: 100,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                return (
                    <Typography variant="body2">
                        {item.percentage}%
                    </Typography>
                );
            },
        },
        {
            field: COMMISSION_SORT_FIELDS.STATUS,
            headerName: COMMISSION_MESSAGES.COL_STATUS,
            flex: 0.9,
            minWidth: 110,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
                const config = COMMISSION_STATUS_CONFIG[item.status];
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
            field: COMMISSION_SORT_FIELDS.CREATED_AT,
            headerName: COMMISSION_MESSAGES.COL_CREATED_AT,
            flex: 1.1,
            minWidth: 140,
            renderCell: (params: GridRenderCellParams) => {
                const item = params.row as CommissionRequestItem;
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
                        {COMMISSION_MESSAGES.MANAGER_PAGE_TITLE}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {COMMISSION_MESSAGES.MANAGER_PAGE_SUBTITLE}
                    </Typography>
                </Box>
                <IconButton onClick={() => void fetchRequests()} title="Refresh requests">
                    <Refresh />
                </IconButton>
            </Box>

            {/* Filter and Search Bar */}
            <Card variant="outlined" className="p-4">
                <Box className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <Box className="md:col-span-2">
                        <TextField
                            fullWidth
                            size="small"
                            placeholder={COMMISSION_MESSAGES.SEARCH_PLACEHOLDER}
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
                        label={COMMISSION_MESSAGES.LABEL_STATUS}
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPaginationModel((prev) => ({ ...prev, page: 0 }));
                        }}
                    >
                        {COMMISSION_STATUS_FILTER_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Box>
            </Card>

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
                        rows={requests}
                        columns={columns}
                        rowCount={totalCount}
                        loading={isLoading}
                        pageSizeOptions={COMMISSION_TABLE_PAGE_SIZE_OPTIONS}
                        paginationModel={paginationModel}
                        paginationMode="server"
                        onPaginationModelChange={setPaginationModel}
                        sortingMode="server"
                        sortModel={sortModel}
                        onSortModelChange={setSortModel}
                        autoHeight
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

            <ReviewCommissionDialog
                open={reviewDialogOpen}
                onClose={() => setReviewDialogOpen(false)}
                request={selectedRequest}
                onSuccess={handleReviewSuccess}
                onError={handleReviewError}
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