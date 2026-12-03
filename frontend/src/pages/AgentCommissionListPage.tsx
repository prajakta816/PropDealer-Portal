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
import { useDebounce } from '../hooks/useDebounce';
import {
  COMMISSION_FILTER_ALL,
  COMMISSION_MESSAGES,
  COMMISSION_SORT_FIELDS,
  COMMISSION_SORT_LABELS,
  COMMISSION_STATUS_CONFIG,
  COMMISSION_STATUS_FILTER_OPTIONS,
  COMMISSION_TABLE_PAGE_SIZE_OPTIONS,
  COMMISSION_DEFAULT_PAGE_SIZE,
  type CommissionRequestItem,
  type CommissionRequestStatus,
  type CommissionSortField,
} from '../constants/commissions';
import {
  SORT_DIRECTIONS,
  SORT_DIRECTION_LABELS,
  type SortDirection,
} from '../constants/properties';
import { getMyCommissionRequestsApi } from '../api/commissionRequestsApi';
import { CommissionDetailsDialog } from '../component/commissions/CommissionDetailsDialog';

export function AgentCommissionListPage() {
  const [requests, setRequests] = useState<CommissionRequestItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const debouncedSearch = useDebounce(searchQuery, 350);
  const [statusFilter, setStatusFilter] = useState<string>(COMMISSION_FILTER_ALL);
  const [sortField, setSortField] = useState<CommissionSortField>(
    COMMISSION_SORT_FIELDS.CREATED_AT,
  );
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    SORT_DIRECTIONS.DESC,
  );
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: COMMISSION_DEFAULT_PAGE_SIZE,
  });

  const [viewDialogOpen, setViewDialogOpen] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<CommissionRequestItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const fetchRequests = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      setIsLoading(true);
      const response = await getMyCommissionRequestsApi({
        search: debouncedSearch.trim() || undefined,
        status:
          statusFilter !== COMMISSION_FILTER_ALL
            ? (statusFilter as CommissionRequestStatus)
            : undefined,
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
  }, [debouncedSearch, statusFilter, sortField, sortDirection, paginationModel]);

  useEffect(() => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  }, [debouncedSearch]);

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
    setStatusFilter(COMMISSION_FILTER_ALL);
    setSortField(COMMISSION_SORT_FIELDS.CREATED_AT);
    setSortDirection(SORT_DIRECTIONS.DESC);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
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
    <Box className="flex-1 p-6 md:p-8" sx={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 50%, #f0fdf4 100%)', minHeight: '100%' }}>
      <Container maxWidth="xl" disableGutters>
        {/* Page Header */}
        <Box sx={{ background: 'linear-gradient(135deg, #5f1e42 0%, #1d4ed8 50%, #2563eb 100%)', borderRadius: '20px', p: { xs: 3, md: 4 }, mb: 4, boxShadow: '0 20px 60px rgba(216, 29, 35, 0.2)' }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: '#fff' }}>
            {COMMISSION_MESSAGES.AGENT_PAGE_TITLE}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
            {COMMISSION_MESSAGES.AGENT_PAGE_SUBTITLE}
          </Typography>
        </Box>
      {/* Search & Filter Bar */}
      <Box sx={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', p: { xs: 2, md: 3 }, mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
          {COMMISSION_MESSAGES.SEARCH_SECTION_TITLE}
        </Typography>

        <TextField
          fullWidth
          size="small"
          placeholder={COMMISSION_MESSAGES.SEARCH_PLACEHOLDER}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ mb: 2.5 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search className="text-slate-400" />
                </InputAdornment>
              ),
            },
          }}
        />

        <Box className="mb-2 flex items-center gap-2">
          <FilterList fontSize="small" color="primary" />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {COMMISSION_MESSAGES.FILTER_SORT_TITLE}
          </Typography>
        </Box>

        <Box className="flex flex-col gap-3 md:flex-row md:items-center">
          <FormControl size="small" fullWidth>
            <InputLabel>{COMMISSION_MESSAGES.FILTER_BY_STATUS_LABEL}</InputLabel>
            <Select
              label={COMMISSION_MESSAGES.FILTER_BY_STATUS_LABEL}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
              }}
            >
              {COMMISSION_STATUS_FILTER_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" fullWidth>
            <InputLabel>{COMMISSION_MESSAGES.SORT_BY_LABEL}</InputLabel>
            <Select
              label={COMMISSION_MESSAGES.SORT_BY_LABEL}
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value as CommissionSortField);
                setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
              }}
            >
              {Object.values(COMMISSION_SORT_FIELDS).map((field) => (
                <MenuItem key={field} value={field}>
                  {COMMISSION_SORT_LABELS[field]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" fullWidth>
            <InputLabel>{COMMISSION_MESSAGES.ORDER_LABEL}</InputLabel>
            <Select
              label={COMMISSION_MESSAGES.ORDER_LABEL}
              value={sortDirection}
              onChange={(e) => {
                setSortDirection(e.target.value as SortDirection);
                setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
              }}
            >
              {Object.values(SORT_DIRECTIONS).map((direction) => (
                <MenuItem key={direction} value={direction}>
                  {SORT_DIRECTION_LABELS[direction]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            startIcon={<RestartAlt />}
            onClick={handleResetFilters}
            sx={{
              minWidth: { xs: '100%', md: 160 },
              borderRadius: '10px',
              textTransform: 'none',
              px: 2.5,
              py: 1,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {COMMISSION_MESSAGES.CLEAR_FILTERS}
          </Button>
        </Box>

        <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'text.secondary' }}>
          {COMMISSION_MESSAGES.SHOWING_COUNT(requests.length, totalCount)}
        </Typography>
      </Box>

      <Box className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" sx={{ minHeight: 450 }}>
        <DataGrid
          rows={requests}
          columns={columns}
          rowCount={totalCount}
          loading={isLoading}
          pageSizeOptions={COMMISSION_TABLE_PAGE_SIZE_OPTIONS}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          paginationMode="server"
          disableRowSelectionOnClick
          disableColumnMenu
          disableColumnSorting
          autoHeight
          sx={{
            border: 0,
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f8fafc',
              fontWeight: 700,
            },
          }}
        />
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
    </Box>
  );
}
