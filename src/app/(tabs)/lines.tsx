import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Icon, LineBadge } from '@/components';
import { lineNumber, linePathStatus, lineVehicle, useLines } from '@/features/lines/use-lines';
import { colors, fonts, radius, size, spacing, typography } from '@/theme/tokens';
import type { TransitLine } from '@/types/line';

/** Catálogo de rutas autorizadas de la ciudad, con búsqueda por código, empresa o barrio. */
export default function LinesScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const { total, results } = useLines(query);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.s4 }]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t('lines.title')}
        </Text>
        <Text style={styles.subtitle}>{t('lines.count', { count: total })}</Text>
        <View style={styles.search}>
          <Icon name="search" color={colors.navy900} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('lines.searchPlaceholder')}
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel={t('lines.searchPlaceholder')}
            autoCorrect={false}
            returnKeyType="search"
            style={styles.input}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('common.a11y.clear')} hitSlop={spacing.s3}>
              <Icon name="close" size="sm" color={colors.navy500} />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(l) => l.code}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => <LineRow line={item} />}
        ListEmptyComponent={<Text style={styles.empty}>{t('lines.empty', { query: query.trim() })}</Text>}
      />
    </View>
  );
}

function LineRow({ line }: { line: TransitLine }) {
  const { t } = useTranslation();
  const isTest = linePathStatus(line.code) === 'test';
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/line/[code]', params: { code: line.code } })}
      accessibilityRole="button"
      accessibilityLabel={`${line.code}. ${line.origin} → ${line.destination}. ${line.company}${isTest ? `. ${t('lines.testBadge')}` : ''}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <LineBadge line={lineNumber(line.code)} vehicle={lineVehicle(line)} small />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>
          {line.origin} → {line.destination}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={1}>
          {line.company}
        </Text>
        {line.headwayMin !== null && <Text style={styles.rowMeta}>{t('lines.every', { count: line.headwayMin })}</Text>}
        {isTest && <Badge label={t('lines.testBadge')} variant="status" icon="flag" style={styles.rowBadge} />}
      </View>
      <Icon name="chevR" color={colors.navy500} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: spacing.s5, paddingBottom: spacing.s3, gap: spacing.s1 },
  title: { ...typography.display, color: colors.ink },
  subtitle: { ...typography.label, color: colors.inkMuted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    minHeight: size.touchMin,
    marginTop: spacing.s3,
    paddingHorizontal: spacing.s4,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  input: { flex: 1, minWidth: 0, paddingVertical: spacing.s2, fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  list: { paddingHorizontal: spacing.s5, paddingBottom: spacing.s6 },
  separator: { height: 1, backgroundColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3, minHeight: 72, paddingVertical: spacing.s3 },
  pressed: { opacity: 0.6 },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { ...typography.headline, fontSize: 16, color: colors.ink },
  rowMeta: { ...typography.label, fontSize: 13, color: colors.inkMuted },
  rowBadge: { marginTop: spacing.s1 },
  empty: { ...typography.body, color: colors.inkMuted, paddingVertical: spacing.s6, textAlign: 'center' },
});
