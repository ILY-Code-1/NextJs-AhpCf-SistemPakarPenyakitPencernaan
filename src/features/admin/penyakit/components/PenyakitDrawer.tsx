'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { PenyakitWithId } from '@/schemas/penyakit';
import type { PenyakitFormFields } from '../hooks/useAdminPenyakit';

export interface PenyakitDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly target: PenyakitWithId | null;
  readonly onSubmit: (fields: PenyakitFormFields) => Promise<void>;
}

type FormState = PenyakitFormFields;

const EMPTY: FormState = { nama: '', deskripsi: '', saran: '', catatanHasil: null };

function toFormState(target: PenyakitWithId | null): FormState {
  if (!target) return EMPTY;
  return {
    nama: target.nama,
    deskripsi: target.deskripsi,
    saran: target.saran,
    catatanHasil: target.catatanHasil,
  };
}

export function PenyakitDrawer({ open, onClose, target, onSubmit }: PenyakitDrawerProps) {
  const [state, setState] = useState<FormState>(() => toFormState(target));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(toFormState(target));
    setErrors({});
  }, [open, target]);

  function validate(): boolean {
    const next: typeof errors = {};
    if (state.nama.trim().length < 1) next.nama = 'Nama wajib diisi.';
    if (state.nama.length > 80) next.nama = 'Nama maksimal 80 karakter.';
    if (state.deskripsi.length > 2000) next.deskripsi = 'Deskripsi maksimal 2000 karakter.';
    if (state.saran.length > 4000) next.saran = 'Saran maksimal 4000 karakter.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        nama: state.nama.trim(),
        deskripsi: state.deskripsi.trim(),
        saran: state.saran.trim(),
        catatanHasil: state.catatanHasil?.trim() ? state.catatanHasil.trim() : null,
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
      title={target ? 'Ubah penyakit' : 'Tambah penyakit'}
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
          label="Nama penyakit"
          placeholder="Contoh: Dispepsia"
          value={state.nama}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, nama: value }));
          }}
          error={errors.nama}
        />
        <Textarea
          name="deskripsi"
          label="Deskripsi"
          rows={4}
          placeholder="Gambaran singkat yang ditampilkan ke pengguna di halaman hasil."
          value={state.deskripsi}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, deskripsi: value }));
          }}
          error={errors.deskripsi}
        />
        <Textarea
          name="saran"
          label="Saran penanganan awal"
          rows={5}
          helper="Satu saran per baris."
          placeholder={'Makan dalam porsi kecil tetapi lebih sering.\nKurangi makanan pedas dan berlemak.'}
          value={state.saran}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, saran: value }));
          }}
          error={errors.saran}
        />
        <Textarea
          name="catatanHasil"
          label="Catatan hasil (opsional)"
          rows={2}
          placeholder="Catatan tambahan yang akan dilampirkan di halaman hasil."
          value={state.catatanHasil ?? ''}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setState((s) => ({ ...s, catatanHasil: value }));
          }}
        />
      </div>
    </Drawer>
  );
}
