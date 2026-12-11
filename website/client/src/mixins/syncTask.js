import clone from 'lodash/clone';
import cloneDeep from 'lodash/cloneDeep';

export default {
  methods: {
    async syncTask () {
      this.editedTask = cloneDeep(this.task || {});
      if (this.groupId || this.task?.group.id) {
        const members = await this.$store.dispatch('members:getGroupMembers', {
          groupId: this.groupId || this.task?.group.id,
          includeAllPublicFields: true,
        });
        this.members = members;
        this.membersNameAndId = [];
        this.members.forEach(member => {
          this.membersNameAndId.push({
            id: member._id,
            name: member.profile.name,
            addlText: `@${member.auth.local.username}`,
          });
          this.memberNamesById[member._id] = member.profile.name;
        });
        this.assignedMembers = [];
        if (this.task?.group?.assignedUsers) {
          this.assignedMembers = this.task.group.assignedUsers;
        }
      }
    },
  },
};
