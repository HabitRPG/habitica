import { v4 as generateUUID } from 'uuid';
import {
  generateUser,
  requester,
  getProperty,
} from '../../../../../helpers/api-integration/v3';
import * as appleAuth from '../../../../../../website/server/libs/auth/apple';

describe('POST /user/auth/apple', () => {
  const appleEndpoint = '/user/auth/apple';
  let randomAppleId;

  beforeEach(async () => {
    randomAppleId = generateUUID();
    sandbox.stub(appleAuth, 'appleProfile').returns(Promise.resolve({ id: randomAppleId }));
  });

  afterEach(async () => {
    appleAuth.appleProfile.restore();
  });

  it('adds apple auth to the logged in user', async () => {
    const user = await generateUser();
    const response = await user.post(appleEndpoint, { id_token: 'token', allowRegister: false });

    expect(response.id).to.eql(user._id);
    await expect(getProperty('users', user._id, 'auth.apple.id')).to.eventually.equal(randomAppleId);
  });

  it('does not link or register without auth headers', async () => {
    const response = await requester().post(appleEndpoint, { id_token: 'token', allowRegister: false });

    expect(response.message).to.exist;
    expect(response.id).to.not.exist;
  });
});
