<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
const route = useRoute()

// 用顶层路由 path 做 key —— 同一父路由下的子路由拥有相同 key
// → LayoutView 不会被销毁 → 侧边栏零闪烁
const transitionKey = computed(() => route.matched[0]?.path || route.path || '/root')
</script>

<template>
  <router-view v-slot="{ Component }">
    <Transition :name="route.meta.transition || 'fade'" mode="out-in">
      <component :is="Component" :key="transitionKey" />
    </Transition>
  </router-view>
</template>

<style>
/* 默认淡入 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 右下角展开转场 —— 全息扫描感 */
.expand-from-corner-enter-active {
  animation: expand-corner 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.expand-from-corner-leave-active {
  animation: expand-corner 0.35s ease-in reverse;
}
@keyframes expand-corner {
  0% {
    transform: scale(0);
    transform-origin: bottom right;
    opacity: 0;
    filter: blur(20px);
  }
  60% {
    filter: blur(4px);
  }
  100% {
    transform: scale(1);
    transform-origin: bottom right;
    opacity: 1;
    filter: blur(0);
  }
}
</style>
<style>
/* ============================================================
   NEBULA · Element Plus 全量深色主题覆盖
   目标：消除一切白色补丁，统一为半透明深色 + 青色/白色文字
   ============================================================ */

/* ──── 设计令牌 ──── */
:root {
  --el-bg-color:                 rgba(10,10,15,0.92);
  --el-bg-color-overlay:         rgba(10,10,15,0.95);
  --el-fill-color-blank:         rgba(10,10,15,0.80);
  --el-fill-color-light:         rgba(0,242,255,0.04);
  --el-fill-color-lighter:       rgba(0,242,255,0.02);
  --el-text-color-primary:       #e0e8f0;
  --el-text-color-regular:       #c0c8d8;
  --el-text-color-secondary:     #7b8ca8;
  --el-text-color-placeholder:   #3a4560;
  --el-text-color-disabled:      #4a5568;
  --el-border-color:             rgba(0,242,255,0.12);
  --el-border-color-light:       rgba(0,242,255,0.08);
  --el-border-color-lighter:     rgba(0,242,255,0.04);
  --el-border-color-extra-light: rgba(0,242,255,0.02);
  --el-color-primary:            #00f2ff;
  --el-color-primary-light-3:    rgba(0,242,255,0.6);
  --el-color-primary-light-5:    rgba(0,242,255,0.3);
  --el-color-primary-light-7:    rgba(0,242,255,0.12);
  --el-color-primary-light-8:    rgba(0,242,255,0.08);
  --el-color-primary-light-9:    rgba(0,242,255,0.04);
  --el-color-white:              #e0e8f0;
  --el-color-black:              #0a0a0f;
  --el-color-info:               #7b8ca8;
  --el-color-success:            #00ff88;
  --el-color-warning:            #ffbd2e;
  --el-color-danger:             #ff5f56;
  --el-border-radius-base:       8px;
  --el-border-radius-small:      4px;
  /* 自定义 */
  --nebula-bg:                   rgba(10,10,15,0.80);
  --nebula-bg-elevated:          rgba(15,15,25,0.92);
  --nebula-border:               1px solid rgba(0,242,255,0.12);
  --nebula-glow:                 0 0 8px rgba(0,242,255,0.15);
}

/* ============================================================
   TABLE（表格）— 最高频白色来源
   ============================================================ */
.el-table,
.el-table__body-wrapper,
.el-table__inner-wrapper    { background: var(--nebula-bg) !important; }

.el-table th.el-table__cell { background: rgba(0,242,255,0.06) !important; color: #00f2ff !important;
  border-bottom: 1px solid rgba(0,242,255,0.10) !important; font-weight: 600; }
.el-table td.el-table__cell { background: transparent !important; color: #c0c8d8 !important;
  border-bottom: 1px solid rgba(0,242,255,0.04) !important; }
.el-table__body tr:hover > td,
.el-table__body tr:hover > td.el-table__cell { background: rgba(0,242,255,0.06) !important; }
.el-table--striped .el-table__body tr.el-table__row--striped td { background: rgba(0,242,255,0.03) !important; }
.el-table__fixed-right,
.el-table__fixed,
.el-table__fixed-right-patch,
.el-table__fixed-body-wrapper { background: var(--nebula-bg) !important; }
.el-table__empty-text,
.el-table__empty-block          { color: #7b8ca8; background: transparent; }
.el-table--enable-row-hover .el-table__body tr:hover > td { background: rgba(0,242,255,0.06) !important; }

/* ============================================================
   PAGINATION（分页器）
   ============================================================ */
.el-pagination .btn-prev,
.el-pagination .btn-next,
.el-pagination button         { background: transparent !important; color: #7b8ca8 !important; }
.el-pager li                  { background: transparent !important; color: #7b8ca8 !important; }
.el-pager li.is-active        { background: rgba(0,242,255,0.15) !important; color: #00f2ff !important;
  font-weight: bold; }
.el-pagination__total,
.el-pagination__jump          { color: #7b8ca8 !important; }
.el-pagination .el-input__wrapper { background: transparent !important; }

/* ============================================================
   DIALOG / DRAWER（弹窗 / 抽屉）
   ============================================================ */
.el-dialog                     { background: var(--nebula-bg-elevated) !important; border: var(--nebula-border) !important;
  border-radius: 12px !important; }
.el-dialog__header             { border-bottom: 1px solid rgba(0,242,255,0.06); }
.el-dialog__title              { color: #00f2ff !important; }
.el-dialog__body               { color: #c0c8d8 !important; }
.el-dialog__footer             { border-top: 1px solid rgba(0,242,255,0.04); }
.el-overlay                    { background: rgba(0,0,0,0.65) !important; }
.el-drawer                     { background: var(--nebula-bg-elevated) !important; }
.el-drawer__header             { color: #00f2ff !important; border-bottom: 1px solid rgba(0,242,255,0.06); }
.el-drawer__body               { color: #c0c8d8 !important; }

/* ============================================================
   MESSAGE-BOX / NOTIFICATION（消息弹窗）
   ============================================================ */
.el-message-box                 { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.15) !important; border-radius: 12px !important; }
.el-message-box__title          { color: #00f2ff !important; }
.el-message-box__content        { color: #c0c8d8 !important; }
.el-message-box__btns .el-button { border-color: rgba(0,242,255,0.2) !important; }
.el-notification                { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.12) !important; border-radius: 10px !important; }

/* ============================================================
   CARD（卡片）
   ============================================================ */
.el-card                        { background: var(--nebula-bg) !important; border: var(--nebula-border) !important;
  color: #e0e8f0 !important; }
.el-card__header                { color: #00f2ff !important; border-bottom: 1px solid rgba(0,242,255,0.08) !important; }
.el-card__body                  { background: transparent !important; color: #c0c8d8 !important; }

/* ============================================================
   FORM（表单）
   ============================================================ */
.el-form-item__label            { color: #c0c8d8 !important; }
.el-form-item__error            { color: #ff5f56 !important; }
.el-form-item__content          { color: #e0e8f0 !important; }
.el-input__wrapper              { background: rgba(10,10,15,0.55) !important;
  border: 1px solid rgba(0,242,255,0.12) !important; box-shadow: none !important;
  border-radius: 8px !important; }
.el-input__inner                { color: #e0e8f0 !important; background: transparent !important; }
.el-input__wrapper:hover        { border-color: rgba(0,242,255,0.25) !important; }
.el-input.is-focus .el-input__wrapper,
.el-input__wrapper.is-focus     { border-color: #00f2ff !important; box-shadow: 0 0 10px rgba(0,242,255,0.15) !important; }
.el-textarea__inner             { background: rgba(10,10,15,0.55) !important; color: #e0e8f0 !important;
  border-color: rgba(0,242,255,0.12) !important; }
.el-input-group__append,
.el-input-group__prepend        { background: rgba(0,242,255,0.06) !important; color: #c0c8d8 !important;
  border-color: rgba(0,242,255,0.12) !important; }
.el-input-number__decrease,
.el-input-number__increase      { background: rgba(10,10,15,0.55) !important; color: #c0c8d8 !important;
  border-color: rgba(0,242,255,0.12) !important; }

/* ============================================================
   SELECT（下拉选择） / CASCADER（级联）
   ============================================================ */
.el-select-dropdown             { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.12) !important; }
.el-select-dropdown__item       { color: #c0c8d8 !important; }
.el-select-dropdown__item.hover,
.el-select-dropdown__item:hover   { background: rgba(0,242,255,0.08) !important; color: #00f2ff !important; }
.el-select-dropdown__item.selected { color: #00f2ff !important; font-weight: 600; }
.el-select .el-input.is-focus .el-input__wrapper { border-color: #00f2ff !important; }
.el-cascader-menu               { background: var(--nebula-bg-elevated) !important;
  border-color: rgba(0,242,255,0.12) !important; }
.el-cascader-node               { color: #c0c8d8 !important; }
.el-cascader-node:hover         { background: rgba(0,242,255,0.08) !important; }
.el-cascader-node.is-active     { color: #00f2ff !important; }

/* ============================================================
   DROPDOWN / POPOVER / TOOLTIP（弹出层）
   ============================================================ */
.el-dropdown-menu               { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.12) !important; border-radius: 8px !important;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5) !important; }
.el-dropdown-menu__item         { color: #c0c8d8 !important; }
.el-dropdown-menu__item:hover   { background: rgba(0,242,255,0.08) !important; color: #00f2ff !important; }
.el-popover                     { background: var(--nebula-bg-elevated) !important; border: var(--nebula-border) !important;
  border-radius: 10px !important; color: #c0c8d8 !important; }
.el-popconfirm                  { background: var(--nebula-bg-elevated) !important; border: var(--nebula-border) !important;
  border-radius: 10px !important; }
.el-tooltip__popper.is-dark     { background: rgba(0,0,0,0.92) !important; color: #e0e8f0 !important;
  border: 1px solid rgba(0,242,255,0.20) !important; }

/* ============================================================
   TABS（标签页）
   ============================================================ */
.el-tabs__header                { border-bottom-color: rgba(0,242,255,0.08) !important; }
.el-tabs__item                  { color: #7b8ca8 !important; }
.el-tabs__item.is-active        { color: #00f2ff !important; }
.el-tabs__item:hover            { color: #00f2ff !important; }
.el-tabs__active-bar            { background: #00f2ff !important; }
.el-tabs__nav-wrap::after       { background: rgba(0,242,255,0.06) !important; }
.el-tab-pane                    { color: #c0c8d8 !important; }

/* ============================================================
   RADIO / CHECKBOX（单选 / 复选）
   ============================================================ */
.el-radio__label                { color: #c0c8d8 !important; }
.el-checkbox__label             { color: #c0c8d8 !important; }
.el-radio-group.is-bordered .el-radio,
.el-checkbox.is-bordered        { background: var(--nebula-bg) !important; border-color: rgba(0,242,255,0.12) !important; }

/* ============================================================
   TAG（标签）
   ============================================================ */
.el-tag                         { background: rgba(0,242,255,0.08) !important; color: #00f2ff !important;
  border-color: rgba(0,242,255,0.15) !important; }
.el-tag.el-tag--info            { background: rgba(123,140,168,0.12) !important; color: #c0c8d8 !important; }
.el-tag.el-tag--success         { background: rgba(0,255,136,0.10) !important; color: #00ff88 !important; }
.el-tag.el-tag--warning         { background: rgba(255,189,46,0.10) !important; color: #ffbd2e !important; }
.el-tag.el-tag--danger          { background: rgba(255,95,86,0.10) !important; color: #ff5f56 !important; }

/* ============================================================
   BUTTON（按钮）
   ============================================================ */
.el-button                      { border-color: rgba(0,242,255,0.18) !important; }
.el-button--default             { background: var(--nebula-bg) !important; border-color: rgba(0,242,255,0.15) !important;
  color: #c0c8d8 !important; }
.el-button--default:hover       { border-color: #00f2ff !important; color: #00f2ff !important;
  background: rgba(0,242,255,0.06) !important; }
.el-button--primary             { background: linear-gradient(135deg,rgba(0,242,255,0.25),rgba(160,0,255,0.25)) !important;
  border-color: rgba(0,242,255,0.30) !important; color: #e0e8f0 !important; }
.el-button--primary:hover       { background: linear-gradient(135deg,rgba(0,242,255,0.35),rgba(160,0,255,0.35)) !important;
  box-shadow: 0 0 20px rgba(0,242,255,0.30) !important; }
.el-button--success             { background: rgba(0,255,136,0.15) !important; border-color: rgba(0,255,136,0.30) !important;
  color: #00ff88 !important; }
.el-button--danger              { background: rgba(255,95,86,0.15) !important; border-color: rgba(255,95,86,0.30) !important;
  color: #ff5f56 !important; }
.el-button--text                { color: #c0c8d8 !important; }

/* ============================================================
   DATE-PICKER / TIME-PICKER（日期/时间选择）
   ============================================================ */
.el-picker-panel                { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.12) !important; border-radius: 10px !important; color: #c0c8d8 !important; }
.el-date-picker__header-label   { color: #c0c8d8 !important; }
.el-date-table th               { color: #7b8ca8 !important; border-bottom-color: rgba(0,242,255,0.06) !important; }
.el-date-table td               { color: #c0c8d8 !important; }
.el-date-table td.current       { background: rgba(0,242,255,0.20) !important; color: #00f2ff !important; }
.el-date-table td.today .el-date-table-cell__text { color: #00f2ff !important; }
.el-date-table td:hover         { background: rgba(0,242,255,0.08) !important; }
.el-month-table td.current,
.el-year-table td.current       { background: rgba(0,242,255,0.20) !important; color: #00f2ff !important; }
.el-date-range-picker__time-header { border-bottom-color: rgba(0,242,255,0.08) !important; }
.el-picker-panel__icon-btn      { color: #c0c8d8 !important; }
.el-time-panel                  { background: var(--nebula-bg-elevated) !important; border-left-color: rgba(0,242,255,0.12) !important; }
.el-time-spinner__item          { color: #c0c8d8 !important; }
.el-time-spinner__item.active   { color: #00f2ff !important; }

/* ============================================================
   UPLOAD（上传）/ AVATAR（头像）/ IMAGE
   ============================================================ */
.el-upload-dragger              { background: rgba(10,10,15,0.55) !important;
  border-color: rgba(0,242,255,0.15) !important; border-radius: 10px !important; }
.el-upload-dragger .el-upload__text { color: #c0c8d8 !important; }
.el-upload-list__item           { background: rgba(10,10,15,0.40) !important;
  border-color: rgba(0,242,255,0.06) !important; border-radius: 6px !important; }
.el-upload-list__item-name      { color: #c0c8d8 !important; }
.el-upload-list__item:hover     { background: rgba(0,242,255,0.05) !important; }
.el-avatar                      { background: rgba(0,242,255,0.15) !important; color: #00f2ff !important; }

/* ============================================================
   TREE（树形控件）
   ============================================================ */
.el-tree                        { background: transparent !important; color: #c0c8d8 !important; }
.el-tree-node__content:hover    { background: rgba(0,242,255,0.06) !important; }
.el-tree-node.is-current > .el-tree-node__content { background: rgba(0,242,255,0.10) !important;
  color: #00f2ff !important; }

/* ============================================================
   DESCRIPTIONS（描述列表）
   ============================================================ */
.el-descriptions                { background: var(--nebula-bg) !important; }
.el-descriptions__title         { color: #00f2ff !important; }
.el-descriptions__label         { color: #7b8ca8 !important; background: rgba(0,242,255,0.03) !important; }
.el-descriptions__content       { color: #c0c8d8 !important; background: transparent !important; }

/* ============================================================
   STEPS / TIMELINE / COLLAPSE
   ============================================================ */
.el-steps                       { background: transparent !important; }
.el-step__title                 { color: #c0c8d8 !important; }
.el-step__title.is-process      { color: #00f2ff !important; }
.el-timeline-item__node         { background: #00f2ff !important; }
.el-timeline-item__content      { color: #c0c8d8 !important; }
.el-collapse                    { border-color: rgba(0,242,255,0.08) !important; }
.el-collapse-item__header       { background: transparent !important; color: #c0c8d8 !important;
  border-bottom-color: rgba(0,242,255,0.06) !important; }
.el-collapse-item__wrap         { background: transparent !important; border-bottom-color: rgba(0,242,255,0.06) !important; }
.el-collapse-item__content      { color: #c0c8d8 !important; }

/* ============================================================
   ALERT / RESULT / EMPTY
   ============================================================ */
.el-alert--info                 { background: rgba(0,242,255,0.06) !important; border-color: rgba(0,242,255,0.12) !important; }
.el-alert__title                { color: #c0c8d8 !important; }
.el-result__title               { color: #e0e8f0 !important; }
.el-result__subtitle            { color: #7b8ca8 !important; }
.el-empty__description          { color: #7b8ca8 !important; }

/* ============================================================
   MISC（杂项覆盖）
   ============================================================ */
.el-divider__text               { background: var(--nebula-bg) !important; color: #7b8ca8 !important; }
.el-badge__content              { background: #00f2ff !important; color: #0a0a0f !important; }
.el-progress-bar__outer         { background: rgba(10,10,15,0.55) !important; }
.el-progress-bar__inner         { background: linear-gradient(90deg, #00f2ff, #a000ff) !important; }
.el-progress__text              { color: #c0c8d8 !important; }
.el-slider__runway              { background: rgba(10,10,15,0.55) !important; }
.el-slider__bar                 { background: #00f2ff !important; }
.el-skeleton                    { background: rgba(0,242,255,0.04) !important; }
.el-skeleton__item              { background: rgba(0,242,255,0.06) !important; }
.el-loading-mask                { background: rgba(10,10,15,0.70) !important; }
.el-link.el-link--default       { color: #7b8ca8 !important; }
.el-link.el-link--primary       { color: #00f2ff !important; }
.el-link:hover                  { color: #00f2ff !important; }
.el-switch.is-checked .el-switch__core { background: #00f2ff !important; border-color: #00f2ff !important; }
.el-popper__arrow::before       { background: var(--nebula-bg-elevated) !important;
  border-color: rgba(0,242,255,0.12) !important; }
.el-scrollbar__thumb            { background: rgba(0,242,255,0.15) !important; }
.el-scrollbar__thumb:hover      { background: rgba(0,242,255,0.30) !important; }
.el-menu--popup                 { background: var(--nebula-bg-elevated) !important;
  border: 1px solid rgba(0,242,255,0.10) !important; }
.el-image-viewer__mask          { background: rgba(0,0,0,0.85) !important; }

/* ============================================================
   GLOBAL BODY —— 根级深色兜底，彻底消灭白色闪屏
   ============================================================ */
html, body, #app {
  background: #0a0a0f !important;
  color: #c0c8d8 !important;
  min-height: 100vh;
}

/* 一些残余白色补丁 */
.el-form                          { background: transparent !important; }
.el-row                           { background: transparent !important; }
.el-col                           { background: transparent !important; }
.el-page-header__title            { color: #e0e8f0 !important; }
.el-breadcrumb__inner             { color: #7b8ca8 !important; }
.el-breadcrumb__inner.is-link:hover { color: #00f2ff !important; }
.el-breadcrumb__separator         { color: #3a4560 !important; }
.el-backtop                       { background: rgba(0,242,255,0.15) !important; color: #00f2ff !important; }
.el-button.is-disabled,
.el-button.is-disabled:hover      { opacity: 0.4 !important; }
.el-input.is-disabled .el-input__wrapper { background: rgba(10,10,15,0.30) !important; opacity: 0.5; }
.el-select .el-input.is-disabled .el-input__wrapper { background: rgba(10,10,15,0.30) !important; }
.el-rate__icon                    { color: rgba(0,242,255,0.20) !important; }
.el-transfer-panel                { background: var(--nebula-bg) !important; border: var(--nebula-border) !important; }
.el-transfer-panel__header        { background: rgba(0,242,255,0.04) !important; border-bottom-color: rgba(0,242,255,0.08) !important; }
.el-transfer-panel__item          { color: #c0c8d8 !important; }
</style>