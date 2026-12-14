import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDeviceWeekStrip, getTodayParts, getTopPriorityDots } from './calendarDates';
import {
  computeWeeklyEvaluation,
  getTaskDurationHours,
  getTaskStatus,
  isTaskActiveToday,
  migrateStoredTask,
  migrateStoredTasks,
  resetDevNowOverride,
  TASK_STATUS,
} from './taskStatus';

describe('getTaskStatus & logika waktu tugas (dengan jam palsu)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetDevNowOverride();
  });

  afterEach(() => {
    resetDevNowOverride();
    vi.useRealTimers();
  });

  it('kasus regresi UIUX: dijadwalkan Kamis 10 Des, selesai Kamis, dilihat Senin 14 Des tetap berstatus "selesai", abu-abu, dan tidak aktif', () => {
    // Kamis, 10 Desember 2026 pukul 11:45 (saat pengguna klik Selesai)
    vi.setSystemTime(new Date(2026, 11, 10, 11, 45, 0));
    const completedAtThursday = new Date().toISOString();

    const uiuxTask = migrateStoredTask({
      id: 'task-uiux',
      title: 'UIUX',
      priority: 'tinggi',
      accent: 'orange',
      fullDate: '2026-12-10',
      dayDate: '10',
      timeLabel: '10:00 - 12:00',
      completed: true,
      completedAt: completedAtThursday,
      progress: 100,
    });

    expect(getTaskStatus(uiuxTask)).toBe(TASK_STATUS.COMPLETED);
    expect(getTaskStatus(uiuxTask)).toBe('selesai');

    // Maju ke Senin, 14 Desember 2026 pukul 10:30 (di tengah jam 10:00-12:00, tapi beda tanggal & sudah selesai)
    vi.setSystemTime(new Date(2026, 11, 14, 10, 30, 0));

    expect(getTaskStatus(uiuxTask)).toBe('selesai');
    expect(isTaskActiveToday(uiuxTask)).toBe(false);

    // Titik indikator pada tugas selesai berwarna abu-abu (#94a3b8), bukan oranye
    const dots = getTopPriorityDots([uiuxTask], 3);
    expect(dots).toHaveLength(1);
    expect(dots[0].status).toBe('selesai');
    expect(dots[0].lightBgColor).toBe('#94a3b8');

    // Strip tanggal Senin 14 Desember mengenali tanggal 14 sebagai Hari Ini
    const today = getTodayParts();
    const strip = getDeviceWeekStrip(5, 'id-ID');
    expect(today.isoKey).toBe('2026-12-14');
    expect(strip.some((d) => d.isoKey === '2026-12-14')).toBe(true);
  });

  it('aturan (a): task.completed = true selalu menghasilkan "selesai" untuk tanggal lampau, hari ini, maupun masa depan', () => {
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    const pastDone = {
      id: 'done-past',
      title: 'Tugas Lampau',
      fullDate: '2026-11-01',
      timeLabel: '08:00 - 09:00',
      completed: true,
    };
    const ongoingWindowDone = {
      id: 'done-now',
      title: 'Tugas Jam Sekarang',
      fullDate: '2026-12-14',
      timeLabel: '09:00 - 11:00',
      completed: true,
    };
    const futureEarlyDone = {
      id: 'done-future',
      title: 'Selesai Sebelum Waktunya',
      fullDate: '2026-12-25',
      timeLabel: '13:00 - 15:00',
      completed: true,
    };

    expect(getTaskStatus(pastDone)).toBe('selesai');
    expect(getTaskStatus(ongoingWindowDone)).toBe('selesai');
    expect(getTaskStatus(futureEarlyDone)).toBe('selesai');
    expect(isTaskActiveToday(ongoingWindowDone)).toBe(false);
  });

  it('aturan (b), (c), (d): membandingkan TANGGAL LENGKAP ISO (bukan hanya jam atau angka hari)', () => {
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    // Tanggal lampau dengan jam sore (14:00 - 16:00 > 10:00 pagi, tapi tanggal 10 Des sudah lewat!)
    const pastAfternoonTask = {
      id: 'past-afternoon',
      fullDate: '2026-12-10',
      timeLabel: '14:00 - 16:00',
      completed: false,
    };
    expect(getTaskStatus(pastAfternoonTask)).toBe('terlambat');

    // Hari yang sama, batas akhir baru saja lewat 1 menit (08:00 - 09:59 pada pukul 10:00)
    const earlierTodayTask = {
      id: 'earlier-today',
      fullDate: '2026-12-14',
      timeLabel: '08:00 - 09:59',
      completed: false,
    };
    expect(getTaskStatus(earlierTodayTask)).toBe('terlambat');

    // Sedang berlangsung: waktu mulai <= sekarang <= waktu akhir (termasuk tepat di batas mulai & akhir)
    const startingNowTask = {
      id: 'start-boundary',
      fullDate: '2026-12-14',
      timeLabel: '10:00 - 11:30',
      completed: false,
    };
    const endingNowTask = {
      id: 'end-boundary',
      fullDate: '2026-12-14',
      timeLabel: '08:30 - 10:00',
      completed: false,
    };
    expect(getTaskStatus(startingNowTask)).toBe('sedang berlangsung');
    expect(getTaskStatus(endingNowTask)).toBe('sedang berlangsung');

    // Mendatang di hari yang sama
    const laterTodayTask = {
      id: 'later-today',
      fullDate: '2026-12-14',
      timeLabel: '13:00 - 15:00',
      completed: false,
    };
    expect(getTaskStatus(laterTodayTask)).toBe('mendatang');

    // Bulan depan di angka tanggal yang sama (14 Januari 2027 jam 09:00 - 11:00) -> tetap mendatang!
    const nextMonthSameDayNumber = {
      id: 'next-month-14',
      dayDate: '14',
      fullDate: '2027-01-14',
      timeLabel: '09:00 - 11:00',
      completed: false,
    };
    expect(getTaskStatus(nextMonthSameDayNumber)).toBe('mendatang');
    expect(isTaskActiveToday(nextMonthSameDayNumber)).toBe(false);
  });

  it('menangani tugas yang melewati tengah malam (jam akhir lebih awal dari jam mulai)', () => {
    const crossMidnightTask = {
      id: 'night-shift',
      title: 'Deploy Tengah Malam',
      fullDate: '2026-12-14',
      timeLabel: '23:00 - 01:30',
      completed: false,
    };

    // Sebelum mulai (Senin 22:30)
    vi.setSystemTime(new Date(2026, 11, 14, 22, 30, 0));
    expect(getTaskStatus(crossMidnightTask)).toBe('mendatang');

    // Sebelum tengah malam (Senin 23:45)
    vi.setSystemTime(new Date(2026, 11, 14, 23, 45, 0));
    expect(getTaskStatus(crossMidnightTask)).toBe('sedang berlangsung');

    // Sesudah lewat tengah malam (Selasa 15 Des 00:45) -> masih sedang berlangsung & aktif hari ini
    vi.setSystemTime(new Date(2026, 11, 15, 0, 45, 0));
    expect(getTaskStatus(crossMidnightTask)).toBe('sedang berlangsung');
    expect(isTaskActiveToday(crossMidnightTask)).toBe(true);

    // Sesudah jam akhir lewat di hari berikutnya (Selasa 15 Des 01:31) -> terlambat
    vi.setSystemTime(new Date(2026, 11, 15, 1, 31, 0));
    expect(getTaskStatus(crossMidnightTask)).toBe('terlambat');

    // Durasi dihitung akurat 2.5 jam
    expect(getTaskDurationHours(crossMidnightTask)).toBe(2.5);
  });

  it('menangani tugas tanpa jam (sepanjang hari) dan pergantian hari tengah malam', () => {
    const timelessTask = {
      id: 'all-day-task',
      title: 'Kumpulkan Revisi',
      fullDate: '2026-12-14',
      timeLabel: '',
      hasTime: false,
      completed: false,
    };

    vi.setSystemTime(new Date(2026, 11, 13, 23, 59, 0));
    expect(getTaskStatus(timelessTask)).toBe('mendatang');

    vi.setSystemTime(new Date(2026, 11, 14, 0, 0, 0));
    expect(getTaskStatus(timelessTask)).toBe('sedang berlangsung');

    vi.setSystemTime(new Date(2026, 11, 14, 23, 59, 30));
    expect(getTaskStatus(timelessTask)).toBe('sedang berlangsung');

    // Jam berdetak melewati tengah malam (1 menit kemudian -> 15 Des 00:00:30)
    vi.advanceTimersByTime(60_000);
    expect(getTaskStatus(timelessTask)).toBe('terlambat');
  });

  it('menghitung durasi Evaluasi Mingguan berdasarkan completedAt per minggu & menghapusnya saat batal selesai', () => {
    // Tugas UIUX selesai Kamis 10 Des (2 jam: 10:00 - 12:00)
    const uiuxDone = {
      id: 'uiux',
      title: 'UIUX',
      fullDate: '2026-12-10',
      timeLabel: '10:00 - 12:00',
      completed: true,
      completedAt: new Date(2026, 11, 10, 11, 50, 0).toISOString(),
    };

    // Pada minggu 7-13 Desember (dilihat Jumat 11 Des): jam terpakai = 2 jam di hari Kamis
    vi.setSystemTime(new Date(2026, 11, 11, 9, 0, 0));
    const lastWeekEval = computeWeeklyEvaluation([uiuxDone]);
    expect(lastWeekEval.completedCount).toBe(1);
    expect(lastWeekEval.totalHours).toBe(2);
    expect(lastWeekEval.days.find((d) => d.id === 'kam')?.hours).toBe(2);

    // Pada minggu berikutnya (Senin 14 Des - Minggu 20 Des): grafik minggu ini mulai 0 jam
    vi.setSystemTime(new Date(2026, 11, 14, 9, 0, 0));
    const newWeekEmptyEval = computeWeeklyEvaluation([uiuxDone]);
    expect(newWeekEmptyEval.completedCount).toBe(0);
    expect(newWeekEmptyEval.totalHours).toBe(0);

    // Tambah tugas baru yang selesai Senin 14 Des (13:00 - 14:30 = 1.5 jam)
    const mondayTaskDone = {
      id: 'web-dev',
      title: 'Pemrograman Web',
      fullDate: '2026-12-14',
      timeLabel: '13:00 - 14:30',
      completed: true,
      completedAt: new Date(2026, 11, 14, 14, 15, 0).toISOString(),
    };
    const newWeekFilledEval = computeWeeklyEvaluation([uiuxDone, mondayTaskDone]);
    expect(newWeekFilledEval.completedCount).toBe(1);
    expect(newWeekFilledEval.totalHours).toBe(1.5);
    expect(newWeekFilledEval.days.find((d) => d.id === 'sen')?.hours).toBe(1.5);

    // Membatalkan status selesai menghapus completedAt dan menghitung ulang status
    const uncompletedUiux = {
      ...uiuxDone,
      completed: false,
      completedAt: null,
    };
    const uncompletedMonday = {
      ...mondayTaskDone,
      completed: false,
      completedAt: null,
    };

    // Pada Senin 14 Des pukul 09:00: UIUX (10 Des) kembali jadi "terlambat", Senin (13:00-14:30) jadi "mendatang"
    expect(getTaskStatus(uncompletedUiux)).toBe('terlambat');
    expect(getTaskStatus(uncompletedMonday)).toBe('mendatang');
    expect(computeWeeklyEvaluation([uncompletedUiux, uncompletedMonday]).totalHours).toBe(0);
  });

  it('memigrasi data lama di localStorage dengan aman tanpa menghapus data pengguna', () => {
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    const legacyTasks = [
      {
        id: 'legacy-done',
        title: 'UIUX Format Lama',
        description: 'Catatan penting pengguna',
        status: 'completed', // belum punya boolean `completed` maupun `completedAt`
        dayDate: '10', // belum punya `fullDate`
        timeLabel: '10:00 - 12:00',
        attachments: [{ id: 'att-1', name: 'desain.png', size: 1024, isImage: true }],
      },
      {
        id: 'legacy-stale',
        title: 'Tugas Basi In Progress',
        status: 'in_progress', // tersimpan statis in_progress padahal tanggal 10 Des sudah lewat
        fullDate: '2026-12-10',
        dayDate: '10',
        timeLabel: '08:00 - 09:00',
        subtasks: [{ id: 's1', title: 'Bab 1', done: false }],
      },
    ];

    const migrated = migrateStoredTasks(legacyTasks);
    expect(migrated).toHaveLength(2);

    // Data pengguna tetap utuh & status terkonversi benar
    expect(migrated[0].title).toBe('UIUX Format Lama');
    expect(migrated[0].description).toBe('Catatan penting pengguna');
    expect(migrated[0].attachments).toHaveLength(1);
    expect(migrated[0].completed).toBe(true);
    expect(migrated[0].fullDate).toBe('2026-12-10');
    expect(Boolean(migrated[0].completedAt)).toBe(true);
    expect(getTaskStatus(migrated[0])).toBe('selesai');

    // Tugas lama yang belum selesai otomatis dievaluasi ulang menjadi terlambat
    expect(migrated[1].completed).toBe(false);
    expect(migrated[1].completedAt).toBeNull();
    expect(migrated[1].subtasks).toHaveLength(1);
    expect(getTaskStatus(migrated[1])).toBe('terlambat');
  });
});
