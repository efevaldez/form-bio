'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Avatar, Box, TextField, InputAdornment, IconButton, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Stack, Tooltip, Typography, Chip, useMediaQuery, useTheme,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Alert
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import Link from 'next/link';
import { deleteUser } from '@/server/actions/deleteUser/deleteUser';
import { siteName } from '@/utils/const';

export type User = {
  file: string;
  name: string;
  email: string;
  supervisor: string;
  supervisorname: string;
  supervisoremail: string;
  supervisor2name?: string | null;
  site: string | number;
};

const supervisors = (user: User) =>
  [user.supervisorname, user.supervisor2name].filter(Boolean).join(' · ') || '—';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

function UserAvatar({ name }: { name: string }) {
  return (
    <Avatar sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 600, bgcolor: 'primary.main', color: 'secondary.main' }}>
      {initials(name)}
    </Avatar>
  );
}

function RowActions({ user, onDelete }: { user: User; onDelete: (user: User) => void }) {
  return (
    <>
      <Tooltip title="Editar">
        <IconButton
          component={Link}
          href={`/admin/users/${user.file}/edit`}
          size="small"
          aria-label={`Editar a ${user.name}`}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Eliminar">
        <IconButton size="small" onClick={() => onDelete(user)} aria-label={`Eliminar a ${user.name}`}>
          <DeleteIcon fontSize="small" color="error" />
        </IconButton>
      </Tooltip>
    </>
  );
}

export default function UserSearch({ users, initialSearch = '' }: { users: User[], initialSearch?: string }) {
  const [search, setSearch] = useState(initialSearch);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const firstRender = useRef(true);

  // Espera a que el usuario deje de escribir antes de buscar, y no llena el historial del navegador.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timeout = setTimeout(() => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      router.replace(`/admin/users?${params.toString()}`);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, router]);

  const openDeleteDialog = (user: User) => {
    setDeleteError(null);
    setUserToDelete(user);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    setLoading(true);
    setDeleteError(null);

    try {
      await deleteUser(userToDelete.file);
      setUserToDelete(null);
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Error al eliminar el usuario");
    } finally {
      setLoading(false);
    }
  };

  const emptyState = (
    <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
      <PersonSearchIcon sx={{ fontSize: 40, mb: 1, opacity: 0.6 }} />
      <Typography>No se encontraron colaboradores{search ? ` para “${search}”` : ''}.</Typography>
    </Box>
  );

  return (
    <Box sx={{ width: '100%' }}>
      <TextField
        placeholder="Buscar por nombre, legajo o supervisor/a"
        size="small"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
          htmlInput: { 'aria-label': 'Buscar colaboradores' },
        }}
        sx={{ mb: 2.5, width: { xs: '100%', sm: 380 } }}
      />

      {users.length === 0 ? (
        <Paper elevation={0} sx={{ mx: 0, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          {emptyState}
        </Paper>
      ) : isMobile ? (
        <Stack spacing={1.5}>
          {users.map((user) => (
            <Card key={user.file} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <CardContent sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', '&:last-child': { pb: 2 } }}>
                <UserAvatar name={user.name} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Legajo {user.file} · {siteName(user.site)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Supervisor/a: {supervisors(user)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex' }}>
                  <RowActions user={user} onDelete={openDeleteDialog} />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', bgcolor: 'grey.50', py: 1.5 } }}>
                <TableCell>Colaborador/a</TableCell>
                <TableCell>Legajo</TableCell>
                <TableCell>Supervisor/a</TableCell>
                <TableCell>Site</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.file} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <UserAvatar name={user.name} />
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{user.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{user.file}</TableCell>
                  <TableCell>{supervisors(user)}</TableCell>
                  <TableCell>
                    <Chip label={siteName(user.site)} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <RowActions user={user} onDelete={openDeleteDialog} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={!!userToDelete} onClose={() => !loading && setUserToDelete(null)}>
        <DialogTitle>Confirmar eliminación de usuario</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro/a que querés eliminar a <strong>{userToDelete?.name}</strong>?
            <br />
            ¡Esta acción no se puede deshacer!
          </DialogContentText>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserToDelete(null)} disabled={loading} color="secondary">Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={loading}>
            {loading ? 'Eliminando...' : 'Sí, eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
