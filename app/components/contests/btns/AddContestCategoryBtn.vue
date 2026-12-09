<template>
  <v-dialog
    v-model="addModal"
    width="600"
  >
    <template #activator="{ props }">
      <v-btn
        variant="text"
        v-bind="props"
      >
        <v-icon start>
          {{ mdiPlus }}
        </v-icon>
        {{ $t('actions.add') }}
      </v-btn>
    </template>
    <v-card>
      <v-card-title>
        Ajouter une catégorie
      </v-card-title>
      <div class="pa-4">
        <contest-category-form
          :contest="contest"
          :gym="contest.gym"
          submit-methode="post"
          :callback="addCallback"
          :show-category-name-tips="showCategoryNameTips"
        />
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPlus } from '@mdi/js'
import ContestCategoryForm from '~/components/contests/forms/ContestCategoryForm.vue'

export default {
  name: 'AddContestCategoryBtn',
  components: { ContestCategoryForm },
  props: {
    contest: {
      type: Object,
      required: true
    },
    showCategoryNameTips: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiPlus
    }
  },

  data () {
    return {
      addModal: false
    }
  },

  methods: {
    addCallback () {
      this.addModal = false
      this.callback()
    }
  }
}
</script>
