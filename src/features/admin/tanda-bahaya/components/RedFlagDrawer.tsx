'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Toggle } from '@/components/ui/Toggle';
import type { RedFlagWithId } from '@/schemas/red-flag';
import type { RedFlagFormFields } from '../hooks/useAdminRedFlag';

export interface RedFlagDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly target: RedFlagWithId | null;
  readonly onSubmit: (fields: RedFlagFormFields) => Promise<void>;
}

const EMPTY: RedFlagFormFields = { nama: '', pertanyaanAwam: '', kelompok: null, aktif: true };

function toFormState(target: RedFlagWithId | null): RedFlagFormFields {
  if (!target) return EMPTY;
  return {
    nama: target.nama,
    pertanyaanAwam: target.pertanyaanAwam,
    kelompok: target.kelompok,
    aktif: target.aktif,
  };
}

export function RedFlagDrawer({ open, onClose, target, onSubmit }: RedFlagDrawerProps) {
  const [state, setState] = useState<RedFlagFormFields>(() => toFormState(target));
  const [errors, setErrors] = useState<Partial<Record<keyof RedFlagFormFields, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(toFormState(target));
    setErrors({});
  }, [open, target]);

  function validate(): boolean {
    const next: typeof errors = {};
    if (state.nama.trim().length < 1) next.nama = 'Nama internal wajib diisi.';
    if (state.pertanyaanAwam.trim().length < 1)
      next.pertanyaanAwam = 'Pertanyaan untuk pengguna wajib diisi.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        nama: state.nama.trim(),
        pertanyaanAwam: state.pertanyaanAwam.trim(),
        kelompok: state.kelompok?.trim() ? state.kelompok.trim() : null,
        aktif: state.aktif,
      });
      onClose();
    } catch (err) {
      setErrors({ nama: err instanceof Error ? err.message : String(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={target ? 'Ubah tanda bahaya' : 'Tambah tanda bahaya'}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outlined" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          name="nama"
          label="Nama internal"
          placeholder="BAB berwarna hitam"
          value={state.nama}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, nama: value }));
          }}
          helper="Dipakai di dashboard admin, tidak tampil ke pengguna."
          error={errors.nama}
        />
        <Textarea
          name="pertanyaanAwam"
          label="Pertanyaan untuk pengguna"
          rows={3}
          placeholder="Buang air besar berwarna hitam pekat atau disertai darah"
          value={state.pertanyaanAwam}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, pertanyaanAwam: value }));
          }}
          error={errors.pertanyaanAwam}
        />
        <Input
          name="kelompok"
          label="Kelompok (opsional)"
          placeholder="Nyeri dada · Perdarahan"
          value={state.kelompok ?? ''}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, kelompok: value }));
          }}
          helper="Kosongkan untuk kelompok umum. Pertanyaan dengan kelompok sama akan ditampilkan berkelompok ke pengguna."
        />
        <div className="flex items-center justify-between gap-3 rounded-control border border-border p-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-caption-strong text-primary-900">Tampilkan di form pengguna</span>
            <span className="text-caption text-text-muted">
              Tampil di banner hasil bila pengguna menjawab Ya.
            </span>
          </div>
          <Toggle
            checked={state.aktif}
            onCheckedChange={(next) => setState((s) => ({ ...s, aktif: next }))}
            label="Tampilkan di form pengguna"
          />
        </div>
      </div>
    </Drawer>
  );
}
