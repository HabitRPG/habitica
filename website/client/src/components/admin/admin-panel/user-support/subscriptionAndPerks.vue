<template>
  <form
    @submit.prevent="saveHero({ hero: {
      _id: hero._id,
      purchased: editedHero.purchased
    }, msg: 'Subscription Perks' })"
  >
    <div class="card mt-2">
      <div
        class="card-header"
        @click="expand = !expand"
      >
        <h3
          class="mb-0 mt-0"
          :class="{ 'open': expand }"
        >
          Subscription, Monthly Perks
          <span
            v-if="isSubscribed() && !isCancelled()"
            class="text-success float-right ml-3"
          >
            Active
          </span>
          <span
            v-else-if="isSubscribed() && isCancelled()"
            class="text-success float-right ml-3"
          >
            Active until {{ dateFormat(hero.purchased.plan.dateTerminated) }}
          </span>
          <span
            v-else-if="hero.purchased.plan.customerId && hero.purchased.plan.dateTerminated"
            class="text-warning float-right ml-3"
          >
            Inactive
          </span>

          <b
            v-if="hasUnsavedChanges && !expand"
            class="text-warning float-right"
          >
            Unsaved changes
          </b>
        </h3>
      </div>
      <div
        v-if="expand"
        class="card-body"
      >
        <div
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Payment method:
          </label>
          <div class="col-sm-9">
            <input
              v-if="!isRegularPaymentMethod"
              v-model="editedHero.purchased.plan.paymentMethod"
              class="form-control"
              type="text"
            >
            <select
              v-else
              v-model="editedHero.purchased.plan.paymentMethod"
              class="form-control"
              type="text"
            >
              <option value="Group Plan">
                Group Plan
              </option>
              <option value="Stripe">
                Stripe
              </option>
              <option value="Apple">
                Apple
              </option>
              <option value="Google">
                Google
              </option>
              <option value="Amazon Payments">
                Amazon
              </option>
              <option value="PayPal">
                PayPal
              </option>
              <option value="Gift">
                Gift
              </option>
              <option value="">
                Clear out
              </option>
            </select>
          </div>
        </div>
        <div
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Payment schedule:
          </label>
          <div class="col-sm-9">
            <input
              v-if="!isRegularPlanId"
              v-model="editedHero.purchased.plan.planId"
              class="form-control"
              type="text"
            >
            <select
              v-else
              v-model="editedHero.purchased.plan.planId"
              class="form-control"
              type="text"
            >
              <option value="basic_earned">
                Monthly recurring
              </option>
              <option value="basic_3mo">
                3 Months recurring
              </option>
              <option value="basic_6mo">
                6 Months recurring
              </option>
              <option value="basic_12mo">
                12 Months recurring
              </option>
              <option value="group_monthly">
                Group Plan (legacy)
              </option>
              <option value="group_plan_auto">
                Group Plan (auto)
              </option>
              <option value="">
                Clear out
              </option>
            </select>
          </div>
        </div>
        <div
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Customer ID:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.customerId"
              class="form-control"
              type="text"
            >
          </div>
        </div>
        <div
          v-if="editedHero.purchased.plan.planId === 'group_plan_auto'"
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Group Plan Memberships:
          </label>
          <div class="col-sm-9 col-form-label">
            <loading-spinner
              v-if="!groupPlans"
              :dark-color="true"
            />
            <b
              v-else-if="groupPlans.length === 0"
              class="text-danger col-form-label"
            >User is not part of an active group plan!</b>
            <div
              v-for="group in groupPlans"
              v-else
              :key="group._id"
              class="card mb-2"
            >
              <div class="card-body">
                <h6 class="card-title">
                  <router-link
                    :to="{ name: 'groupAdminGroup', params: { groupId: group._id } }"
                  >
                    {{ group.name }}
                  </router-link>
                  <small class="float-right">{{ group._id }}</small>
                </h6>
                <p class="card-text">
                  <strong>Leader: </strong>
                  <a
                    v-if="group.leader !== editedHero._id"
                    @click="switchUser(group.leader)"
                  >{{ group.leader }}</a>
                  <strong
                    v-else
                    class="text-success"
                  >This user</strong>
                </p>
                <p class="card-text">
                  <strong>Members: </strong> {{ group.memberCount }}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Creation date:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.dateCreated"
                class="form-control"
                type="text"
              >
              <div class="input-group-append">
                <strong class="input-group-text">
                  {{ dateFormat(editedHero.purchased.plan.dateCreated) }}
                </strong>
              </div>
            </div>
          </div>
        </div>
        <div
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Current sub start date:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.dateCurrentTypeCreated"
                class="form-control"
                type="text"
              >
              <div class="input-group-append">
                <strong class="input-group-text">
                  {{ dateFormat(editedHero.purchased.plan.dateCurrentTypeCreated) }}
                </strong>
              </div>
            </div>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Termination date:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.dateTerminated"
                class="form-control"
                type="text"
              >
              <div class="input-group-append">
                <strong class="input-group-text">
                  {{ dateFormat(editedHero.purchased.plan.dateTerminated) }}
                </strong>
                <a
                  v-if="!editedHero.purchased.plan.dateTerminated
                    && editedHero.purchased.plan.planId"
                  v-b-modal.sub_termination_modal
                  class="btn btn-danger"
                  href="#"
                >
                  Terminate
                </a>
              </div>
            </div>
            <small
              v-if="isSubscribed() && !isCancelled()"
              class="text-success"
            >
              The subscription does not have a termination date and is active.
            </small>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Payment Expiration Date:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.datePaymentExpired"
                class="form-control"
                type="text"
              >
              <div class="input-group-append">
                <strong class="input-group-text">
                  {{ dateFormat(editedHero.purchased.plan.datePaymentExpired) }}
                </strong>
              </div>
            </div>
            <small class="text-secondary">
              This is the date the payment for the subscription is expired.
              The Termination date might be later due to any extra months applied.
            </small>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Cumulative months:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.cumulativeCount"
              class="form-control"
              type="number"
              min="0"
              step="1"
            >
            <small class="text-secondary">
              Cumulative subscribed months across subscription periods.
            </small>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Extra months:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.extraMonths"
                class="form-control"
                type="number"
                min="0"
                step="any"
              >
              <div class="input-group-append">
                <a
                  v-if="editedHero.purchased.plan.dateTerminated
                    && editedHero.purchased.plan.extraMonths > 0"
                  class="btn btn-warning"
                  @click="applyExtraMonths"
                >
                  Apply Credit
                </a>
              </div>
            </div>
            <small class="text-secondary">
              Additional credit that is applied if a subscription is cancelled.
            </small>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Received hourglass bonus:
          </label>
          <div class="col-sm-9">
            <div class="input-group">
              <input
                v-model="editedHero.purchased.plan.hourglassPromoReceived"
                class="form-control"
                type="text"
              >
              <div class="input-group-append">
                <strong class="input-group-text">
                  {{ dateFormat(editedHero.purchased.plan.hourglassPromoReceived) }}
                </strong>
              </div>
            </div>
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Mystic Hourglasses:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.consecutive.trinkets"
              class="form-control"
              type="number"
              min="0"
              step="1"
            >
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Gem cap increase:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.consecutive.gemCapExtra"
              class="form-control"
              type="number"
              min="0"
              max="26"
              step="2"
            >
          </div>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Total Gem cap:
          </label>
          <strong class="col-sm-9 col-form-label">
            {{ Number(editedHero.purchased.plan.consecutive.gemCapExtra) + 24 }}
          </strong>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Gems bought this month:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.gemsBought"
              class="form-control"
              type="number"
              min="0"
              :max="editedHero.purchased.plan.consecutive.gemCapExtra + 24"
              step="1"
            >
          </div>
        </div>
        <div
          v-if="editedHero.purchased.plan.deferred"
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Deferred Plan ID:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.deferred.planId"
              class="form-control"
              type="text"
            >
          </div>
          <small class="text-secondary">
            If the user downgraded their subscription on Android,
            the future subscription plan will be noted here until the current one expires.
          </small>
        </div>
        <div
          v-if="editedHero.purchased.plan.deferred"
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Deferral Date:
          </label>
          <div class="col-sm-9">
            <input
              v-model="editedHero.purchased.plan.deferred.deferredUntil"
              class="form-control"
              type="text"
            >
          </div>
          <small class="text-secondary">
            Date the current subscription should expire and the deferred plan will take effect.
          </small>
        </div>
        <div class="form-group row">
          <label class="col-sm-3 col-form-label">
            Mystery Items:
          </label>
          <div class="col-sm-9 col-form-label">
            <span v-if="editedHero.purchased.plan.mysteryItems.length > 0">
              <span
                v-for="(item, index) in editedHero.purchased.plan.mysteryItems"
                :key="index"
              >
                <strong v-if="index < editedHero.purchased.plan.mysteryItems.length - 1">
                  {{ item }},
                </strong>
                <strong v-else> {{ item }} </strong>
              </span>
            </span>
            <span v-else>
              <strong>None</strong>
            </span>
          </div>
        </div>
        <div
          v-if="!isConvertingToGroupPlan && editedHero.purchased.plan.planId !== 'group_plan_auto'"
          class="form-group row"
        >
          <div class="offset-sm-3 col-sm-9">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              @click="beginGroupPlanConvert"
            >
              Begin converting to group plan subscription
            </button>
          </div>
        </div>
        <div
          v-if="isConvertingToGroupPlan"
          class="form-group row"
        >
          <label class="col-sm-3 col-form-label">
            Group Plan group ID:
          </label>
          <div class="col-sm-9">
            <input
              v-model="groupPlanID"
              class="form-control"
              type="text"
            >
          </div>
        </div>

        <div class="form-group row">
          <h2>Payment Details</h2>
        </div>
        <div class="form-group row">
          <div class="offset-sm-3 col-sm-9 mb-3">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              @click="getSubscriptionPaymentDetails"
            >
              Get Subscription Payment Details
            </button>
          </div>
        </div>
        <div
          v-if="paymentDetails"
        >
          <div
            v-for="(value, key) in paymentDetails"
            :key="key"
            class="form-group row"
          >
            <label class="col-sm-3 col-form-label">
              {{ getHumanReadablePaymentDetails(key).label }}:
              <span
                :id="`${key}_tooltip`"
                v-b-tooltip.hover.right="getHumanReadablePaymentDetails(key).help"
                class="info-icon"
              >?</span>
            </label>
            <strong class="col-sm-9 col-form-label">
              <span v-if="value === true">Yes</span>
              <span v-else-if="value === false">No</span>
              <span
                v-else-if="value instanceof String && isDate(value)"
                v-b-tooltip.hover="value"
              >
                {{ formatDate(value) }}
              </span>
              <span v-else-if="value === null">---</span>
              <span v-else>{{ value }}</span>
            </strong>
          </div>
          <div class="form-group row">
            <div class="offset-sm-3 col-sm-9">
              <a
                v-if="editedHero.purchased.plan.paymentMethod === 'Google'"
                class="btn btn-primary btn-sm"
                target="_blank"
                rel="noopener noreferrer"
                :href="playOrdersUrl"
              >
                Play Console
              </a>
              <a
                v-else-if="editedHero.purchased.plan.paymentMethod === 'Paypal'"
                class="btn btn-primary btn-sm"
                target="_blank"
                rel="noopener noreferrer"
                :href="'https://www.paypal.com/billing/subscriptions/' + paymentDetails.customerId"
              >
                PayPal Dashboard
              </a>
              <a
                v-else-if="editedHero.purchased.plan.paymentMethod === 'Stripe'"
                class="btn btn-primary btn-sm"
                target="_blank"
                rel="noopener noreferrer"
                :href="'https://dashboard.stripe.com/customers/' + paymentDetails.customerId"
              >
                Stripe Dashboard
              </a>
            </div>
          </div>
        </div>
      </div>
      <div
        v-if="expand"
        class="card-footer d-flex align-items-center justify-content-between"
      >
        <input
          type="submit"
          value="Save"
          class="btn btn-primary mt-1"
          @click="saveClicked"
        >
        <b
          v-if="hasUnsavedChanges"
          class="text-warning float-right"
        >
          Unsaved changes
        </b>
      </div>
    </div>
    <b-modal
      id="sub_termination_modal"
      title="Set Termination Date"
    >
      <p>
        You can set the sub benefit termination date to today or to the last
        day of the current billing cycle. Any extra subscription credit will
        then be processed and automatically added onto the selected date.
      </p>
      <template #modal-footer>
        <div
          class="mt-3 btn btn-secondary"
          @click="$bvModal.hide('sub_termination_modal')"
        >
          Close
        </div>
        <div
          class="mt-3 btn btn-danger"
          @click="terminateSubscription()"
        >
          Set to Today
        </div>
        <div
          class="mt-3 btn btn-danger"
          @click="terminateSubscription(todayWithRemainingCycle)"
        >
          Set to {{ todayWithRemainingCycle.utc().format('MM/DD/YYYY') }}
        </div>
      </template>
    </b-modal>
  </form>
</template>

<style lang="scss" scoped>
  @import '@/assets/scss/colors.scss';

  .form-group {
    margin-bottom: 0.4rem;
  }

  .input-group-append {
    width: auto;

    .input-group-text {
      border-bottom-right-radius: 2px;
      border-top-right-radius: 2px;
      font-weight: 600;
      font-size: 0.8rem;
      color: $gray-200;
    }
  }

  .info-icon {
    font-size: 0.8rem;
    color: $purple-400;
    cursor: pointer;
    margin-left: 0.2rem;
    background-color: $gray-500;
    padding: 0.1rem 0.3rem;
    border-radius: 0.2rem;
  }

  .info-icon:hover {
    background-color: $purple-400;
    color: white;
  }
</style>

<script>
import isUUID from 'validator/es/lib/isUUID';
import moment from 'moment';
import { getPlanContext } from '@/../../common/script/cron';
import subscriptionBlocks from '@/../../common/script/content/subscriptionBlocks';
import saveHero from '../mixins/saveHero';
import LoadingSpinner from '@/components/ui/loadingSpinner';

const { PLAY_CONSOLE_ORDERS_BASE_URL } = import.meta.env;

const humanReadablePaymentDetails = {
  customerId: {
    label: 'Customer ID',
    help: 'The unique identifier for the customer in the payment system.',
  },
  purchaseDate: {
    label: 'Purchase Date',
    help: 'The date when the subscription was purchased or renewed.',
  },
  originalPurchaseDate: {
    label: 'Original Purchase Date',
    help: 'The date when the subscription was first purchased.',
  },
  productId: {
    label: 'Product ID',
    help: 'The identifier for the product associated with the subscription.',
  },
  transactionId: {
    label: 'Transaction ID',
    help: 'The unique identifier for the last transaction in the payment system.',
  },
  isCanceled: {
    label: 'Is Canceled',
    help: 'Indicates whether the subscription has been canceled by the user or the system.',
  },
  isExpired: {
    label: 'Is Expired',
    help: 'Indicates whether the subscription has expired. A cancelled subscription may still be active until the end of the billing cycle.',
  },
  expirationDate: {
    label: 'Termination Date',
    help: 'The date when the subscription will expire/renew or has expired.',
  },
  expiryTimeMillis: {
    label: 'Termination Date',
    help: 'The date when the subscription will expire/renew or has expired.',
  },
  nextPaymentDate: {
    label: 'Next Payment Date',
    help: 'The date when the next payment is due. If the subscription is canceled or expired, this may be null.',
  },
  lastPaymentDate: {
    label: 'Last Payment Date',
    help: 'The date when the lastpayment was made for the subscription.',
  },
  failedPayments: {
    label: 'Failed Payments',
    help: 'Number of times the payment failed for this subscription.',
  },
};

export default {
  components: {
    LoadingSpinner,
  },
  mixins: [saveHero],
  props: {
    hasUnsavedChanges: {
      type: Boolean,
      required: true,
    },
    groupPlans: {
      type: Array,
      default: null,
    },
  },
  data () {
    return {
      expand: false,
      isConvertingToGroupPlan: false,
      groupPlanID: '',
      subscriptionBlocks,
      paymentDetails: null,
    };
  },
  computed: {
    nextHourglassDate () {
      const currentPlanContext = getPlanContext(this.hero, new Date());

      if (!currentPlanContext.nextHourglassDate) return 'N/A';
      return currentPlanContext.nextHourglassDate.format('MMMM YYYY');
    },
    isRegularPlanId () {
      return this.subscriptionBlocks[this.editedHero.purchased.plan.planId] !== undefined;
    },
    isRegularPaymentMethod () {
      return [
        'groupPlan',
        'Group Plan',
        'Stripe',
        'Apple',
        'Google',
        'Amazon Payments',
        'PayPal',
        'Gift',
      ].includes(this.editedHero.purchased.plan.paymentMethod);
    },
    todayWithRemainingCycle () {
      const now = moment();
      const monthCount = subscriptionBlocks[this.editedHero.purchased.plan.planId].months;
      const terminationDate = moment(this.editedHero.purchased.plan.dateCurrentTypeCreated
          || new Date());
      while (terminationDate.isBefore(now)) {
        terminationDate.add(monthCount, 'months');
      }
      return terminationDate;
    },
    playOrdersUrl () {
      return `${PLAY_CONSOLE_ORDERS_BASE_URL}${this.paymentDetails?.transactionId || ''}`;
    },
  },
  methods: {
    dateFormat (date) {
      if (!date) {
        return '--';
      }
      return moment(date).format('YYYY/MM/DD');
    },
    terminateSubscription (terminationDate) {
      if (terminationDate) {
        this.editedHero.purchased.plan.dateTerminated = terminationDate.utc().format();
      } else {
        this.editedHero.purchased.plan.dateTerminated = moment(new Date()).utc().format();
      }
      this.applyExtraMonths();
      this.saveHero({ hero: this.editedHero, msg: 'Subscription Termination', reloadData: true });
    },
    applyExtraMonths () {
      if (this.editedHero.purchased.plan.extraMonths > 0
          || this.editedHero.purchased.plan.extraMonths !== '0') {
        const date = moment(this.editedHero.purchased.plan.dateTerminated || new Date());
        const extraMonths = Math.max(this.editedHero.purchased.plan.extraMonths, 0);
        const extraDays = Math.ceil(30.5 * extraMonths);
        this.editedHero.purchased.plan.dateTerminated = date.add(extraDays, 'days').utc().format();
        this.editedHero.purchased.plan.extraMonths = 0;
      }
    },
    beginGroupPlanConvert () {
      this.isConvertingToGroupPlan = true;
      this.editedHero.purchased.plan.owner = '';
    },
    getSubscriptionPaymentDetails () {
      this.$store.dispatch('admin:getSubscriptionPaymentDetails', { userIdentifier: this.hero._id })
        .then(details => {
          if (details) {
            this.paymentDetails = details;
          } else {
            // eslint-disable-next-line no-alert
            alert('No payment details found.');
          }
        })
        .catch(error => {
          console.error('Error fetching subscription payment details:', error);
          // eslint-disable-next-line no-alert
          alert(`Failed to fetch payment details: ${error.message || 'Unknown error'}`);
        });
    },
    saveClicked (e) {
      e.preventDefault();
      if (this.isConvertingToGroupPlan) {
        if (!isUUID(this.groupPlanID)) {
          // eslint-disable-next-line no-alert
          alert('Invalid group ID');
          return;
        }
        this.editedHero.purchased.plan.convertToGroupPlan = this.groupPlanID;
        this.saveHero({ hero: this.editedHero, msg: 'Group Plan Subscription', reloadData: true });
      } else {
        this.saveHero({ hero: this.editedHero, msg: 'Subscription Perks', reloadData: true });
      }
    },
    switchUser (id) {
      // eslint-disable-next-line no-alert
      if (window.confirm('Switch to this user?')) {
        this.$emit('changeUserIdentifier', id);
      }
    },
    getHumanReadablePaymentDetails (key) {
      return humanReadablePaymentDetails[key] || { label: key, help: '' };
    },
    isDate (date) {
      return moment(date).isValid();
    },
    formatDate (date) {
      return date ? moment(date).format('MM/DD/YYYY') : '---';
    },
    isSubscribed () {
      return this.editedHero.purchased.plan
        && this.editedHero.purchased.plan.customerId
        && this.editedHero.purchased.plan.planId
        && this.editedHero.purchased.plan.paymentMethod
        && (
          !this.editedHero.purchased.plan.dateTerminated
          || moment(this.editedHero.purchased.plan.dateTerminated).isAfter(moment())
        );
    },
    isCancelled () {
      return this.editedHero.purchased.plan
        && this.editedHero.purchased.plan.dateTerminated
        && this.editedHero.purchased.plan.dateTerminated !== '';
    },
  },
};
</script>
