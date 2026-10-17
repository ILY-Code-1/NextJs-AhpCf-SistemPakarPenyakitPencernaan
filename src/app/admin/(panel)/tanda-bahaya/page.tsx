'use client';

import { Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { useState } from 'react';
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
    if (drawerTarget) await admin.update(drawerTarget.id, fields);
    else await admin.create(fields);
  }

  async function removeItem(item: RedFlagWithId) {
    if (!window.confirm(`Yakin menonaktifkan "${item.nama}"?`)) return;
    await admin.setAktif(item.id, false);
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
                      onClick={() => void removeItem(item)}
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
