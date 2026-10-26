'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { GejalaWithId } from '@/schemas/gejala';
import type { GejalaFormFields } from '../hooks/useAdminGejala';

export interface GejalaDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly target: GejalaWithId | null;
  readonly onSubmit: (fields: GejalaFormFields) => Promise<void>;
}

const EMPTY: GejalaFormFields = { kode: '', nama: '', pertanyaanAwam: '', kelompok: null };

function toFormState(target: GejalaWithId | null): GejalaFormFields {
  if (!target) return EMPTY;
  return {
    kode: target.kode,
    nama: target.nama,
    pertanyaanAwam: target.pertanyaanAwam,
    kelompok: target.kelompok,
  };
}

export function GejalaDrawer({ open, onClose, target, onSubmit }: GejalaDrawerProps) {
  const [state, setState] = useState<GejalaFormFields>(() => toFormState(target));
  const [errors, setErrors] = useState<Partial<Record<keyof GejalaFormFields, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(toFormState(target));
    setErrors({});
  }, [open, target]);

  function validate(): boolean {
    const next: typeof errors = {};
    if (state.kode.trim().length < 1) next.kode = 'Kode wajib diisi.';
    if (state.kode.length > 20) next.kode = 'Kode maksimal 20 karakter.';
    if (state.nama.trim().length < 1) next.nama = 'Nama wajib diisi.';
    if (state.pertanyaanAwam.trim().length < 1)
      next.pertanyaanAwam = 'Pertanyaan awam wajib diisi.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        kode: state.kode.trim(),
        nama: state.nama.trim(),
        pertanyaanAwam: state.pertanyaanAwam.trim(),
        kelompok: state.kelompok?.trim() ? state.kelompok.trim() : null,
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
      title={target ? 'Ubah gejala' : 'Tambah gejala'}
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
          name="kode"
          label="Kode"
          placeholder="G1"
          value={state.kode}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, kode: value }));
          }}
          error={errors.kode}
        />
        <Input
          name="nama"
          label="Nama gejala"
          placeholder="Mual"
          value={state.nama}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, nama: value }));
          }}
          error={errors.nama}
        />
        <Textarea
          name="pertanyaanAwam"
          label="Pertanyaan awam"
          rows={3}
          helper={"Gunakan bahasa sehari-hari, diawali kata 'Apakah'."}
          placeholder="Apakah Anda merasa mual?"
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
          placeholder="Lambung · Usus · Umum"
          value={state.kelompok ?? ''}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, kelompok: value }));
          }}
        />
      </div>
    </Drawer>
  );
}
