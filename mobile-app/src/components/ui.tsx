import React, { type ReactNode, useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { radii, themeColors, type ThemePalette } from '../../../shared/theme/tokens'
import { useTheme } from '../lib/theme'

// Backwards-compatible flat alias for light palette references in screens.
export const colors = {
  bg: themeColors.light.canvas,
  paper: themeColors.light.surface,
  subtle: themeColors.light.subtle,
  ink: themeColors.light.textPrimary,
  muted: themeColors.light.textSecondary,
  textMuted: themeColors.light.textMuted,
  accent: themeColors.light.brand,
  accentPressed: themeColors.light.brandPressed,
  accentText: themeColors.light.brandText,
  soft: themeColors.light.brandSoft,
  sage: themeColors.light.accentSoft,
  teal: themeColors.light.accent,
  line: themeColors.light.border,
  lineStrong: themeColors.light.borderStrong,
}

const menuRoutes = [
  { label: 'Home', route: '/' },
  { label: 'Rooms', route: '/india' },
  { label: 'Roommates', route: '/india/roommates' },
  { label: 'List a room', route: '/india/new' },
  { label: 'Manage account', route: '/settings' },
] as const

export function Screen({
  children,
  back = false,
  title = 'Roomsetu',
  scroll = true,
}: {
  children: ReactNode
  back?: boolean
  title?: string
  scroll?: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { palette, isDark } = useTheme()

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: palette.canvas }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View
        style={[
          s.header,
          { backgroundColor: palette.surface, borderBottomColor: palette.border },
        ]}
      >
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={({ pressed }) => [
              s.iconBtn,
              { borderColor: palette.border, backgroundColor: palette.surface },
              pressed && s.pressed,
            ]}
          >
            <Text style={[s.backText, { color: palette.textPrimary }]}>‹</Text>
          </Pressable>
        )}

        <View
          style={[
            s.brandMark,
            { backgroundColor: palette.textPrimary },
          ]}
        >
          <Text style={[s.brandMarkText, { color: palette.surface }]}>R</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[s.brand, { color: palette.textPrimary }]}>
            {title === 'Roomsetu' ? 'Roomsetu' : title}
          </Text>
          <Text style={[s.brandCaption, { color: palette.textSecondary }]}>
            {title === 'Roomsetu' ? 'Rooms & flatmates across India' : 'Roomsetu'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open navigation menu"
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [
            s.iconBtn,
            { borderColor: palette.border, backgroundColor: palette.subtle },
            pressed && s.pressed,
          ]}
        >
          <Text style={[s.menuGlyph, { color: palette.textPrimary }]}>≡</Text>
        </Pressable>
      </View>

      {/* Bottom Sheet Navigation Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={[s.sheetOverlay, { backgroundColor: palette.overlay }]}>
          <Pressable
            accessibilityLabel="Close menu"
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuOpen(false)}
          />
          <View
            style={[
              s.sheetPanel,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={[s.sheetHandle, { backgroundColor: palette.borderStrong }]} />
            <View style={[s.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
              <Text style={[s.sectionTitle, { color: palette.textPrimary }]}>Navigate</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMenuOpen(false)}
                style={({ pressed }) => [
                  s.iconBtn,
                  { borderColor: palette.border, backgroundColor: palette.subtle },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.menuGlyph, { color: palette.textPrimary }]}>×</Text>
              </Pressable>
            </View>
            {menuRoutes.map(item => (
              <Pressable
                key={item.route}
                accessibilityRole="button"
                style={({ pressed }) => [
                  s.sheetItem,
                  { backgroundColor: palette.canvas, borderColor: palette.border },
                  pressed && s.pressed,
                ]}
                onPress={() => {
                  setMenuOpen(false)
                  router.navigate(item.route)
                }}
              >
                <Text style={[s.choiceText, { color: palette.textPrimary, flex: 1 }]}>
                  {item.label}
                </Text>
                <Text style={{ color: palette.textMuted, fontSize: 20 }}>›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
          {children}
        </ScrollView>
      ) : (
        <View style={s.flex}>{children}</View>
      )}
    </SafeAreaView>
  )
}

export function Heading({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <Text style={[s.heading, { color: palette.textPrimary }]}>{children}</Text>
}

export function Muted({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <Text style={[s.muted, { color: palette.textSecondary }]}>{children}</Text>
}

export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string
  onPress: () => void
  secondary?: boolean
  disabled?: boolean
}) {
  const { palette } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary
          ? { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border }
          : { backgroundColor: pressed ? palette.brandPressed : palette.brand },
        pressed && !disabled && s.pressedScale,
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text
        style={[
          s.buttonText,
          { color: secondary ? palette.textPrimary : palette.brandOnPrimary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

export function Choice({
  label,
  selected,
  onPress,
  detail,
}: {
  label: string
  selected: boolean
  onPress: () => void
  detail?: string
}) {
  const { palette } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        s.choice,
        {
          backgroundColor: selected ? palette.brandSoft : palette.surface,
          borderColor: selected ? palette.brand : palette.border,
        },
        pressed && s.pressedScale,
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={[
            s.choiceText,
            { color: selected ? palette.brandText : palette.textPrimary },
          ]}
        >
          {label}
        </Text>
        {detail && <Text style={[s.muted, { color: palette.textSecondary, fontSize: 13 }]}>{detail}</Text>}
      </View>
      <View
        style={[
          s.radioOuter,
          { borderColor: selected ? palette.brand : palette.borderStrong },
        ]}
      >
        {selected && <View style={[s.radioInner, { backgroundColor: palette.brand }]} />}
      </View>
    </Pressable>
  )
}

export function Field(props: TextInputProps) {
  const { palette } = useTheme()
  return (
    <TextInput
      placeholderTextColor={palette.textMuted}
      {...props}
      style={[
        s.input,
        {
          backgroundColor: palette.subtle,
          borderColor: palette.border,
          color: palette.textPrimary,
        },
        props.style,
      ]}
    />
  )
}

export function Label({ children }: { children: ReactNode }) {
  const { palette } = useTheme()
  return <Text style={[s.label, { color: palette.textPrimary }]}>{children}</Text>
}

export function Chip({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'brand' | 'teal'
}) {
  const { palette } = useTheme()
  const bg =
    tone === 'brand' ? palette.brandSoft : tone === 'teal' ? palette.accentSoft : palette.subtle
  const fg =
    tone === 'brand' ? palette.brandText : tone === 'teal' ? palette.accent : palette.textSecondary
  return (
    <View style={[s.chip, { backgroundColor: bg }]}>
      <Text style={[s.chipText, { color: fg }]}>{children}</Text>
    </View>
  )
}

export function SurfaceCard({
  children,
  palette,
}: {
  children: ReactNode
  palette?: ThemePalette
}) {
  const theme = useTheme()
  const p = palette ?? theme.palette
  return (
    <View
      style={[
        s.roomCard,
        { backgroundColor: p.surface, borderColor: p.border },
      ]}
    >
      {children}
    </View>
  )
}

// Accessible touch slider with increment/decrement actions.
export function Range({
  value,
  min,
  max,
  step,
  onChange,
}: {
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
}) {
  const [width, setWidth] = useState(1)
  const { palette } = useTheme()
  const fraction = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)))
  const change = (v: number) => onChange(Math.max(min, Math.min(max, v)))
  return (
    <View style={s.row}>
      <Pressable
        accessibilityRole="adjustable"
        accessibilityValue={{ min, max, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e =>
          change(value + (e.nativeEvent.actionName === 'increment' ? step : -step))
        }
        onLayout={e => setWidth(e.nativeEvent.layout.width)}
        onTouchMove={e =>
          change(min + Math.round(((e.nativeEvent.locationX / width) * (max - min)) / step) * step)
        }
        onPress={e =>
          change(min + Math.round(((e.nativeEvent.locationX / width) * (max - min)) / step) * step)
        }
        style={s.trackTouch}
      >
        <View pointerEvents="none" style={[s.track, { backgroundColor: palette.subtle }]}>
          <View style={[s.fill, { width: `${fraction * 100}%`, backgroundColor: palette.brand }]} />
        </View>
      </Pressable>
      <Text style={[s.choiceText, { color: palette.textPrimary, minWidth: 52, textAlign: 'right' }]}>
        {value}
      </Text>
    </View>
  )
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: { fontSize: 16, fontWeight: '800' },
  brand: { color: colors.ink, fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  brandCaption: { color: colors.muted, fontSize: 11, fontWeight: '500' },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuGlyph: { fontSize: 22, fontWeight: '600', lineHeight: 24 },
  backText: { fontSize: 30, fontWeight: '400', lineHeight: 32, marginTop: -2 },
  pressed: { opacity: 0.8 },
  pressedScale: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  sheetOverlay: { flex: 1, justifyContent: 'flex-end' },
  sheetPanel: {
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 8,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 9999,
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetItem: {
    minHeight: 48,
    borderRadius: radii.control,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  body: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 36, gap: 14 },
  heading: { fontSize: 26, fontWeight: '700', color: colors.ink, letterSpacing: -0.5, lineHeight: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.ink, letterSpacing: -0.2 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  secondary: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  buttonText: { fontSize: 15, fontWeight: '600' },
  choice: {
    minHeight: 52,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.control,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  choiceText: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.control,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.subtle,
    color: colors.ink,
    fontSize: 15,
  },
  label: { color: colors.ink, fontSize: 13, fontWeight: '600', marginTop: 4 },
  chip: {
    backgroundColor: colors.subtle,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  trackTouch: { flex: 1, height: 44, justifyContent: 'center' },
  track: { height: 6, borderRadius: radii.pill, backgroundColor: colors.subtle, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radii.pill, backgroundColor: colors.accent },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  roomCard: {
    backgroundColor: colors.paper,
    borderRadius: radii.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  roomImage: { width: '100%', aspectRatio: 16 / 10, backgroundColor: colors.subtle },
  cardBadges: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6 },
  typeBadge: {
    backgroundColor: colors.paper,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  lightBadge: {
    backgroundColor: colors.sage,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  badgeText: { color: colors.ink, fontSize: 11, fontWeight: '600' },
  priceBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: colors.paper,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  priceText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  cardTitle: { color: colors.ink, fontSize: 16, fontWeight: '600' },
  cardLink: { color: colors.teal, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  eyebrow: { color: colors.teal, fontSize: 12, fontWeight: '600', letterSpacing: 0.6 },
})
