import "server-only";
import { metricCardGuide } from "@/patterns/metric-card/guide";
import { periodMetricsGuide } from "@/patterns/period-metrics/guide";
import { proportionBarGuide } from "@/patterns/proportion-bar/guide";
import { donutChartGuide } from "@/patterns/donut-chart/guide";
import { bulletChartGuide } from "@/patterns/bullet-chart/guide";
import { rankedListGuide } from "@/patterns/ranked-list/guide";
import { statusBadgeGuide } from "@/patterns/status-badge/guide";
import { inlineNoticeGuide } from "@/patterns/inline-notice/guide";
import { notificationCenterGuide } from "@/patterns/notification-center/guide";
import { stepIndicatorGuide } from "@/patterns/step-indicator/guide";
import { descriptionListGuide } from "@/patterns/description-list/guide";
import { activityTimelineGuide } from "@/patterns/activity-timeline/guide";
import { diffViewerGuide } from "@/patterns/diff-viewer/guide";
import { invoiceSummaryGuide } from "@/patterns/invoice-summary/guide";
import { meetingCardGuide } from "@/patterns/meeting-card/guide";
import { dailyAgendaGuide } from "@/patterns/daily-agenda/guide";
import { monthCalendarGuide } from "@/patterns/month-calendar/guide";
import { timeSlotPickerGuide } from "@/patterns/time-slot-picker/guide";
import { timeZoneListGuide } from "@/patterns/time-zone-list/guide";
import { usageGaugeGuide } from "@/patterns/usage-gauge/guide";
import { uptimeHistoryGuide } from "@/patterns/uptime-history/guide";
import { deploymentSummaryGuide } from "@/patterns/deployment-summary/guide";
import { logViewerGuide } from "@/patterns/log-viewer/guide";
import { modalGuide } from "@/patterns/modal-dialog/guide";
import { drawerGuide } from "@/patterns/drawer/guide";
import { lightboxGuide } from "@/patterns/lightbox/guide";
import { commandPaletteGuide } from "@/patterns/command-palette/guide";
import { contextMenuGuide } from "@/patterns/context-menu/guide";
import { snapBottomSheetGuide } from "@/patterns/snap-bottom-sheet/guide";
import { popoverGuide } from "@/patterns/popover/guide";
import { selectionMenuGuide } from "@/patterns/selection-menu/guide";
import { tooltipGuide } from "@/patterns/tooltip/guide";
import { tabsGuide } from "@/patterns/tabs/guide";
import { accordionGuide } from "@/patterns/accordion/guide";
import { readMoreGuide } from "@/patterns/read-more/guide";
import { expandableTableGuide } from "@/patterns/expandable-table/guide";
import { advancedOptionsGuide } from "@/patterns/advanced-options/guide";
import { carouselGuide } from "@/patterns/carousel/guide";
import { selectGuide } from "@/patterns/select/guide";
import { comboboxGuide } from "@/patterns/combobox/guide";
import { dateRangePickerGuide } from "@/patterns/date-range-picker/guide";
import { textFieldGuide } from "@/patterns/text-field/guide";
import { inlineEditGuide } from "@/patterns/inline-edit/guide";
import { usernameFieldGuide } from "@/patterns/username-field/guide";
import { otpInputGuide } from "@/patterns/otp-input/guide";
import { phoneInputGuide } from "@/patterns/phone-input/guide";
import { emailInputGuide } from "@/patterns/email-input/guide";
import { tagInputGuide } from "@/patterns/tag-input/guide";
import { mentionInputGuide } from "@/patterns/mention-input/guide";
import { starRatingGuide } from "@/patterns/star-rating/guide";
import { segmentedControlGuide } from "@/patterns/segmented-control/guide";
import { passwordFieldGuide } from "@/patterns/password-field/guide";
import { amountInputGuide } from "@/patterns/amount-input/guide";
import { formValidationGuide } from "@/patterns/form-validation/guide";
import { multiStepFormGuide } from "@/patterns/multi-step-form/guide";
import { fileUploadGuide } from "@/patterns/file-upload/guide";
import { imageCropperGuide } from "@/patterns/image-cropper/guide";
import { signaturePadGuide } from "@/patterns/signature-pad/guide";
import { toastGuide } from "@/patterns/toast/guide";
import { loadingButtonGuide } from "@/patterns/loading-button/guide";
import { pullToRefreshGuide } from "@/patterns/pull-to-refresh/guide";
import { holdToConfirmGuide } from "@/patterns/hold-to-confirm/guide";
import { skeletonGuide } from "@/patterns/skeleton/guide";
import { emptyStateGuide } from "@/patterns/empty-state/guide";
import { copyButtonGuide } from "@/patterns/copy-button/guide";
import { paginationGuide } from "@/patterns/pagination/guide";
import { loadMoreListGuide } from "@/patterns/load-more-list/guide";
import { breadcrumbGuide } from "@/patterns/breadcrumb/guide";
import { bottomNavigationGuide } from "@/patterns/bottom-navigation/guide";
import { collapsibleSidebarGuide } from "@/patterns/collapsible-sidebar/guide";
import { treeViewGuide } from "@/patterns/tree-view/guide";
import { tableOfContentsGuide } from "@/patterns/table-of-contents/guide";
import { dataTableGuide } from "@/patterns/data-table/guide";
import { reorderableListGuide } from "@/patterns/reorderable-list/guide";
import { kanbanBoardGuide } from "@/patterns/kanban-board/guide";
import { imageComparisonGuide } from "@/patterns/image-comparison/guide";
import { lineChartGuide } from "@/patterns/line-chart/guide";
import { barChartGuide } from "@/patterns/bar-chart/guide";
import { activityHeatmapGuide } from "@/patterns/activity-heatmap/guide";
import { swipeActionsGuide } from "@/patterns/swipe-actions/guide";
import { filterChipsGuide } from "@/patterns/filter-chips/guide";
import { checkboxGroupGuide } from "@/patterns/checkbox-group/guide";
import { radioGroupGuide } from "@/patterns/radio-group/guide";
import { switchPatternGuide } from "@/patterns/switch/guide";
import { sliderGuide } from "@/patterns/slider/guide";
import { rangeSliderGuide } from "@/patterns/range-slider/guide";
import { colorPickerGuide } from "@/patterns/color-picker/guide";
import { timePickerGuide } from "@/patterns/time-picker/guide";
import { numberStepperGuide } from "@/patterns/number-stepper/guide";
import { progressBarGuide } from "@/patterns/progress-bar/guide";
import type { ReadySlug } from "./index";
import type { PatternGuide } from "./guide-types";
export const guides = {
  "metric-card": metricCardGuide,
  "period-metrics": periodMetricsGuide,
  "proportion-bar": proportionBarGuide,
  "donut-chart": donutChartGuide,
  "bullet-chart": bulletChartGuide,
  "ranked-list": rankedListGuide,
  "status-badge": statusBadgeGuide,
  "inline-notice": inlineNoticeGuide,
  "notification-center": notificationCenterGuide,
  "step-indicator": stepIndicatorGuide,
  "description-list": descriptionListGuide,
  "activity-timeline": activityTimelineGuide,
  "diff-viewer": diffViewerGuide,
  "invoice-summary": invoiceSummaryGuide,
  "meeting-card": meetingCardGuide,
  "daily-agenda": dailyAgendaGuide,
  "month-calendar": monthCalendarGuide,
  "time-slot-picker": timeSlotPickerGuide,
  "time-zone-list": timeZoneListGuide,
  "usage-gauge": usageGaugeGuide,
  "uptime-history": uptimeHistoryGuide,
  "deployment-summary": deploymentSummaryGuide,
  "log-viewer": logViewerGuide,
  "modal-dialog": modalGuide,
  drawer: drawerGuide,
  lightbox: lightboxGuide,
  "command-palette": commandPaletteGuide,
  "context-menu": contextMenuGuide,
  "snap-bottom-sheet": snapBottomSheetGuide,
  popover: popoverGuide,
  "selection-menu": selectionMenuGuide,
  tooltip: tooltipGuide,
  tabs: tabsGuide,
  accordion: accordionGuide,
  "read-more": readMoreGuide,
  "expandable-table": expandableTableGuide,
  "advanced-options": advancedOptionsGuide,
  carousel: carouselGuide,
  select: selectGuide,
  combobox: comboboxGuide,
  "date-range-picker": dateRangePickerGuide,
  "text-field": textFieldGuide,
  "inline-edit": inlineEditGuide,
  "username-field": usernameFieldGuide,
  "password-field": passwordFieldGuide,
  "otp-input": otpInputGuide,
  "phone-input": phoneInputGuide,
  "email-input": emailInputGuide,
  "tag-input": tagInputGuide,
  "mention-input": mentionInputGuide,
  "star-rating": starRatingGuide,
  "segmented-control": segmentedControlGuide,
  "amount-input": amountInputGuide,
  "form-validation": formValidationGuide,
  "multi-step-form": multiStepFormGuide,
  "file-upload": fileUploadGuide,
  "image-cropper": imageCropperGuide,
  "signature-pad": signaturePadGuide,
  toast: toastGuide,
  "loading-button": loadingButtonGuide,
  "pull-to-refresh": pullToRefreshGuide,
  "hold-to-confirm": holdToConfirmGuide,
  skeleton: skeletonGuide,
  "empty-state": emptyStateGuide,
  "copy-button": copyButtonGuide,
  pagination: paginationGuide,
  "load-more-list": loadMoreListGuide,
  breadcrumb: breadcrumbGuide,
  "bottom-navigation": bottomNavigationGuide,
  "collapsible-sidebar": collapsibleSidebarGuide,
  "tree-view": treeViewGuide,
  "table-of-contents": tableOfContentsGuide,
  "data-table": dataTableGuide,
  "reorderable-list": reorderableListGuide,
  "kanban-board": kanbanBoardGuide,
  "image-comparison": imageComparisonGuide,
  "line-chart": lineChartGuide,
  "bar-chart": barChartGuide,
  "activity-heatmap": activityHeatmapGuide,
  "swipe-actions": swipeActionsGuide,
  "filter-chips": filterChipsGuide,
  "checkbox-group": checkboxGroupGuide,
  "radio-group": radioGroupGuide,
  switch: switchPatternGuide,
  slider: sliderGuide,
  "range-slider": rangeSliderGuide,
  "color-picker": colorPickerGuide,
  "time-picker": timePickerGuide,
  "number-stepper": numberStepperGuide,
  "progress-bar": progressBarGuide,
} satisfies Record<ReadySlug, PatternGuide>;
