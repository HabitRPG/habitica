<template>
  <b-modal
    id="task-modal"
    :no-close-on-esc="true"
    :no-close-on-backdrop="true"
    size="sm"
    :hide-footer="true"
    @hidden="onClose()"
    @show="syncTask()"
    @shown="focusInput()"
  >
    <div
      v-if="task"
      slot="modal-header"
      class="task-modal-header p-4"
      :class="cssClass('bg')"
    >
      <div class="d-flex align-items-center mb-3">
        <h2
          class="my-auto"
          :class="cssClass('headings')"
        >
          {{ title }}
        </h2>
        <div
          class="ml-auto d-flex align-items-center"
        >
          <button
            class="cancel-task-btn mr-3"
            :class="cssClass('headings')"
            type="button"
            @click="cancel()"
          >
            {{ $t('cancel') }}
          </button>
          <button
            class="btn btn-secondary d-flex align-items-center justify-content-center"
            :class="{'btn-disabled': !canSave}"
            type="button"
            @click="submit()"
          >
            <div
              v-if="purpose === 'edit'"
              class="m-auto"
            >
              {{ $t('save') }}
            </div>
            <div
              v-if="purpose === 'create'"
              class="m-auto"
            >
              {{ $t('create') }}
            </div>
          </button>
        </div>
      </div>
      <div class="form-group">
        <div class="d-flex align-items-center">
          <lockable-label
            class="mr-auto"
            :class-override="cssClass('headings')"
            :locked="challengeAccessRequired"
            :text="`${$t('text')}*`"
          />
          <div
            id="spi-alert"
            class="d-flex align-items-center"
            :class="cssClass('headings')"
          >
            <div
              class="svg svg-icon color icon-16 mr-1"
              v-html="icons.alert"
            ></div>
            <small
              class="my-1"
            >
              <a
                :class="cssClass('headings')"
              >{{ $t('avoidSPI') }}</a>
            </small>
          </div>
        </div>
        <input
          ref="inputToFocus"
          v-model="editedTask.text"
          class="form-control input-title"
          :class="cssClass('input')"
          type="text"
          required="required"
          spellcheck="true"
          :disabled="challengeAccessRequired"
          :placeholder="$t('addATitle')"
          @focus="setActiveField('title')"
          @keydown="autoCompleteMixinUpdateCarretPosition"
          @keydown.tab="autoCompleteMixinHandleTab($event)"
          @keydown.up="autoCompleteMixinSelectPreviousAutocomplete($event)"
          @keydown.down="autoCompleteMixinSelectNextAutocomplete($event)"
          @keypress.enter="titleEnterHandler($event)"
          @keydown.esc="autoCompleteMixinHandleEscape($event)"
        >
      </div>
      <b-popover
        :target="'spi-alert'"
        triggers="hover"
        placement="bottom"
        offset="-128"
      >
        <div
          v-html="$t('avoidSPIDetails', spiLinkData)"
        >
        </div>
      </b-popover>
      <div
        class="form-group mb-0"
      >
        <div class="d-flex align-items-center">
          <lockable-label
            class="mr-auto"
            :class-override="cssClass('headings')"
            :text="`${$t('notes')}`"
          />
          <small
            class="my-1"
          >
            <a
              target="_blank"
              href="https://github.com/HabitRPG/habitica/wiki/Markdown-in-Habitica"
              :class="cssClass('headings')"
            >{{ $t('markdownHelpLink') }}</a>
          </small>
        </div>
        <textarea
          ref="notesTextarea"
          v-model="editedTask.notes"
          class="form-control input-notes"
          :class="cssClass('input')"
          :placeholder="$t('addNotes')"
          @focus="setActiveField('notes')"
          @keydown="autoCompleteMixinUpdateCarretPosition"
          @keydown.tab="autoCompleteMixinHandleTab($event)"
          @keydown.up="autoCompleteMixinSelectPreviousAutocomplete($event)"
          @keydown.down="autoCompleteMixinSelectNextAutocomplete($event)"
          @keypress.enter="autoCompleteMixinSelectAutocomplete($event)"
          @keydown.esc="autoCompleteMixinHandleEscape($event)"
        ></textarea>
        <emoji-auto-complete
          ref="emojiAutocomplete"
          :text="activeFieldText"
          :textbox="textbox"
          :coords="mixinData.autoComplete.coords"
          :caret-position="mixinData.autoComplete.caretPosition"
          @select="selectedAutocomplete"
        />
      </div>
    </div>
    <div
      v-if="task"
      class="task-modal-content px-4"
      :class="cssClass('content')"
    >
      <form
        @submit.stop.prevent="submit()"
      >
        <div
          v-if="task.type === 'reward'"
          class="option mt-3"
        >
          <div class="form-group">
            <label
              v-once
              class="mb-1"
            >{{ $t('cost') }}</label>
            <div class="input-group">
              <div class="input-group-prepend input-group-icon align-items-center">
                <div
                  class="svg-icon gold"
                  v-html="icons.gold"
                ></div>
              </div>
              <input
                v-model="editedTask.value"
                class="form-control"
                type="number"
                required="required"
                placeholder="Enter a Value"
                step="1"
                min="0"
                @blur="validateValue('taskValue')"
              >
            </div>
          </div>
        </div>
        <div
          v-if="checklistEnabled"
          class="option mt-3"
        >
          <checklist
            :items.sync="editedTask.checklist"
          />
        </div>
        <div
          v-if="editedTask.type === 'habit'"
          class="d-flex justify-content-center mt-3"
        >
          <button
            type="button"
            class="habit-option-container no-transition
            d-flex flex-column justify-content-center align-items-center"
            :class="!editedTask.up ? cssClass('habit-control-disabled') : ''"
            :disabled="challengeAccessRequired"
            @click="toggleUpDirection()"
          >
            <div
              class="habit-option-button no-transition
              d-flex justify-content-center align-items-center mb-2"
              :class="editedTask.up ? cssClass('bg') : ''"
            >
              <div
                class="habit-option-icon svg-icon no-transition"
                :class="editedTask.up ? '' : 'icon-disabled'"
                v-html="icons.positive"
              ></div>
            </div>
            <div
              class="habit-option-label no-transition"
              :class="editedTask.up ? cssClass('icon') : 'label-disabled'"
            >
              {{ $t('positive') }}
            </div>
          </button>
          <button
            type="button"
            class="habit-option-container no-transition
            d-flex flex-column justify-content-center align-items-center"
            :class="!editedTask.down ? cssClass('habit-control-disabled') : ''"
            :disabled="challengeAccessRequired"
            @click="toggleDownDirection()"
          >
            <div
              class="habit-option-button no-transition
              d-flex justify-content-center align-items-center mb-2"
              :class="editedTask.down ? cssClass('bg') : ''"
            >
              <div
                class="habit-option-icon no-transition svg-icon negative mx-auto"
                :class="editedTask.down ? '' : 'icon-disabled'"
                v-html="icons.negative"
              ></div>
            </div>
            <div
              class="habit-option-label no-transition"
              :class="editedTask.down ? cssClass('icon') : 'label-disabled'"
            >
              {{ $t('negative') }}
            </div>
          </button>
        </div>
        <template
          v-if="editedTask.type !== 'reward'"
        >
          <div class="d-flex mt-3 align-items-center">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('difficulty')"
            />
            <information-icon
              tooltip-id="difficultyHelp"
              :tooltip="$t('difficultyHelp')"
            />
          </div>
          <select-difficulty
            :value="editedTask.priority"
            :disabled="challengeAccessRequired"
            @select="setDifficulty($event)"
          />
        </template>
        <div
          v-if="editedTask.type === 'todo' && (!challengeAccessRequired || editedTask.date)"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('dueDate')"
            />
            <datepicker
              :date.sync="editedTask.date"
              :disabled="challengeAccessRequired"
              :highlighted="calendarHighlights"
              :clear-button="true"
            />
          </div>
        </div>
        <div
          v-if="editedTask.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('startDate')"
            />
            <datepicker
              :date.sync="editedTask.startDate"
              :disabled="challengeAccessRequired"
              :highlighted="calendarHighlights"
            />
          </div>
        </div>
        <div
          v-if="editedTask.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeats')"
            />
            <select-translated-array
              :disabled="challengeAccessRequired"
              :items="['daily', 'weekly', 'monthly', 'yearly']"
              :value="editedTask.frequency"
              @select="editedTask.frequency = $event"
            />
          </div>
        </div>
        <div
          v-if="editedTask.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeatEvery')"
            />
            <div
              class="input-group-outer"
              :class="{disabled: challengeAccessRequired}"
            >
              <div class="input-group">
                <input
                  v-model="editedTask.everyX"
                  class="form-control"
                  type="number"
                  min="0"
                  max="9999"
                  step="1"
                  required="required"
                  :disabled="challengeAccessRequired"
                  @blur="validateValue('editedTask.everyX')"
                >
              </div>
              <div class="input-group-spaced input-group-text">
                {{ repeatSuffix }}
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="editedTask.type === 'daily' && editedTask.frequency === 'weekly'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeatOn')"
            />
            <div class="toggle-group">
              <toggle-checkbox
                v-for="(day, dayNumber) in ['su','m','t','w','th','f','s']"
                :key="dayNumber"
                :tab-index="dayNumber"
                :checked.sync="editedTask.repeat[day]"
                :disabled="challengeAccessRequired"
                :text="weekdaysMin(dayNumber)"
              />
            </div>
          </div>
        </div>
        <div
          v-if="editedTask.type === 'daily' && editedTask.frequency === 'monthly'"
          class="option mt-3"
        >
          <label
            v-once
            class="d-block mb-1"
          >{{ $t('repeatOn') }}</label>
          <div class="form-radio">
            <div class="custom-control custom-radio custom-control-inline">
              <input
                id="repeat-dayOfMonth"
                v-model="repeatsOn"
                class="custom-control-input"
                type="radio"
                value="dayOfMonth"
                name="repeatsOn"
              >
              <label
                class="custom-control-label"
                for="repeat-dayOfMonth"
              >{{ $t('dayOfMonth') }}</label>
            </div>
            <div class="custom-control custom-radio custom-control-inline">
              <input
                id="repeat-dayOfWeek"
                v-model="repeatsOn"
                class="custom-control-input"
                type="radio"
                value="dayOfWeek"
                name="repeatsOn"
              >
              <label
                class="custom-control-label"
                for="repeat-dayOfWeek"
              >{{ $t('dayOfWeek') }}</label>
            </div>
          </div>
        </div>
        <p
          v-if="editedTask.type === 'daily' && schedulingSummary"
          class="scheduling-summary mt-2 mb-0"
        >
          {{ schedulingSummary }}
        </p>
        <div
          v-if="editedTask.type === 'daily' && schedulingWarning"
          class="scheduling-warning mt-2"
        >
          <span
            class="scheduling-warning-icon svg-icon color gray-50"
            v-html="icons.alert"
          ></span>
          <span
            class="scheduling-warning-text"
            v-html="schedulingWarning"
          ></span>
        </div>
        <div
          v-if="!groupId"
          class="tags-select option mt-3"
        >
          <div class="tags-inline form-group row">
            <label
              v-once
              class="col-12 mb-1"
            >{{ $t('tags') }}</label>
            <div class="col-12">
              <select-multi
                ref="selectTag"
                :selected-items="editedTask.tags"
                :all-items="user.tags"
                :add-new="true"
                :empty-message="$t('addTags')"
                :search-placeholder="$t('enterTag')"
                @changed="editedTask.tags = $event"
                @addNew="addTag"
              />
            </div>
          </div>
        </div>
        <div
          v-if="showStatAssignment"
          class="stat-assignment option mt-3"
        >
          <div class="form-group row">
            <label
              v-once
              class="col-12 mb-1"
            >{{ $t('assignedStat') }}</label>
            <div class="col-12">
              <div class="stat-dropdown-container">
                <select-list
                  :items="statOptions"
                  :value="editedTask.attribute"
                  key-prop="key"
                  active-key-prop="key"
                  @select="editedTask.attribute = $event.key"
                >
                  <template #item="{ item, button }">
                    <div class="stat-option-content">
                      <span
                        class="stat-option-title"
                        :class="item.key"
                      >
                        {{ $t(item.label) }}
                      </span>
                      <span
                        v-if="!button"
                        class="stat-option-description"
                      >
                        {{ $t(item.description) }}
                      </span>
                    </div>
                  </template>
                </select-list>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="editedTask.type === 'habit' && !groupId"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('resetCounter')"
            />
            <select-translated-array
              :disabled="challengeAccessRequired"
              :items="['daily', 'weekly', 'monthly']"
              :value="editedTask.frequency"
              @select="editedTask.frequency = $event"
            />
          </div>
        </div>
        <div
          v-if="groupId"
          class="option group-options mt-3"
        >
          <div class="form-group row mt-3 mb-3">
            <label
              v-once
              class="col-10 mb-1"
            >{{ $t('assignTo') }}</label>
            <a
              v-if="assignedMembers.length > 0"
              class="col-2 text-right mt-1"
              @click="clearAssignments"
            >
              {{ $t('clear') }}
            </a>
            <div class="col-12">
              <select-multi
                ref="assignMembers"
                :all-items="membersNameAndId"
                :empty-message="$t('unassigned')"
                :pill-invert="true"
                :search-placeholder="$t('chooseTeamMember')"
                :selected-items="assignedMembers"
                @toggle="toggleAssignment($event)"
              />
            </div>
          </div>
        </div>
        <div
          v-if="advancedSettingsAvailable"
          class="advanced-settings mt-3"
        >
          <div
            class="advanced-settings-toggle d-flex justify-content-between align-items-center"
            @click="showAdvancedOptions = !showAdvancedOptions"
          >
            <h3>{{ $t('advancedSettings') }}</h3>
            <div class="toggle-up">
              <div
                class="svg-icon"
                :class="{'toggle-open': showAdvancedOptions}"
                v-html="icons.chevron"
              ></div>
            </div>
          </div>
          <b-collapse
            id="advancedOptionsCollapse"
            v-model="showAdvancedOptions"
          >
            <div>
              <div
                v-if="advancedSettingsShowRestoreStreak"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('restoreStreak') }}</label>
                  <div class="input-group">
                    <div class="input-group-prepend streak-addon input-group-icon">
                      <div
                        v-once
                        class="svg-icon"
                        v-html="icons.streak"
                      ></div>
                    </div>
                    <input
                      v-model="editedTask.streak"
                      class="form-control"
                      type="number"
                      min="0"
                      step="1"
                      required="required"
                      @blur="validateValue('editedTask.streak')"
                    >
                  </div>
                </div>
              </div>
              <div
                v-if="advancedSettingsShowAdjustCounter"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('adjustCounter') }}</label>
                  <div
                    class="row streak-inputs"
                    :class="{'both': editedTask.up && editedTask.down}"
                  >
                    <div
                      v-if="editedTask.up"
                      class="positive"
                      :class="{'col-6': editedTask.down, 'col-12': !editedTask.down}"
                    >
                      <div class="input-group">
                        <div class="input-group-prepend positive-addon input-group-icon">
                          <div
                            v-once
                            class="svg-icon"
                            v-html="icons.positive"
                          ></div>
                        </div>
                        <input
                          v-model="editedTask.counterUp"
                          class="form-control"
                          type="number"
                          min="0"
                          step="1"
                          required="required"
                          @blur="validateValue('editedTask.counterUp')"
                        >
                      </div>
                    </div>
                    <div
                      v-if="editedTask.down"
                      class="negative"
                      :class="{'col-6': editedTask.up, 'col-12': !editedTask.up}"
                    >
                      <div class="input-group">
                        <div class="input-group-prepend negative-addon input-group-icon">
                          <div
                            v-once
                            class="svg-icon"
                            v-html="icons.negative"
                          ></div>
                        </div>
                        <input
                          v-model="editedTask.counterDown"
                          class="form-control"
                          type="number"
                          min="0"
                          step="1"
                          required="required"
                          @blur="validateValue('editedTask.counterDown')"
                        >
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                v-if="advancedSettingsShowTaskAlias"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('taskAlias') }}

                    <information-icon
                      tooltip-id="taskAlias"
                      :tooltip="$t('taskAliasPopover')"
                    />
                  </label>
                  <div class="input-group">
                    <input
                      v-model="editedTask.alias"
                      class="form-control"
                      :placeholder="$t('taskAliasPlaceholder')"
                      type="text"
                    >
                  </div>
                </div>
              </div>
            </div>
          </b-collapse>
        </div>
        <div
          v-if="purpose !== 'create' && !challengeAccessRequired"
          class="d-flex justify-content-center mt-4 mb-4"
        >
          <button
            class="delete-task-btn d-flex"
            type="button"
            @click="destroy()"
          >
            <div
              v-once
              class="svg-icon"
              v-html="icons.destroy"
            ></div>
            <span class="delete-text mt-1">
              {{ $t('deleteTaskType', { type: $t(editedTask.type) }) }}
            </span>
          </button>
        </div>
        <div
          v-if="purpose === 'create'"
          slot="modal-footer"
          class="task-modal-footer d-flex justify-content-center align-items-center mt-4 mb-4"
        >
          <button
            class="btn btn-primary btn-footer
          d-flex align-items-center justify-content-center"
            :class="{'btn-disabled': !canSave}"
            type="button"
            @click="submit()"
          >
            {{ $t('create') }}
          </button>
        </div>
        <div
          v-else
          class="task-modal-footer mt-4"
        >
        </div>
      </form>
    </div>
  </b-modal>
</template>

<style lang="scss">
  @import '@/assets/scss/colors.scss';

  #task-modal {
    a:not(.dropdown-item) {
      font-size: 12px;
      line-height: 1.33;
    }

    .modal-dialog.modal-sm {
      max-width: 448px;
    }

    .form-group {
      margin-bottom: 0;
    }

    .custom-control-input {
      z-index: -1;
      opacity: 0;
    }

    .modal-header {
      .form-group {
        margin-bottom: 1rem;
      }
    }

    .habit-option-container {
      &, &:focus, &:active, &:hover {
        outline: 0;
        border: 0;
        background: none;
      }
    }

    .no-transition {
      transition: none;
    }

    input, textarea {
      transition-property: border-color, box-shadow, color, background;
      background-color: rgba($white, 0.5);
      &:focus:not(:disabled), &:active:not(:disabled), &:hover:not(:disabled) {
        background-color: rgba($white, 0.75);
      }
    }

    .modal-content {
      border-radius: 8px;
      border: none;
      box-shadow: 0 14px 28px 0 rgba($black, 0.24), 0 10px 10px 0 rgba($black, 0.28);
    }

    .modal-header, .modal-body, .modal-footer {
      padding: 0px;
      border: none;
    }

    .cursor-auto {
      cursor: auto;
    }

    .task-modal-header {
      position: relative;
      color: $white;
      width: 100%;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;

      h2 {
        color: $white;
      }
    }

    .info-icon {
      float: left;
      height: 16px;
      width: 16px;
      margin-top: 2px;
      color: $gray-200;
    }

    .option {
      position: relative;

      .custom-control-label p {
        word-break: break-word;
      }
    }

    .option-item {
      margin-right: 48px;
      cursor: pointer;

      &:last-child {
        margin-right: 0px;
      }

      &-box {
        width: 64px;
        height: 64px;
        border-radius: 2px;
        background: $gray-600;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      &-label {
        color: $gray-50;
        text-align: center;
        transition-property: none;
      }
    }

    .category-wrap {
      cursor: pointer;
      margin-top: 0px;
      width: 100%;
    }

    .category-box {
      bottom: 0px;
      left: 40px;
      top: auto;
      z-index: 11;

      .container {
        max-height: 90vh;
        overflow: auto;
      }
    }

    .datetime-buttons {
      display: flex;
      flex-direction: row;

      .btn {
        flex: 1;
      }
    }

    .delete-task-btn, .cancel-task-btn {
      border: 0;
      background: none;
      padding-right: 0;
      color: inherit;
      cursor: pointer;

      &:hover, &:active, &:focus {
        border: none !important;
        background: none !important;
        outline: none !important;

        text-decoration: underline;
      }
    }

    .delete-task-btn {
      height: 1.5rem;
      align-items: center;

      &:hover, &:focus, &:active {
        text-decoration: underline;
        text-decoration-color: $maroon-50;
      }

      .delete-text {
        font-size: 14px;
        font-weight: normal;
        font-stretch: normal;
        font-style: normal;
        line-height: 1.71;
        letter-spacing: normal;
        color: $maroon-50;
        height: 1.5rem;
      }

      .svg-icon {
        svg {
          height: 1rem;
          width: 1rem;
          object-fit: contain;
          display: inline;
        }

        margin-right: 0.5rem;
        color: $maroon-50;
        display: inline;
      }
    }

    .task-modal-footer {
      margin: 0;
      width: 100%;

      .cancel-task-btn {
        margin-right: 16px;
        color: $blue-10;
      }
  }

    .weekday-check {
      margin-left: 0px;
      width: 57px;
    }

    .advanced-settings {
      min-height: 3rem;
      background-color: $gray-700;
      margin-left: -1.5rem;
      margin-right: -1.5rem;

      padding: 0.75rem 1.5rem;

      .form-group:last-of-type {
        margin-bottom: 0.75rem;
      }

      &-toggle {
        cursor: pointer;
      }

      h3 {
        height: 1.5rem;
        // Condensed is the default for h3
        font-family: Roboto;
        font-size: 14px;
        font-weight: bold;
        font-stretch: normal;
        font-style: normal;
        line-height: 1.71;
        letter-spacing: normal;
        color: $gray-10;
        margin: 0;
      }

      .attributes .custom-control {
        margin-right: 40px;
      }

      .toggle-up .svg-icon {
        width: 1rem;
      }

      .toggle-up svg {
        width: 1rem;
        height: 1rem;
      }

      .toggle-open {
        transform: rotate(180deg);
      }

      .attr-description {
        border-bottom: 1px dashed;
      }

      label {
        height: 1.5rem;
        letter-spacing: normal;
        color: $gray-50;
      }
    }

    .form-radio {
      .custom-control {
        margin-bottom: 0;
      }
    }

    .btn-disabled {
      background-color: $white;
      border: 2px solid transparent;
      color: $gray-200;
      line-height: 1.714;
      box-shadow: 0px 1px 3px 0px rgba(26, 24, 29, 0.12), 0px 1px 2px 0px rgba(26, 24, 29, 0.24);
      cursor: not-allowed;
      opacity: 0.6;

      &:focus {
        background-color: $white;
        border: 2px solid $purple-400;
        box-shadow: none;
      }

      &:active {
        box-shadow: 0px 1px 3px 0px rgba(26, 24, 29, 0.12), 0px 1px 2px 0px rgba(26, 24, 29, 0.24);
      }
    }

    .b-popover {
      margin-top: -5px;
      max-width: 330px;
    }

    .popover-body {
      text-align: left;

      a {
        color: $gray-500;
        text-decoration: underline;
      }
    }
  }

  @media only screen and (max-width: 768px) {
    .option-item {
      margin-right: 12px !important;
    }
  }

  .streak-addon path {
    fill: $gray-200;
  }

  .stat-dropdown-container {
    .select-list {
      .selectListItem {
        margin-bottom: 0;

        &:last-child {
          margin-bottom: 0;
        }
      }

      .selectListItem .dropdown-item {
        padding: 8px 16px !important;
        height: auto !important;
        white-space: normal;
        word-wrap: break-word;

        &:hover,
        &:focus {
          background-color: rgba($purple-600, 0.25) !important;
        }
      }

      .dropdown-toggle {
        display: flex;
        align-items: center;

        .stat-option-content {
          display: flex;
          align-items: center;

          .stat-option-title {
            font-weight: normal;
            color: $gray-50;
            margin-bottom: 0;
          }
        }
      }
    }

    .stat-option-content {
      display: block;
      width: 100%;

      .stat-option-title {
        display: block;
        font-family: Roboto;
        font-weight: 700;
        font-size: 14px;
        line-height: 1.71;
        text-transform: capitalize;
        margin-bottom: 4px;

        &.str {
          color: $maroon-100;
        }

        &.int {
          color: $blue-50;
        }

        &.con {
          color: $yellow-5;
        }

        &.per {
          color: $purple-300;
        }
      }

      .stat-option-description {
        display: block;
        font-family: Roboto;
        font-weight: 400;
        font-size: 12px;
        line-height: 16px;
        color: $gray-100;
        margin-bottom: 0;
      }
    }
  }
</style>

<style lang="scss" scoped>
  @import '@/assets/scss/colors.scss';

  .gold {
    width: 1rem;
    height: 1rem;
  }

  .scheduling-summary {
    font-family: 'Roboto', sans-serif;
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    line-height: 16px;
    color: $gray-50;
    text-align: left;
  }

  .scheduling-warning {
    display: flex;
    align-items: flex-start;
    font-family: 'Roboto', sans-serif;
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    line-height: 16px;
    color: $gray-50;
  }

  .scheduling-warning-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin-right: 6px;
    margin-top: -1px;
  }

  .scheduling-warning-text {
    flex: 1;
  }

  label {
    display: inline-flex;
    align-items: center;
  }

  .habit-option {
    &-container {
      min-width: 3rem;

      &:not(:disabled) {
        cursor: pointer;
      }

      &:first-of-type {
        margin-right: 2rem;
      }
    }

    &-button {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 50%;
    }

    &-icon {
      width: 10px;
      height: 10px;
      color: $white;

      &.icon-disabled {
        color: $gray-200;
      }

      &.negative {
        margin-top: 0.5rem;
      }
    }

    &-label {
      font-size: 12px;
      font-weight: bold;
      text-align: center;

      &.label-disabled {
        color: $gray-100;
        font-weight: normal;
      }
    }
  }

  input, textarea, input.form-control, textarea.form-control {
    padding: 0.25rem 0.75rem;
    line-height: 1.71;
  }

  .input-title {
    height: 2rem;
  }

  .input-notes {
    height: 3.5rem;
  }

  label {
    font-size: 14px;
    font-weight: bold;
    line-height: 1.71;
  }

  .flex-group {
    display: flex;

    .flex {
      flex: 1;
    }
  }

  .streak-inputs.both {
    .positive {
      padding-right: 6px;
    }

    .negative {
      padding-left: 6px;
    }
  }

  .input-group-text {
    font-size: 14px;
    font-weight: bold;
    font-stretch: normal;
    font-style: normal;
    line-height: 1.71;
    letter-spacing: normal;
    text-align: center;
    color: $gray-50;
    border: 0;
  }

  .input-group-outer.disabled .input-group-text {
    color: $gray-200;
  }
</style>

<script>
import axios from 'axios';
import moment from 'moment';
import cloneDeep from 'lodash/cloneDeep';
import get from 'lodash/get';
import set from 'lodash/set';
import Datepicker from '@/components/ui/datepicker';
import toggleCheckbox from '@/components/ui/toggleCheckbox';
import markdownDirective from '@/directives/markdown';
import { mapGetters, mapActions, mapState } from '@/libs/store';
import checklist from './modal-controls/checklist';
import SelectMulti from './modal-controls/selectMulti';
import selectDifficulty from '@/components/tasks/modal-controls/selectDifficulty';
import selectTranslatedArray from '@/components/tasks/modal-controls/selectTranslatedArray';
import lockableLabel from '@/components/tasks/modal-controls/lockableLabel';
import selectList from '@/components/ui/selectList';

import syncTask from '../../mixins/syncTask';
import emojiAutoComplete from '@/components/chat/emojiAutoComplete';
import { autoCompleteHelperMixin } from '@/mixins/autoCompleteHelper';

import positiveIcon from '@/assets/svg/positive.svg?raw';
import negativeIcon from '@/assets/svg/negative.svg?raw';
import streakIcon from '@/assets/svg/streak.svg?raw';
import deleteIcon from '@/assets/svg/delete.svg?raw';
import goldIcon from '@/assets/svg/gold.svg?raw';
import chevronIcon from '@/assets/svg/chevron.svg?raw';
import calendarIcon from '@/assets/svg/calendar.svg?raw';
import gripIcon from '@/assets/svg/grip.svg?raw';
import InformationIcon from '@/components/ui/informationIcon.vue';
import alertIcon from '@/assets/svg/for-css/alert-white.svg?raw';

export default {
  components: {
    InformationIcon,
    SelectMulti,
    Datepicker,
    checklist,
    selectDifficulty,
    selectTranslatedArray,
    toggleCheckbox,
    lockableLabel,
    selectList,
    emojiAutoComplete,
  },
  directives: {
    markdown: markdownDirective,
  },
  mixins: [syncTask, autoCompleteHelperMixin],
  // purpose is either create or edit, task is the task created or edited
  props: {
    task: {
      type: Object,
      default: null,
    },
    purpose: {
      type: String,
      required: true,
    },
    challengeId: {
      type: String,
      default: null,
    },
    groupId: {
      type: String,
      default: null,
    },
  },
  data () {
    return {
      textbox: null,
      activeField: 'title',
      showAssignedSelect: false,
      newChecklistItem: null,
      icons: Object.freeze({
        negative: negativeIcon,
        positive: positiveIcon,
        destroy: deleteIcon,
        gold: goldIcon,
        chevron: chevronIcon,
        streak: streakIcon,
        calendar: calendarIcon,
        grip: gripIcon,
        alert: alertIcon,
      }),
      members: [],
      membersNameAndId: [],
      memberNamesById: {},
      assignedMembers: [],
      managers: [],
      showAdvancedOptions: false,
      attributesStrings: {
        str: 'strength',
        int: 'intelligence',
        con: 'constitution',
        per: 'perception',
      },
      statOptions: [
        { key: 'str', label: 'strength', description: 'strTaskText' },
        { key: 'int', label: 'intelligence', description: 'intTaskText' },
        { key: 'con', label: 'constitution', description: 'conTaskText' },
        { key: 'per', label: 'perception', description: 'perTaskText' },
      ],
      calendarHighlights: { dates: [new Date()] },
      spiLinkData: {
        firstLink: '<a href="/static/privacy#section_1" target="_blank" rel="noopener noreferrer">',
        secondLink: '<a href="/static/privacy" target="_blank" rel="noopener noreferrer">',
        linkClose: '</a>',
      },
      taskValue: 0,
      editedTask: cloneDeep(this.task || {}),
    };
  },
  computed: {
    ...mapGetters({
      getTaskClasses: 'tasks:getTaskClasses',
      canDeleteTask: 'tasks:canDelete',
    }),
    ...mapState({
      user: 'user.data',
      dayMapping: 'constants.DAY_MAPPING',
      ATTRIBUTES: 'constants.ATTRIBUTES',
    }),
    // region advanced settings
    advancedSettingsShowAdjustCounter () {
      return this.editedTask.type === 'habit'
        && this.isUserTask && this.purpose === 'edit'
        && (this.editedTask.up || this.editedTask.down);
    },
    advancedSettingsShowRestoreStreak () {
      return this.editedTask.type === 'daily' && this.isUserTask
        && this.purpose === 'edit';
    },
    advancedSettingsShowTaskAlias () {
      return this.isUserTask && this.user.preferences.developerMode;
    },
    advancedSettingsAvailable () {
      return this.advancedSettingsShowRestoreStreak
          || this.advancedSettingsShowAdjustCounter
          || this.advancedSettingsShowTaskAlias;
    },
    // endregion advanced settings
    checklistEnabled () {
      return ['daily', 'todo'].indexOf(this.editedTask.type) > -1 && !this.isOriginalChallengeTask;
    },
    isChallengeTask () {
      return Boolean(this.editedTask.challenge && this.editedTask.challenge.id);
    },
    isUserTask () {
      return !this.challengeId && !this.groupId;
    },
    challengeAccessRequired () {
      return this.isUserTask && this.isChallengeTask;
    },
    isOriginalChallengeTask () {
      const isUserChallenge = Boolean(this.editedTask.userId);
      return !isUserChallenge
        && (this.challengeId || (this.editedTask.challenge && this.editedTask.challenge.id));
    },
    canDelete () {
      return this.purpose !== 'create' && this.canDeleteTask(this.editedTask);
    },
    canSave () {
      return this.editedTask && this.editedTask.text && this.editedTask.text.length > 0;
    },
    title () {
      const type = this.$t(this.editedTask.type);
      return this.$t(this.purpose === 'edit' ? 'editATask' : 'createTask', { type });
    },
    repeatSuffix () {
      const { editedTask } = this;

      // once changed it is a string
      const everyXValue = +editedTask.everyX;

      if (editedTask.frequency === 'daily') {
        return everyXValue === 1 ? this.$t('day') : this.$t('days');
      } if (editedTask.frequency === 'weekly') {
        return everyXValue === 1 ? this.$t('week') : this.$t('weeks');
      } if (editedTask.frequency === 'monthly') {
        return everyXValue === 1 ? this.$t('month') : this.$t('months');
      } if (editedTask.frequency === 'yearly') {
        return everyXValue === 1 ? this.$t('year') : this.$t('years');
      }
      return null;
    },
    schedulingSummary () {
      if (!this.editedTask || this.editedTask.type !== 'daily') return '';
      const { editedTask } = this;
      const everyXValue = +editedTask.everyX;

      let interval;
      if (editedTask.frequency === 'daily') {
        interval = everyXValue === 1 ? this.$t('everyDay') : this.$t('everyXDays', { count: everyXValue });
      } else if (editedTask.frequency === 'weekly') {
        interval = everyXValue === 1 ? this.$t('everyWeek') : this.$t('everyXWeeks', { count: everyXValue });
      } else if (editedTask.frequency === 'monthly') {
        interval = everyXValue === 1 ? this.$t('everyMonth') : this.$t('everyXMonths', { count: everyXValue });
      } else if (editedTask.frequency === 'yearly') {
        interval = everyXValue === 1 ? this.$t('everyYear') : this.$t('everyXYears', { count: everyXValue });
      } else {
        return '';
      }

      let details = '';
      if (editedTask.frequency === 'weekly') {
        const dayNames = {
          su: 'Sunday',
          m: 'Monday',
          t: 'Tuesday',
          w: 'Wednesday',
          th: 'Thursday',
          f: 'Friday',
          s: 'Saturday',
        };
        const activeDays = Object.keys(editedTask.repeat || {}).filter(d => editedTask.repeat[d]);
        if (activeDays.length > 0) {
          details = ` on ${activeDays.map(d => dayNames[d]).join(', ')}`;
        }
      } else if (editedTask.frequency === 'monthly' && editedTask.startDate) {
        const dayOfMonth = moment(editedTask.startDate).date();
        if (editedTask.weeksOfMonth && editedTask.weeksOfMonth.length > 0) {
          const weekNum = editedTask.weeksOfMonth[0] + 1;
          const weekStr = String(weekNum);
          const lastDigit = weekStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && weekStr !== '11') suffix = 'st';
          if (lastDigit === '2' && weekStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && weekStr !== '13') suffix = 'rd';
          const dayName = moment(editedTask.startDate).format('dddd');
          details = ` on the ${weekNum}${suffix} ${dayName} of the month`;
        } else if (editedTask.daysOfMonth && editedTask.daysOfMonth.length > 0) {
          const dom = editedTask.daysOfMonth[0];
          const domStr = String(dom);
          const lastDigit = domStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && domStr !== '11') suffix = 'st';
          if (lastDigit === '2' && domStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && domStr !== '13') suffix = 'rd';
          details = ` on the ${dom}${suffix}`;
        } else {
          const domStr = String(dayOfMonth);
          const lastDigit = domStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && domStr !== '11') suffix = 'st';
          if (lastDigit === '2' && domStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && domStr !== '13') suffix = 'rd';
          details = ` on the ${dayOfMonth}${suffix}`;
        }
      } else if (editedTask.frequency === 'yearly' && editedTask.startDate) {
        details = ` on ${moment(editedTask.startDate).format('MMMM Do')}`;
      }

      return `${this.$t('repeats')} ${interval}${details}`;
    },
    schedulingWarning () {
      if (!this.editedTask || this.editedTask.type !== 'daily') return '';
      const { editedTask } = this;
      if (editedTask.frequency === 'monthly'
        && editedTask.weeksOfMonth && editedTask.weeksOfMonth.length > 0
        && editedTask.weeksOfMonth[0] === 4
        && editedTask.startDate) {
        const dayName = moment(editedTask.startDate).format('dddd');
        return this.$t('fifthWeekWarning', { day: dayName });
      }
      return '';
    },
    repeatsOn: {
      get () {
        let repeatsOn = 'dayOfMonth';

        if (this.editedTask.type === 'daily' && this.editedTask.weeksOfMonth && this.editedTask.weeksOfMonth.length > 0) {
          repeatsOn = 'dayOfWeek';
        }

        return repeatsOn;
      },
      set (newRepeatsOn) {
        this.calculateMonthlyRepeatDays(newRepeatsOn);
      },
    },
    selectedTags () {
      return this.getTagsFor(this.editedTask);
    },
    activeFieldText () {
      if (!this.editedTask) return '';
      return this.activeField === 'title' ? (this.editedTask.text || '') : (this.editedTask.notes || '');
    },
    showStatAssignment () {
      return this.editedTask.type !== 'reward'
        && !this.groupId
        && this.user.preferences.automaticAllocation === true
        && this.user.preferences.allocationMode === 'taskbased';
    },
  },
  watch: {
    task () {
      this.syncTask();
    },
    'editedTask.startDate': function taskStartDate () {
      this.calculateMonthlyRepeatDays();
    },
    'editedTask.frequency': function taskFrequency () {
      this.calculateMonthlyRepeatDays();
    },
  },
  async mounted () {
    if (this.groupId) {
      const groupResponse = await axios.get(`/api/v4/groups/${this.groupId}`);
      this.managers = Object.keys(groupResponse.data.data.managers);
      this.managers.push(groupResponse.data.data.leader._id);
    }
  },
  methods: {
    ...mapActions({
      saveTask: 'tasks:save',
      destroyTask: 'tasks:destroy',
      createTask: 'tasks:create',
      createTag: 'tags:createTag',
    }),
    cssClass (suffix) {
      if (!this.editedTask) {
        return '';
      }

      return this.getTaskClasses(this.editedTask, `${this.purpose === 'edit' ? 'edit' : 'create'}-modal-${suffix}`);
    },
    setDifficulty (level) {
      if (this.challengeAccessRequired) return;
      this.editedTask.priority = level;
    },
    toggleUpDirection () {
      if (this.challengeAccessRequired) return;
      this.editedTask.up = !this.editedTask.up;
    },
    toggleDownDirection () {
      if (this.challengeAccessRequired) return;
      this.editedTask.down = !this.editedTask.down;
    },
    weekdaysMin (dayNumber) {
      return this.$t(`weekdaysMin${dayNumber}`);
    },
    formattedDate (date) {
      return moment(date).format('MM/DD/YYYY');
    },
    calculateMonthlyRepeatDays (newRepeatsOn) {
      if (!this.editedTask) return;
      const { editedTask } = this;
      const repeatsOn = newRepeatsOn || this.repeatsOn;

      if (editedTask.frequency === 'monthly') {
        if (repeatsOn === 'dayOfMonth') {
          const date = moment(editedTask.startDate).date();
          editedTask.weeksOfMonth = [];
          editedTask.daysOfMonth = [date];
        } else if (repeatsOn === 'dayOfWeek') {
          const week = Math.ceil(moment(editedTask.startDate).date() / 7) - 1;
          const dayOfWeek = moment(editedTask.startDate).day();
          const shortDay = this.dayMapping[dayOfWeek];
          editedTask.daysOfMonth = [];
          editedTask.weeksOfMonth = [week];
          for (const key of Object.keys(editedTask.repeat)) {
            editedTask.repeat[key] = false;
          }
          editedTask.repeat[shortDay] = true;
        }
      }
    },
    async submit () {
      if (!this.canSave) return;
      if (this.newChecklistItem) this.addChecklistItem();

      if (this.editedTask.type === 'reward') {
        this.validateValue('taskValue');
        this.editedTask.value = this.taskValue;
      }

      if (this.purpose === 'create') {
        if (this.challengeId) {
          const response = await this.$store.dispatch('tasks:createChallengeTasks', {
            challengeId: this.challengeId,
            tasks: [this.editedTask],
          });
          Object.assign(this.editedTask, response);
          this.$emit('taskCreated', this.editedTask);
        } else if (this.groupId) {
          const response = await this.$store.dispatch('tasks:createGroupTasks', {
            groupId: this.groupId,
            tasks: [this.editedTask],
          });
          Object.assign(this.editedTask, response);
          await this.$store.dispatch('tasks:assignTask', {
            taskId: this.editedTask._id,
            assignedUserIds: this.assignedMembers,
          });
          this.assignedMembers.forEach(memberId => {
            if (!this.editedTask.assignedUsersDetail) this.editedTask.assignedUsersDetail = {};
            this.editedTask.assignedUsersDetail[memberId] = {
              assignedDate: new Date(),
              assigningUsername: this.user.auth.local.username,
              completed: false,
            };
          });
          this.$emit('taskCreated', this.editedTask);
        } else {
          this.createTask(this.editedTask);
        }
      } else {
        await this.saveTask(this.editedTask);
        this.$emit('taskEdited', this.editedTask);
      }
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    async destroy () {
      const type = this.$t(this.editedTask.type);
      const confirmed = await new Promise(resolve => {
        this.$root.$emit('habitica:delete-task-confirm', {
          message: this.$t('sureDeleteType', { type }),
          taskType: type,
          resolve,
        });
      });
      if (!confirmed) return;
      this.destroyTask(this.editedTask);
      this.$emit('taskDestroyed', this.editedTask);
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    cancel () {
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    onClose () {
      this.newChecklistItem = '';
      this.$emit('cancel');
    },
    async toggleAssignment (memberId) {
      if (this.purpose === 'create') {
        return;
      }
      const assignedIndex = this.assignedMembers.indexOf(memberId);
      if (assignedIndex === -1) {
        await this.$store.dispatch('tasks:unassignTask', {
          taskId: this.editedTask._id,
          userId: memberId,
        });
      } else {
        await this.$store.dispatch('tasks:assignTask', {
          taskId: this.editedTask._id,
          assignedUserIds: [memberId],
        });
      }
    },
    async clearAssignments () {
      if (this.purpose === 'edit') {
        for (const assignedMember of this.assignedMembers) {
          await this.$store.dispatch('tasks:unassignTask', { // eslint-disable-line no-await-in-loop
            taskId: this.editedTask._id,
            userId: assignedMember,
          });
        }
      }
      this.assignedMembers = [];
    },
    focusInput () {
      this.$refs.inputToFocus.focus();
      this.setActiveField('title');
    },
    setActiveField (field) {
      this.activeField = field;
      if (field === 'title') {
        this.textbox = this.$refs.inputToFocus;
      } else {
        this.textbox = this.$refs.notesTextarea;
      }
    },
    titleEnterHandler (e) {
      const ac = this._getActiveAutocomplete();
      if (ac && ac.selected !== null) {
        e.preventDefault();
        ac.makeSelection();
      } else if (ac) {
        ac.cancel();
      }
    },
    selectedAutocomplete (newText, newCaret) {
      if (this.activeField === 'title') {
        this.editedTask.text = newText;
      } else {
        this.editedTask.notes = newText;
      }
      this.$nextTick(() => {
        this.textbox.setSelectionRange(newCaret, newCaret);
        this.textbox.focus();
      });
    },
    async addTag (name) {
      const tagResult = await this.createTag({ name });

      this.editedTask.tags.push(tagResult.id);
    },
    validateValue (path) {
      const value = get(this, path);
      set(this, path, Math.floor(Number(value)));
    },
  },
};
</script>
