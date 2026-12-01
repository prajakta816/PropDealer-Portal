import { useState, useEffect } from 'react';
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
  DeleteOutlined,
  EditOutlined,
  FilterList,
  RestartAlt,
  Search,
  VisibilityOutlined,
} from '@mui/icons-material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';

import { useAuth } from '../context';
import { ROLES } from '../constants/roles';
import {
  BUYER_DIALOG_MODES,
  BUYER_MESSAGES,
  BUYER_SORT_LABELS,
  BUYER_SORT_OPTIONS,
  BUYER_TABLE_PAGE_SIZE_OPTIONS,
  BUYER_DEFAULT_PAGE_SIZE,
  type BuyerDialogMode,
  type BuyerSortOption,
} from '../constants/buyers';
import { getAllBuyersApi, type BuyerItem } from '../api/buyersApi';
import { BuyerDialog } from '../component/buyers/BuyerDialog';

export function BuyerListPage() {
  const { user } = useAuth();
  const isAgent = user?.role === ROLES.AGENT;

  const [buyers, setBuyers] = useState<BuyerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<BuyerSortOption>(BUYER_SORT_OPTIONS.NAME);

  const [dialogMode, setDialogMode] = useState<BuyerDialogMode | null>(null);
  const [selectedItem, setSelectedItem] = useState<BuyerItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  useEffect(() => {
    let isMounted = true;

    const fetchBuyers = async () => {
      setIsLoading(true);
      try {
        const data = await getAllBuyersApi();
        if (isMounted) {
          setBuyers(data);
        }
      } catch (error: unknown) {
        if (isMounted) {
          setToastSeverity('error');
          setToastMessage(
            error instanceof Error ? error.message : 'Failed to load buyers.',
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void fetchBuyers();

    return () => {
      isMounted = false;
    };
  }, []);

  const query = searchQuery.trim().toLowerCase();
  const filteredBuyers = buyers
    .filter((buyer) => {
      if (!query) return true;
      return (
        buyer.name.toLowerCase().includes(query) ||
        buyer.email.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (sortBy === BUYER_SORT_OPTIONS.EMAIL) {
        return a.email.localeCompare(b.email);
      }
      if (sortBy === BUYER_SORT_OPTIONS.CREATED_AT) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return a.name.localeCompare(b.name);
    });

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

  const openDelete = (buyer: BuyerItem) => {
    setSelectedItem(buyer);
    setDialogMode(BUYER_DIALOG_MODES.DELETE);
  };

  const closeDialog = () => {
    setDialogMode(null);
    setSelectedItem(null);
  };

  const handleSuccess = (item?: BuyerItem) => {
    if (!item) return;

    if (dialogMode === BUYER_DIALOG_MODES.CREATE) {
      setBuyers((prev) => [item, ...prev]);
      setToastMessage(BUYER_MESSAGES.SUCCESS_CREATED(item.name));
    } else if (dialogMode === BUYER_DIALOG_MODES.EDIT) {
      setBuyers((prev) =>
        prev.map((b) => (b.id === item.id ? item : b)),
      );
      setToastMessage(BUYER_MESSAGES.SUCCESS_UPDATED(item.name));
    } else if (dialogMode === BUYER_DIALOG_MODES.DELETE) {
      setBuyers((prev) => prev.filter((b) => b.id !== item.id));
      setToastMessage(BUYER_MESSAGES.SUCCESS_DELETED(item.name));
    }

    setToastSeverity('success');
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSortBy(BUYER_SORT_OPTIONS.NAME);
  };

  const columns: GridColDef<BuyerItem>[] = [
    {
      field: 'actions',
      headerName: 'Actions',
      width: isAgent ? 140 : 80,
      sortable: false,
      renderCell: (params: GridRenderCellParams<BuyerItem>) => (
        <Box className="flex items-center gap-1">

          <Tooltip title="View Details">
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
            <>
              <Tooltip title="Edit Buyer">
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

              <Tooltip title="Delete Buyer">
                <IconButton
                  size="small"
                  onClick={() => openDelete(params.row)}
                  sx={{
                    color: '#ef4444',
                    '&:hover': { backgroundColor: '#fef2f2' },
                  }}
                >
                  <DeleteOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      ),
    },
    {
      field: 'name',
      headerName: 'Full Name',
      flex: 1.5,
      minWidth: 180,
    },
    {
      field: 'email',
      headerName: 'Email Address',
      flex: 2,
      minWidth: 220,
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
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
      headerName: 'Registered Date',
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
                {BUYER_MESSAGES.SUBTITLE}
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

          <Box className="flex flex-wrap items-center gap-3">
            <FormControl size="small" sx={{ minWidth: 220, flex: 1 }}>
              <InputLabel>{BUYER_MESSAGES.SORT_BY_LABEL}</InputLabel>
              <Select
                label={BUYER_MESSAGES.SORT_BY_LABEL}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as BuyerSortOption)}
              >
                {Object.values(BUYER_SORT_OPTIONS).map((option) => (
                  <MenuItem key={option} value={option}>
                    {BUYER_SORT_LABELS[option]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<RestartAlt />}
              onClick={handleClearSearch}
              sx={{
                borderRadius: '10px',
                textTransform: 'none',
                px: 2.5,
                py: 1,
                fontWeight: 600,
              }}
            >
              {BUYER_MESSAGES.CLEAR_FILTERS}
            </Button>
          </Box>

          <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'text.secondary' }}>
            {BUYER_MESSAGES.SHOWING_COUNT(filteredBuyers.length, buyers.length)}
          </Typography>
        </Box>


        <Box
          className="rounded-xl border border-slate-200 bg-white p-2"
          sx={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
        >
          <DataGrid
            rows={filteredBuyers}
            columns={columns}
            loading={isLoading}
            getRowId={(row) => row.id}
            pageSizeOptions={[...BUYER_TABLE_PAGE_SIZE_OPTIONS]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: BUYER_DEFAULT_PAGE_SIZE,
                },
              },
            }}
            autoHeight
            disableRowSelectionOnClick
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
