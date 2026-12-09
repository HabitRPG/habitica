import { describe, expect, test } from 'vitest';
import { shallowMount, createLocalVue } from '@vue/test-utils';
import AppFooter from '@/components/appFooter.vue';
import Store from '@/libs/store';

const localVue = createLocalVue();
localVue.use(Store);

function mountFooter (flags) {
  return shallowMount(AppFooter, {
    store: new Store({ state: { user: { data: null } }, getters: {}, actions: {} }),
    localVue,
    mocks: { $t: key => key },
    stubs: ['router-link', 'timeTravel', 'debugMenu', 'buyGemsModal', 'privacyModal'],
    // the component reads these from build-time flags; override them per test
    data: () => flags,
  });
}

describe('appFooter debug tools', () => {
  test('hides time travel and debug menu when the flags are off (production builds)', () => {
    const wrapper = mountFooter({ DEBUG_ENABLED: false, TIME_TRAVEL_ENABLED: false });
    expect(wrapper.find('timetravel-stub').exists()).to.equal(false);
    expect(wrapper.find('debugmenu-stub').exists()).to.equal(false);
  });

  test('shows time travel and debug menu when the flags are on', () => {
    const wrapper = mountFooter({ DEBUG_ENABLED: true, TIME_TRAVEL_ENABLED: true });
    expect(wrapper.find('timetravel-stub').exists()).to.equal(true);
    expect(wrapper.find('debugmenu-stub').exists()).to.equal(true);
  });
});
