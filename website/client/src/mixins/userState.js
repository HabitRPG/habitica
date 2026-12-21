import { mapState } from '@/libs/store';

export const userCustomStateMixin = fieldname => {
  const map = { };
  map[fieldname] = 'user.data';
  return {
    computed: {
      ...mapState(map),
    },
    methods: {
      hasPermission (user, permission) {
        if (!user || !permission) {
          return false;
        }
        return Boolean((user.permissions
          && (user.permissions[permission] || user.permissions.fullAccess)));
      },
    },
  };
};

export const userStateMixin = userCustomStateMixin('user');
