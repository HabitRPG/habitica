import axios from 'axios';
import NProgress from 'nprogress';
import { describe, expect, test } from 'vitest';
import { loadProgressBar } from '@/libs/loadProgressBar';

describe('loadProgressBar', () => {
  test.each([undefined, 100])('finishes when the response total is %s', async total => {
    const instance = axios.create({
      adapter: async config => {
        expect(NProgress.isStarted()).to.equal(true);
        config.onDownloadProgress({ loaded: 50, total });
        return { data: {}, status: 200, config };
      },
    });
    loadProgressBar({ showSpinner: false }, instance);

    await instance.get('/');

    expect(NProgress.status).to.equal(null);
  });
});
