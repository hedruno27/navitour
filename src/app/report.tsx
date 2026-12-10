import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { FIELD_CHECK_DAYS, MAX_DETAIL_LENGTH, submitReport, type ReportKind } from '@/features/reports/submit';
import { colors, fonts, radius, size, spacing, typography } from '@/theme/tokens';

const KINDS: { kind: ReportKind; key: 'report.optionRoute' | 'report.optionFare' | 'report.optionStop' | 'report.optionOther' }[] = [
  { kind: 'route', key: 'report.optionRoute' },
  { kind: 'fare', key: 'report.optionFare' },
  { kind: 'stop', key: 'report.optionStop' },
  { kind: 'other', key: 'report.optionOther' },
];

/** Reporte colaborativo de cambios de ruta, tarifa o paradero (PRD §5.4). Se abre desde Viaje. */
export default function ReportScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { placeId } = useLocalSearchParams<{ placeId?: string }>();
  const [kind, setKind] = useState<ReportKind | null>(null);
  const [detail, setDetail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const send = async () => {
    if (!kind) return;
    setState('sending');
    try {
      await submitReport(placeId, kind, detail);
      setState('sent');
    } catch {
      setState('idle');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top + spacing.s2 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topBar}>
        <Button variant="icon" icon="close" accessibilityLabel={t('common.a11y.close')} onPress={close} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.s6 }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.title} accessibilityRole="header">
          {t('report.title')}
        </Text>

        {state === 'sent' ? (
          <>
            <Text style={styles.body}>{t('report.sent', { count: FIELD_CHECK_DAYS })}</Text>
            <Button block label={t('route.backHome')} onPress={() => router.dismissTo('/')} />
          </>
        ) : (
          <>
            <Text style={styles.kicker}>{t('report.whatChanged')}</Text>
            <View style={styles.options} accessibilityRole="radiogroup">
              {KINDS.map((k) => {
                const selected = kind === k.kind;
                return (
                  <Pressable
                    key={k.kind}
                    onPress={() => setKind(k.kind)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={[styles.option, selected && styles.optionSelected]}>
                    <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{t(k.key)}</Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={detail}
              onChangeText={setDetail}
              placeholder={t('report.detailPlaceholder')}
              placeholderTextColor={colors.inkMuted}
              accessibilityLabel={t('report.detailPlaceholder')}
              multiline
              maxLength={MAX_DETAIL_LENGTH}
              style={styles.input}
            />

            <Button block label={t('report.send')} disabled={!kind || state === 'sending'} onPress={send} />
            <Text style={styles.note}>{t('trip.reportDisclaimer', { count: FIELD_CHECK_DAYS })}</Text>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  topBar: { paddingHorizontal: spacing.s4, alignItems: 'flex-end' },
  content: { padding: spacing.s5, gap: spacing.s4 },
  title: { ...typography.display, color: colors.ink },
  kicker: { ...typography.caption, color: colors.inkMuted },
  body: { ...typography.body, color: colors.ink },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  option: {
    minHeight: size.touchMin,
    justifyContent: 'center',
    paddingHorizontal: spacing.s4,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  optionSelected: { backgroundColor: colors.navy900, borderColor: colors.navy900 },
  optionLabel: { ...typography.headline, fontSize: 15, color: colors.ink },
  optionLabelSelected: { color: colors.onBrand },
  input: {
    minHeight: 120,
    padding: spacing.s4,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  note: { ...typography.label, fontSize: 13, color: colors.inkMuted, textAlign: 'center' },
});
