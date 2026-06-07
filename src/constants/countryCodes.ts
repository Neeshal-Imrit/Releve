export type CountryOption = {
  id: string;
  label: string;
  dialCode: string;
};

export const DEFAULT_COUNTRY_ID = "US";

const PINNED_COUNTRY_OPTIONS: CountryOption[] = [
  { id: "US", label: "USA", dialCode: "+1" },
  { id: "CA", label: "CAN", dialCode: "+1" }
];

const MORE_COUNTRY_OPTIONS: CountryOption[] = [
  { id: "AU", label: "Australia", dialCode: "+61" },
  { id: "AT", label: "Austria", dialCode: "+43" },
  { id: "BE", label: "Belgium", dialCode: "+32" },
  { id: "BR", label: "Brazil", dialCode: "+55" },
  { id: "CN", label: "China", dialCode: "+86" },
  { id: "DK", label: "Denmark", dialCode: "+45" },
  { id: "EG", label: "Egypt", dialCode: "+20" },
  { id: "FI", label: "Finland", dialCode: "+358" },
  { id: "FR", label: "France", dialCode: "+33" },
  { id: "DE", label: "Germany", dialCode: "+49" },
  { id: "GH", label: "Ghana", dialCode: "+233" },
  { id: "GR", label: "Greece", dialCode: "+30" },
  { id: "HK", label: "Hong Kong", dialCode: "+852" },
  { id: "IN", label: "India", dialCode: "+91" },
  { id: "ID", label: "Indonesia", dialCode: "+62" },
  { id: "IE", label: "Ireland", dialCode: "+353" },
  { id: "IL", label: "Israel", dialCode: "+972" },
  { id: "IT", label: "Italy", dialCode: "+39" },
  { id: "JP", label: "Japan", dialCode: "+81" },
  { id: "KE", label: "Kenya", dialCode: "+254" },
  { id: "MY", label: "Malaysia", dialCode: "+60" },
  { id: "MX", label: "Mexico", dialCode: "+52" },
  { id: "MU", label: "Mauritius", dialCode: "+230" },
  { id: "NL", label: "Netherlands", dialCode: "+31" },
  { id: "NZ", label: "New Zealand", dialCode: "+64" },
  { id: "NG", label: "Nigeria", dialCode: "+234" },
  { id: "NO", label: "Norway", dialCode: "+47" },
  { id: "PK", label: "Pakistan", dialCode: "+92" },
  { id: "PH", label: "Philippines", dialCode: "+63" },
  { id: "PL", label: "Poland", dialCode: "+48" },
  { id: "PT", label: "Portugal", dialCode: "+351" },
  { id: "QA", label: "Qatar", dialCode: "+974" },
  { id: "SA", label: "Saudi Arabia", dialCode: "+966" },
  { id: "SG", label: "Singapore", dialCode: "+65" },
  { id: "ZA", label: "South Africa", dialCode: "+27" },
  { id: "KR", label: "South Korea", dialCode: "+82" },
  { id: "ES", label: "Spain", dialCode: "+34" },
  { id: "SE", label: "Sweden", dialCode: "+46" },
  { id: "CH", label: "Switzerland", dialCode: "+41" },
  { id: "TW", label: "Taiwan", dialCode: "+886" },
  { id: "TH", label: "Thailand", dialCode: "+66" },
  { id: "TR", label: "Turkey", dialCode: "+90" },
  { id: "AE", label: "UAE", dialCode: "+971" },
  { id: "GB", label: "UK", dialCode: "+44" },
  { id: "VN", label: "Vietnam", dialCode: "+84" }
];

export const COUNTRY_OPTIONS: CountryOption[] = [
  ...PINNED_COUNTRY_OPTIONS,
  ...MORE_COUNTRY_OPTIONS.sort((left, right) => left.label.localeCompare(right.label))
];

export function getCountryOption(countryId: string) {
  return COUNTRY_OPTIONS.find((option) => option.id === countryId) ?? COUNTRY_OPTIONS[0];
}

export function getDialCode(countryId: string) {
  return getCountryOption(countryId).dialCode;
}
