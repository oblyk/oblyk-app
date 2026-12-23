<template>
  <v-dialog
    v-model="dialog"
    width="500"
  >
    <template #activator="{ props }">
      <v-btn
        color="primary"
        elevation="0"
        v-bind="props"
      >
        <v-icon start>
          {{ mdiPuzzlePlus }}
        </v-icon>
        Ajouter une application
      </v-btn>
    </template>
    <v-card>
      <v-card-title>
        <v-icon start>
          {{ mdiPuzzlePlus }}
        </v-icon>
        Connecter une application
      </v-card-title>
      <v-card-text>
        <v-sheet class="rounded border" style="width: 180px">
          <div class="pa-2">
            <v-img
              width="180"
              height="100"
              src="/images/my-compet.png"
              alt="Logo my compet"
            />
          </div>
          <div class="pa-2 border-top">
            <p class="text-center font-weight-bold mb-1">
              FFME My Compet
            </p>
            <p class="text-disabled">
              Connectez-vous avec votre licence FFME et participez aux Vertical Series !
            </p>
          </div>
          <v-btn
            color="primary"
            elevation="0"
            size="small"
            block
            to="/home/settings/applications/new/my-compet"
          >
            {{ $t('actions.associate') }}
          </v-btn>
        </v-sheet>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPuzzlePlus } from '@mdi/js'

export default {
  name: 'AddUserApplication',

  setup () {
    return {
      mdiPuzzlePlus
    }
  },

  data () {
    return {
      dialog: false
    }
  }
}
</script>
