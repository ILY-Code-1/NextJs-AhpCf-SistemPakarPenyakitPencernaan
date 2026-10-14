'use client';

import { useState } from 'react';
import { ArrowRight, ChevronRight, Download, Mail, RotateCw, Search } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Stepper } from '@/components/ui/Stepper';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicHeader } from '@/components/layout/PublicHeader';

const STEPS = [
  { label: 'Data diri' },
  { label: 'Tanda bahaya' },
  { label: 'Gejala' },
  { label: 'Hasil' },
];

const CF_SCALE = [
  { label: 'Tidak', value: 'tidak' },
  { label: 'Sedikit yakin', value: 'sedikit' },
  { label: 'Cukup yakin', value: 'cukup' },
  { label: 'Yakin', value: 'yakin' },
  { label: 'Sangat yakin', value: 'sangat' },
];

export default function KitchenSinkPage() {
  const [jk, setJk] = useState<string | null>('P');
  const [cfPick, setCfPick] = useState<string>('cukup');
  const [tandaBahaya, setTandaBahaya] = useState<'ya' | 'tidak' | null>('tidak');
  return (
    <>
      <PublicHeader variant="full" />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <section className="flex flex-col gap-2">
          <h1 className="text-title text-primary-900">Kitchen Sink</h1>
          <p className="text-base text-text-muted">
            Katalog komponen primitif untuk verifikasi visual tema desain.
          </p>
        </section>

        <Section title="Tipografi">
          <div className="flex flex-col gap-2">
            <p className="text-title text-primary-900">Judul 28/32 · 600</p>
            <p className="text-subtitle text-primary-900">Subjudul 20/28 · 600</p>
            <p className="text-base text-primary-900">
              Body 16/24 · 400 — Pilih seberapa yakin Anda merasakan setiap gejala.
            </p>
            <p className="text-body-strong text-primary-900">
              Body strong 16/24 · 600 — Tingkat keyakinan sistem: 72%
            </p>
            <p className="text-caption text-text-muted">
              Caption 13/18 · 400 — Hasil ini dugaan awal, bukan diagnosis.
            </p>
            <p className="text-caption-strong text-primary-900">
              Caption strong 13/18 · 600 — Langkah 3 dari 4
            </p>
          </div>
        </Section>

        <Section title="Button">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Lanjut
            </Button>
            <Button variant="secondary">Sekunder</Button>
            <Button variant="outlined" leftIcon={<RotateCw className="h-4 w-4" />}>
              Konsultasi Ulang
            </Button>
            <Button variant="text">Text</Button>
            <Button variant="danger" leftIcon={<Download className="h-4 w-4" />}>
              Hapus
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Section>

        <Section title="Input">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Umur" placeholder="Contoh: 34" suffix="tahun" />
            <Input
              label="Email"
              type="email"
              placeholder="nama@domain.id"
              prefixIcon={<Mail className="h-4 w-4" />}
            />
            <Input label="Pencarian" prefixIcon={<Search className="h-4 w-4" />} />
            <Input label="Umur" error="Umur wajib diisi." placeholder="Contoh: 34" suffix="tahun" />
          </div>
        </Section>

        <Section title="RadioGroup — Jenis kelamin">
          <RadioGroup
            name="jk"
            label="Jenis kelamin"
            value={jk}
            onChange={setJk}
            columns={3}
            options={[
              { value: 'L', label: 'Laki-laki' },
              { value: 'P', label: 'Perempuan' },
              { value: 'T', label: 'Tidak ingin menyebutkan' },
            ]}
          />
        </Section>

        <Section title="Chip — Skala keyakinan">
          <div className="flex flex-wrap gap-2">
            {CF_SCALE.map((opt) => (
              <Chip
                key={opt.value}
                selected={cfPick === opt.value}
                onClick={() => setCfPick(opt.value)}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-caption text-text-muted">
            Terpilih: <strong>{CF_SCALE.find((o) => o.value === cfPick)?.label}</strong>
          </p>
        </Section>

        <Section title="Chip — Ya/Tidak tanda bahaya">
          <div className="flex gap-2">
            <Chip
              selected={tandaBahaya === 'tidak'}
              onClick={() => setTandaBahaya('tidak')}
            >
              Tidak
            </Chip>
            <Chip
              tone="danger"
              selected={tandaBahaya === 'ya'}
              onClick={() => setTandaBahaya('ya')}
            >
              Ya
            </Chip>
          </div>
        </Section>

        <Section title="Badge">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">Konsisten</Badge>
            <Badge tone="danger">Tidak konsisten</Badge>
            <Badge tone="warning">Kedaluwarsa</Badge>
            <Badge tone="muted">Belum diisi</Badge>
            <Badge tone="info">Aktif</Badge>
          </div>
        </Section>

        <Section title="Banner">
          <div className="flex flex-col gap-3">
            <Banner tone="info" title="Bukan diagnosis medis">
              Gut Analysis Lab memberikan dugaan awal berdasarkan jawaban Anda.
            </Banner>
            <Banner tone="warning" title="Gejala kurang dari 2">
              Pilih 2 sampai 9 gejala agar matriks AHP dapat diisi.
            </Banner>
            <Banner tone="danger" title="Segera ke fasilitas kesehatan">
              Anda menjawab Ya pada tanda bahaya: buang air besar berwarna hitam pekat.
            </Banner>
          </div>
        </Section>

        <Section title="Card">
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Peringkat 1" subtitle="Dugaan paling sesuai">
              <p className="text-body-strong text-primary-900">Tingkat keyakinan sistem: 72%</p>
              <ProgressBar value={72} className="mt-2" />
            </Card>
            <Card>
              <p className="text-caption text-text-muted">Umur</p>
              <p className="text-subtitle text-primary-900">34 tahun</p>
            </Card>
          </div>
        </Section>

        <Section title="Stepper">
          <Stepper steps={STEPS} activeIndex={2} />
        </Section>

        <Section title="ProgressBar">
          <div className="flex flex-col gap-3">
            <ProgressBar value={33} label="Pertanyaan 1–5 dari 15" caption="33%" />
            <ProgressBar value={100} label="Pertanyaan 11–15 dari 15" caption="100%" />
            <ProgressBar value={48} tone="muted" size="sm" />
          </div>
        </Section>

        <Section title="Table">
          <Table>
            <THead>
              <Tr>
                <Th>Nama penyakit</Th>
                <Th>Jumlah gejala</Th>
                <Th className="w-24">Aksi</Th>
              </Tr>
            </THead>
            <TBody>
              <Tr>
                <Td>
                  <p className="text-base text-primary-900">Penyakit A</p>
                  <p className="text-caption text-text-muted">
                    Gangguan pada lambung dengan rasa perih di ulu hati, mual.
                  </p>
                </Td>
                <Td>5 gejala</Td>
                <Td>
                  <ChevronRight className="h-4 w-4 text-text-muted" />
                </Td>
              </Tr>
              <Tr>
                <Td>
                  <p className="text-base text-primary-900">Penyakit B</p>
                  <p className="text-caption text-text-muted">
                    Peradangan saluran cerna yang sering muncul bersama diare.
                  </p>
                </Td>
                <Td>6 gejala</Td>
                <Td>
                  <ChevronRight className="h-4 w-4 text-text-muted" />
                </Td>
              </Tr>
            </TBody>
          </Table>
        </Section>
      </main>
      <PublicFooter />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-subtitle text-primary-900">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
