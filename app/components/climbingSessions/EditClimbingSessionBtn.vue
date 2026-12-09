<template>
  <v-dialog
    v-model="editClimbingSessionModal"
    width="600"
  >
    <template #activator="{ props }">
      <v-btn
        color="primary"
        :size="climbingSession.description !== null ? 'small' : undefined"
        :variant="climbingSession.description === null ? 'outlined' : 'text'"
        v-bind="props"
      >
        <v-icon
          v-if="climbingSession.description === null"
          start
        >
          {{ mdiPencil }}
        </v-icon>
        <span v-text="climbingSession.description ? $t('components.climbingSession.editComment') : $t('components.climbingSession.addComment')" />
      </v-btn>
    </template>

    <v-card>
      <v-card-title
      >
        <div v-text="climbingSession.description ? $t('components.climbingSession.editComment') : $t('components.climbingSession.addComment')" />
      </v-card-title>
      <v-card-text>
        <climbing-session-form
          :climbing-session="climbingSession"
          :callback="dialogCallback"
          submit-methode="put"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPencil } from '@mdi/js'
import ClimbingSessionForm from '~/components/climbingSessions/forms/ClimbingSessionForm.vue'

export default {
  name: 'EditClimbingSessionBtn',
  components: { ClimbingSessionForm },

  props: {
    climbingSession: {
      type: Object,
      default: null
    },

    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiPencil
    }
  },

  data () {
    return {
      editClimbingSessionModal: false
    }
  },

  methods: {
    dialogCallback () {
      this.editClimbingSessionModal = false
      this.callback()
    }
  }
}
</script>
