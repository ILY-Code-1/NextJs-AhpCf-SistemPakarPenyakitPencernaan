'use client';

import { Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { GejalaDrawer } from '@/features/admin/gejala/components/GejalaDrawer';
import {
  useAdminGejala,
  type GejalaFormFields,
} from '@/features/admin/gejala/hooks/useAdminGejala';
import type { GejalaWithId } from '@/schemas/gejala';

export default function AdminGejalaPage() {
  const admin = useAdminGejala();
  const [drawerTarget, setDrawerTarget] = useState<GejalaWithId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function openCreate() {
    setDrawerTarget(null);
    setDrawerOpen(true);
  }

  function openEdit(item: GejalaWithId) {
    setDrawerTarget(item);
    setDrawerOpen(true);
  }

  async function handleSubmit(fields: GejalaFormFields) {
    const isEdit = drawerTarget !== null;
    try {
      if (isEdit) await admin.update(drawerTarget!.id, fields);
      else await admin.create(fields);
      void Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: isEdit ? 'Perubahan tersimpan.' : 'Gejala ditambahkan.',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: isEdit ? 'Gagal menyimpan perubahan' : 'Gagal menambahkan gejala',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
      throw err;
    }
  }

  async function toggleAktif(item: GejalaWithId) {
    const next = !item.aktif;
    const action = next ? 'Aktifkan' : 'Nonaktifkan';
    const result = await Swal.fire({
      title: `${action} ${item.nama}?`,
      text: next
        ? 'Gejala akan kembali ditanyakan ke pengguna saat konsultasi.'
        : 'Gejala tidak akan ditanyakan ke pengguna sampai diaktifkan kembali.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: 'Batal',
      confirmButtonColor: next ? '#15803D' : '#B91C1C',
      cancelButtonColor: '#475569',
      reverseButtons: true,
      focusCancel: true,
    });
    if (!result.isConfirmed) return;
    try {
      await admin.setAktif(item.id, next);
      await Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: next ? 'Gejala diaktifkan.' : 'Gejala dinonaktifkan.',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan perubahan',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title text-primary-900">Gejala</h1>
          <p className="text-caption text-text-muted">
            Kelola daftar gejala beserta pertanyaan awam yang ditanyakan ke pengguna.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah gejala
        </Button>
      </header>

      {admin.error ? (
        <p role="alert" className="text-caption text-danger">
          {admin.error}
        </p>
      ) : null}

      {admin.loading ? (
        <p className="text-caption text-text-muted">Memuat daftar gejala…</p>
      ) : admin.items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-caption text-text-muted">
          Belum ada gejala. Klik &quot;Tambah gejala&quot; untuk mulai mengisi.
        </p>
      ) : (
        <Table>
          <THead>
            <Tr>
              <Th className="w-20">Kode</Th>
              <Th>Nama · Pertanyaan awam</Th>
              <Th className="w-28">Status</Th>
              <Th className="w-24 text-right">Aksi</Th>
            </Tr>
          </THead>
          <TBody>
            {admin.items.map((item) => (
              <Tr key={item.id}>
                <Td>
                  <code className="text-caption-strong text-primary-900">{item.kode}</code>
                </Td>
                <Td>
                  <p className="text-base text-primary-900">{item.nama}</p>
                  <p className="line-clamp-2 text-caption text-text-muted">{item.pertanyaanAwam}</p>
                </Td>
                <Td>
                  <Badge tone={item.aktif ? 'success' : 'muted'}>
                    {item.aktif ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      aria-label="Ubah"
                      onClick={() => openEdit(item)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-control text-text-muted hover:bg-surface-alt"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      onClick={() => void toggleAktif(item)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-control text-danger hover:bg-danger-bg/50"
                    >
                      {item.aktif ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </button>
                  </div>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}

      <GejalaDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        target={drawerTarget}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
