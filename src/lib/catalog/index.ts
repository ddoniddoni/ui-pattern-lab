import { metricCard } from "@/patterns/metric-card/meta";
import { periodMetrics } from "@/patterns/period-metrics/meta";
import { proportionBar } from "@/patterns/proportion-bar/meta";
import { donutChart } from "@/patterns/donut-chart/meta";
import { bulletChart } from "@/patterns/bullet-chart/meta";
import { rankedList } from "@/patterns/ranked-list/meta";
import { statusBadge } from "@/patterns/status-badge/meta";
import { inlineNotice } from "@/patterns/inline-notice/meta";
import { notificationCenter } from "@/patterns/notification-center/meta";
import { stepIndicator } from "@/patterns/step-indicator/meta";
import { descriptionList } from "@/patterns/description-list/meta";
import { activityTimeline } from "@/patterns/activity-timeline/meta";
import { diffViewer } from "@/patterns/diff-viewer/meta";
import { invoiceSummary } from "@/patterns/invoice-summary/meta";
import { meetingCard } from "@/patterns/meeting-card/meta";
import { dailyAgenda } from "@/patterns/daily-agenda/meta";
import { monthCalendar } from "@/patterns/month-calendar/meta";
import { timeSlotPicker } from "@/patterns/time-slot-picker/meta";
import { timeZoneList } from "@/patterns/time-zone-list/meta";
import { usageGauge } from "@/patterns/usage-gauge/meta";
import { uptimeHistory } from "@/patterns/uptime-history/meta";
import { deploymentSummary } from "@/patterns/deployment-summary/meta";
import { logViewer } from "@/patterns/log-viewer/meta";
import { modalDialog } from "@/patterns/modal-dialog/meta";
import { drawer } from "@/patterns/drawer/meta";
import { lightbox } from "@/patterns/lightbox/meta";
import { commandPalette } from "@/patterns/command-palette/meta";
import { contextMenu } from "@/patterns/context-menu/meta";
import { snapBottomSheet } from "@/patterns/snap-bottom-sheet/meta";
import { popover } from "@/patterns/popover/meta";
import { selectionMenu } from "@/patterns/selection-menu/meta";
import { tooltip } from "@/patterns/tooltip/meta";
import { tabs } from "@/patterns/tabs/meta";
import { accordion } from "@/patterns/accordion/meta";
import { readMore } from "@/patterns/read-more/meta";
import { expandableTable } from "@/patterns/expandable-table/meta";
import { advancedOptions } from "@/patterns/advanced-options/meta";
import { carousel } from "@/patterns/carousel/meta";
import { select } from "@/patterns/select/meta";
import { combobox } from "@/patterns/combobox/meta";
import { dateRangePicker } from "@/patterns/date-range-picker/meta";
import { textField } from "@/patterns/text-field/meta";
import { inlineEdit } from "@/patterns/inline-edit/meta";
import { usernameField } from "@/patterns/username-field/meta";
import { otpInput } from "@/patterns/otp-input/meta";
import { phoneInput } from "@/patterns/phone-input/meta";
import { emailInput } from "@/patterns/email-input/meta";
import { tagInput } from "@/patterns/tag-input/meta";
import { mentionInput } from "@/patterns/mention-input/meta";
import { starRating } from "@/patterns/star-rating/meta";
import { segmentedControl } from "@/patterns/segmented-control/meta";
import { passwordField } from "@/patterns/password-field/meta";
import { amountInput } from "@/patterns/amount-input/meta";
import { formValidation } from "@/patterns/form-validation/meta";
import { multiStepForm } from "@/patterns/multi-step-form/meta";
import { fileUpload } from "@/patterns/file-upload/meta";
import { imageCropper } from "@/patterns/image-cropper/meta";
import { signaturePad } from "@/patterns/signature-pad/meta";
import { checkboxGroup } from "@/patterns/checkbox-group/meta";
import { radioGroup } from "@/patterns/radio-group/meta";
import { switchPattern } from "@/patterns/switch/meta";
import { slider } from "@/patterns/slider/meta";
import { rangeSlider } from "@/patterns/range-slider/meta";
import { colorPicker } from "@/patterns/color-picker/meta";
import { timePicker } from "@/patterns/time-picker/meta";
import { numberStepper } from "@/patterns/number-stepper/meta";
import { progressBar } from "@/patterns/progress-bar/meta";
import { toast } from "@/patterns/toast/meta";
import { loadingButton } from "@/patterns/loading-button/meta";
import { pullToRefresh } from "@/patterns/pull-to-refresh/meta";
import { holdToConfirm } from "@/patterns/hold-to-confirm/meta";
import { skeleton } from "@/patterns/skeleton/meta";
import { emptyState } from "@/patterns/empty-state/meta";
import { copyButton } from "@/patterns/copy-button/meta";
import { pagination } from "@/patterns/pagination/meta";
import { loadMoreList } from "@/patterns/load-more-list/meta";
import { breadcrumb } from "@/patterns/breadcrumb/meta";
import { bottomNavigation } from "@/patterns/bottom-navigation/meta";
import { collapsibleSidebar } from "@/patterns/collapsible-sidebar/meta";
import { treeView } from "@/patterns/tree-view/meta";
import { tableOfContents } from "@/patterns/table-of-contents/meta";
import { dataTable } from "@/patterns/data-table/meta";
import { reorderableList } from "@/patterns/reorderable-list/meta";
import { kanbanBoard } from "@/patterns/kanban-board/meta";
import { imageComparison } from "@/patterns/image-comparison/meta";
import { lineChart } from "@/patterns/line-chart/meta";
import { barChart } from "@/patterns/bar-chart/meta";
import { activityHeatmap } from "@/patterns/activity-heatmap/meta";
import { swipeActions } from "@/patterns/swipe-actions/meta";
import { filterChips } from "@/patterns/filter-chips/meta";
import type { CategoryId, PatternMeta } from "./types";
const entries = [
  metricCard,
  periodMetrics,
  proportionBar,
  donutChart,
  bulletChart,
  rankedList,
  statusBadge,
  inlineNotice,
  notificationCenter,
  stepIndicator,
  descriptionList,
  activityTimeline,
  diffViewer,
  invoiceSummary,
  meetingCard,
  dailyAgenda,
  monthCalendar,
  timeSlotPicker,
  timeZoneList,
  usageGauge,
  uptimeHistory,
  deploymentSummary,
  logViewer,
  modalDialog,
  drawer,
  lightbox,
  commandPalette,
  contextMenu,
  snapBottomSheet,
  popover,
  selectionMenu,
  tooltip,
  tabs,
  accordion,
  readMore,
  expandableTable,
  advancedOptions,
  carousel,
  select,
  combobox,
  dateRangePicker,
  textField,
  inlineEdit,
  usernameField,
  passwordField,
  otpInput,
  phoneInput,
  emailInput,
  tagInput,
  mentionInput,
  starRating,
  segmentedControl,
  amountInput,
  formValidation,
  multiStepForm,
  fileUpload,
  imageCropper,
  signaturePad,
  checkboxGroup,
  radioGroup,
  switchPattern,
  slider,
  rangeSlider,
  colorPicker,
  timePicker,
  numberStepper,
  progressBar,
  toast,
  loadingButton,
  pullToRefresh,
  holdToConfirm,
  skeleton,
  emptyState,
  copyButton,
  pagination,
  loadMoreList,
  breadcrumb,
  bottomNavigation,
  collapsibleSidebar,
  treeView,
  tableOfContents,
  dataTable,
  reorderableList,
  kanbanBoard,
  imageComparison,
  lineChart,
  barChart,
  activityHeatmap,
  swipeActions,
  filterChips,
] as const satisfies readonly PatternMeta[];
export type PatternSlug = (typeof entries)[number]["slug"];
type PlannedEntry = Omit<PatternMeta, "status" | "slug"> & {
  status: "planned";
  slug: PatternSlug;
};
export const patterns: readonly ((typeof entries)[number] | PlannedEntry)[] =
  entries;
export const categories = [
  { id: "metrics", label: "데이터 요약" },
  { id: "notices", label: "상태와 안내" },
  { id: "records", label: "문서와 이력" },
  { id: "schedule", label: "일정과 시간" },
  { id: "operations", label: "운영 현황" },
  { id: "overlay", label: "오버레이" },
  { id: "disclosure", label: "콘텐츠 전환" },
  { id: "input", label: "입력" },
  { id: "feedback", label: "피드백과 상태" },
  { id: "navigation", label: "이동" },
  { id: "data", label: "데이터 탐색" },
] as const satisfies readonly { id: CategoryId; label: string }[];
export type PatternKind = "all" | "static" | "interactive";
export function matchesKind(pattern: PatternMeta, kind: PatternKind) {
  if (kind === "all") return true;
  return kind === "static"
    ? pattern.demo?.mode === "static"
    : pattern.demo?.mode !== "static";
}
function groupPatterns(kind: PatternKind) {
  const items = patterns.filter((pattern) => matchesKind(pattern, kind));
  return categories
    .map((category) => ({
      ...category,
      items: items.filter((item) => item.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);
}
export const groupsByKind = {
  all: groupPatterns("all"),
  static: groupPatterns("static"),
  interactive: groupPatterns("interactive"),
};
export const readyPatterns = patterns.filter((item) => item.status === "ready");
export type ReadyPattern = (typeof readyPatterns)[number];
export type ReadySlug = ReadyPattern["slug"];
export const findPattern = (slug: string) =>
  patterns.find((item) => item.slug === slug);
