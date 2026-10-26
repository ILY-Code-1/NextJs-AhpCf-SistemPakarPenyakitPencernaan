'use client';

import { Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/Button';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { Toggle } from '@/components/ui/Toggle';
import { RedFlagDrawer } from '@/features/admin/tanda-bahaya/components/RedFlagDrawer';
import {
  useAdminRedFlag,
  type RedFlagFormFields,
} from '@/features/admin/tanda-bahaya/hooks/useAdminRedFlag';
import type { RedFlagWithId } from '@/schemas/red-flag';

export default function AdminTandaBahayaPage() {
  const admin = useAdminRedFlag();
  const [drawerTarget, setDrawerTarget] = useState<RedFlagWithId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function openCreate() {
    setDrawerTarget(null);
    setDrawerOpen(true);
  }

  function openEdit(item: RedFlagWithId) {
    setDrawerTarget(item);
    setDrawerOpen(true);
  }

  async function handleSubmit(fields: RedFlagFormFields) {
    const isEdit = drawerTarget !== null;
    try {
      if (isEdit) await admin.update(drawerTarget!.id, fields);
      else await admin.create(fields);
      void Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: isEdit ? 'Perubahan tersimpan.' : 'Tanda bahaya ditambahkan.',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: isEdit ? 'Gagal menyimpan perubahan' : 'Gagal menambahkan tanda bahaya',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
      throw err;
    }
  }

  async function toggleAktif(item: RedFlagWithId) {
    const next = !item.aktif;
    const action = next ? 'Aktifkan' : 'Nonaktifkan';
    const result = await Swal.fire({
      title: `${action} ${item.nama}?`,
      text: next
        ? 'Tanda bahaya akan kembali ditanyakan ke pengguna sebelum form gejala.'
        : 'Tanda bahaya tidak akan ditanyakan ke pengguna sampai diaktifkan kembali.',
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
        title: next ? 'Tanda bahaya diaktifkan.' : 'Tanda bahaya dinonaktifkan.',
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
          <h1 className="text-title text-primary-900">Tanda bahaya</h1>
          <p className="text-caption text-text-muted">
            Pertanyaan ya/tidak yang ditanyakan sebelum form gejala.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah tanda bahaya
        </Button>
      </header>

      {admin.error ? (
        <p role="alert" className="text-caption text-danger">
          {admin.error}
        </p>
      ) : null}

      {admin.loading ? (
        <p className="text-caption text-text-muted">Memuat daftar tanda bahaya…</p>
      ) : admin.items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-caption text-text-muted">
          Belum ada tanda bahaya. Klik &quot;Tambah tanda bahaya&quot; untuk mulai mengisi.
        </p>
      ) : (
        <Table>
          <THead>
            <Tr>
              <Th className="w-12">No</Th>
              <Th>Pertanyaan</Th>
              <Th className="w-32">Kelompok</Th>
              <Th className="w-24">Tampil</Th>
              <Th className="w-28 text-right">Aksi</Th>
            </Tr>
          </THead>
          <TBody>
            {admin.items.map((item, idx) => (
              <Tr key={item.id}>
                <Td>{idx + 1}</Td>
                <Td>
                  <p className="text-base text-primary-900">{item.pertanyaanAwam}</p>
                  <p className="text-caption text-text-muted">{item.nama}</p>
                </Td>
                <Td>
                  {item.kelompok ? (
                    <span className="text-caption-strong text-primary-900">{item.kelompok}</span>
                  ) : (
                    <span className="text-caption text-text-muted">Umum</span>
                  )}
                </Td>
                <Td>
                  <Toggle
                    checked={item.aktif}
                    onCheckedChange={(next) => void admin.setAktif(item.id, next)}
                    label={item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  />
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

      <RedFlagDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        target={drawerTarget}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
