import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { type PropsWithChildren, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type StyleProp,
  type ViewStyle
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COUNTRY_OPTIONS, getCountryOption } from "@/constants/countryCodes";
import { theme } from "@/constants/theme";
import {
  formatDateOfBirthDisplay,
  formatDateToIso,
  getEarliestAllowedBirthDate,
  getLatestAllowedBirthDate,
  parseIsoDate
} from "@/utils/validation";

type AuthScaffoldProps = PropsWithChildren<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  step?: number;
  totalSteps?: number;
}>;

export function AuthScaffold({ children, eyebrow, title, subtitle, footer, step, totalSteps }: AuthScaffoldProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            {step && totalSteps ? <StepProgress step={step} totalSteps={totalSteps} /> : null}
          </View>
          <View style={styles.card}>{children}</View>
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type ButtonProps = PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  style?: StyleProp<ViewStyle>;
}>;

export function Button({ children, onPress, disabled, loading, variant = "primary", style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "primary" && styles.primaryButton,
        variant === "secondary" && styles.secondaryButton,
        variant === "ghost" && styles.ghostButton,
        (disabled || loading) && styles.disabled,
        pressed && !disabled ? styles.pressed : null,
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? theme.colors.background : theme.colors.text} />
      ) : (
        <Text style={[styles.buttonText, variant === "primary" && styles.primaryButtonText]}>{children}</Text>
      )}
    </Pressable>
  );
}

type FieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function Field({ label, error, style, ...props }: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={theme.colors.textSubtle}
        selectionColor={theme.colors.text}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

type OptionPillProps = PropsWithChildren<{
  selected: boolean;
  onPress: () => void;
}>;

type CountryCodeDropdownProps = {
  label?: string;
  value: string;
  onChange: (countryId: string) => void;
};

export function CountryCodeDropdown({ label = "Country code", value, onChange }: CountryCodeDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = getCountryOption(value);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [styles.dropdownTrigger, pressed && styles.pressed]}
      >
        <Text style={styles.dropdownValue}>
          {selected.label} {selected.dialCode}
        </Text>
        <Text style={styles.dropdownChevron}>▾</Text>
      </Pressable>
      <Modal animationType="fade" onRequestClose={() => setIsOpen(false)} transparent visible={isOpen}>
        <Pressable onPress={() => setIsOpen(false)} style={styles.dropdownBackdrop}>
          <Pressable onPress={(event) => event.stopPropagation()} style={styles.dropdownSheet}>
            <Text style={styles.dropdownSheetTitle}>Select country code</Text>
            <ScrollView keyboardShouldPersistTaps="handled" style={styles.dropdownList}>
              {COUNTRY_OPTIONS.map((option) => {
                const isSelected = option.id === value;

                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      onChange(option.id);
                      setIsOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.dropdownOption,
                      isSelected && styles.dropdownOptionSelected,
                      pressed && styles.pressed
                    ]}
                  >
                    <Text style={[styles.dropdownOptionLabel, isSelected && styles.dropdownOptionLabelSelected]}>
                      {option.label}
                    </Text>
                    <Text style={[styles.dropdownOptionCode, isSelected && styles.dropdownOptionLabelSelected]}>
                      {option.dialCode}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

type DateOfBirthPickerProps = {
  label?: string;
  value: string;
  onChange: (isoDate: string) => void;
};

export function DateOfBirthPicker({ label = "Date of birth", value, onChange }: DateOfBirthPickerProps) {
  const minimumDate = useMemo(() => getEarliestAllowedBirthDate(), []);
  const maximumDate = useMemo(() => getLatestAllowedBirthDate(), []);
  const didSetDefault = useRef(false);
  const [selectedDate, setSelectedDate] = useState(() => parseIsoDate(value) ?? maximumDate);

  useEffect(() => {
    const parsed = parseIsoDate(value);

    if (parsed) {
      setSelectedDate(parsed);
      return;
    }

    if (!didSetDefault.current) {
      didSetDefault.current = true;
      onChange(formatDateToIso(maximumDate));
    }
  }, [maximumDate, onChange, value]);

  function handleChange(_event: DateTimePickerEvent, date?: Date) {
    if (!date) {
      return;
    }

    const clampedDate =
      date.getTime() > maximumDate.getTime()
        ? maximumDate
        : date.getTime() < minimumDate.getTime()
          ? minimumDate
          : date;

    setSelectedDate(clampedDate);
    onChange(formatDateToIso(clampedDate));
  }

  const displayValue = formatDateOfBirthDisplay(value || formatDateToIso(selectedDate));

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.datePickerValue}>{displayValue}</Text>
      <View style={styles.datePickerWrap}>
        <DateTimePicker
          display={Platform.OS === "ios" ? "inline" : "calendar"}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
          mode="date"
          onChange={handleChange}
          themeVariant="dark"
          value={selectedDate}
        />
      </View>
      <Text style={styles.datePickerHint}>Select a date on or before {formatDateOfBirthDisplay(formatDateToIso(maximumDate))}.</Text>
    </View>
  );
}

export function OptionPill({ children, selected, onPress }: OptionPillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, selected && styles.pillSelected, pressed && styles.pressed]}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{children}</Text>
    </Pressable>
  );
}

export function StepProgress({ step, totalSteps }: { step: number; totalSteps: number }) {
  return (
    <View style={styles.progressWrap}>
      <Text style={styles.progressText}>
        Step {step} of {totalSteps}
      </Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(step / totalSteps, 1) * 100}%` }]} />
      </View>
    </View>
  );
}

export function InlineError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <Text style={styles.inlineError}>{message}</Text>;
}

export function SectionTitle({ children }: PropsWithChildren) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl
  },
  header: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
    paddingTop: theme.spacing.lg
  },
  eyebrow: {
    color: theme.colors.textMuted,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: "uppercase"
  },
  title: {
    color: theme.colors.text,
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -1
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24
  },
  card: {
    gap: theme.spacing.md
  },
  footer: {
    padding: theme.spacing.lg,
    borderTopColor: theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.background
  },
  button: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    justifyContent: "center",
    minHeight: 54,
    paddingHorizontal: theme.spacing.lg
  },
  primaryButton: {
    backgroundColor: theme.colors.accent
  },
  secondaryButton: {
    borderColor: theme.colors.border,
    borderWidth: 1,
    backgroundColor: theme.colors.panel
  },
  ghostButton: {
    backgroundColor: "transparent"
  },
  buttonText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  primaryButtonText: {
    color: theme.colors.background
  },
  disabled: {
    opacity: 0.45
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.99 }]
  },
  fieldGroup: {
    gap: theme.spacing.xs
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: "600"
  },
  input: {
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    color: theme.colors.text,
    fontSize: 17,
    minHeight: 54,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm
  },
  inputError: {
    borderColor: theme.colors.danger
  },
  datePickerValue: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "600"
  },
  datePickerWrap: {
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    overflow: "hidden"
  },
  datePickerHint: {
    color: theme.colors.textSubtle,
    fontSize: 13,
    lineHeight: 18
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13
  },
  progressWrap: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md
  },
  progressText: {
    color: theme.colors.textMuted,
    fontSize: 13
  },
  progressTrack: {
    backgroundColor: theme.colors.panelElevated,
    borderRadius: theme.radius.pill,
    height: 4,
    overflow: "hidden"
  },
  progressFill: {
    backgroundColor: theme.colors.text,
    borderRadius: theme.radius.pill,
    height: 4
  },
  pill: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm
  },
  pillSelected: {
    backgroundColor: theme.colors.text,
    borderColor: theme.colors.text
  },
  pillText: {
    color: theme.colors.textMuted,
    fontSize: 15,
    fontWeight: "600"
  },
  pillTextSelected: {
    color: theme.colors.background
  },
  inlineError: {
    color: theme.colors.danger,
    fontSize: 14,
    lineHeight: 20
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: theme.spacing.md
  },
  dropdownTrigger: {
    alignItems: "center",
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 54,
    paddingHorizontal: theme.spacing.md
  },
  dropdownValue: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "600"
  },
  dropdownChevron: {
    color: theme.colors.textMuted,
    fontSize: 16
  },
  dropdownBackdrop: {
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    flex: 1,
    justifyContent: "flex-end"
  },
  dropdownSheet: {
    backgroundColor: theme.colors.panelElevated,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    maxHeight: "70%",
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg
  },
  dropdownSheetTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: theme.spacing.md
  },
  dropdownList: {
    flexGrow: 0
  },
  dropdownOption: {
    alignItems: "center",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md
  },
  dropdownOptionSelected: {
    backgroundColor: theme.colors.text,
    borderColor: theme.colors.text
  },
  dropdownOptionLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600"
  },
  dropdownOptionCode: {
    color: theme.colors.textMuted,
    fontSize: 16,
    fontWeight: "600"
  },
  dropdownOptionLabelSelected: {
    color: theme.colors.background
  }
});
