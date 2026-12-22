import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/themeContext';

import {
  buildDateStripDays,
  DATE_STRIP_DEFAULTS,
  DATE_STRIP_STATUS,
  formatDateHeader,
} from './DateStrip.constants';
import { styles } from './DateStrip.styles';
import type { DateStripProps } from './DateStripInterface';

export function DateStrip({
  selectedDateIso,
  onSelectDate,
  statusByDate = {},
  language = 'es',
  daysBefore = DATE_STRIP_DEFAULTS.DAYS_BEFORE,
  daysAfter = DATE_STRIP_DEFAULTS.DAYS_AFTER,
  showDateLabel = true,
}: DateStripProps) {
  const { tokens } = useAppTheme();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const days = buildDateStripDays(new Date(), daysBefore, daysAfter, language, statusByDate);

  useEffect(() => {
    const selectedIdx = days.findIndex((d) => d.dateIso === selectedDateIso);
    const targetIdx = selectedIdx >= 0 ? selectedIdx : daysBefore;
    const x = Math.max(0, (targetIdx - 3) * (DATE_STRIP_DEFAULTS.ITEM_WIDTH + 6));
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x, animated: false });
    }, 30);
    return () => clearTimeout(timer);
  }, [daysBefore]);

  return (
    <View style={styles.wrapper}>
      {showDateLabel ? (
        <Text style={[styles.dateLabel, { color: tokens.text }]}>
          {formatDateHeader(selectedDateIso, language)}
        </Text>
      ) : null}

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {days.map((day) => {
          const active = day.dateIso === selectedDateIso;
          return (
            <Pressable
              key={day.dateIso}
              onPress={() => {
                Haptics.selectionAsync();
                onSelectDate(day.dateIso);
              }}
              style={[
                styles.dayItem,
                {
                  backgroundColor: active ? tokens.elevated : 'transparent',
                },
              ]}>
              <View style={styles.weekdayRow}>
                <Text
                  style={[
                    styles.weekday,
                    { color: active || day.isToday ? tokens.textBrand : tokens.muted },
                  ]}>
                  {day.weekdayLabel}
                </Text>
                {day.status === DATE_STRIP_STATUS.DONE ? (
                  <View style={[styles.doneBadge, { backgroundColor: tokens.brandPrimary }]}>
                    <Check size={9} color={tokens.onBrandPrimary} strokeWidth={3} />
                  </View>
                ) : null}
              </View>

              <View
                style={[
                  styles.dayCircle,
                  {
                    backgroundColor: active ? tokens.brandPrimary : 'transparent',
                    borderWidth: !active && day.isToday ? 1 : 0,
                    borderColor: day.isToday ? tokens.brandPrimary : 'transparent',
                  },
                ]}>
                <Text
                  style={[
                    styles.dayNum,
                    {
                      color: active
                        ? tokens.onBrandPrimary
                        : day.isToday
                          ? tokens.textBrand
                          : tokens.text,
                    },
                  ]}>
                  {day.dayNumber}
                </Text>
              </View>

              {day.status === DATE_STRIP_STATUS.PARTIAL ? (
                <View style={[styles.partialDot, { backgroundColor: tokens.textWarm }]} />
              ) : (
                <View style={styles.dotSpacer} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
