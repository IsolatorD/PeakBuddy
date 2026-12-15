import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  computeFastingStreakAndHistory,
  formatDurationHms,
  formatHoursMinutes,
} from './fastingStats.ts';

describe('Engine: fastingStats.ts', () => {
  it('1.- Debe formatear segundos en HH:MM:SS correctamente', () => {
    assert.equal(formatDurationHms(0), '00:00:00');
    assert.equal(formatDurationHms(3661), '01:01:01');
    assert.equal(formatDurationHms(16 * 3600 + 30 * 60), '16:30:00');
  });

  it('2.- Debe formatear minutos en horas y minutos legibles', () => {
    assert.equal(formatHoursMinutes(45), '45m');
    assert.equal(formatHoursMinutes(120), '2h');
    assert.equal(formatHoursMinutes(145), '2h 25m');
  });

  it('3.- Debe calcular racha consecutiva y conservar el mejor registro del mismo día', () => {
    const ref = new Date('2026-12-14T18:00:00');
    const summary = computeFastingStreakAndHistory(
      [
        {
          id: '1',
          protocol: '16:8',
          targetHours: 16,
          startedAt: '2026-12-13T18:00:00',
          endedAt: '2026-12-14T11:00:00', // 17h -> met
        },
        {
          id: '2',
          protocol: '16:8',
          targetHours: 16,
          startedAt: '2026-12-14T12:00:00',
          endedAt: '2026-12-14T14:00:00', // 2h same day -> ignored in favor of 17h
        },
        {
          id: '3',
          protocol: '16:8',
          targetHours: 16,
          startedAt: '2026-12-12T18:00:00',
          endedAt: '2026-12-13T10:30:00', // 16.5h -> met
        },
        {
          id: '4',
          protocol: '16:8',
          targetHours: 16,
          startedAt: '2026-12-11T20:00:00',
          endedAt: '2026-12-12T06:00:00', // 10h -> not met (breaks streak)
        },
      ],
      ref,
    );

    assert.equal(summary.currentStreak, 2);
    assert.equal(summary.completedDaysCount, 2);
    assert.equal(summary.recentHistory.length, 3);
    assert.equal(summary.recentHistory[0].goalMet, true);
    assert.equal(summary.recentHistory[2].goalMet, false);
    assert.equal(summary.recentHistory[2].missingMinutes, 360);
  });
});
