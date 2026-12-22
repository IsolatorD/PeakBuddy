import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { APP_LANG } from '@/constants/appConstants';
import { useAppTheme } from '@/theme/themeContext';

import { buildMonthCells, CALENDAR_MONTH_NAMES, CALENDAR_WEEKDAYS } from './MonthlyCalendar.constants';
import { styles } from './MonthlyCalendar.styles';
import type { MonthlyCalendarProps } from './MonthlyCalendarInterface';

export function MonthlyCalendar({
  year,
  monthIndex0,
  trainedDays,
  selectedDay,
  language,
  onSelectDay,
}: MonthlyCalendarProps) {
  const { tokens } = useAppTheme();

  const cells = useMemo(() => buildMonthCells(year, monthIndex0), [year, monthIndex0]);
  const trainedSet = useMemo(() => new Set(trainedDays), [trainedDays]);
  const weekdays = CALENDAR_WEEKDAYS[language];
  const monthLabel = `${CALENDAR_MONTH_NAMES[language][monthIndex0]} ${year}`;

  return (
    <>
      <View style={styles.header}>
        <Text style={[styles.monthTitle, { color: tokens.text }]}>{monthLabel}</Text>
        <Text style={[styles.trainedCount, { color: tokens.textBrand }]}>
          {trainedDays.length} {language === APP_LANG.EN ? 'days' : 'días'}
        </Text>
      </View>

      <View style={styles.weekdaysRow}>
        {weekdays.map((d, idx) => (
          <View key={idx} style={styles.weekdayCell}>
            <Text style={[styles.weekdayText, { color: tokens.muted }]}>{d}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <View key={`empty-${idx}`} style={styles.daySlot} />;
          }
          const isSelected = day === selectedDay;
          const isTrained = trainedSet.has(day);
          return (
            <View key={day} style={styles.daySlot}>
              <Pressable
                onPress={() => onSelectDay(day)}
                accessibilityLabel={`Día ${day}`}
                style={[
                  styles.dayButton,
                  {
                    backgroundColor: isSelected
                      ? tokens.brandPrimary
                      : isTrained
                        ? tokens.softBrand
                        : 'transparent',
                  },
                ]}>
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: isSelected
                        ? tokens.onBrandPrimary
                        : isTrained
                          ? tokens.textBrand
                          : tokens.muted,
                    },
                  ]}>
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </>
  );
}
