import { useState, useCallback, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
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
  Add,
  EditOutlined,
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
import { useDebounce } from '../hooks/useDebounce';
import { ROLES } from '../constants/roles';
import {
  BUYER_DEAL_FILTERS,
  BUYER_DEAL_FILTER_LABELS,
  BUYER_DIALOG_MODES,
  BUYER_FILTER_ALL,
  BUYER_MESSAGES,
  BUYER_SORT_LABELS,
  BUYER_SORT_OPTIONS,
  BUYER_TABLE_PAGE_SIZE_OPTIONS,
  BUYER_DEFAULT_PAGE_SIZE,
  type BuyerDealFilter,
  type BuyerDialogMode,
  type BuyerSortOption,
} from '../constants/buyers';
import {
  SORT_DIRECTIONS,
  SORT_DIRECTION_LABELS,
  type SortDirection,
} from '../constants/properties';
import { getAllBuyersApi, type BuyerItem } from '../api/buyersApi';
import { BuyerDialog } from '../component/buyers/BuyerDialog';

export function BuyerListPage() {
  const { user } = useAuth();
  const isAgent = user?.role === ROLES.AGENT;

  const [buyers, setBuyers] = useState<BuyerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 350);
  const [dealFilter, setDealFilter] = useState<string>(BUYER_FILTER_ALL);
  const [sortBy, setSortBy] = useState<BuyerSortOption>(BUYER_SORT_OPTIONS.NAME);
  const [sortDirection, setSortDirection] = useState<SortDirection>(SORT_DIRECTIONS.ASC);
  const [totalCount, setTotalCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: BUYER_DEFAULT_PAGE_SIZE,
  });

  const [dialogMode, setDialogMode] = useState<BuyerDialogMode | null>(null);
  const [selectedItem, setSelectedItem] = useState<BuyerItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const fetchBuyers = useCallback(
    async (isActive: () => boolean = () => true) => {
      setIsLoading(true);
      try {
        const result = await getAllBuyersApi({
          search: debouncedSearch.trim() || undefined,
          dealFilter:
            dealFilter !== BUYER_FILTER_ALL
              ? (dealFilter as BuyerDealFilter)
              : undefined,
          sortField: sortBy,
          sortDirection,
          page: paginationModel.page + 1,
          limit: paginationModel.pageSize,
        });
        if (isActive()) {
          setBuyers(result.items || []);
          setTotalCount(result.total || 0);
        }
      } catch (error: unknown) {
        if (isActive()) {
          setToastSeverity('error');
          setToastMessage(
            error instanceof Error ? error.message : BUYER_MESSAGES.FAILED_TO_LOAD,
          );
        }
      } finally {
        if (isActive()) {
          setIsLoading(false);
        }
      }
    },
    [debouncedSearch, dealFilter, sortBy, sortDirection, paginationModel],
  );

  useEffect(() => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  }, [debouncedSearch]);

  useEffect(() => {
    let isMounted = true;
    void fetchBuyers(() => isMounted);

    return () => {
      isMounted = false;
    };
  }, [fetchBuyers]);

  const openCreate = () => {
    setSelectedItem(null);
    setDialogMode(BUYER_DIALOG_MODES.CREATE);
  };

  const openView = (buyer: BuyerItem) => {
    setSelectedItem(buyer);
    setDialogMode(BUYER_DIALOG_MODES.VIEW);
  };

  const openEdit = (buyer: BuyerItem) => {
    setSelectedItem(buyer);
    setDialogMode(BUYER_DIALOG_MODES.EDIT);
  };

  const closeDialog = () => {
    setDialogMode(null);
    setSelectedItem(null);
  };

  const handleSuccess = (item?: BuyerItem) => {
    if (!item) return;

    if (dialogMode === BUYER_DIALOG_MODES.CREATE) {
      setToastMessage(BUYER_MESSAGES.SUCCESS_CREATED(item.name));
    } else if (dialogMode === BUYER_DIALOG_MODES.EDIT) {
      setToastMessage(BUYER_MESSAGES.SUCCESS_UPDATED(item.name));
    }

    setToastSeverity('success');
    void fetchBuyers();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setDealFilter(BUYER_FILTER_ALL);
    setSortBy(BUYER_SORT_OPTIONS.NAME);
    setSortDirection(SORT_DIRECTIONS.ASC);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const columns: GridColDef<BuyerItem>[] = [
    {
      field: 'actions',
      headerName: BUYER_MESSAGES.COLUMN_ACTIONS,
      width: isAgent ? 140 : 80,
      sortable: false,
      renderCell: (params: GridRenderCellParams<BuyerItem>) => (
        <Box className="flex items-center gap-1">

          <Tooltip title={BUYER_MESSAGES.TOOLTIP_VIEW_DETAILS} arrow>
            <IconButton
              size="small"
              onClick={() => openView(params.row)}
              sx={{
                color: '#64748b',
                '&:hover': { color: '#2563eb', backgroundColor: '#eff6ff' },
              }}
            >
              <VisibilityOutlined fontSize="small" />
            </IconButton>
          </Tooltip>


          {isAgent && (
            <Tooltip title={BUYER_MESSAGES.TOOLTIP_EDIT_BUYER} arrow>
              <IconButton
                size="small"
                onClick={() => openEdit(params.row)}
                sx={{
                  color: 'primary.main',
                  '&:hover': { backgroundColor: '#eff6ff' },
                }}
              >
                <EditOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
    {
      field: 'name',
      headerName: BUYER_MESSAGES.COLUMN_FULL_NAME,
      flex: 1.5,
      minWidth: 180,
    },
    {
      field: 'email',
      headerName: BUYER_MESSAGES.COLUMN_EMAIL_ADDRESS,
      flex: 2,
      minWidth: 220,
    },
    {
      field: 'createdBy',
      headerName: BUYER_MESSAGES.COLUMN_CREATED_BY,
      flex: 1.2,
      minWidth: 150,
      sortable: false,
      renderCell: (params: GridRenderCellParams<BuyerItem>) => (
        <Typography variant="body2" className="!text-slate-600">
          {params.row.createdBy?.name ?? '—'}
        </Typography>
      ),
    },
    {
      field: 'createdAt',
      headerName: BUYER_MESSAGES.COLUMN_REGISTERED_DATE,
      flex: 1,
      minWidth: 140,
      renderCell: (params: GridRenderCellParams<BuyerItem>) => (
        <Typography variant="body2" className="!text-slate-500">
          {new Date(params.row.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </Typography>
      ),
    },
  ];

  return (
    <Box className="flex-1 p-6 md:p-8" sx={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 50%, #f0fdf4 100%)', minHeight: '100%' }}>
      <Container maxWidth="xl" disableGutters>

        <Box sx={{ background: 'linear-gradient(135deg, #5f1e42 0%, #1d4ed8 50%, #2563eb 100%)', borderRadius: '20px', p: { xs: 3, md: 4 }, mb: 4, boxShadow: '0 20px 60px rgba(216, 29, 35, 0.2)' }}>
          <Box className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: '#fff' }}>
                {BUYER_MESSAGES.TITLE}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                {BUYER_MESSAGES.TOTAL_LISTED(totalCount)}
              </Typography>
            </Box>

            {isAgent && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={openCreate}
                sx={{ background: '#fff', color: '#1d4ed8', fontWeight: 700, borderRadius: '12px', px: 3, py: 1.5, textTransform: 'none', whiteSpace: 'nowrap', '&:hover': { background: '#eff6ff' } }}
              >
                {BUYER_MESSAGES.ADD_BUTTON}
              </Button>
            )}
          </Box>
        </Box>

        <Box
          sx={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', p: { xs: 2, md: 3 }, mb: 3 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
            {BUYER_MESSAGES.SEARCH_SECTION_TITLE}
          </Typography>

          <TextField
            fullWidth
            size="small"
            placeholder={BUYER_MESSAGES.SEARCH_PLACEHOLDER}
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
              {BUYER_MESSAGES.FILTER_SORT_TITLE}
            </Typography>
          </Box>

          <Box className="flex flex-col gap-3 md:flex-row md:items-center">
            <FormControl size="small" fullWidth>
              <InputLabel>{BUYER_MESSAGES.FILTER_BY_DEALS_LABEL}</InputLabel>
              <Select
                label={BUYER_MESSAGES.FILTER_BY_DEALS_LABEL}
                value={dealFilter}
                onChange={(e) => {
                  setDealFilter(e.target.value);
                  setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
                }}
              >
                <MenuItem value={BUYER_FILTER_ALL}>
                  {BUYER_MESSAGES.ALL_BUYERS_LABEL}
                </MenuItem>
                {Object.values(BUYER_DEAL_FILTERS).map((option) => (
                  <MenuItem key={option} value={option}>
                    {BUYER_DEAL_FILTER_LABELS[option]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel>{BUYER_MESSAGES.SORT_BY_LABEL}</InputLabel>
              <Select
                label={BUYER_MESSAGES.SORT_BY_LABEL}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as BuyerSortOption);
                  setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
                }}
              >
                {Object.values(BUYER_SORT_OPTIONS).map((option) => (
                  <MenuItem key={option} value={option}>
                    {BUYER_SORT_LABELS[option]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel>{BUYER_MESSAGES.ORDER_LABEL}</InputLabel>
              <Select
                label={BUYER_MESSAGES.ORDER_LABEL}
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
              onClick={handleClearSearch}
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
              {BUYER_MESSAGES.CLEAR_FILTERS}
            </Button>
          </Box>

          <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'text.secondary' }}>
            {BUYER_MESSAGES.SHOWING_COUNT(buyers.length, totalCount)}
          </Typography>
        </Box>


        <Box
          className="rounded-xl border border-slate-200 bg-white p-2"
          sx={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
        >
          <DataGrid
            rows={buyers}
            columns={columns}
            loading={isLoading}
            getRowId={(row) => row.id}
            rowCount={totalCount}
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[...BUYER_TABLE_PAGE_SIZE_OPTIONS]}
            autoHeight
            disableRowSelectionOnClick
            disableColumnMenu
            disableColumnSorting
            rowHeight={64}
          />
        </Box>
      </Container>


      <BuyerDialog
        open={dialogMode !== null}
        mode={dialogMode}
        item={selectedItem}
        onClose={closeDialog}
        onSuccess={handleSuccess}
      />

      <Snackbar
        open={toastMessage !== null}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        <Alert
          severity={toastSeverity}
          onClose={() => setToastMessage(null)}
          sx={{ borderRadius: 2 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
