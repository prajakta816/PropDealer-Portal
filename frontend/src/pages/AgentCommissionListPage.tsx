import { useState, useEffect, useCallback } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  RestartAlt,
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
import {
  COMMISSION_MESSAGES,
  COMMISSION_STATUS_CONFIG,
  COMMISSION_STATUS_FILTER_OPTIONS,
  COMMISSION_TABLE_PAGE_SIZE_OPTIONS,
  COMMISSION_DEFAULT_PAGE_SIZE,
  type CommissionRequestItem,
  type CommissionRequestStatus,
  type CommissionSortField,
} from '../constants/commissions';
import type { SortDirection } from '../constants/properties';
import { getMyCommissionRequestsApi } from '../api/commissionRequestsApi';
import { CommissionDetailsDialog } from '../component/commissions/CommissionDetailsDialog';

export function AgentCommissionListPage() {
  const [requests, setRequests] = useState<CommissionRequestItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: COMMISSION_DEFAULT_PAGE_SIZE,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([
    { field: 'createdAt', sort: 'desc' },
  ]);

  const [viewDialogOpen, setViewDialogOpen] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<CommissionRequestItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const fetchRequests = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      setIsLoading(true);
      const sortField = (sortModel[0]?.field as CommissionSortField) || 'createdAt';
      const sortDirection = (sortModel[0]?.sort as SortDirection) || 'desc';
      const response = await getMyCommissionRequestsApi({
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

  const handleOpenView = (request: CommissionRequestItem) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPaginationModel({ page: 0, pageSize: COMMISSION_DEFAULT_PAGE_SIZE });
  };

  const columns: GridColDef[] = [
    {
      field: 'actions',
      headerName: COMMISSION_MESSAGES.COL_ACTIONS,
      width: 100,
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
              onClick={() => handleOpenView(item)}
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
      flex: 1.5,
      minWidth: 200,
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
      field: 'buyer',
      headerName: COMMISSION_MESSAGES.COL_BUYER,
      flex: 1.2,
      minWidth: 160,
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
      flex: 1,
      minWidth: 140,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const item = params.row as CommissionRequestItem;
        const price = item.deal?.dealPrice || 0;
        return (
          <Typography variant="body2" className="font-medium">
            {price.toLocaleString('en-IN')}
          </Typography>
        );
      },
    },
    {
      field: 'amount',
      headerName: COMMISSION_MESSAGES.COL_AMOUNT,
      flex: 1.1,
      minWidth: 150,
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
      field: 'percentage',
      headerName: COMMISSION_MESSAGES.COL_PERCENTAGE,
      width: 120,
      renderCell: (params: GridRenderCellParams) => {
        const item = params.row as CommissionRequestItem;
        return (
          <Typography variant="body2" className="font-semibold">
            {item.percentage}%
          </Typography>
        );
      },
    },
    {
      field: 'status',
      headerName: COMMISSION_MESSAGES.COL_STATUS,
      width: 130,
      renderCell: (params: GridRenderCellParams) => {
        const item = params.row as CommissionRequestItem;
        const config = COMMISSION_STATUS_CONFIG[item.status];
        return (
          <Chip
            size="small"
            label={config.label}
            color={config.color}
            sx={{ fontWeight: 600 }}
          />
        );
      },
    },
    {
      field: 'createdAt',
      headerName: COMMISSION_MESSAGES.COL_CREATED_AT,
      flex: 1,
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => {
        const item = params.row as CommissionRequestItem;
        return (
          <Typography variant="body2" color="text.secondary">
            {new Date(item.createdAt).toLocaleDateString()}
          </Typography>
        );
      },
    },
  ];

  return (
    <Container maxWidth="xl" className="py-8">
      {/* Page Header */}
      <Box className="mb-6">
        <Typography variant="h4" className="font-bold tracking-tight text-slate-900">
          {COMMISSION_MESSAGES.AGENT_PAGE_TITLE}
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-1">
          {COMMISSION_MESSAGES.AGENT_PAGE_SUBTITLE}
        </Typography>
      </Box>
      {/* Search & Filter Bar */}
      <Box className="bg-white p-4 rounded-xl border border-slate-200 mb-6 flex flex-wrap items-center gap-4 shadow-sm">
        <TextField
          size="small"
          placeholder={COMMISSION_MESSAGES.SEARCH_PLACEHOLDER}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ minWidth: 320, flex: 1 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>{COMMISSION_MESSAGES.LABEL_STATUS}</InputLabel>
          <Select
            label={COMMISSION_MESSAGES.LABEL_STATUS}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {COMMISSION_STATUS_FILTER_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<RestartAlt />}
          onClick={handleResetFilters}
          sx={{ textTransform: 'none' }}
        >
          Reset
        </Button>
      </Box>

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
            onPaginationModelChange={setPaginationModel}
            paginationMode="server"
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            sortingMode="server"
            disableRowSelectionOnClick
            autoHeight
            rowHeight={72}
          />
        </Box>
      </Box>

      <CommissionDetailsDialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        request={selectedRequest}
      />

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
      >
        <Alert
          severity={toastSeverity}
          onClose={() => setToastMessage(null)}
          sx={{ width: '100%' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
