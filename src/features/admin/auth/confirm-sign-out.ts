import Swal from 'sweetalert2';

export async function confirmSignOut(): Promise<boolean> {
  const result = await Swal.fire({
    title: 'Keluar dari panel admin?',
    text: 'Anda akan diarahkan ke halaman login.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Keluar',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#B91C1C',
    cancelButtonColor: '#475569',
    reverseButtons: true,
    focusCancel: true,
  });
  return result.isConfirmed;
}
